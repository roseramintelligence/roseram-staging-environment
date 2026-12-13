import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Download,
  FileCode2,
  ImageDown,
  Maximize2,
  Upload,
  Loader2,
  X,
  CheckCircle2,
  AlertCircle,
  Film,
  Volume2,
  VolumeX,
  Mic,
} from "lucide-react";
import type { EpisodeId } from "../data/roseramScript";
import { VideoSlide, VideoCaption } from "../data/videoSlides";
import {
  renderSlideFrame,
  findActiveSlide,
} from "../lib/videoSlideRenderer";
import {
  exportProductionVideo,
  exportSlideAsPng,
  buildStandaloneHtmlDeck,
  VideoQualityPreset,
  VideoRenderMode,
  ExportProgressInfo,
  VideoExportResult,
} from "../lib/videoExporter";
import {
  formatTimecode,
  formatFileSize,
  triggerBlobDownload,
  downloadAuthenticatedFile,
} from "../lib/audioEngine";
import { SlideInspector } from "./SlideInspector";
import { EpisodeNavBar } from "./EpisodeNavBar";

export interface ExternalVideoAudio {
  url: string;
  file: File | null;
  filename: string;
  durationSec: number;
}

interface VideoStudioProps {
  episodeId: EpisodeId;
  episodeTitle: string;
  episodeLabel: string;
  exportSlug: string;
  slides: VideoSlide[];
  captions: VideoCaption[];
  defaultAudioUrl: string | null;
  defaultAudioFilename: string;
  defaultDurationSec: number;
  prebuiltVideoUrl: string;
  prebuiltDownloadUrl: string;
  prebuiltFilename: string;
  prebuiltSummary: string;
  prebuiltAudioDownloadUrl: string;
  externalAudio: ExternalVideoAudio | null;
  exportSignal: number;
  onSelectEpisode: (ep: EpisodeId) => void;
  onSwitchToVoiceover: () => void;
  onRescaleTimings: (durationSec: number) => void;
  onUpdateSlide: (id: string, patch: Partial<VideoSlide>) => void;
  onDuplicateSlide: (id: string) => void;
  onDeleteSlide: (id: string) => void;
}

const SPEED_OPTIONS = [1.0, 1.25, 1.5, 2.0];

function extractPeaksFromAudioBuffer(
  buffer: AudioBuffer,
  bins = 180
): number[] {
  const data = buffer.getChannelData(0);
  const blockSize = Math.max(1, Math.floor(data.length / bins));
  const peaks: number[] = [];
  let maxVal = 0.01;
  for (let i = 0; i < bins; i++) {
    const start = i * blockSize;
    const end = Math.min(data.length, start + blockSize);
    let peak = 0;
    for (let j = start; j < end; j += 8) {
      const v = Math.abs(data[j]);
      if (v > peak) peak = v;
    }
    peaks.push(peak);
    if (peak > maxVal) maxVal = peak;
  }
  return peaks.map((p) => Math.max(0.08, p / maxVal));
}

