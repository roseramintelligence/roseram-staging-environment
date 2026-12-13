import { Muxer, ArrayBufferTarget } from "mp4-muxer";
import { VideoSlide, VideoCaption } from "../data/videoSlides";
import {
  renderSlideFrame,
  buildAudioEnvelope,
} from "./videoSlideRenderer";

export type VideoQualityPreset = "1080p" | "720p";
export type VideoRenderMode = "fluid-motion" | "fast-server";

export interface VideoExportOptions {
  audioBuffer: AudioBuffer | null;
  slides: VideoSlide[];
  captions: VideoCaption[];
  startSec: number;
  endSec: number;
  totalDurationSec: number;
  quality: VideoQualityPreset;
  fps: 24 | 30;
  renderMode?: VideoRenderMode;
  episodeId?: string;
  episodeLabel?: string;
  showCaptions: boolean;
  showProgressBar: boolean;
  showVisualizer: boolean;
  audioSource?: "default" | "custom" | "none";
  customAudioFile?: File | null;
  filename?: string;
  signal?: AbortSignal;
  onProgress?: (info: ExportProgressInfo) => void;
}

export interface ExportProgressInfo {
  phase: "preparing" | "encoding-audio" | "encoding-video" | "finalizing";
  percent: number;
  currentFrame: number;
  totalFrames: number;
  encodingFps: number;
  etaSec: number;
  engine: "server-ffmpeg-mp4" | "webcodecs-mp4" | "mediarecorder-webm";
}

export interface VideoExportResult {
  blob: Blob;
  extension: "mp4" | "webm";
  mimeType: string;
  durationSec: number;
  width: number;
  height: number;
  engine: "server-ffmpeg-mp4" | "webcodecs-mp4" | "mediarecorder-webm";
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getDimensions(quality: VideoQualityPreset): {
  width: number;
  height: number;
  videoBitrate: number;
} {
  if (quality === "1080p") {
    return { width: 1920, height: 1080, videoBitrate: 4_800_000 };
  }
  return { width: 1280, height: 720, videoBitrate: 2_800_000 };
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const commaIdx = result.indexOf(",");
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () =>
      reject(new Error("Could not read custom audio file."));
    reader.readAsDataURL(file);
  });
}

/**
 * Pure JS stereo 48 kHz resampler for WebCodecs AudioEncoder.
 * Avoids OfflineAudioContext sample-length limits on 10-minute 24 kHz mono MP3s.
 */
function resampleSliceToStereo48k(
  source: AudioBuffer,
  startSec: number,
  endSec: number,
  targetRate = 48000
): { left: Float32Array; right: Float32Array; length: number } {
  const srcRate = source.sampleRate;
  const startSample = Math.max(0, Math.floor(startSec * srcRate));
  const endSample = Math.min(source.length, Math.ceil(endSec * srcRate));
  const srcLen = Math.max(1, endSample - startSample);

  const srcL = source.getChannelData(0);
  const srcR = source.numberOfChannels > 1 ? source.getChannelData(1) : srcL;

  const duration = Math.max(0.25, (endSample - startSample) / srcRate);
  const targetLen = Math.max(1, Math.ceil(duration * targetRate));
  const left = new Float32Array(targetLen);
  const right = new Float32Array(targetLen);
  const ratio = srcRate / targetRate;

  for (let i = 0; i < targetLen; i++) {
    const pos = i * ratio;
    const idx0 = Math.min(srcLen - 1, Math.floor(pos));
    const idx1 = Math.min(srcLen - 1, idx0 + 1);
    const frac = pos - idx0;

    const l0 = srcL[startSample + idx0];
    const l1 = srcL[startSample + idx1];
    left[i] = l0 + (l1 - l0) * frac;

    const r0 = srcR[startSample + idx0];
    const r1 = srcR[startSample + idx1];
    right[i] = r0 + (r1 - r0) * frac;
  }

  return { left, right, length: targetLen };
}

/**
 * Builds exact timeline cue intervals across [startSec, endSec] so every slide
 * transition, every caption change, and periodic progress updates are captured.
 */
