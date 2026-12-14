import { Mp3Encoder } from "@breezystack/lamejs";

export interface DecodedPcmAudio {
  samples: Int16Array;
  sampleRate: number;
  durationSec: number;
  peaks: number[];
}

export interface ChapterMarker {
  segmentId: string;
  chapter: string;
  startSec: number;
  endSec: number;
}

export interface StitchedMasterAudio {
  samples: Int16Array;
  sampleRate: number;
  durationSec: number;
  peaks: number[];
  chapterMarkers: ChapterMarker[];
}

export function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function readAscii(view: DataView, offset: number, length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += String.fromCharCode(view.getUint8(offset + i));
  }
  return out;
}

export function parseWavToPcm16(wavBytes: Uint8Array): DecodedPcmAudio {
  const view = new DataView(
    wavBytes.buffer,
    wavBytes.byteOffset,
    wavBytes.byteLength
  );

  let sampleRate = 24000;
  let numChannels = 1;
  let bitsPerSample = 16;
  let dataOffset = 0;
  let dataLength = wavBytes.byteLength;

  if (
    wavBytes.byteLength >= 44 &&
    readAscii(view, 0, 4) === "RIFF" &&
    readAscii(view, 8, 4) === "WAVE"
  ) {
    let offset = 12;
    let foundData = false;

    while (offset + 8 <= wavBytes.byteLength) {
      const chunkId = readAscii(view, offset, 4);
      const chunkSize = view.getUint32(offset + 4, true);
      const payloadStart = offset + 8;

      if (chunkId === "fmt " && payloadStart + 16 <= wavBytes.byteLength) {
        numChannels = view.getUint16(payloadStart + 2, true) || 1;
        sampleRate = view.getUint32(payloadStart + 4, true) || 24000;
        bitsPerSample = view.getUint16(payloadStart + 14, true) || 16;
      } else if (chunkId === "data") {
        dataOffset = payloadStart;
        dataLength = Math.min(chunkSize, wavBytes.byteLength - payloadStart);
        foundData = true;
        break;
      }

      // Chunks are word-aligned (even byte boundaries)
      offset = payloadStart + chunkSize + (chunkSize % 2);
    }

    if (!foundData) {
      dataOffset = 44;
      dataLength = Math.max(0, wavBytes.byteLength - 44);
    }
  }

  const bytesPerSample = Math.max(1, Math.floor(bitsPerSample / 8));
  const frameStride = bytesPerSample * numChannels;
  const totalFrames = Math.floor(dataLength / frameStride);
  const samples = new Int16Array(totalFrames);

  for (let i = 0; i < totalFrames; i++) {
    const framePos = dataOffset + i * frameStride;
    if (numChannels === 1) {
      samples[i] = view.getInt16(framePos, true);
    } else {
      let sum = 0;
      for (let ch = 0; ch < numChannels; ch++) {
        sum += view.getInt16(framePos + ch * bytesPerSample, true);
      }
      samples[i] = Math.round(sum / numChannels);
    }
  }

  const durationSec = samples.length / sampleRate;
  const peaks = extractWaveformPeaks(samples, 44);

  return { samples, sampleRate, durationSec, peaks };
}

export function extractWaveformPeaks(
  samples: Int16Array,
  barCount: number
): number[] {
  if (samples.length === 0 || barCount <= 0) {
    return Array.from({ length: Math.max(1, barCount) }, () => 0.12);
  }

  const blockSize = Math.max(1, Math.floor(samples.length / barCount));
  const rawPeaks: number[] = [];
  let globalMax = 0;

  for (let b = 0; b < barCount; b++) {
    const start = b * blockSize;
    const end = Math.min(samples.length, start + blockSize);
    let sumSq = 0;
    let peak = 0;
    const count = Math.max(1, end - start);

    // Stride for fast peak extraction on long clips
    const step = count > 2000 ? Math.floor(count / 500) : 1;
    let sampled = 0;

    for (let i = start; i < end; i += step) {
      const val = Math.abs(samples[i]) / 32768;
      if (val > peak) peak = val;
      sumSq += val * val;
      sampled++;
    }

    const rms = Math.sqrt(sumSq / Math.max(1, sampled));
    const level = rms * 0.65 + peak * 0.35;
    rawPeaks.push(level);
    if (level > globalMax) globalMax = level;
  }

  const normalizer = globalMax > 0.02 ? globalMax : 1;
  return rawPeaks.map((v) => Math.max(0.08, Math.min(1, v / normalizer)));
}

