import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import {
  Search,
  Square,
  Download,
  AudioLines,
  Plus,
  X,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Film,
} from "lucide-react";
import {
  EPISODE_CATALOG,
  EpisodeId,
  STYLE_PRESETS,
  VOICE_PRESETS,
  ScriptSegment,
  VoicePreset,
} from "./data/roseramScript";
import {
  base64ToUint8Array,
  parseWavToPcm16,
  stitchPcmSegments,
  encodePcm16ToWav,
  encodePcm16ToMp3Async,
  formatTimecode,
  countWords,
  estimateSpeechSeconds,
  formatFileSize,
  triggerBlobDownload,
  downloadAuthenticatedFile,
} from "./lib/audioEngine";
import { StudioSidebar, TtsModelId } from "./components/StudioSidebar";
import { SegmentRow, CueAudioState } from "./components/SegmentRow";
import { MasterTransportDeck } from "./components/MasterTransportDeck";
import { VideoStudio, ExternalVideoAudio } from "./components/VideoStudio";
import { EpisodeNavBar } from "./components/EpisodeNavBar";
import { TrainingStudio } from "./components/TrainingStudio";
import {
  EPISODE_VIDEO_PRESETS,
  rescaleTimelineToDuration,
  VideoSlide,
  VideoCaption,
} from "./data/videoSlides";

type CueFilter = "all" | "ready" | "pending";
type PlaybackMode = "master" | "cue" | null;
type WorkspaceTab = "training" | "video" | "voiceover";

function splitRawScriptIntoSegments(rawText: string): ScriptSegment[] {
  const paragraphs = rawText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) return [];

  const grouped: string[] = [];
  let buffer = "";

  for (const p of paragraphs) {
    const candidate = buffer ? `${buffer}\n\n${p}` : p;
    if (countWords(candidate) <= 175) {
      buffer = candidate;
    } else {
      if (buffer) grouped.push(buffer);
      buffer = p;
    }
  }
  if (buffer) grouped.push(buffer);

  return grouped.map((text, idx) => {
    const firstSentence = text.split(/[.!?]/)[0]?.trim() ?? "Chapter";
    const shortTitle =
      firstSentence.length > 42
        ? `${firstSentence.slice(0, 42).trim()}…`
        : firstSentence;
    return {
      id: `custom-${Date.now()}-${idx + 1}`,
      chapter: `${String(idx + 1).padStart(2, "0")}. ${shortTitle}`,
      text,
    };
  });
}