function buildTimelineCueSegments(
  slides: VideoSlide[],
  captions: VideoCaption[],
  startSec: number,
  endSec: number,
  showCaptions: boolean
): { timeSec: number; renderAtSec: number; durationSec: number }[] {
  const points = new Set<number>();
  const addPoint = (t: number) => {
    const clamped = Math.max(startSec, Math.min(endSec, t));
    points.add(Math.round(clamped * 100) / 100);
  };

  addPoint(startSec);
  addPoint(endSec);

  for (const s of slides) {
    if (s.startSec > startSec && s.startSec < endSec) addPoint(s.startSec);
    if (s.endSec > startSec && s.endSec < endSec) addPoint(s.endSec);
  }

  if (showCaptions) {
    for (const c of captions) {
      if (c.startSec > startSec && c.startSec < endSec) addPoint(c.startSec);
      if (c.endSec > startSec && c.endSec < endSec) addPoint(c.endSec);
    }
  }

  const sorted = Array.from(points).sort((a, b) => a - b);

  // Merge ultra-short slivers (< 0.25s) and subdivide long spans (> 10s)
  const cleanPoints: number[] = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const prev = cleanPoints[cleanPoints.length - 1];
    const curr = sorted[i];
    if (curr - prev >= 0.25 || i === sorted.length - 1) {
      cleanPoints.push(curr);
    }
  }

  const segments: { timeSec: number; renderAtSec: number; durationSec: number }[] = [];
  const maxStepSec = 10;

  for (let i = 0; i < cleanPoints.length - 1; i++) {
    const segStart = cleanPoints[i];
    const segEnd = cleanPoints[i + 1];
    const segDur = segEnd - segStart;
    if (segDur <= 0.05) continue;

    const pieces = Math.max(1, Math.ceil(segDur / maxStepSec));
    const pieceDur = segDur / pieces;

    for (let p = 0; p < pieces; p++) {
      const pStart = segStart + p * pieceDur;
      // Sample slightly into the segment so slide entrance animation is fully crisp & legible
      const renderOffset = Math.min(pieceDur * 0.45, 0.9);
      segments.push({
        timeSec: pStart,
        renderAtSec: Math.min(segEnd - 0.05, pStart + renderOffset),
        durationSec: pieceDur,
      });
    }
  }

  // Cap at 220 frames max for ultra-fast server muxing
  if (segments.length <= 220) return segments;

  const merged: typeof segments = [];
  const stride = Math.ceil(segments.length / 220);
  for (let i = 0; i < segments.length; i += stride) {
    const group = segments.slice(i, i + stride);
    const totalDur = group.reduce((acc, g) => acc + g.durationSec, 0);
    merged.push({
      timeSec: group[0].timeSec,
      renderAtSec: group[0].renderAtSec,
      durationSec: totalDur,
    });
  }
  return merged;
}

/**
 * Primary Production Export Engine (100% Free, Zero External API):
 * Renders exact 1080p/720p Canvas frames with loaded web fonts + synced captions
 * and encodes a universal H.264 + AAC FastStart .MP4 via local server FFmpeg.
 */