function resampleLinear(
  input: Int16Array,
  fromRate: number,
  toRate: number
): Int16Array {
  if (fromRate === toRate) return input;
  const ratio = fromRate / toRate;
  const outLength = Math.max(1, Math.round(input.length / ratio));
  const output = new Int16Array(outLength);

  for (let i = 0; i < outLength; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const s0 = input[idx] ?? 0;
    const s1 = input[Math.min(idx + 1, input.length - 1)] ?? s0;
    output[i] = Math.round(s0 + (s1 - s0) * frac);
  }
  return output;
}

export function stitchPcmSegments(
  items: {
    segmentId: string;
    chapter: string;
    samples: Int16Array;
    sampleRate: number;
  }[],
  pauseMs: number,
  normalize: boolean
): StitchedMasterAudio {
  if (items.length === 0) {
    return {
      samples: new Int16Array(0),
      sampleRate: 24000,
      durationSec: 0,
      peaks: [],
      chapterMarkers: [],
    };
  }

  const targetRate = items[0].sampleRate || 24000;
  const pauseSamples = Math.max(0, Math.round((targetRate * pauseMs) / 1000));
  const tailSamples = Math.round(targetRate * 0.15);

  const resampled = items.map((item) => ({
    ...item,
    samples: resampleLinear(item.samples, item.sampleRate, targetRate),
  }));

  let totalLength = tailSamples;
  for (let i = 0; i < resampled.length; i++) {
    totalLength += resampled[i].samples.length;
    if (i < resampled.length - 1) {
      totalLength += pauseSamples;
    }
  }

  const combined = new Int16Array(totalLength);
  const chapterMarkers: ChapterMarker[] = [];
  let cursor = 0;

  for (let i = 0; i < resampled.length; i++) {
    const seg = resampled[i];
    const startSec = cursor / targetRate;
    combined.set(seg.samples, cursor);
    cursor += seg.samples.length;
    const endSec = cursor / targetRate;

    chapterMarkers.push({
      segmentId: seg.segmentId,
      chapter: seg.chapter,
      startSec,
      endSec,
    });

    if (i < resampled.length - 1) {
      cursor += pauseSamples;
    }
  }

  if (normalize && combined.length > 0) {
    let maxAbs = 0;
    for (let i = 0; i < combined.length; i++) {
      const a = Math.abs(combined[i]);
      if (a > maxAbs) maxAbs = a;
    }

    // Target -1 dBFS (0.891 * 32767 = ~29200)
    const targetPeak = 29200;
    if (maxAbs > 100 && Math.abs(maxAbs - targetPeak) > 500) {
      const gain = Math.min(3.0, targetPeak / maxAbs);
      for (let i = 0; i < combined.length; i++) {
        const scaled = Math.round(combined[i] * gain);
        combined[i] = Math.max(-32768, Math.min(32767, scaled));
      }
    }
  }

  const durationSec = combined.length / targetRate;
  const peaks = extractWaveformPeaks(combined, 110);

  return {
    samples: combined,
    sampleRate: targetRate,
    durationSec,
    peaks,
    chapterMarkers,
  };
}

export function encodePcm16ToWav(
  samples: Int16Array,
  sampleRate: number
): Blob {
  const dataByteLength = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataByteLength, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeStr(36, "data");
  view.setUint32(40, dataByteLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    view.setInt16(offset, samples[i], true);
    offset += 2;
  }

  return new Blob([buffer], { type: "audio/wav" });
}