export const VideoStudio: React.FC<VideoStudioProps> = ({
  episodeId,
  episodeTitle,
  episodeLabel,
  exportSlug,
  slides,
  captions,
  defaultAudioUrl,
  defaultAudioFilename,
  defaultDurationSec,
  prebuiltVideoUrl,
  prebuiltDownloadUrl,
  prebuiltFilename,
  prebuiltSummary,
  prebuiltAudioDownloadUrl,
  externalAudio,
  exportSignal,
  onSelectEpisode,
  onSwitchToVoiceover,
  onRescaleTimings,
  onUpdateSlide,
  onDuplicateSlide,
  onDeleteSlide,
}) => {
  // User-uploaded custom audio overrides per session
  const [uploadedAudio, setUploadedAudio] = useState<{
    episodeId: EpisodeId;
    url: string;
    file: File;
    filename: string;
  } | null>(null);

  const activeUpload =
    uploadedAudio && uploadedAudio.episodeId === episodeId
      ? uploadedAudio
      : null;

  const activeAudioUrl: string | null =
    activeUpload?.url ?? externalAudio?.url ?? defaultAudioUrl;
  const activeAudioFilename: string =
    activeUpload?.filename ?? externalAudio?.filename ?? defaultAudioFilename;
  const activeCustomFile: File | null =
    activeUpload?.file ?? externalAudio?.file ?? null;
  const isCustomOrExternalAudio = Boolean(activeUpload || externalAudio);

  // Decoded audio & waveform state
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [audioDurationSec, setAudioDurationSec] =
    useState<number>(defaultDurationSec);
  const [waveformPeaks, setWaveformPeaks] = useState<number[]>([]);
  const [isLoadingAudio, setIsLoadingAudio] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const exportPanelRef = useRef<HTMLDivElement | null>(null);

  // Playback & Preview state — default to native Final .MP4 Player so audio & visuals play identically to the downloadable .mp4
  const [stageMode, setStageMode] = useState<"mp4" | "editor">("mp4");
  const [downloadingFile, setDownloadingFile] = useState<{
    key: string;
    percent: number;
  } | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Broadcast overlay toggles
  const [showCaptions, setShowCaptions] = useState<boolean>(true);
  const [showProgressBar, setShowProgressBar] = useState<boolean>(true);
  const [showVisualizer, setShowVisualizer] = useState<boolean>(true);

  // Export settings & state (defaults to true Fluid Motion 24/30fps MP4)
  const [renderMode, setRenderMode] = useState<VideoRenderMode>("fluid-motion");
  const [quality, setQuality] = useState<VideoQualityPreset>("1080p");
  const [fps, setFps] = useState<24 | 30>(24);
  const [exportRange, setExportRange] = useState<"full" | "slide">("full");
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] =
    useState<ExportProgressInfo | null>(null);
  const [lastExport, setLastExport] = useState<{
    result: VideoExportResult;
    filename: string;
    url: string;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "info" | "success" | "error";
    text: string;
  } | null>(null);

  // Refs for native MP4 video player, native audio playback, virtual silent timer, and canvas
  const mp4VideoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);
  const uploadedBlobUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const virtualTimeRef = useRef<number>(0);
  const onRescaleTimingsRef = useRef(onRescaleTimings);
  onRescaleTimingsRef.current = onRescaleTimings;

  const activeSlide = useMemo(
    () => findActiveSlide(slides, currentTime),
    [slides, currentTime]
  );

  // Switch automatically to Live Scene Editor if user uploads custom audio
  useEffect(() => {
    if (isCustomOrExternalAudio) {
      setStageMode("editor");
    }
  }, [isCustomOrExternalAudio]);

  // Reset playback cleanly whenever switching episodes or audio source
  useEffect(() => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
      if (activeAudioUrl) {
        el.load();
      }
    }
    const vid = mp4VideoRef.current;
    if (vid) {
      vid.pause();
      vid.currentTime = 0;
      vid.load();
    }
    setIsPlaying(false);
    setCurrentTime(0);
    virtualTimeRef.current = 0;
    setAudioDurationSec(defaultDurationSec);
    setAudioError(null);
    setStatusMessage(null);
  }, [episodeId, activeAudioUrl, defaultDurationSec]);

  // Load waveform peaks without ever blocking native <audio> playback
  // Built-in episodes fetch lightweight precomputed peaks from /api/audio/peaks/:episodeId (<150ms)
  // avoiding 600MB+ browser decodeAudioData memory spikes on long 30-min MP3s.
  useEffect(() => {
    let cancelled = false;

    if (!activeAudioUrl) {
      setAudioBuffer(null);
      setAudioDurationSec(defaultDurationSec);
      setWaveformPeaks([]);
      setIsLoadingAudio(false);
      setAudioError(null);
      return;
    }

    setIsLoadingAudio(false);
    setAudioError(null);

    const loadPeaks = async () => {
      if (!isCustomOrExternalAudio) {
        setAudioBuffer(null);
        // Only compute waveform peaks when Live Scene Editor is active to avoid startup FFmpeg CPU spikes
        if (stageMode !== "editor") return;
        try {
          const res = await fetch(`/api/audio/peaks/${episodeId}`);
          if (!res.ok) return;
          const data = (await res.json()) as {
            durationSec?: number;
            peaks?: number[];
          };
          if (cancelled) return;
          if (Array.isArray(data.peaks) && data.peaks.length > 0) {
            setWaveformPeaks(data.peaks);
          }
          if (
            typeof data.durationSec === "number" &&
            Number.isFinite(data.durationSec) &&
            data.durationSec > 1
          ) {
            setAudioDurationSec(data.durationSec);
          }
        } catch {
          // Non-fatal: native <audio> still plays cleanly even without waveform peaks
        }
        return;
      }

      // Custom/external audio upload: decode in background to extract peaks & duration
      try {
        const res = await fetch(activeAudioUrl);
        if (!res.ok) return;
        const arrayBuf = await res.arrayBuffer();
        const decodeCtx = new AudioContext();
        const decoded = await decodeCtx.decodeAudioData(arrayBuf.slice(0));
        await decodeCtx.close();

        if (cancelled) return;
        setAudioBuffer(decoded);
        setAudioDurationSec(decoded.duration);
        setWaveformPeaks(extractPeaksFromAudioBuffer(decoded, 180));
        onRescaleTimingsRef.current(decoded.duration);
      } catch {
        // Non-fatal: native <audio> still plays cleanly
      }
    };

    loadPeaks();
    return () => {
      cancelled = true;
    };
  }, [activeAudioUrl, defaultDurationSec, episodeId, isCustomOrExternalAudio, stageMode]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      if (uploadedBlobUrlRef.current) {
        URL.revokeObjectURL(uploadedBlobUrlRef.current);
      }
      if (lastExport?.url) {
        URL.revokeObjectURL(lastExport.url);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Wire HTMLAudioElement events when audio track is present
  useEffect(() => {
    const el = audioRef.current;
    if (!el || !activeAudioUrl) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);
    const onLoadedMetadata = () => {
      if (Number.isFinite(el.duration) && el.duration > 1) {
        setAudioDurationSec(el.duration);
      }
    };
    const onTimeUpdate = () => {
      virtualTimeRef.current = el.currentTime;
      setCurrentTime(el.currentTime);
    };
    const onError = () => {
      setAudioError("Could not stream voiceover audio track.");
    };

    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("ended", onEnded);
    el.addEventListener("loadedmetadata", onLoadedMetadata);
    el.addEventListener("timeupdate", onTimeUpdate);
    el.addEventListener("error", onError);

    return () => {
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onEnded);
      el.removeEventListener("loadedmetadata", onLoadedMetadata);
      el.removeEventListener("timeupdate", onTimeUpdate);
      el.removeEventListener("error", onError);
    };
  }, [activeAudioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
    if (mp4VideoRef.current) {
      mp4VideoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
      audioRef.current.volume = 1;
    }
    if (mp4VideoRef.current) {
      mp4VideoRef.current.muted = isMuted;
      mp4VideoRef.current.volume = 1;
    }
  }, [isMuted]);

  const handleSwitchStageMode = useCallback(
    (nextMode: "mp4" | "editor") => {
      if (nextMode === stageMode) return;
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
      if (mp4VideoRef.current && !mp4VideoRef.current.paused) {
        mp4VideoRef.current.pause();
      }
      setIsPlaying(false);
      setStageMode(nextMode);
      window.setTimeout(() => {
        if (nextMode === "mp4" && mp4VideoRef.current) {
          mp4VideoRef.current.currentTime = virtualTimeRef.current;
        } else if (nextMode === "editor" && audioRef.current) {
          audioRef.current.currentTime = virtualTimeRef.current;
        }
      }, 40);
    },
    [stageMode]
  );

  // Keep latest render parameters in a ref so the 60fps playback loop never restarts or triggers React state loops
  const renderParamsRef = useRef({
    audioDurationSec,
    slides,
    captions,
    waveformPeaks,
    showCaptions,
    showProgressBar,
    showVisualizer,
    episodeLabel,
    playbackRate,
    hasAudio: Boolean(activeAudioUrl),
  });
  renderParamsRef.current = {
    audioDurationSec,
    slides,
    captions,
    waveformPeaks,
    showCaptions,
    showProgressBar,
    showVisualizer,
    episodeLabel,
    playbackRate,
    hasAudio: Boolean(activeAudioUrl),
  };

  // Static Canvas redraw whenever paused in Live Scene Editor mode
  useEffect(() => {
    if (stageMode !== "editor" || isPlaying) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    renderSlideFrame(ctx, {
      width: canvas.width,
      height: canvas.height,
      timeSec: currentTime,
      totalDurationSec: audioDurationSec,
      slides,
      captions,
      showCaptions,
      showProgressBar,
      showVisualizer,
      audioLevel: 0.24,
      episodeLabel,
    });
  }, [
    stageMode,
    isPlaying,
    currentTime,
    audioDurationSec,
    slides,
    captions,
    showCaptions,
    showProgressBar,
    showVisualizer,
    episodeLabel,
  ]);

  // Pure 60fps requestAnimationFrame Canvas loop during active playback in Live Scene Editor mode
  // Uses native <audio> output directly (never hijacked by Web Audio API) and drives
  // the broadcast spectrum visualizer cleanly from synced waveform peaks.
  useEffect(() => {
    if (stageMode !== "editor" || !isPlaying) return;
    let rafId = 0;
    let lastWall = performance.now();

    const drawFrame = (now: number) => {
      const cfg = renderParamsRef.current;
      const canvas = canvasRef.current;
      const el = audioRef.current;
      const dt = Math.min(0.1, Math.max(0, (now - lastWall) / 1000));
      lastWall = now;

      let timeSec = virtualTimeRef.current;
      let audioLevel = 0.28;
      let spectrum: number[] | undefined;

      if (cfg.hasAudio && el) {
        timeSec = el.currentTime;
        virtualTimeRef.current = timeSec;
        const peaks = cfg.waveformPeaks;
        let baseEnergy = 0.45;
        if (peaks.length > 0 && cfg.audioDurationSec > 0) {
          const idx = Math.min(
            peaks.length - 1,
            Math.max(0, Math.floor((timeSec / cfg.audioDurationSec) * peaks.length))
          );
          baseEnergy = peaks[idx] ?? 0.45;
        }
        audioLevel = Math.min(
          1,
          Math.max(0.12, baseEnergy * (0.72 + 0.28 * Math.sin(timeSec * 11.5)))
        );
        spectrum = Array.from({ length: 18 }, (_, i) => {
          const wave =
            0.55 +
            0.45 * Math.sin(timeSec * (7.5 + (i % 5) * 2.1) + i * 0.7);
          return Math.min(1, Math.max(0.1, audioLevel * wave));
        });
      } else {
        // Silent visual preview mode
        timeSec = virtualTimeRef.current + dt * cfg.playbackRate;
        if (timeSec >= cfg.audioDurationSec) {
          timeSec = cfg.audioDurationSec;
          virtualTimeRef.current = timeSec;
          setIsPlaying(false);
          setCurrentTime(timeSec);
          return;
        }
        virtualTimeRef.current = timeSec;
        audioLevel = 0.28 + Math.sin(timeSec * 4.2) * 0.16;
      }

      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          renderSlideFrame(ctx, {
            width: canvas.width,
            height: canvas.height,
            timeSec,
            totalDurationSec: cfg.audioDurationSec,
            slides: cfg.slides,
            captions: cfg.captions,
            showCaptions: cfg.showCaptions,
            showProgressBar: cfg.showProgressBar,
            showVisualizer: cfg.showVisualizer,
            audioLevel,
            spectrum,
            episodeLabel: cfg.episodeLabel,
          });
        }
      }
      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);

    let uiTimer: number | undefined;
    if (!renderParamsRef.current.hasAudio) {
      uiTimer = window.setInterval(() => {
        setCurrentTime(virtualTimeRef.current);
      }, 200);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (uiTimer !== undefined) window.clearInterval(uiTimer);
    };
  }, [stageMode, isPlaying]);

  // Native playback toggle: controls Final .MP4 <video> in 'mp4' mode, or native <audio> + <canvas> in 'editor' mode
  const handleTogglePlay = useCallback(async () => {
    if (stageMode === "mp4" && mp4VideoRef.current) {
      const vid = mp4VideoRef.current;
      setAudioError(null);
      vid.muted = isMuted;
      vid.volume = 1;
      if (vid.paused) {
        try {
          await vid.play();
        } catch (err: unknown) {
          setAudioError(
            err instanceof Error
              ? `Playback blocked: ${err.message}`
              : "Click Play on the video player to start playback."
          );
        }
      } else {
        vid.pause();
      }
      return;
    }

    if (activeAudioUrl && audioRef.current) {
      const el = audioRef.current;
      setAudioError(null);
      el.muted = isMuted;
      el.volume = 1;
      if (el.paused) {
        try {
          await el.play();
        } catch (err: unknown) {
          setAudioError(
            err instanceof Error
              ? `Audio playback blocked: ${err.message}`
              : "Click Play again to start audio playback."
          );
        }
      } else {
        el.pause();
      }
      return;
    }

    // Silent visual preview toggle
    setIsPlaying((prev) => {
      if (!prev && virtualTimeRef.current >= audioDurationSec - 0.1) {
        virtualTimeRef.current = 0;
        setCurrentTime(0);
      }
      return !prev;
    });
  }, [stageMode, activeAudioUrl, audioDurationSec, isMuted]);

  const handleSeek = useCallback(
    (timeSec: number) => {
      const clamped = Math.max(0, Math.min(audioDurationSec, timeSec));
      virtualTimeRef.current = clamped;
      if (stageMode === "mp4" && mp4VideoRef.current) {
        mp4VideoRef.current.currentTime = clamped;
      } else if (activeAudioUrl && audioRef.current) {
        audioRef.current.currentTime = clamped;
      }
      setCurrentTime(clamped);
    },
    [stageMode, activeAudioUrl, audioDurationSec]
  );

  const handleJumpSlide = useCallback(
    (dir: -1 | 1) => {
      const idx = slides.findIndex((s) => s.id === activeSlide.id);
      const safeIdx = idx === -1 ? 0 : idx;
      const nextIdx = Math.max(0, Math.min(slides.length - 1, safeIdx + dir));
      handleSeek(slides[nextIdx].startSec + 0.05);
    },
    [slides, activeSlide.id, handleSeek]
  );

  const handleFullscreen = () => {
    const el = stageContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen().catch(() => {});
    }
  };

  // Custom local audio upload
  const handleUploadAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (audioRef.current) audioRef.current.pause();
    setIsPlaying(false);
    if (uploadedBlobUrlRef.current) {
      URL.revokeObjectURL(uploadedBlobUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    uploadedBlobUrlRef.current = url;
    setUploadedAudio({
      episodeId,
      url,
      file,
      filename: file.name,
    });
    virtualTimeRef.current = 0;
    setCurrentTime(0);
    setStatusMessage({
      type: "info",
      text: `Loaded voiceover "${file.name}" and auto-synced ${slides.length} slide timestamps.`,
    });
    e.target.value = "";
  };

  // Start Production Video Export
  const handleStartExport = useCallback(async () => {
    if (isExporting) return;

    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
    setIsPlaying(false);

    exportPanelRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });

    const totalDur = audioBuffer?.duration ?? audioDurationSec;
    const startSec = exportRange === "slide" ? activeSlide.startSec : 0;
    const endSec =
      exportRange === "slide"
        ? Math.min(totalDur, activeSlide.endSec)
        : totalDur;

    const baseSlug =
      exportRange === "slide"
        ? `${exportSlug}-slide-${String(activeSlide.index).padStart(2, "0")}`
        : `${exportSlug}-${quality}`;

    const audioSourceMode: "default" | "custom" | "none" = activeCustomFile
      ? "custom"
      : activeAudioUrl
        ? "default"
        : "none";

    const controller = new AbortController();
    exportAbortRef.current = controller;
    setIsExporting(true);
    setStatusMessage(null);

    try {
      const result = await exportProductionVideo({
        audioBuffer,
        slides,
        captions,
        startSec,
        endSec,
        totalDurationSec: totalDur,
        quality,
        fps,
        renderMode,
        episodeId,
        episodeLabel,
        showCaptions,
        showProgressBar,
        showVisualizer,
        audioSource: audioSourceMode,
        customAudioFile: activeCustomFile,
        filename: `${baseSlug}.mp4`,
        signal: controller.signal,
        onProgress: (info) => setExportProgress(info),
      });

      const filename = `${baseSlug}.${result.extension}`;

      if (lastExport?.url) URL.revokeObjectURL(lastExport.url);
      const url = URL.createObjectURL(result.blob);
      setLastExport({ result, filename, url });

      triggerBlobDownload(result.blob, filename);
      setStatusMessage({
        type: "success",
        text: `Production video ready: ${filename} (${formatFileSize(result.blob.size)} · ${result.width}×${result.height} · ${formatTimecode(result.durationSec)}${audioSourceMode === "none" ? " · Silent visual cut" : ""}).`,
      });
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setStatusMessage({
          type: "info",
          text: "Video render cancelled.",
        });
      } else {
        setStatusMessage({
          type: "error",
          text:
            err instanceof Error
              ? `Video export failed: ${err.message}`
              : "Video export failed.",
        });
      }
    } finally {
      setIsExporting(false);
      setExportProgress(null);
      exportAbortRef.current = null;
    }
  }, [
    audioBuffer,
    activeCustomFile,
    activeAudioUrl,
    isExporting,
    exportRange,
    activeSlide,
    exportSlug,
    slides,
    captions,
    audioDurationSec,
    quality,
    fps,
    renderMode,
    episodeId,
    episodeLabel,
    showCaptions,
    showProgressBar,
    showVisualizer,
    lastExport?.url,
  ]);

  // Trigger export from top bar primary CTA
  const lastSignalRef = useRef(exportSignal);
  useEffect(() => {
    if (exportSignal > lastSignalRef.current) {
      lastSignalRef.current = exportSignal;
      handleStartExport();
    }
  }, [exportSignal, handleStartExport]);

  const handleCancelExport = () => {
    exportAbortRef.current?.abort();
  };

  // Instant 1080p PNG export of current frame
  const handleDownloadSlidePng = async () => {
    try {
      const pngBlob = await exportSlideAsPng(
        slides,
        captions,
        currentTime,
        audioDurationSec,
        showCaptions,
        showProgressBar,
        showVisualizer,
        episodeLabel
      );
      const slug = `${exportSlug}-slide-${String(activeSlide.index).padStart(2, "0")}.png`;
      triggerBlobDownload(pngBlob, slug);
      setStatusMessage({
        type: "success",
        text: `Downloaded 1920×1080 slide image (${slug}).`,
      });
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error ? err.message : "Could not export slide PNG.",
      });
    }
  };

  // Instant standalone offline HTML slide deck export
  const handleDownloadHtmlDeck = () => {
    const htmlBlob = buildStandaloneHtmlDeck(episodeTitle, slides);
    const filename = `${exportSlug}-slides.html`;
    triggerBlobDownload(htmlBlob, filename);
    setStatusMessage({
      type: "success",
      text: `Downloaded offline interactive slide deck (${filename}).`,
    });
  };

  // Instant authenticated Blob download for pre-rendered .MP4 / .MP3 assets (never hits auth-bridge)
  const handleDirectAssetDownload = async (
    key: string,
    url: string,
    filename: string,
    mimeType: string
  ) => {
    if (downloadingFile) return;
    setDownloadingFile({ key, percent: 1 });
    setStatusMessage(null);
    try {
      await downloadAuthenticatedFile(url, filename, mimeType, (pct) => {
        setDownloadingFile({ key, percent: pct });
      });
      setStatusMessage({
        type: "success",
        text: `Saved ${filename} to your Downloads folder.`,
      });
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : `Could not download ${filename}.`,
      });
    } finally {
      setDownloadingFile(null);
    }
  };

  // Timeline click-to-scrub handler
  const handleTimelineScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    handleSeek(ratio * audioDurationSec);
  };

  const progressPct =
    audioDurationSec > 0 ? (currentTime / audioDurationSec) * 100 : 0;

  return (
    <div className="flex-1 w-full max-w-[1440px] mx-auto flex flex-col lg:flex-row">
      <audio
        ref={audioRef}
        src={stageMode === "editor" || isCustomOrExternalAudio ? activeAudioUrl ?? undefined : undefined}
        preload={stageMode === "editor" || isCustomOrExternalAudio ? "metadata" : "none"}
        className="hidden"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4"
        onChange={handleUploadAudio}
        className="hidden"
      />

      {/* Left Studio Sidebar: Audio Source, Broadcast Toggles & Synced Scene List */}
      <aside className="w-full lg:w-[320px] xl:w-[340px] shrink-0 bg-[#F8F9FB] border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
        {/* Audio Source Summary */}
        <div className="p-5 border-b border-slate-200">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-slate-900">
              Voiceover Audio Track
            </h2>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#C2410C] hover:text-[#9A3412] whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{activeAudioUrl ? "Replace Audio" : "Upload .MP3"}</span>
            </button>
          </div>

          {activeAudioUrl ? (
            <>
              <p
                className="mt-1.5 text-xs font-mono text-slate-700 truncate"
                title={activeAudioFilename}
              >
                {activeAudioFilename}
              </p>
              <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                {isLoadingAudio
                  ? "Decoding waveform…"
                  : `${formatTimecode(audioDurationSec)} · ${slides.length} scenes · Local render`}
              </p>
            </>
          ) : (
            <div className="mt-2.5 rounded-lg border border-slate-200 bg-white p-3 space-y-2.5">
              <p className="text-xs text-slate-600 leading-relaxed">
                Previewing all {slides.length} animated scenes in silent visual
                mode (~{formatTimecode(audioDurationSec)}). Attach audio to lock
                voiceover timing:
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onSwitchToVoiceover}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Generate Episode Voiceover</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Recorded .MP3 / .WAV</span>
                </button>
              </div>
            </div>
          )}

          {audioError && (
            <p className="mt-2 text-xs text-red-700">{audioError}</p>
          )}
        </div>

        {/* Broadcast Overlay Toggles */}
        <div className="p-5 border-b border-slate-200 space-y-2.5">
          <h3 className="text-xs font-semibold text-slate-900">
            Broadcast Overlays
          </h3>
          {(
            [
              {
                label: "Progressive Word Captions",
                checked: showCaptions,
                onChange: () => setShowCaptions((v) => !v),
              },
              {
                label: "Chapter Progress Track",
                checked: showProgressBar,
                onChange: () => setShowProgressBar((v) => !v),
              },
              {
                label: "Audio-Reactive Spectrum",
                checked: showVisualizer,
                onChange: () => setShowVisualizer((v) => !v),
              },
            ] as const
          ).map((toggle) => (
            <label
              key={toggle.label}
              className="flex items-center justify-between gap-3 text-xs text-slate-700 cursor-pointer select-none"
            >
              <span>{toggle.label}</span>
              <input
                type="checkbox"
                checked={toggle.checked}
                onChange={toggle.onChange}
                className="h-4 w-4 rounded border-slate-300 accent-[#C2410C]"
              />
            </label>
          ))}
        </div>

        {/* Scrollable Scene Deck List */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900">
              Cinematic Scenes ({slides.length})
            </h3>
            <span className="text-[11px] text-slate-500 font-mono tabular-nums">
              16:9 HD
            </span>
          </div>

          <div className="divide-y divide-slate-200/80 overflow-y-auto max-h-[420px] lg:max-h-[680px]">
            {slides.map((slide) => {
              const isSelected = slide.id === activeSlide.id;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => handleSeek(slide.startSec + 0.05)}
                  className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer ${
                    isSelected ? "bg-white" : "hover:bg-white/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                    <span
                      className={
                        isSelected
                          ? "font-semibold text-[#C2410C]"
                          : "text-slate-500"
                      }
                    >
                      {String(slide.index).padStart(2, "0")} ·{" "}
                      {formatTimecode(slide.startSec)} –{" "}
                      {formatTimecode(slide.endSec)}
                    </span>
                    <span className="text-slate-400">
                      {Math.round(slide.endSec - slide.startSec)}s
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-xs leading-snug line-clamp-2 ${
                      isSelected
                        ? "font-semibold text-slate-900"
                        : "font-medium text-slate-700"
                    }`}
                  >
                    {slide.headline}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Production Viewport: Episode Switcher + Live 16:9 Cinema Stage + Timeline + Export + Inspector */}
      <main className="flex-1 min-w-0 bg-white flex flex-col">
        {/* Studio Header & Partitioned Episode Navigation */}
        <div className="px-5 sm:px-7 py-5 border-b border-slate-200">
          <EpisodeNavBar
            activeEpisodeId={episodeId}
            onSelectEpisode={onSelectEpisode}
            disabled={isExporting}
          />

          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 text-balance">
                {episodeTitle} — Broadcast Motion Deck
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                {slides.length} varied cinematic layouts · Crossfades, live app
                mockups &amp; progressive captions · 100% free local render
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-6 text-left xl:text-right shrink-0">
              <div>
                <dt className="text-xs text-slate-500">Resolution</dt>
                <dd className="text-sm font-semibold font-mono text-slate-900 tabular-nums mt-0.5">
                  {quality === "1080p" ? "1920×1080" : "1280×720"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Runtime</dt>
                <dd className="text-sm font-semibold font-mono text-slate-900 tabular-nums mt-0.5">
                  {formatTimecode(audioDurationSec)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Frame Rate</dt>
                <dd className="text-sm font-semibold font-mono text-slate-900 tabular-nums mt-0.5">
                  {fps} fps
                </dd>
              </div>
            </dl>
          </div>

          {/* Export Status / Feedback Banner */}
          {statusMessage && (
            <div
              role={statusMessage.type === "error" ? "alert" : "status"}
              className={`mt-4 rounded-lg border px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs ${
                statusMessage.type === "error"
                  ? "border-red-200 bg-red-50 text-[#991B1B]"
                  : statusMessage.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-[#166534]"
                    : "border-slate-200 bg-slate-50 text-slate-700"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {statusMessage.type === "error" ? (
                  <AlertCircle className="w-4 h-4 shrink-0 text-[#DC2626]" />
                ) : statusMessage.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#16A34A]" />
                ) : (
                  <Film className="w-4 h-4 shrink-0 text-[#C2410C]" />
                )}
                <span>{statusMessage.text}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {lastExport && statusMessage.type === "success" && (
                  <a
                    href={lastExport.url}
                    download={lastExport.filename}
                    className="font-semibold underline underline-offset-2 whitespace-nowrap"
                  >
                    Download Again
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setStatusMessage(null)}
                  aria-label="Dismiss message"
                  className="text-current/60 hover:text-current"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 16:9 Cinema Preview Monitor */}
        <div className="px-5 sm:px-7 py-5 bg-[#F8F9FB] border-b border-slate-200">
          {/* Stage Mode Switcher & Direct MP4 Download Bar */}
          <div className="w-full max-w-[960px] mx-auto mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg">
              <button
                type="button"
                onClick={() => handleSwitchStageMode("mp4")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  stageMode === "mp4"
                    ? "bg-white text-slate-900 shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Final .MP4 Player (Synced Audio + Video)
              </button>
              <button
                type="button"
                onClick={() => handleSwitchStageMode("editor")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  stageMode === "editor"
                    ? "bg-white text-slate-900 shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Live Scene Editor
              </button>
            </div>

            <button
              type="button"
              disabled={Boolean(downloadingFile)}
              onClick={() => {
                if (lastExport) {
                  triggerBlobDownload(lastExport.result.blob, lastExport.filename);
                  return;
                }
                handleDirectAssetDownload(
                  "mp4",
                  prebuiltDownloadUrl,
                  prebuiltFilename,
                  "video/mp4"
                );
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
            >
              {downloadingFile?.key === "mp4" ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span className="tabular-nums">
                    Downloading .MP4 ({downloadingFile.percent}%)
                  </span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download {lastExport ? lastExport.filename : prebuiltFilename}</span>
                </>
              )}
            </button>
          </div>

          <div
            ref={stageContainerRef}
            className="w-full max-w-[960px] mx-auto rounded-xl overflow-hidden bg-[#090E1A] border border-slate-800 shadow-sm"
          >
            <div className="relative aspect-video w-full bg-[#090E1A]">
              {stageMode === "mp4" ? (
                <video
                  key={lastExport ? lastExport.url : prebuiltVideoUrl}
                  ref={mp4VideoRef}
                  src={lastExport ? lastExport.url : prebuiltVideoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  onLoadedMetadata={(e) => {
                    const dur = e.currentTarget.duration;
                    if (Number.isFinite(dur) && dur > 1) {
                      setAudioDurationSec(dur);
                    }
                  }}
                  onTimeUpdate={(e) => {
                    const t = e.currentTarget.currentTime;
                    virtualTimeRef.current = t;
                    setCurrentTime(t);
                  }}
                  onError={() =>
                    setAudioError(
                      "Could not stream episode MP4. Try refreshing or downloading the .MP4 directly."
                    )
                  }
                  className="w-full h-full block bg-[#090E1A]"
                />
              ) : (
                <>
                  <canvas
                    ref={canvasRef}
                    width={1920}
                    height={1080}
                    onClick={handleTogglePlay}
                    className="w-full h-full block cursor-pointer"
                  />
                  {isLoadingAudio && (
                    <div className="absolute inset-0 bg-[#090E1A]/80 flex items-center justify-center">
                      <div className="flex items-center gap-2.5 text-sm text-slate-200">
                        <Loader2 className="w-4 h-4 animate-spin text-[#EA580C]" />
                        <span>Loading voiceover audio &amp; waveform…</span>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Obsidian Matte Transport Bar */}
            <div className="px-4 py-3 bg-[#0B1120] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-slate-200">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleJumpSlide(-1)}
                  aria-label="Previous scene"
                  className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  disabled={isLoadingAudio}
                  aria-label={
                    isPlaying ? "Pause video preview" : "Play video preview"
                  }
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-xs font-semibold text-white transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>
                        {activeAudioUrl ? "Play Preview" : "Play Visuals"}
                      </span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleJumpSlide(1)}
                  aria-label="Next scene"
                  className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  <SkipForward className="w-4 h-4" />
                </button>

                <span className="ml-2 text-xs font-mono tabular-nums text-slate-300">
                  {formatTimecode(currentTime)}{" "}
                  <span className="text-slate-500">/</span>{" "}
                  {formatTimecode(audioDurationSec)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-xs text-slate-400 truncate max-w-[220px]">
                  {activeSlide.chapterLabel}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    const idx = SPEED_OPTIONS.indexOf(playbackRate);
                    setPlaybackRate(
                      SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length]
                    );
                  }}
                  className="px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-mono tabular-nums text-slate-200 whitespace-nowrap"
                >
                  {playbackRate.toFixed(2).replace(/\.00$/, ".0")}x
                </button>

                {activeAudioUrl && (
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                    className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Fullscreen preview"
                  className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Synced Waveform & Proportional Chapter Timeline */}
          <div className="w-full max-w-[960px] mx-auto mt-4">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-1.5 tabular-nums">
              <span>TIMELINE SCRUBBER · CLICK ANYWHERE TO SEEK</span>
              <span>
                Scene {activeSlide.index} of {slides.length} ·{" "}
                {activeSlide.chapterLabel}
              </span>
            </div>

            <div
              role="slider"
              aria-label="Video timeline scrubber"
              aria-valuemin={0}
              aria-valuemax={Math.round(audioDurationSec)}
              aria-valuenow={Math.round(currentTime)}
              tabIndex={0}
              onClick={handleTimelineScrub}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") handleSeek(currentTime + 5);
                if (e.key === "ArrowLeft") handleSeek(currentTime - 5);
                if (e.key === " ") {
                  e.preventDefault();
                  handleTogglePlay();
                }
              }}
              className="relative rounded-lg border border-slate-200 bg-white p-2 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2410C]"
            >
              {/* Proportional Scene Blocks */}
              <div className="relative h-6 flex gap-0.5 mb-1.5">
                {slides.map((s) => {
                  const widthPct =
                    audioDurationSec > 0
                      ? ((s.endSec - s.startSec) / audioDurationSec) * 100
                      : 100 / slides.length;
                  const isCurrent = s.id === activeSlide.id;
                  return (
                    <div
                      key={s.id}
                      title={`${s.chapterLabel} (${formatTimecode(s.startSec)} – ${formatTimecode(s.endSec)})`}
                      style={{ width: `${Math.max(1.5, widthPct)}%` }}
                      className={`h-full rounded-sm px-1.5 flex items-center overflow-hidden text-[10px] font-mono tabular-nums transition-colors ${
                        isCurrent
                          ? "bg-[#0F172A] text-white font-semibold"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      <span className="truncate">
                        {String(s.index).padStart(2, "0")}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Real Decoded Waveform (or clean timing guide in silent mode) */}
              <div className="relative h-10 flex items-center gap-[1px]">
                {(waveformPeaks.length > 0
                  ? waveformPeaks
                  : Array.from(
                      { length: 120 },
                      (_, idx) => 0.18 + Math.abs(Math.sin(idx * 0.28)) * 0.28
                    )
                ).map((peak, i, arr) => {
                  const barPct = (i / arr.length) * 100;
                  const played = barPct <= progressPct;
                  return (
                    <div
                      key={i}
                      style={{ height: `${Math.max(12, peak * 100)}%` }}
                      className={`flex-1 rounded-full ${
                        played ? "bg-[#C2410C]" : "bg-slate-300"
                      }`}
                    />
                  );
                })}

                {/* Playhead Needle */}
                <div
                  style={{ left: `${Math.min(100, Math.max(0, progressPct))}%` }}
                  className="absolute top-0 bottom-0 w-0.5 bg-slate-900 pointer-events-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Production Video Render & Download Bar */}
        <div
          ref={exportPanelRef}
          className="px-5 sm:px-7 py-5 bg-white border-b border-slate-200"
        >
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Render Mode Switch: Fluid Motion 24/30fps vs Fast Server FFmpeg */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: "fluid-motion", label: "Fluid Motion .MP4" },
                    { id: "fast-server", label: "Fast Server (~8s)" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={isExporting}
                    onClick={() => setRenderMode(m.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      renderMode === m.id
                        ? "bg-white text-slate-900 shadow-xs font-semibold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Resolution Switch */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: "1080p", label: "1080p HD" },
                    { id: "720p", label: "720p" },
                  ] as const
                ).map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    disabled={isExporting}
                    onClick={() => setQuality(q.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      quality === q.id
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>

              {/* FPS Switch */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {([24, 30] as const).map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    disabled={isExporting}
                    onClick={() => setFps(rate)}
                    className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap tabular-nums cursor-pointer ${
                      fps === rate
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {rate} fps
                  </button>
                ))}
              </div>

              {/* Clip Range Switch */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    {
                      id: "full",
                      label: `Full Episode (${formatTimecode(audioDurationSec)})`,
                    },
                    {
                      id: "slide",
                      label: `Active Scene (${Math.round(activeSlide.endSec - activeSlide.startSec)}s)`,
                    },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    disabled={isExporting}
                    onClick={() => setExportRange(r.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums cursor-pointer ${
                      exportRange === r.id
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Download / Render Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadHtmlDeck}
                disabled={isExporting}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap disabled:opacity-50 cursor-pointer"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>Deck .HTML</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadSlidePng}
                disabled={isExporting}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap disabled:opacity-50 cursor-pointer"
              >
                <ImageDown className="w-3.5 h-3.5" />
                <span>Frame .PNG</span>
              </button>

              {isExporting ? (
                <button
                  type="button"
                  onClick={handleCancelExport}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel Render</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStartExport}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>
                    {exportRange === "full"
                      ? "Render Full Video (.MP4)"
                      : "Render Scene Clip (.MP4)"}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Live Rendering Progress Bar (only visible during active render) */}
          {isExporting && exportProgress && (
            <div className="mt-4 pt-4 border-t border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 mb-2 tabular-nums">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C2410C]" />
                  <span className="font-medium">
                    {exportProgress.phase === "preparing"
                      ? "Preparing motion-graphics render pipeline…"
                      : exportProgress.phase === "encoding-audio"
                        ? "Encoding 48 kHz stereo voiceover audio track…"
                        : exportProgress.phase === "finalizing"
                          ? "Finalizing H.264 MP4 container with FastStart…"
                          : exportProgress.engine === "webcodecs-mp4"
                            ? `Encoding fluid motion frame ${exportProgress.currentFrame.toLocaleString()} / ${exportProgress.totalFrames.toLocaleString()} (${exportProgress.encodingFps} fps)`
                            : `Rendering cue frame ${exportProgress.currentFrame.toLocaleString()} / ${exportProgress.totalFrames.toLocaleString()}`}
                  </span>
                </div>
                <span className="font-mono text-slate-600">
                  {exportProgress.percent}%
                  {exportProgress.etaSec > 1
                    ? ` · ~${Math.ceil(exportProgress.etaSec)}s remaining`
                    : ""}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  style={{ width: `${exportProgress.percent}%` }}
                  className="h-full bg-[#C2410C] transition-all duration-150"
                />
              </div>
            </div>
          )}

          {/* Pre-Rendered Ready-to-Download Production .MP4 (Always available immediately!) */}
          {!isExporting && !lastExport && (
            <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <video
                  key={prebuiltVideoUrl}
                  src={prebuiltVideoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-48 sm:w-56 aspect-video rounded-lg bg-[#090E1A] border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    Ready-to-Download Master: {prebuiltFilename}
                  </p>
                  <p className="mt-1 text-xs font-mono text-slate-500 tabular-nums">
                    {prebuiltSummary}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Pre-rendered with all animated layouts, studio voiceover &amp; captions — download instantly or edit scenes and re-render above.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={Boolean(downloadingFile)}
                  onClick={() =>
                    handleDirectAssetDownload(
                      "mp3",
                      prebuiltAudioDownloadUrl,
                      defaultAudioFilename,
                      "audio/mpeg"
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-xs font-semibold text-slate-700 whitespace-nowrap cursor-pointer"
                >
                  {downloadingFile?.key === "mp3" ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span className="tabular-nums">
                        Saving .MP3 ({downloadingFile.percent}%)
                      </span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>Voiceover .MP3</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={Boolean(downloadingFile)}
                  onClick={() =>
                    handleDirectAssetDownload(
                      "mp4",
                      prebuiltDownloadUrl,
                      prebuiltFilename,
                      "video/mp4"
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
                >
                  {downloadingFile?.key === "mp4" ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span className="tabular-nums">
                        Downloading ({downloadingFile.percent}%)
                      </span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>Download {prebuiltFilename}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Completed Custom Rendered Video Preview & Direct Download Panel */}
          {!isExporting && lastExport && (
            <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <video
                  src={lastExport.url}
                  controls
                  playsInline
                  className="w-48 sm:w-56 aspect-video rounded-lg bg-[#090E1A] border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {lastExport.filename}
                  </p>
                  <p className="mt-1 text-xs font-mono text-slate-500 tabular-nums">
                    {lastExport.result.width}×{lastExport.result.height} ·{" "}
                    {formatTimecode(lastExport.result.durationSec)} ·{" "}
                    {formatFileSize(lastExport.result.blob.size)} ·{" "}
                    {lastExport.result.engine === "webcodecs-mp4"
                      ? `Fluid ${fps}fps H.264`
                      : "Server H.264"}
                  </p>
                </div>
              </div>

              <a
                href={lastExport.url}
                download={lastExport.filename}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save {lastExport.filename}</span>
              </a>
            </div>
          )}
        </div>

        {/* Active Scene Live Editor */}
        <SlideInspector
          slide={activeSlide}
          canDelete={slides.length > 1}
          onUpdateSlide={(id, patch) => {
            setStageMode("editor");
            onUpdateSlide(id, patch);
          }}
          onDuplicateSlide={(id) => {
            setStageMode("editor");
            onDuplicateSlide(id);
          }}
          onDeleteSlide={(id) => {
            setStageMode("editor");
            onDeleteSlide(id);
          }}
          onDownloadPng={handleDownloadSlidePng}
        />
      </main>
    </div>
  );
};