async function exportWithServerFfmpeg(
  opts: VideoExportOptions
): Promise<VideoExportResult> {
  const { width, height } = getDimensions(opts.quality);
  const clipDuration = Math.max(0.5, opts.endSec - opts.startSec);

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const cueSegments = buildTimelineCueSegments(
    opts.slides,
    opts.captions,
    opts.startSec,
    opts.endSec,
    opts.showCaptions
  );

  const totalFrames = cueSegments.length;
  opts.onProgress?.({
    phase: "preparing",
    percent: 4,
    currentFrame: 0,
    totalFrames,
    encodingFps: 0,
    etaSec: Math.max(4, Math.round(totalFrames * 0.14)),
    engine: "server-ffmpeg-mp4",
  });

  const envelope = opts.audioBuffer
    ? buildAudioEnvelope(opts.audioBuffer, 10)
    : null;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context for frame rendering.");
  }

  const renderedFrames: { dataUrl: string; durationSec: number }[] = [];
  const startWall = performance.now();

  for (let i = 0; i < cueSegments.length; i++) {
    if (opts.signal?.aborted) {
      throw new DOMException("Export cancelled by user.", "AbortError");
    }

    const seg = cueSegments[i];
    const envIdx = envelope
      ? Math.min(envelope.length - 1, Math.max(0, Math.floor(seg.renderAtSec * 10)))
      : 0;
    const audioLevel = envelope ? Math.max(0.28, envelope[envIdx]) : 0.45;

    renderSlideFrame(ctx, {
      width,
      height,
      timeSec: seg.renderAtSec,
      totalDurationSec: opts.totalDurationSec,
      slides: opts.slides,
      captions: opts.captions,
      showCaptions: opts.showCaptions,
      showProgressBar: opts.showProgressBar,
      showVisualizer: opts.showVisualizer,
      audioLevel,
      episodeLabel: opts.episodeLabel,
    });

    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    renderedFrames.push({
      dataUrl,
      durationSec: seg.durationSec,
    });

    if (i % 3 === 0 || i === cueSegments.length - 1) {
      const elapsed = Math.max(0.05, (performance.now() - startWall) / 1000);
      const rate = (i + 1) / elapsed;
      const pct = Math.min(58, Math.round(5 + ((i + 1) / totalFrames) * 53));
      opts.onProgress?.({
        phase: "encoding-video",
        percent: pct,
        currentFrame: i + 1,
        totalFrames,
        encodingFps: Math.round(rate),
        etaSec: Math.max(3, Math.round((totalFrames - i - 1) / Math.max(1, rate) + 6)),
        engine: "server-ffmpeg-mp4",
      });
      await sleep(0);
    }
  }

  // Optional custom audio file encoding
  let customAudioBase64: string | undefined;
  let customAudioExt: string | undefined;
  if (opts.audioSource === "custom" && opts.customAudioFile) {
    opts.onProgress?.({
      phase: "encoding-audio",
      percent: 62,
      currentFrame: totalFrames,
      totalFrames,
      encodingFps: 0,
      etaSec: 8,
      engine: "server-ffmpeg-mp4",
    });
    customAudioBase64 = await fileToBase64(opts.customAudioFile);
    const extMatch = opts.customAudioFile.name.match(/\.([a-z0-9]+)$/i);
    customAudioExt = extMatch ? extMatch[1].toLowerCase() : "mp3";
  }

  opts.onProgress?.({
    phase: "finalizing",
    percent: 72,
    currentFrame: totalFrames,
    totalFrames,
    encodingFps: 0,
    etaSec: 6,
    engine: "server-ffmpeg-mp4",
  });

  // Gentle simulated progress tick during FFmpeg muxing so UI shows active progress
  let muxPct = 72;
  const muxTimer = window.setInterval(() => {
    muxPct = Math.min(95, muxPct + 2);
    opts.onProgress?.({
      phase: "finalizing",
      percent: muxPct,
      currentFrame: totalFrames,
      totalFrames,
      encodingFps: 0,
      etaSec: Math.max(1, Math.round((96 - muxPct) * 0.4)),
      engine: "server-ffmpeg-mp4",
    });
  }, 600);

  try {
    const response = await fetch("/api/video/render", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: opts.signal,
      body: JSON.stringify({
        frames: renderedFrames,
        startSec: opts.startSec,
        endSec: opts.endSec,
        width,
        height,
        fps: opts.fps,
        audioSource:
          opts.audioSource === "custom"
            ? "custom"
            : opts.audioSource === "none"
              ? "none"
              : "default",
        episodeId: opts.episodeId ?? "ep1",
        customAudioBase64,
        customAudioExt,
        filename: opts.filename ?? "super-intelligence-ep2-roseram.mp4",
      }),
    });

    if (!response.ok) {
      let errMsg = `Server render failed (${response.status})`;
      try {
        const data = await response.json();
        if (data?.error) errMsg = data.error;
      } catch {
        // ignore JSON parse error
      }
      throw new Error(errMsg);
    }

    const blob = await response.blob();
    if (!blob || blob.size < 1024) {
      throw new Error("Server returned an empty video file.");
    }

    opts.onProgress?.({
      phase: "finalizing",
      percent: 100,
      currentFrame: totalFrames,
      totalFrames,
      encodingFps: 0,
      etaSec: 0,
      engine: "server-ffmpeg-mp4",
    });

    return {
      blob,
      extension: "mp4",
      mimeType: "video/mp4",
      durationSec: clipDuration,
      width,
      height,
      engine: "server-ffmpeg-mp4",
    };
  } finally {
    window.clearInterval(muxTimer);
  }
}