export async function encodePcm16ToMp3Async(
  samples: Int16Array,
  sampleRate: number,
  kbps: 128 | 192 | 256 = 192,
  onProgress?: (percent: number) => void
): Promise<Blob> {
  const encoder = new Mp3Encoder(1, sampleRate, kbps);
  const frameSize = 1152;
  const mp3Buffers: BlobPart[] = [];
  const totalSamples = samples.length;
  let processedFrames = 0;

  for (let i = 0; i < totalSamples; i += frameSize) {
    const chunk = samples.subarray(i, Math.min(i + frameSize, totalSamples));
    const encoded = encoder.encodeBuffer(chunk);
    if (encoded.length > 0) {
      mp3Buffers.push(new Uint8Array(encoded));
    }

    processedFrames++;
    if (processedFrames % 300 === 0) {
      onProgress?.(Math.min(98, Math.round((i / totalSamples) * 100)));
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  const tail = encoder.flush();
  if (tail.length > 0) {
    mp3Buffers.push(new Uint8Array(tail));
  }

  onProgress?.(100);
  return new Blob(mp3Buffers, { type: "audio/mpeg" });
}

export function formatTimecode(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function estimateSpeechSeconds(text: string): number {
  const words = countWords(text);
  // Broadcast podcast cadence ~152 words per minute
  return Math.round((words / 152) * 60);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/**
 * Downloads a server-hosted media file using authenticated same-origin fetch()
 * and triggers a local Blob save—preventing iframe navigation redirects to
 * AI Studio's auth bridge. Automatically uses 4 MiB HTTP Range chunks for large
 * Full HD 1080p files (>12 MiB) so downloads never hit Cloud Run's 32 MiB cap.
 */
export async function downloadAuthenticatedFile(
  url: string,
  filename: string,
  fallbackMime: string,
  onProgress?: (percent: number) => void
): Promise<void> {
  onProgress?.(1);

  // Probe total size & range capability first
  let headTotalBytes = 0;
  let supportsRanges = false;
  let contentType = fallbackMime;
  try {
    const headRes = await fetch(url, {
      method: "HEAD",
      credentials: "include",
    });
    if (headRes.ok) {
      headTotalBytes = Number(headRes.headers.get("content-length") || 0);
      supportsRanges =
        (headRes.headers.get("accept-ranges") || "").toLowerCase() === "bytes";
      contentType = headRes.headers.get("content-type") || fallbackMime;
    }
  } catch {
    // Fall through to single-request fetch
  }

  const CHUNK_SIZE = 4 * 1024 * 1024; // 4 MiB chunks
  if (supportsRanges && headTotalBytes > 12 * 1024 * 1024) {
    const chunks: BlobPart[] = [];
    let offset = 0;

    while (offset < headTotalBytes) {
      const end = Math.min(headTotalBytes - 1, offset + CHUNK_SIZE - 1);
      const chunkRes = await fetch(url, {
        credentials: "include",
        headers: { Range: `bytes=${offset}-${end}` },
      });
      if (!chunkRes.ok && chunkRes.status !== 206) {
        throw new Error(
          `Download chunk failed (HTTP ${chunkRes.status}). Please retry.`
        );
      }
      const buf = await chunkRes.arrayBuffer();
      if (buf.byteLength === 0) break;
      chunks.push(buf);
      offset += buf.byteLength;
      onProgress?.(
        Math.min(99, Math.round((offset / headTotalBytes) * 100))
      );
    }

    onProgress?.(100);
    const blob = new Blob(chunks, { type: contentType });
    triggerBlobDownload(blob, filename);
    return;
  }

  const res = await fetch(url, { credentials: "include" });
  if (!res.ok) {
    throw new Error(`Download failed (HTTP ${res.status}). Please retry.`);
  }

  contentType = res.headers.get("content-type") || fallbackMime;
  const totalBytes = Number(res.headers.get("content-length") || 0);

  if (!res.body) {
    const blob = await res.blob();
    onProgress?.(100);
    triggerBlobDownload(blob, filename);
    return;
  }

  const reader = res.body.getReader();
  const chunks: BlobPart[] = [];
  let received = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      received += value.byteLength;
      if (totalBytes > 0) {
        onProgress?.(Math.min(99, Math.round((received / totalBytes) * 100)));
      }
    }
  }

  onProgress?.(100);
  const blob = new Blob(chunks, { type: contentType });
  triggerBlobDownload(blob, filename);
}