export default function App() {
  const [workspace, setWorkspace] = useState<WorkspaceTab>(() => {
    if (typeof window !== "undefined") {
      const p = window.location.pathname.toLowerCase();
      if (p.startsWith("/training")) return "training";
      if (p.startsWith("/podcast") || p.startsWith("/video")) return "video";
      if (p.startsWith("/voiceover")) return "voiceover";
    }
    return "training";
  });
  const [trainingExportSignal, setTrainingExportSignal] = useState<number>(0);
  const initialTrainingSlug = useMemo(() => {
    if (typeof window === "undefined") return null;
    return new URLSearchParams(window.location.search).get("episode");
  }, []);
  // Default immediately to Episode 16 so the newest podcast episode is front and center
  const [activeEpisodeId, setActiveEpisodeId] = useState<EpisodeId>("ep16");

  const switchWorkspace = useCallback((next: WorkspaceTab) => {
    setWorkspace(next);
    if (typeof window !== "undefined") {
      const targetPath = next === "training" ? "/training" : "/";
      if (window.location.pathname !== targetPath) {
        window.history.replaceState({}, "", targetPath);
      }
    }
  }, []);

  const [videoSlidesByEp, setVideoSlidesByEp] = useState<
    Record<EpisodeId, VideoSlide[]>
  >({
    ep1: EPISODE_VIDEO_PRESETS.ep1.slides,
    ep2: EPISODE_VIDEO_PRESETS.ep2.slides,
    ep3: EPISODE_VIDEO_PRESETS.ep3.slides,
    ep4: EPISODE_VIDEO_PRESETS.ep4.slides,
    ep5: EPISODE_VIDEO_PRESETS.ep5.slides,
    ep6: EPISODE_VIDEO_PRESETS.ep6.slides,
    ep7: EPISODE_VIDEO_PRESETS.ep7.slides,
    ep8: EPISODE_VIDEO_PRESETS.ep8.slides,
    ep9: EPISODE_VIDEO_PRESETS.ep9.slides,
    ep10: EPISODE_VIDEO_PRESETS.ep10.slides,
    ep11: EPISODE_VIDEO_PRESETS.ep11.slides,
    ep12: EPISODE_VIDEO_PRESETS.ep12.slides,
    ep13: EPISODE_VIDEO_PRESETS.ep13.slides,
    ep14: EPISODE_VIDEO_PRESETS.ep14.slides,
    ep15: EPISODE_VIDEO_PRESETS.ep15.slides,
    ep16: EPISODE_VIDEO_PRESETS.ep16.slides,
  });
  const [videoCaptionsByEp, setVideoCaptionsByEp] = useState<
    Record<EpisodeId, VideoCaption[]>
  >({
    ep1: EPISODE_VIDEO_PRESETS.ep1.captions,
    ep2: EPISODE_VIDEO_PRESETS.ep2.captions,
    ep3: EPISODE_VIDEO_PRESETS.ep3.captions,
    ep4: EPISODE_VIDEO_PRESETS.ep4.captions,
    ep5: EPISODE_VIDEO_PRESETS.ep5.captions,
    ep6: EPISODE_VIDEO_PRESETS.ep6.captions,
    ep7: EPISODE_VIDEO_PRESETS.ep7.captions,
    ep8: EPISODE_VIDEO_PRESETS.ep8.captions,
    ep9: EPISODE_VIDEO_PRESETS.ep9.captions,
    ep10: EPISODE_VIDEO_PRESETS.ep10.captions,
    ep11: EPISODE_VIDEO_PRESETS.ep11.captions,
    ep12: EPISODE_VIDEO_PRESETS.ep12.captions,
    ep13: EPISODE_VIDEO_PRESETS.ep13.captions,
    ep14: EPISODE_VIDEO_PRESETS.ep14.captions,
    ep15: EPISODE_VIDEO_PRESETS.ep15.captions,
    ep16: EPISODE_VIDEO_PRESETS.ep16.captions,
  });
  const [externalVideoAudioByEp, setExternalVideoAudioByEp] = useState<
    Record<EpisodeId, ExternalVideoAudio | null>
  >({
    ep1: null,
    ep2: null,
    ep3: null,
    ep4: null,
    ep5: null,
    ep6: null,
    ep7: null,
    ep8: null,
    ep9: null,
    ep10: null,
    ep11: null,
    ep12: null,
    ep13: null,
    ep14: null,
    ep15: null,
    ep16: null,
  });
  const [videoExportSignal, setVideoExportSignal] = useState<number>(0);

  const initialEpisode = EPISODE_CATALOG.ep16;
  const [episodeTitle, setEpisodeTitle] = useState(initialEpisode.title);
  const [episodeSubtitle, setEpisodeSubtitle] = useState(
    initialEpisode.subtitle
  );
  const [segments, setSegments] = useState<ScriptSegment[]>(
    initialEpisode.segments
  );
  const [cueAudio, setCueAudio] = useState<Record<string, CueAudioState>>({});

  // Studio Voice & Mastering settings
  const [selectedVoice, setSelectedVoice] = useState<VoicePreset["id"]>("Charon");
  const [selectedStyleId, setSelectedStyleId] = useState<string>(
    STYLE_PRESETS[0].id
  );
  const [customStyle, setCustomStyle] = useState<string>(
    STYLE_PRESETS[0].prompt
  );
  const [model, setModel] = useState<TtsModelId>("gemini-3.8-flash-lite-tts");
  const [mp3Bitrate, setMp3Bitrate] = useState<128 | 192 | 256>(192);
  const [pauseMs, setPauseMs] = useState<number>(450);
  const [normalizeAudio, setNormalizeAudio] = useState<boolean>(true);
  const [exportFilename, setExportFilename] = useState<string>(
    initialEpisode.exportFilename
  );

  // Filter & Script Import UI
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<CueFilter>("all");
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [importDraft, setImportDraft] = useState("");
  const [importTitleDraft, setImportTitleDraft] = useState("");

  // Synthesis & Export state
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [isAuditioning, setIsAuditioning] = useState(false);
  const [isEncodingMp3, setIsEncodingMp3] = useState(false);
  const [mp3Progress, setMp3Progress] = useState(0);
  const [downloadingPrebuiltMp3Pct, setDownloadingPrebuiltMp3Pct] = useState<
    number | null
  >(null);
  const [notice, setNotice] = useState<{
    type: "info" | "success" | "error";
    text: string;
  } | null>(null);

  // Playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const batchAbortRef = useRef<AbortController | null>(null);
  const masterWavUrlRef = useRef<string | null>(null);
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>(null);
  const [playingCueId, setPlayingCueId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1.0);

  // Derived episode stats
  const totalWords = useMemo(
    () => segments.reduce((acc, seg) => acc + countWords(seg.text), 0),
    [segments]
  );

  const estimatedTotalSec = useMemo(
    () =>
      segments.reduce((acc, seg) => acc + estimateSpeechSeconds(seg.text), 0) +
      Math.max(0, segments.length - 1) * (pauseMs / 1000),
    [segments, pauseMs]
  );

  const readySegments = useMemo(
    () =>
      segments.filter(
        (seg) => cueAudio[seg.id]?.status === "ready" && cueAudio[seg.id]?.pcm
      ),
    [segments, cueAudio]
  );

  const allCuesReady =
    segments.length > 0 && readySegments.length === segments.length;

  // Live stitched master audio from all ready segments
  const stitchedMaster = useMemo(() => {
    const items = readySegments.map((seg) => ({
      segmentId: seg.id,
      chapter: seg.chapter,
      samples: cueAudio[seg.id].pcm!.samples,
      sampleRate: cueAudio[seg.id].pcm!.sampleRate,
    }));
    return stitchPcmSegments(items, pauseMs, normalizeAudio);
  }, [readySegments, cueAudio, pauseMs, normalizeAudio]);

  // Keep master WAV preview object URL in sync for instant playback
  const [masterPreviewUrl, setMasterPreviewUrl] = useState<string | null>(null);
  useEffect(() => {
    if (masterWavUrlRef.current) {
      URL.revokeObjectURL(masterWavUrlRef.current);
      masterWavUrlRef.current = null;
    }

    if (stitchedMaster.samples.length > 0) {
      const wavBlob = encodePcm16ToWav(
        stitchedMaster.samples,
        stitchedMaster.sampleRate
      );
      const url = URL.createObjectURL(wavBlob);
      masterWavUrlRef.current = url;
      setMasterPreviewUrl(url);
    } else {
      setMasterPreviewUrl(null);
    }

    return () => {
      if (masterWavUrlRef.current) {
        URL.revokeObjectURL(masterWavUrlRef.current);
        masterWavUrlRef.current = null;
      }
    };
  }, [stitchedMaster]);

  // Cleanup cue WAV URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(cueAudio).forEach((state) => {
        if (state.wavUrl) URL.revokeObjectURL(state.wavUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Wire HTMLAudioElement events
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const onTimeUpdate = () => setCurrentTime(el.currentTime);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    el.addEventListener("timeupdate", onTimeUpdate);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("ended", onEnded);

    return () => {
      el.removeEventListener("timeupdate", onTimeUpdate);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onEnded);
    };
  }, []);

  // Sync playback rate
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Determine which chapter is active during master playback
  const activeMasterMarker = useMemo(() => {
    if (playbackMode !== "master" || stitchedMaster.chapterMarkers.length === 0) {
      return null;
    }
    return (
      stitchedMaster.chapterMarkers.find(
        (m) => currentTime >= m.startSec && currentTime <= m.endSec + 0.5
      ) ?? stitchedMaster.chapterMarkers[0]
    );
  }, [playbackMode, stitchedMaster.chapterMarkers, currentTime]);

  // Core API call to synthesize one text segment
  const synthesizeSegment = useCallback(
    async (
      seg: ScriptSegment,
      signal?: AbortSignal
    ): Promise<boolean> => {
      setCueAudio((prev) => ({
        ...prev,
        [seg.id]: {
          ...prev[seg.id],
          status: "generating",
          error: undefined,
        },
      }));

      try {
        const res = await fetch("/api/tts/synthesize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal,
          body: JSON.stringify({
            text: seg.text,
            voiceName: selectedVoice,
            style: customStyle,
            model,
          }),
        });

        const payload = await res.json();
        if (!res.ok) {
          throw new Error(payload?.error || `Server error (${res.status})`);
        }

        const wavBytes = base64ToUint8Array(payload.audioBase64);
        const pcm = parseWavToPcm16(wavBytes);
        const wavBlob = new Blob([wavBytes.slice().buffer], {
          type: "audio/wav",
        });
        const wavUrl = URL.createObjectURL(wavBlob);

        setCueAudio((prev) => {
          const oldUrl = prev[seg.id]?.wavUrl;
          if (oldUrl) URL.revokeObjectURL(oldUrl);
          return {
            ...prev,
            [seg.id]: {
              status: "ready",
              pcm,
              wavUrl,
              stale: false,
              voiceUsed: selectedVoice,
            },
          };
        });

        return true;
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          setCueAudio((prev) => ({
            ...prev,
            [seg.id]: {
              ...prev[seg.id],
              status: prev[seg.id]?.pcm ? "ready" : "idle",
            },
          }));
          return false;
        }

        const message =
          err instanceof Error ? err.message : "Voice synthesis failed.";
        setCueAudio((prev) => ({
          ...prev,
          [seg.id]: {
            ...prev[seg.id],
            status: "error",
            error: message,
          },
        }));
        return false;
      }
    },
    [selectedVoice, customStyle, model]
  );

  // Batch generate all pending/stale/failed segments cleanly (2 concurrent workers)
  const handleGenerateAll = async () => {
    const queue = segments.filter((seg) => {
      const st = cueAudio[seg.id];
      return !st || st.status !== "ready" || st.stale;
    });

    const targetQueue = queue.length > 0 ? queue : segments;
    if (targetQueue.length === 0) return;

    const controller = new AbortController();
    batchAbortRef.current = controller;
    setIsBatchGenerating(true);
    setNotice({
      type: "info",
      text: `Synthesizing ${targetQueue.length} chapter cues with ${selectedVoice} voice…`,
    });

    let completed = 0;
    let failed = 0;
    let cursor = 0;
    const concurrency = 2;

    const worker = async () => {
      while (cursor < targetQueue.length && !controller.signal.aborted) {
        const currentSeg = targetQueue[cursor++];
        const ok = await synthesizeSegment(currentSeg, controller.signal);
        if (controller.signal.aborted) break;
        if (ok) completed++;
        else failed++;
      }
    };

    await Promise.all(
      Array.from({ length: Math.min(concurrency, targetQueue.length) }, () =>
        worker()
      )
    );

    setIsBatchGenerating(false);
    batchAbortRef.current = null;

    if (controller.signal.aborted) {
      setNotice({
        type: "info",
        text: `Generation paused after ${completed} cue${completed === 1 ? "" : "s"}. Completed chapters are ready to play or export.`,
      });
    } else if (failed > 0) {
      setNotice({
        type: "error",
        text: `${completed} cues synthesized, ${failed} failed. Use Retry on any highlighted cue.`,
      });
    } else {
      setNotice({
        type: "success",
        text: `All ${segments.length} chapters synthesized. Hit Play to preview or click Download .MP3 below.`,
      });
    }
  };

  const handleStopBatch = () => {
    batchAbortRef.current?.abort();
  };

  // Audition selected voice with the opening sentence of the active episode
  const handleAuditionVoice = async () => {
    setIsAuditioning(true);
    setNotice(null);
    try {
      const opening = segments[0]?.text.split("\n")[0]?.slice(0, 220);
      const sampleText =
        opening ||
        "Welcome to Episode Two of Super Intelligence by Roseram.com. Today we show you how to build, launch, and monetize real products without writing code.";
      const res = await fetch("/api/tts/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sampleText,
          voiceName: selectedVoice,
          style: customStyle,
          model,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload?.error || "Voice audition failed.");
      }

      const wavBytes = base64ToUint8Array(payload.audioBase64);
      const blob = new Blob([wavBytes.slice().buffer], { type: "audio/wav" });
      const url = URL.createObjectURL(blob);

      if (audioRef.current) {
        audioRef.current.pause();
        setPlaybackMode(null);
        setPlayingCueId(null);
        audioRef.current.src = url;
        audioRef.current.playbackRate = playbackRate;
        await audioRef.current.play();
        audioRef.current.onended = () => {
          URL.revokeObjectURL(url);
        };
      }
    } catch (err: unknown) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not audition voice right now.",
      });
    } finally {
      setIsAuditioning(false);
    }
  };

  // Playback: Master track toggle
  const handleToggleMasterPlay = async () => {
    const el = audioRef.current;
    if (!el || !masterPreviewUrl) return;

    if (playbackMode === "master" && isPlaying) {
      el.pause();
      return;
    }

    if (playbackMode !== "master" || el.src !== masterPreviewUrl) {
      el.src = masterPreviewUrl;
      el.currentTime = playbackMode === "master" ? currentTime : 0;
      el.playbackRate = playbackRate;
      setPlaybackMode("master");
      setPlayingCueId(null);
    }
    await el.play();
  };

  const handleSeekMaster = async (timeSec: number) => {
    const el = audioRef.current;
    if (!el || !masterPreviewUrl) return;
    if (playbackMode !== "master" || el.src !== masterPreviewUrl) {
      el.src = masterPreviewUrl;
      el.playbackRate = playbackRate;
      setPlaybackMode("master");
      setPlayingCueId(null);
    }
    el.currentTime = Math.max(0, Math.min(stitchedMaster.durationSec, timeSec));
    setCurrentTime(el.currentTime);
  };

  const handleSkipChapter = (direction: -1 | 1) => {
    const markers = stitchedMaster.chapterMarkers;
    if (markers.length === 0) return;

    const currentIdx = markers.findIndex(
      (m) => currentTime >= m.startSec - 0.1 && currentTime < m.endSec + 0.1
    );
    const safeIdx = currentIdx === -1 ? 0 : currentIdx;
    const nextIdx = Math.max(
      0,
      Math.min(markers.length - 1, safeIdx + direction)
    );
    handleSeekMaster(markers[nextIdx].startSec);
  };

  // Playback: Single Cue toggle
  const handleTogglePlayCue = async (segId: string) => {
    const el = audioRef.current;
    const url = cueAudio[segId]?.wavUrl;
    if (!el || !url) return;

    if (playbackMode === "cue" && playingCueId === segId && isPlaying) {
      el.pause();
      return;
    }

    if (playbackMode !== "cue" || playingCueId !== segId || el.src !== url) {
      el.src = url;
      el.currentTime = 0;
      el.playbackRate = playbackRate;
      setPlaybackMode("cue");
      setPlayingCueId(segId);
    }
    await el.play();
  };

  const handleSeekCue = async (segId: string, timeSec: number) => {
    const el = audioRef.current;
    const url = cueAudio[segId]?.wavUrl;
    if (!el || !url) return;

    if (playbackMode !== "cue" || playingCueId !== segId || el.src !== url) {
      el.src = url;
      el.playbackRate = playbackRate;
      setPlaybackMode("cue");
      setPlayingCueId(segId);
    }
    el.currentTime = timeSec;
    setCurrentTime(timeSec);
    if (!isPlaying) {
      await el.play();
    }
  };

  // Export Master MP3
  const handleDownloadMasterMp3 = async () => {
    if (stitchedMaster.samples.length === 0 || isEncodingMp3) return;
    setIsEncodingMp3(true);
    setMp3Progress(2);

    try {
      const mp3Blob = await encodePcm16ToMp3Async(
        stitchedMaster.samples,
        stitchedMaster.sampleRate,
        mp3Bitrate,
        (pct) => setMp3Progress(pct)
      );

      const fallbackName = EPISODE_CATALOG[activeEpisodeId].exportFilename;
      const safeName = (exportFilename.trim() || fallbackName).replace(
        /[^a-zA-Z0-9-_]+/g,
        "-"
      );
      triggerBlobDownload(mp3Blob, `${safeName}.mp3`);
      setNotice({
        type: "success",
        text: `Exported ${safeName}.mp3 (${formatFileSize(mp3Blob.size)} · ${formatTimecode(stitchedMaster.durationSec)} · ${mp3Bitrate} kbps).`,
      });
    } catch (err: unknown) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? `MP3 encoding failed: ${err.message}`
            : "MP3 encoding failed.",
      });
    } finally {
      setIsEncodingMp3(false);
      setMp3Progress(0);
    }
  };

  // Export Master WAV
  const handleDownloadMasterWav = () => {
    if (stitchedMaster.samples.length === 0) return;
    const wavBlob = encodePcm16ToWav(
      stitchedMaster.samples,
      stitchedMaster.sampleRate
    );
    const fallbackName = EPISODE_CATALOG[activeEpisodeId].exportFilename;
    const safeName = (exportFilename.trim() || fallbackName).replace(
      /[^a-zA-Z0-9-_]+/g,
      "-"
    );
    triggerBlobDownload(wavBlob, `${safeName}.wav`);
  };

  // Bridge: Send stitched voiceover directly to Video Studio & auto-sync all scenes
  const handleSendVoiceoverToVideoStudio = () => {
    if (stitchedMaster.samples.length === 0) return;
    const wavBlob = encodePcm16ToWav(
      stitchedMaster.samples,
      stitchedMaster.sampleRate
    );
    const fallbackName = EPISODE_CATALOG[activeEpisodeId].exportFilename;
    const safeName = (exportFilename.trim() || fallbackName).replace(
      /[^a-zA-Z0-9-_]+/g,
      "-"
    );
    const filename = `${safeName}.wav`;
    const file = new File([wavBlob], filename, { type: "audio/wav" });
    const url = URL.createObjectURL(wavBlob);

    setExternalVideoAudioByEp((prev) => {
      const oldUrl = prev[activeEpisodeId]?.url;
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      return {
        ...prev,
        [activeEpisodeId]: {
          url,
          file,
          filename,
          durationSec: stitchedMaster.durationSec,
        },
      };
    });

    const scaled = rescaleTimelineToDuration(
      videoSlidesByEp[activeEpisodeId],
      videoCaptionsByEp[activeEpisodeId],
      stitchedMaster.durationSec
    );
    setVideoSlidesByEp((prev) => ({ ...prev, [activeEpisodeId]: scaled.slides }));
    setVideoCaptionsByEp((prev) => ({
      ...prev,
      [activeEpisodeId]: scaled.captions,
    }));

    if (audioRef.current) audioRef.current.pause();
    setWorkspace("video");
  };

  // Export Single Cue MP3
  const handleDownloadCueMp3 = async (segId: string) => {
    const seg = segments.find((s) => s.id === segId);
    const pcm = cueAudio[segId]?.pcm;
    if (!seg || !pcm) return;

    const mp3Blob = await encodePcm16ToMp3Async(
      pcm.samples,
      pcm.sampleRate,
      mp3Bitrate
    );
    const slug = seg.chapter
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    triggerBlobDownload(mp3Blob, `${slug || segId}.mp3`);
  };

  // Script editing & management
  const handleUpdateSegment = (id: string, chapter: string, text: string) => {
    setSegments((prev) =>
      prev.map((s) => (s.id === id ? { ...s, chapter, text } : s))
    );
    setCueAudio((prev) => {
      if (!prev[id]?.pcm) return prev;
      return {
        ...prev,
        [id]: { ...prev[id], stale: true },
      };
    });
  };

  const handleDeleteSegment = (id: string) => {
    if (playingCueId === id && audioRef.current) {
      audioRef.current.pause();
      setPlayingCueId(null);
      setPlaybackMode(null);
    }
    setSegments((prev) => prev.filter((s) => s.id !== id));
    setCueAudio((prev) => {
      const next = { ...prev };
      if (next[id]?.wavUrl) URL.revokeObjectURL(next[id].wavUrl!);
      delete next[id];
      return next;
    });
  };

  const handleAddChapter = () => {
    const nextIdx = segments.length + 1;
    const newSeg: ScriptSegment = {
      id: `seg-${Date.now()}`,
      chapter: `${String(nextIdx).padStart(2, "0")}. New Script Chapter`,
      text: "Enter your next voiceover paragraph here.",
    };
    setSegments((prev) => [...prev, newSeg]);
    setStatusFilter("all");
    setSearchQuery("");
  };

  const handleImportCustomScript = () => {
    const parsed = splitRawScriptIntoSegments(importDraft);
    if (parsed.length === 0) return;

    if (audioRef.current) audioRef.current.pause();
    Object.values(cueAudio).forEach((s) => {
      if (s.wavUrl) URL.revokeObjectURL(s.wavUrl);
    });

    setCueAudio({});
    setSegments(parsed);
    if (importTitleDraft.trim()) {
      setEpisodeTitle(importTitleDraft.trim());
    }
    setShowImportPanel(false);
    setImportDraft("");
    setImportTitleDraft("");
    setNotice({
      type: "info",
      text: `Loaded ${parsed.length} chapters from your script. Click Generate Full MP3 when ready.`,
    });
  };

  // Switch seamlessly between Episode 01 & Episode 02 across both studios
  const handleSelectEpisode = (epId: EpisodeId) => {
    if (epId === activeEpisodeId) return;
    if (isBatchGenerating) handleStopBatch();
    if (audioRef.current) audioRef.current.pause();
    Object.values(cueAudio).forEach((s) => {
      if (s.wavUrl) URL.revokeObjectURL(s.wavUrl);
    });
    const preset = EPISODE_CATALOG[epId];
    setActiveEpisodeId(epId);
    setCueAudio({});
    setSegments(preset.segments);
    setEpisodeTitle(preset.title);
    setEpisodeSubtitle(preset.subtitle);
    setExportFilename(preset.exportFilename);
    setShowImportPanel(false);
    setSearchQuery("");
    setStatusFilter("all");
    setNotice(null);
  };

  // Video slide deck management (per active episode)
  const reindexSlides = (list: VideoSlide[]): VideoSlide[] =>
    list.map((s, idx) => ({ ...s, index: idx + 1 }));

  const handleUpdateVideoSlide = (id: string, patch: Partial<VideoSlide>) => {
    setVideoSlidesByEp((prev) => ({
      ...prev,
      [activeEpisodeId]: prev[activeEpisodeId].map((s) =>
        s.id === id ? { ...s, ...patch } : s
      ),
    }));
  };

  const handleAddVideoSlide = () => {
    setVideoSlidesByEp((prev) => {
      const list = prev[activeEpisodeId];
      const last = list[list.length - 1];
      const startSec = last ? Math.max(0, last.endSec - 10) : 0;
      const endSec = last ? last.endSec : 20;
      const updated = list.map((s, idx) =>
        idx === list.length - 1 && s.endSec - s.startSec > 12
          ? { ...s, endSec: startSec }
          : s
      );
      const nextNum = list.length + 1;
      const newSlide: VideoSlide = {
        id: `slide-${Date.now()}`,
        index: nextNum,
        startSec,
        endSec,
        chapterLabel: `${String(nextNum).padStart(2, "0")}. Custom Scene`,
        kicker: `Super Intelligence · ${EPISODE_CATALOG[activeEpisodeId].shortLabel}`,
        headline: "New Production Scene Headline",
        subheadline:
          "Edit this headline, layout style, takeaways, and animated diagram in the inspector below.",
        bullets: [
          "Key takeaway point one",
          "Key takeaway point two",
          "Start building at Roseram.com",
        ],
        statValue: "NEW",
        statLabel: "Custom Highlight",
        layout: "editorial-split",
        visualType: "hero-rings",
        accentColor: "#EA580C",
      };
      return {
        ...prev,
        [activeEpisodeId]: reindexSlides([...updated, newSlide]),
      };
    });
  };

  const handleDuplicateVideoSlide = (id: string) => {
    setVideoSlidesByEp((prev) => {
      const list = prev[activeEpisodeId];
      const idx = list.findIndex((s) => s.id === id);
      if (idx === -1) return prev;
      const target = list[idx];
      const mid = Number(((target.startSec + target.endSec) / 2).toFixed(1));
      const firstHalf = {
        ...target,
        endSec: Math.max(target.startSec + 0.5, mid),
      };
      const copy: VideoSlide = {
        ...target,
        id: `slide-${Date.now()}`,
        startSec: firstHalf.endSec,
        endSec: Math.max(firstHalf.endSec + 0.5, target.endSec),
        headline: `${target.headline} (Continued)`,
      };
      const next = [...list];
      next.splice(idx, 1, firstHalf, copy);
      return {
        ...prev,
        [activeEpisodeId]: reindexSlides(next),
      };
    });
  };

  const handleDeleteVideoSlide = (id: string) => {
    setVideoSlidesByEp((prev) => {
      const list = prev[activeEpisodeId];
      if (list.length <= 1) return prev;
      return {
        ...prev,
        [activeEpisodeId]: reindexSlides(list.filter((s) => s.id !== id)),
      };
    });
  };

  const handleResetVideoSlides = () => {
    const preset = EPISODE_VIDEO_PRESETS[activeEpisodeId];
    setVideoSlidesByEp((prev) => ({
      ...prev,
      [activeEpisodeId]: preset.slides,
    }));
    setVideoCaptionsByEp((prev) => ({
      ...prev,
      [activeEpisodeId]: preset.captions,
    }));
  };

  const handleRescaleVideoTimings = useCallback(
    (newDurationSec: number) => {
      setVideoSlidesByEp((prevSlides) => {
        const currentSlides = prevSlides[activeEpisodeId];
        const currentMax = currentSlides[currentSlides.length - 1]?.endSec || 0;
        if (currentMax <= 0 || Math.abs(currentMax - newDurationSec) < 0.35) {
          return prevSlides;
        }
        const scale = newDurationSec / currentMax;
        const scaledSlides = currentSlides.map((s, idx) => ({
          ...s,
          startSec: Number((s.startSec * scale).toFixed(2)),
          endSec:
            idx === currentSlides.length - 1
              ? Number(newDurationSec.toFixed(2))
              : Number((s.endSec * scale).toFixed(2)),
        }));
        return { ...prevSlides, [activeEpisodeId]: scaledSlides };
      });

      setVideoCaptionsByEp((prevCaps) => {
        const currentCaps = prevCaps[activeEpisodeId];
        const currentMax = currentCaps[currentCaps.length - 1]?.endSec || 0;
        if (currentMax <= 0 || Math.abs(currentMax - newDurationSec) < 0.35) {
          return prevCaps;
        }
        const scale = newDurationSec / currentMax;
        const scaledCaps = currentCaps.map((c) => ({
          ...c,
          startSec: Number((c.startSec * scale).toFixed(2)),
          endSec: Number(Math.min(newDurationSec, c.endSec * scale).toFixed(2)),
        }));
        return { ...prevCaps, [activeEpisodeId]: scaledCaps };
      });
    },
    [activeEpisodeId]
  );

  const filteredSegments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return segments.filter((seg) => {
      const st = cueAudio[seg.id]?.status ?? "idle";
      if (statusFilter === "ready" && st !== "ready") return false;
      if (statusFilter === "pending" && st === "ready") return false;
      if (q) {
        return (
          seg.chapter.toLowerCase().includes(q) ||
          seg.text.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [segments, cueAudio, statusFilter, searchQuery]);

  const activeVoiceLabel =
    VOICE_PRESETS.find((v) => v.id === selectedVoice)?.label ?? selectedVoice;

  const progressRatio =
    segments.length > 0 ? (readySegments.length / segments.length) * 100 : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB] text-[#0F172A]">
      <audio ref={audioRef} preload="auto" className="hidden" />

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-15 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="text-base sm:text-[17px] font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"
        >
          Roseram Voice Studio
        </a>

        {/* Zone 2: Cleanly Partitioned Studio & Tool Navigation */}
        <nav
          aria-label="Workspace navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => switchWorkspace("training")}
              className={`py-1 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                workspace === "training"
                  ? "text-slate-900 font-semibold border-[#C2410C]"
                  : "border-transparent hover:border-slate-300"
              }`}
            >
              Training Videos
            </button>
            <button
              type="button"
              onClick={() => switchWorkspace("video")}
              className={`py-1 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                workspace === "video"
                  ? "text-slate-900 font-semibold border-[#C2410C]"
                  : "border-transparent hover:border-slate-300"
              }`}
            >
              Podcast Video
            </button>
            <button
              type="button"
              onClick={() => switchWorkspace("voiceover")}
              className={`py-1 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                workspace === "voiceover"
                  ? "text-slate-900 font-semibold border-[#C2410C]"
                  : "border-transparent hover:border-slate-300"
              }`}
            >
              Voiceover Studio
            </button>
          </div>

          {workspace !== "training" && (
            <>
              <span className="h-4 w-px bg-slate-200 shrink-0" aria-hidden="true" />

              <div className="flex items-center gap-5 text-[13px] text-slate-500">
                {workspace === "video" ? (
                  <>
                    <button
                      type="button"
                      onClick={handleAddVideoSlide}
                      className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Add Slide
                    </button>
                    <button
                      type="button"
                      onClick={handleResetVideoSlides}
                      className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Reset Deck
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleAddChapter}
                      className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Add Chapter
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowImportPanel((v) => !v)}
                      className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Paste Script
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </nav>

        {/* Zone 3: Single Primary Action CTA */}
        <div className="flex items-center shrink-0">
          {workspace === "training" ? (
            <button
              type="button"
              onClick={() => setTrainingExportSignal((n) => n + 1)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Training .MP4</span>
            </button>
          ) : workspace === "video" ? (
            <button
              type="button"
              onClick={() => setVideoExportSignal((n) => n + 1)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Video .MP4</span>
            </button>
          ) : isBatchGenerating ? (
            <button
              type="button"
              onClick={handleStopBatch}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop Synthesis</span>
            </button>
          ) : allCuesReady ? (
            <button
              type="button"
              onClick={handleDownloadMasterMp3}
              disabled={isEncodingMp3}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {isEncodingMp3 ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span className="tabular-nums">Encoding ({mp3Progress}%)</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Episode .MP3</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGenerateAll}
              disabled={segments.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-45"
            >
              <AudioLines className="w-3.5 h-3.5" />
              <span>
                {readySegments.length > 0
                  ? `Generate Remaining (${segments.length - readySegments.length})`
                  : "Generate Full MP3"}
              </span>
            </button>
          )}
        </div>
      </header>

      {/* Mobile Workspace Switch Strip (visible only below md) */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => switchWorkspace("training")}
          className={`flex-1 py-1.5 rounded-md text-xs font-medium ${
            workspace === "training"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-700"
          }`}
        >
          Training
        </button>
        <button
          type="button"
          onClick={() => switchWorkspace("video")}
          className={`flex-1 py-1.5 rounded-md text-xs font-medium ${
            workspace === "video"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-700"
          }`}
        >
          Podcast
        </button>
        <button
          type="button"
          onClick={() => switchWorkspace("voiceover")}
          className={`flex-1 py-1.5 rounded-md text-xs font-medium ${
            workspace === "voiceover"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-700"
          }`}
        >
          Voiceover
        </button>
      </div>

      {workspace === "training" ? (
        <TrainingStudio
          initialLessonSlug={initialTrainingSlug}
          exportSignal={trainingExportSignal}
        />
      ) : workspace === "video" ? (
        <VideoStudio
          episodeId={activeEpisodeId}
          episodeTitle={episodeTitle}
          episodeLabel={EPISODE_VIDEO_PRESETS[activeEpisodeId].episodeLabel}
          exportSlug={EPISODE_CATALOG[activeEpisodeId].exportFilename}
          slides={videoSlidesByEp[activeEpisodeId]}
          captions={videoCaptionsByEp[activeEpisodeId]}
          defaultAudioUrl={
            EPISODE_VIDEO_PRESETS[activeEpisodeId].defaultAudioUrl
          }
          defaultAudioFilename={
            EPISODE_VIDEO_PRESETS[activeEpisodeId].defaultAudioFilename
          }
          defaultDurationSec={
            EPISODE_VIDEO_PRESETS[activeEpisodeId].defaultDurationSec
          }
          prebuiltVideoUrl={
            EPISODE_VIDEO_PRESETS[activeEpisodeId].prebuiltVideoUrl
          }
          prebuiltDownloadUrl={
            EPISODE_VIDEO_PRESETS[activeEpisodeId].prebuiltDownloadUrl
          }
          prebuiltFilename={
            EPISODE_VIDEO_PRESETS[activeEpisodeId].prebuiltFilename
          }
          prebuiltSummary={
            EPISODE_VIDEO_PRESETS[activeEpisodeId].prebuiltSummary
          }
          prebuiltAudioDownloadUrl={
            EPISODE_VIDEO_PRESETS[activeEpisodeId].prebuiltAudioDownloadUrl
          }
          externalAudio={externalVideoAudioByEp[activeEpisodeId]}
          exportSignal={videoExportSignal}
          onSelectEpisode={handleSelectEpisode}
          onSwitchToVoiceover={() => setWorkspace("voiceover")}
          onRescaleTimings={handleRescaleVideoTimings}
          onUpdateSlide={handleUpdateVideoSlide}
          onDuplicateSlide={handleDuplicateVideoSlide}
          onDeleteSlide={handleDeleteVideoSlide}
        />
      ) : (
        <>
          {/* Main Studio Workspace Split (1440px Desktop Baseline) */}
          <div className="flex-1 w-full max-w-[1440px] mx-auto flex flex-col lg:flex-row">
        <StudioSidebar
          selectedVoice={selectedVoice}
          onSelectVoice={(voice) => {
            setSelectedVoice(voice);
            setCueAudio((prev) => {
              const next: Record<string, CueAudioState> = {};
              for (const [k, v] of Object.entries(prev)) {
                next[k] = v.pcm ? { ...v, stale: v.voiceUsed !== voice } : v;
              }
              return next;
            });
          }}
          selectedStyleId={selectedStyleId}
          customStyle={customStyle}
          onSelectStylePreset={(id, prompt) => {
            setSelectedStyleId(id);
            setCustomStyle(prompt);
          }}
          onChangeCustomStyle={(val) => {
            setSelectedStyleId("custom");
            setCustomStyle(val);
          }}
          model={model}
          onChangeModel={setModel}
          mp3Bitrate={mp3Bitrate}
          onChangeBitrate={setMp3Bitrate}
          pauseMs={pauseMs}
          onChangePauseMs={setPauseMs}
          normalizeAudio={normalizeAudio}
          onToggleNormalize={() => setNormalizeAudio((v) => !v)}
          exportFilename={exportFilename}
          onChangeExportFilename={setExportFilename}
          isAuditioning={isAuditioning}
          onAuditionVoice={handleAuditionVoice}
          isBatchGenerating={isBatchGenerating}
        />

        {/* Right Primary Script & Mastering Viewport */}
        <main id="script-cues" className="flex-1 min-w-0 bg-white flex flex-col">
          {/* Episode Header, Clean Partitioned Episode Navigation & Tabular Summary Strip */}
          <div className="px-5 sm:px-7 py-6 border-b border-slate-200">
            <EpisodeNavBar
              activeEpisodeId={activeEpisodeId}
              onSelectEpisode={handleSelectEpisode}
              disabled={isBatchGenerating}
            />

            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 text-balance">
                  {episodeTitle}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  {episodeSubtitle}
                </p>
              </div>

              {/* Clean Tabular Stats Strip (No Pill Boxes) */}
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2 text-left xl:text-right shrink-0">
                <div>
                  <dt className="text-xs text-slate-500">Script Length</dt>
                  <dd className="text-sm font-semibold font-mono text-slate-900 tabular-nums mt-0.5">
                    {totalWords.toLocaleString()} words
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    {stitchedMaster.durationSec > 0
                      ? "Rendered Time"
                      : "Est. Runtime"}
                  </dt>
                  <dd className="text-sm font-semibold font-mono text-slate-900 tabular-nums mt-0.5">
                    {stitchedMaster.durationSec > 0
                      ? formatTimecode(stitchedMaster.durationSec)
                      : `~${formatTimecode(estimatedTotalSec)}`}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Cues Ready</dt>
                  <dd className="text-sm font-semibold font-mono text-slate-900 tabular-nums mt-0.5">
                    {readySegments.length} / {segments.length}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">MP3 Format</dt>
                  <dd className="text-sm font-semibold font-mono text-slate-900 tabular-nums mt-0.5">
                    {mp3Bitrate} kbps · 24 kHz
                  </dd>
                </div>
              </dl>
            </div>

            {/* Synthesis Progress Bar + 1-Click Send to Video Studio */}
            {(isBatchGenerating || readySegments.length > 0) && (
              <div className="mt-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 mb-1.5 tabular-nums">
                  <span>
                    {isBatchGenerating
                      ? "Synthesizing episode voiceover cues…"
                      : allCuesReady
                        ? "Full episode audio mastered and ready for MP3 download or Video Studio"
                        : `${readySegments.length} of ${segments.length} chapters rendered`}
                  </span>
                  <div className="flex items-center gap-3">
                    {readySegments.length > 0 && !isBatchGenerating && (
                      <button
                        type="button"
                        onClick={handleSendVoiceoverToVideoStudio}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
                      >
                        <Film className="w-3.5 h-3.5" />
                        <span>Send Audio to Video Studio</span>
                      </button>
                    )}
                    <span className="font-mono font-medium text-slate-800">
                      {Math.round(progressRatio)}%
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${progressRatio}%` }}
                    className={`h-full transition-all duration-300 ${
                      allCuesReady ? "bg-[#16A34A]" : "bg-[#C2410C]"
                    }`}
                  />
                </div>
              </div>
            )}

            {/* Pre-Rendered Mastered Episode MP3 Player (Instant Playback in Voiceover Studio) */}
            {!isBatchGenerating &&
              readySegments.length === 0 &&
              EPISODE_VIDEO_PRESETS[activeEpisodeId].defaultAudioUrl && (
                <div className="mt-5 rounded-lg border border-slate-200 bg-[#F8F9FB] px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900">
                      Mastered Studio Voiceover Ready:{" "}
                      <span className="font-mono font-normal text-slate-600">
                        {EPISODE_VIDEO_PRESETS[activeEpisodeId].defaultAudioFilename}
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Listen immediately below or click Generate Full MP3 to re-synthesize custom edits.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <audio
                      key={EPISODE_VIDEO_PRESETS[activeEpisodeId].defaultAudioUrl}
                      src={EPISODE_VIDEO_PRESETS[activeEpisodeId].defaultAudioUrl ?? undefined}
                      controls
                      preload="metadata"
                      className="h-9 max-w-[280px]"
                    />
                    <button
                      type="button"
                      disabled={downloadingPrebuiltMp3Pct !== null}
                      onClick={async () => {
                        const preset = EPISODE_VIDEO_PRESETS[activeEpisodeId];
                        setDownloadingPrebuiltMp3Pct(1);
                        try {
                          await downloadAuthenticatedFile(
                            preset.prebuiltAudioDownloadUrl,
                            preset.defaultAudioFilename,
                            "audio/mpeg",
                            (pct) => setDownloadingPrebuiltMp3Pct(pct)
                          );
                        } catch (err: unknown) {
                          setNotice({
                            type: "error",
                            text:
                              err instanceof Error
                                ? err.message
                                : "Could not download episode MP3.",
                          });
                        } finally {
                          setDownloadingPrebuiltMp3Pct(null);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
                    >
                      {downloadingPrebuiltMp3Pct !== null ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span className="tabular-nums">
                            Saving ({downloadingPrebuiltMp3Pct}%)
                          </span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          <span>Download .MP3</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

            {/* Status Notice Banner */}
            {notice && (
              <div
                role={notice.type === "error" ? "alert" : "status"}
                className={`mt-4 rounded-lg border px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs ${
                  notice.type === "error"
                    ? "border-red-200 bg-red-50 text-[#991B1B]"
                    : notice.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-[#166534]"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {notice.type === "error" ? (
                    <AlertCircle className="w-4 h-4 shrink-0 text-[#DC2626]" />
                  ) : notice.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-[#16A34A]" />
                  ) : (
                    <AudioLines className="w-4 h-4 shrink-0 text-[#C2410C]" />
                  )}
                  <span>{notice.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  aria-label="Dismiss message"
                  className="text-current/60 hover:text-current shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Optional Paste Script Drawer */}
          {showImportPanel && (
            <div className="px-5 sm:px-7 py-5 bg-[#F8F9FB] border-b border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-900">
                  Paste Custom Voiceover Script
                </h2>
                <button
                  type="button"
                  onClick={() => setShowImportPanel(false)}
                  className="text-xs text-slate-500 hover:text-slate-900"
                >
                  Close
                </button>
              </div>
              <input
                type="text"
                value={importTitleDraft}
                onChange={(e) => setImportTitleDraft(e.target.value)}
                placeholder="Episode or project title (optional)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
              />
              <textarea
                value={importDraft}
                onChange={(e) => setImportDraft(e.target.value)}
                rows={6}
                placeholder="Paste your full script here. Blank lines will automatically split into evenly paced voiceover chapters…"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowImportPanel(false)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportCustomScript}
                  disabled={!importDraft.trim()}
                  className="px-4 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-xs font-semibold text-white disabled:opacity-45"
                >
                  Split into Chapters
                </button>
              </div>
            </div>
          )}

          {/* Workspace Filter Toolbar */}
          <div className="px-5 sm:px-7 py-3 border-b border-slate-200 bg-[#F8F9FB]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search script chapters or keywords…"
                aria-label="Search script chapters"
                className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                {(
                  [
                    { id: "all", label: `All (${segments.length})` },
                    { id: "ready", label: `Ready (${readySegments.length})` },
                    {
                      id: "pending",
                      label: `Pending (${segments.length - readySegments.length})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums ${
                      statusFilter === tab.id
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddChapter}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Cue</span>
              </button>
            </div>
          </div>

          {/* Script Cue Rows */}
          <div className="flex-1">
            {filteredSegments.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="text-sm font-medium text-slate-900">
                  No script chapters match your current filter.
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Clear your search query or switch back to All chapters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                  }}
                  className="mt-4 px-4 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800"
                >
                  Show All Chapters
                </button>
              </div>
            ) : (
              filteredSegments.map((seg) => (
                <SegmentRow
                  key={seg.id}
                  segment={seg}
                  audioState={cueAudio[seg.id] ?? { status: "idle" }}
                  isPlayingThisCue={
                    playbackMode === "cue" &&
                    playingCueId === seg.id &&
                    isPlaying
                  }
                  cueCurrentTime={
                    playbackMode === "cue" && playingCueId === seg.id
                      ? currentTime
                      : 0
                  }
                  isActiveInMaster={
                    activeMasterMarker?.segmentId === seg.id && isPlaying
                  }
                  isBatchGenerating={isBatchGenerating}
                  canDelete={segments.length > 1}
                  onGenerate={(id) => {
                    const target = segments.find((s) => s.id === id);
                    if (target) synthesizeSegment(target);
                  }}
                  onTogglePlayCue={handleTogglePlayCue}
                  onSeekCue={handleSeekCue}
                  onDownloadCueMp3={handleDownloadCueMp3}
                  onUpdateSegment={handleUpdateSegment}
                  onDeleteSegment={handleDeleteSegment}
                />
              ))
            )}
          </div>
        </main>
      </div>

      {/* Persistent Studio Master Transport & MP3 Export Deck */}
      <MasterTransportDeck
        episodeTitle={episodeTitle}
        voiceLabel={activeVoiceLabel}
        readyCount={readySegments.length}
        totalCount={segments.length}
        isPlaying={playbackMode === "master" && isPlaying}
        currentTime={playbackMode === "master" ? currentTime : 0}
        durationSec={stitchedMaster.durationSec}
        playbackRate={playbackRate}
        peaks={stitchedMaster.peaks}
        chapterMarkers={stitchedMaster.chapterMarkers}
        activeChapterLabel={activeMasterMarker?.chapter ?? activeVoiceLabel}
        mp3Bitrate={mp3Bitrate}
        isEncodingMp3={isEncodingMp3}
        mp3Progress={mp3Progress}
        onTogglePlay={handleToggleMasterPlay}
        onSeek={handleSeekMaster}
        onSkipChapter={handleSkipChapter}
        onChangePlaybackRate={setPlaybackRate}
        onDownloadMp3={handleDownloadMasterMp3}
        onDownloadWav={handleDownloadMasterWav}
      />
        </>
      )}
    </div>
  );
}