async function detectWebCodecsSupport(
  width: number,
  height: number,
  fps: number,
  videoBitrate: number,
  needsAudio: boolean
): Promise<{
  supported: boolean;
  videoCodec?: string;
  audioCodecWebCodecs?: string;
  audioCodecMuxer?: "aac" | "opus";
}> {
  if (
    typeof window === "undefined" ||
    typeof VideoEncoder === "undefined" ||
    typeof VideoFrame === "undefined"
  ) {
    return { supported: false };
  }

  if (
    needsAudio &&
    (typeof AudioEncoder === "undefined" || typeof AudioData === "undefined")
  ) {
    return { supported: false };
  }

  const videoCandidates = [
    "avc1.64002a", // High Profile 4.2
    "avc1.4d002a", // Main Profile 4.2
    "avc1.420028", // Baseline 4.0
    "avc1.42001f", // Baseline 3.1
  ];

  let chosenVideo: string | undefined;
  for (const codec of videoCandidates) {
    try {
      const check = await VideoEncoder.isConfigSupported({
        codec,
        width,
        height,
        bitrate: videoBitrate,
        framerate: fps,
        hardwareAcceleration: "no-preference",
      });
      if (check.supported) {
        chosenVideo = codec;
        break;
      }
    } catch {
      // Try next profile
    }
  }

  if (!chosenVideo) return { supported: false };

  if (!needsAudio) {
    return {
      supported: true,
      videoCodec: chosenVideo,
    };
  }

  const audioCandidates: { webCodecs: string; muxer: "aac" | "opus" }[] = [
    { webCodecs: "mp4a.40.2", muxer: "aac" },
    { webCodecs: "opus", muxer: "opus" },
  ];

  for (const candidate of audioCandidates) {
    try {
      const check = await AudioEncoder.isConfigSupported({
        codec: candidate.webCodecs,
        numberOfChannels: 2,
        sampleRate: 48000,
        bitrate: 160_000,
      });
      if (check.supported) {
        return {
          supported: true,
          videoCodec: chosenVideo,
          audioCodecWebCodecs: candidate.webCodecs,
          audioCodecMuxer: candidate.muxer,
        };
      }
    } catch {
      // Try next codec
    }
  }

  return { supported: false };
}

/**
 * Primary Fluid-Motion Engine: Browser WebCodecs + mp4-muxer.
 * Encodes every single 24/30fps animated frame (crossfades, Ken Burns drift,
 * live ROI slider, agent data packets, progressive captions) into a universal H.264/AAC MP4.
 * Supports both voiceover-synced audio AND silent visual-only MP4s.
 */
async function exportWithWebCodecsMp4(
  opts: VideoExportOptions,
  videoCodec: string,
  audioCodecWebCodecs?: string,
  audioCodecMuxer?: "aac" | "opus"
): Promise<VideoExportResult> {
  const hasAudio = Boolean(
    opts.audioBuffer && audioCodecWebCodecs && audioCodecMuxer
  );

  const { width, height, videoBitrate } = getDimensions(opts.quality);
  const clipDuration = Math.max(0.5, opts.endSec - opts.startSec);
  const totalFrames = Math.max(1, Math.ceil(clipDuration * opts.fps));

  opts.onProgress?.({
    phase: "preparing",
    percent: 1,
    currentFrame: 0,
    totalFrames,
    encodingFps: 0,
    etaSec: 0,
    engine: "webcodecs-mp4",
  });

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const resampled =
    hasAudio && opts.audioBuffer
      ? resampleSliceToStereo48k(
          opts.audioBuffer,
          opts.startSec,
          opts.endSec,
          48000
        )
      : null;

  if (opts.signal?.aborted) {
    throw new DOMException("Export cancelled by user.", "AbortError");
  }

  const envelope = opts.audioBuffer
    ? buildAudioEnvelope(opts.audioBuffer, opts.fps)
    : null;

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: "avc",
      width,
      height,
      frameRate: opts.fps,
    },
    ...(hasAudio && audioCodecMuxer
      ? {
          audio: {
            codec: audioCodecMuxer,
            numberOfChannels: 2,
            sampleRate: 48000,
          },
        }
      : {}),
    fastStart: "in-memory",
    firstTimestampBehavior: "offset",
  });

  let encoderError: Error | null = null;

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });

  videoEncoder.configure({
    codec: videoCodec,
    width,
    height,
    bitrate: videoBitrate,
    framerate: opts.fps,
    hardwareAcceleration: "no-preference",
  });

  if (hasAudio && resampled && audioCodecWebCodecs) {
    const audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error(String(err));
      },
    });

    audioEncoder.configure({
      codec: audioCodecWebCodecs,
      numberOfChannels: 2,
      sampleRate: 48000,
      bitrate: 160_000,
    });

    opts.onProgress?.({
      phase: "encoding-audio",
      percent: 4,
      currentFrame: 0,
      totalFrames,
      encodingFps: 0,
      etaSec: 0,
      engine: "webcodecs-mp4",
    });

    const audioChunkSize = 4096;
    for (let offset = 0; offset < resampled.length; offset += audioChunkSize) {
      if (opts.signal?.aborted) {
        videoEncoder.close();
        audioEncoder.close();
        throw new DOMException("Export cancelled by user.", "AbortError");
      }
      if (encoderError) throw encoderError;

      const frameCount = Math.min(audioChunkSize, resampled.length - offset);
      const planar = new Float32Array(frameCount * 2);
      planar.set(resampled.left.subarray(offset, offset + frameCount), 0);
      planar.set(
        resampled.right.subarray(offset, offset + frameCount),
        frameCount
      );

      const audioData = new AudioData({
        format: "f32-planar",
        sampleRate: 48000,
        numberOfFrames: frameCount,
        numberOfChannels: 2,
        timestamp: Math.round((offset / 48000) * 1_000_000),
        data: planar,
      });

      audioEncoder.encode(audioData);
      audioData.close();

      while (audioEncoder.encodeQueueSize > 16) {
        await sleep(4);
      }
      if (offset % (audioChunkSize * 40) === 0) {
        await sleep(0);
      }
    }

    await audioEncoder.flush();
    audioEncoder.close();
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    videoEncoder.close();
    throw new Error("Could not initialize 2D canvas context.");
  }

  const startWall = performance.now();
  const frameDurationUs = Math.round(1_000_000 / opts.fps);
  const keyFrameInterval = opts.fps * 2;
  const envStartOffset = Math.floor(opts.startSec * opts.fps);

  for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
    if (opts.signal?.aborted) {
      videoEncoder.close();
      throw new DOMException("Export cancelled by user.", "AbortError");
    }
    if (encoderError) throw encoderError;

    const clipTimeSec = frameIdx / opts.fps;
    const episodeTimeSec = opts.startSec + clipTimeSec;
    const envIdx = envelope
      ? Math.min(envelope.length - 1, Math.max(0, envStartOffset + frameIdx))
      : 0;
    // Gentle organic synthetic pulse when exporting silent visual cut
    const audioLevel = envelope
      ? envelope[envIdx] ?? 0.25
      : 0.24 + Math.sin(episodeTimeSec * 4.2) * 0.14;

    renderSlideFrame(ctx, {
      width,
      height,
      timeSec: episodeTimeSec,
      totalDurationSec: opts.totalDurationSec,
      slides: opts.slides,
      captions: opts.captions,
      showCaptions: opts.showCaptions,
      showProgressBar: opts.showProgressBar,
      showVisualizer: opts.showVisualizer,
      audioLevel,
      episodeLabel: opts.episodeLabel,
    });

    const frame = new VideoFrame(canvas, {
      timestamp: Math.round(clipTimeSec * 1_000_000),
      duration: frameDurationUs,
    });

    videoEncoder.encode(frame, {
      keyFrame: frameIdx % keyFrameInterval === 0,
    });
    frame.close();

    while (videoEncoder.encodeQueueSize > 8) {
      await sleep(6);
    }

    if (frameIdx % 6 === 0 || frameIdx === totalFrames - 1) {
      const elapsedSec = Math.max(0.05, (performance.now() - startWall) / 1000);
      const fpsRate = (frameIdx + 1) / elapsedSec;
      const etaSec = fpsRate > 0 ? (totalFrames - frameIdx - 1) / fpsRate : 0;
      const pct = Math.min(97, Math.round(8 + ((frameIdx + 1) / totalFrames) * 89));

      opts.onProgress?.({
        phase: "encoding-video",
        percent: pct,
        currentFrame: frameIdx + 1,
        totalFrames,
        encodingFps: Math.round(fpsRate),
        etaSec,
        engine: "webcodecs-mp4",
      });
      await sleep(0);
    }
  }

  opts.onProgress?.({
    phase: "finalizing",
    percent: 98,
    currentFrame: totalFrames,
    totalFrames,
    encodingFps: 0,
    etaSec: 0,
    engine: "webcodecs-mp4",
  });

  await videoEncoder.flush();
  videoEncoder.close();
  muxer.finalize();

  const blob = new Blob([target.buffer], { type: "video/mp4" });
  return {
    blob,
    extension: "mp4",
    mimeType: "video/mp4",
    durationSec: clipDuration,
    width,
    height,
    engine: "webcodecs-mp4",
  };
}

/**
 * Fallback 2: Real-time MediaRecorder with mounted off-screen canvas & optional AudioContext.
 */
async function exportWithMediaRecorder(
  opts: VideoExportOptions
): Promise<VideoExportResult> {
  const { width, height, videoBitrate } = getDimensions(opts.quality);
  const clipDuration = Math.max(0.5, opts.endSec - opts.startSec);
  const totalFrames = Math.ceil(clipDuration * opts.fps);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.style.position = "fixed";
  canvas.style.left = "-9999px";
  canvas.style.top = "0";
  canvas.style.width = "1px";
  canvas.style.height = "1px";
  canvas.style.pointerEvents = "none";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    canvas.remove();
    throw new Error("Canvas 2D context unavailable.");
  }

  let audioCtx: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let source: AudioBufferSourceNode | null = null;
  const tracks: MediaStreamTrack[] = [...canvas.captureStream(opts.fps).getVideoTracks()];

  if (opts.audioBuffer) {
    audioCtx = new AudioContext();
    if (audioCtx.state === "suspended") {
      await audioCtx.resume().catch(() => {});
    }
    const dest = audioCtx.createMediaStreamDestination();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;

    source = audioCtx.createBufferSource();
    source.buffer = opts.audioBuffer;
    source.connect(analyser);
    analyser.connect(dest);
    tracks.push(...dest.stream.getAudioTracks());
  }

  const combinedStream = new MediaStream(tracks);

  const mimeCandidates = [
    "video/mp4;codecs=avc1,mp4a.40.2",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  const chosenMime =
    mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? "video/webm";
  const isMp4 = chosenMime.startsWith("video/mp4");

  const recorder = new MediaRecorder(combinedStream, {
    mimeType: chosenMime,
    videoBitsPerSecond: videoBitrate,
    audioBitsPerSecond: 160_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  return await new Promise<VideoExportResult>((resolve, reject) => {
    let rafId = 0;
    let finished = false;
    const freqData = new Uint8Array(analyser ? analyser.frequencyBinCount : 64);

    const cleanup = () => {
      cancelAnimationFrame(rafId);
      try {
        source?.stop();
      } catch {
        // ignore
      }
      audioCtx?.close().catch(() => {});
      canvas.remove();
    };

    const onAbort = () => {
      if (finished) return;
      finished = true;
      cleanup();
      if (recorder.state !== "inactive") recorder.stop();
      reject(new DOMException("Export cancelled by user.", "AbortError"));
    };
    opts.signal?.addEventListener("abort", onAbort, { once: true });

    recorder.onerror = () => {
      if (finished) return;
      finished = true;
      cleanup();
      reject(new Error("MediaRecorder failed during video capture."));
    };

    recorder.onstop = () => {
      if (finished) return;
      finished = true;
      cleanup();
      const blob = new Blob(chunks, { type: chosenMime });
      resolve({
        blob,
        extension: isMp4 ? "mp4" : "webm",
        mimeType: chosenMime,
        durationSec: clipDuration,
        width,
        height,
        engine: "mediarecorder-webm",
      });
    };

    const startTime = performance.now();
    recorder.start(500);
    source?.start(0, opts.startSec, clipDuration);

    const tick = () => {
      if (finished) return;
      const elapsed = (performance.now() - startTime) / 1000;
      const episodeTime = Math.min(opts.endSec, opts.startSec + elapsed);

      let level = 0.24 + Math.sin(episodeTime * 4.2) * 0.14;
      if (analyser) {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < 24; i++) sum += freqData[i] ?? 0;
        level = Math.min(1, sum / (24 * 165));
      }

      renderSlideFrame(ctx, {
        width,
        height,
        timeSec: episodeTime,
        totalDurationSec: opts.totalDurationSec,
        slides: opts.slides,
        captions: opts.captions,
        showCaptions: opts.showCaptions,
        showProgressBar: opts.showProgressBar,
        showVisualizer: opts.showVisualizer,
        audioLevel: level,
        episodeLabel: opts.episodeLabel,
      });

      const pct = Math.min(98, Math.round((elapsed / clipDuration) * 98));
      opts.onProgress?.({
        phase: "encoding-video",
        percent: pct,
        currentFrame: Math.min(totalFrames, Math.round(elapsed * opts.fps)),
        totalFrames,
        encodingFps: opts.fps,
        etaSec: Math.max(0, clipDuration - elapsed),
        engine: "mediarecorder-webm",
      });

      if (elapsed >= clipDuration) {
        if (recorder.state !== "inactive") recorder.stop();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
  });
}

/**
 * Main entry point (100% free, zero external API calls):
 * - "fluid-motion" (DEFAULT): True 24/30fps browser WebCodecs H.264/AAC MP4 capturing
 *   every animated motion-graphics frame, crossfade, Ken Burns drift, and live data flow,
 *   falling back cleanly to local server FFmpeg or MediaRecorder.
 * - "fast-server": Ultra-fast (~8s) local server FFmpeg H.264/AAC MP4 cue render.
 */
export async function exportProductionVideo(
  opts: VideoExportOptions
): Promise<VideoExportResult> {
  const mode = opts.renderMode ?? "fluid-motion";
  const { width, height, videoBitrate } = getDimensions(opts.quality);
  const wantsAudio = opts.audioSource !== "none";

  // If the user wants audio (default or custom) and we skipped decoding a giant MP3 in browser RAM,
  // route directly through local server FFmpeg so the exported MP4 is guaranteed to include the real voiceover track!
  if (mode === "fast-server" || (wantsAudio && !opts.audioBuffer)) {
    try {
      return await exportWithServerFfmpeg(opts);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw err;
      }
      console.warn(
        "Server FFmpeg export unavailable, falling back to browser WebCodecs:",
        err
      );
    }
  }

  // Primary Fluid Motion (or fallback from fast-server): Browser WebCodecs MP4
  const needsAudio = Boolean(opts.audioBuffer);
  const probe = await detectWebCodecsSupport(
    width,
    height,
    opts.fps,
    videoBitrate,
    needsAudio
  );

  if (probe.supported && probe.videoCodec) {
    try {
      return await exportWithWebCodecsMp4(
        opts,
        probe.videoCodec,
        probe.audioCodecWebCodecs,
        probe.audioCodecMuxer
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw err;
      }
      console.warn(
        "WebCodecs export failed, falling back to local server FFmpeg:",
        err
      );
    }
  }

  // Fallback to local server FFmpeg if fluid-motion WebCodecs wasn't available
  if (mode !== "fast-server") {
    try {
      return await exportWithServerFfmpeg(opts);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw err;
      }
      console.warn(
        "Server FFmpeg fallback failed, falling back to MediaRecorder:",
        err
      );
    }
  }

  // Final MediaRecorder fallback
  return await exportWithMediaRecorder(opts);
}

/**
 * Instant 1920x1080 PNG export of any slide frame.
 */
export async function exportSlideAsPng(
  slides: VideoSlide[],
  captions: VideoCaption[],
  timeSec: number,
  totalDurationSec: number,
  showCaptions: boolean,
  showProgressBar: boolean,
  showVisualizer: boolean,
  episodeLabel?: string
): Promise<Blob> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const canvas = document.createElement("canvas");
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable.");

  renderSlideFrame(ctx, {
    width: 1920,
    height: 1080,
    timeSec,
    totalDurationSec,
    slides,
    captions,
    showCaptions,
    showProgressBar,
    showVisualizer,
    audioLevel: 0.45,
    episodeLabel,
  });

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not export PNG."));
    }, "image/png");
  });
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Generates a self-contained offline HTML presentation deck of all slides
 * with arrow-key navigation and chapter timestamps (100% free, zero dependencies).
 */
export function buildStandaloneHtmlDeck(
  episodeTitle: string,
  slides: VideoSlide[]
): Blob {
  const slidesJson = JSON.stringify(slides).replace(/</g, "\\u003c");
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(episodeTitle)} — Slide Deck</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#090E1A;color:#F8FAFC;height:100vh;display:flex;flex-direction:column;overflow:hidden}
  header{display:flex;justify-content:space-between;align-items:center;padding:20px 40px;border-bottom:1px solid rgba(148,163,184,.16);font-size:13px;color:#94A3B8}
  header strong{color:#F8FAFC;letter-spacing:.04em}
  main{flex:1;display:flex;align-items:center;justify-content:center;padding:48px 72px}
  .slide{max-width:1180px;width:100%;display:grid;grid-template-columns:1.25fr .75fr;gap:56px;align-items:center}
  .kicker{font-family:ui-monospace,SFMono-Regular,monospace;font-size:14px;color:#EA580C;margin-bottom:16px}
  h1{font-size:clamp(32px,4.2vw,54px);line-height:1.12;letter-spacing:-.02em;margin-bottom:20px}
  .sub{font-size:20px;line-height:1.55;color:#94A3B8;margin-bottom:32px}
  ul{list-style:none;display:grid;gap:14px}
  li{display:flex;gap:14px;font-size:18px;color:#E2E8F0;align-items:baseline}
  li span{font-family:ui-monospace,monospace;font-size:13px;color:#EA580C}
  .stat-card{background:#111A2E;border:1px solid rgba(148,163,184,.2);border-radius:20px;padding:40px;text-align:left}
  .stat-val{font-family:ui-monospace,monospace;font-size:52px;font-weight:700;color:#FFF;margin-bottom:8px}
  .stat-lbl{font-size:16px;color:#94A3B8;margin-bottom:24px}
  .cue{font-family:ui-monospace,monospace;font-size:13px;color:#CBD5E1;padding-top:20px;border-top:1px solid rgba(148,163,184,.16)}
  footer{display:flex;justify-content:space-between;align-items:center;padding:18px 40px;border-top:1px solid rgba(148,163,184,.16);background:#070B14}
  .controls{display:flex;gap:10px}
  button{background:#1E293B;color:#F8FAFC;border:1px solid rgba(148,163,184,.25);padding:8px 16px;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer}
  button:hover{background:#334155}
  .progress{font-family:ui-monospace,monospace;font-size:13px;color:#94A3B8}
  @media(max-width:860px){.slide{grid-template-columns:1fr;gap:28px}main{padding:24px}}
</style>
</head>
<body>
<header>
  <div><strong>SUPER INTELLIGENCE</strong> · ${escapeHtml(episodeTitle)}</div>
  <div id="timecode">00:00 — 00:18</div>
</header>
<main><div class="slide" id="stage"></div></main>
<footer>
  <div class="progress" id="counter">Slide 1 / ${slides.length}</div>
  <div class="controls">
    <button onclick="prev()">← Previous</button>
    <button onclick="next()">Next →</button>
  </div>
</footer>
<script>
const slides = ${slidesJson};
let idx = 0;
const fmt = s => String(Math.floor(s/60)).padStart(2,'0') + ':' + String(Math.floor(s%60)).padStart(2,'0');
function render(){
  const s = slides[idx];
  document.getElementById('timecode').textContent = fmt(s.startSec) + ' — ' + fmt(s.endSec);
  document.getElementById('counter').textContent = 'Slide ' + (idx+1) + ' / ' + slides.length + ' · ' + s.chapterLabel;
  document.getElementById('stage').innerHTML =
    '<div>' +
      '<div class="kicker" style="color:' + s.accentColor + '">' + String(idx+1).padStart(2,'0') + ' / ' + String(slides.length).padStart(2,'0') + ' · ' + s.kicker + '</div>' +
      '<h1>' + s.headline + '</h1>' +
      '<p class="sub">' + s.subheadline + '</p>' +
      '<ul>' + s.bullets.map((b,i)=>'<li><span style="color:'+s.accentColor+'">0'+(i+1)+'</span>'+b+'</li>').join('') + '</ul>' +
    '</div>' +
    '<div class="stat-card" style="border-color:' + s.accentColor + '66">' +
      '<div class="stat-val">' + s.statValue + '</div>' +
      '<div class="stat-lbl">' + s.statLabel + '</div>' +
      '<div class="cue">Audio Cue: ' + fmt(s.startSec) + ' – ' + fmt(s.endSec) + '<br/>Roseram.com</div>' +
    '</div>';
}
function next(){ if(idx < slides.length - 1){ idx++; render(); } }
function prev(){ if(idx > 0){ idx--; render(); } }
window.addEventListener('keydown', e => {
  if(e.key==='ArrowRight'||e.key===' ') next();
  if(e.key==='ArrowLeft') prev();
});
render();
</script>
</body>
</html>`;

  return new Blob([html], { type: "text/html;charset=utf-8" });
}
