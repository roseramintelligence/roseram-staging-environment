import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import {
  Play,
  Pause,
  Download,
  AudioLines,
  Film,
  CheckCircle2,
  Search,
  Copy,
  Check,
  Loader2,
  RotateCcw,
  Volume2,
  Subtitles,
  AlertTriangle,
  Sparkles,
  ExternalLink,
  Palette,
  Youtube,
  Trash2,
  Clock,
  HardDrive,
} from "lucide-react";
import {
  ROSERAM_TRAINING_LESSONS,
  TRAINING_CHAPTERS,
  TrainingChapterId,
  TrainingLesson,
} from "../data/roseramTrainingCatalog";

interface VoicePreset {
  id: "Charon" | "Fenrir" | "Puck" | "Kore" | "Zephyr";
  label: string;
  tone: string;
  bestFor: string;
}

const VOICE_PRESETS: VoicePreset[] = [
  {
    id: "Charon",
    label: "Charon",
    tone: "Deep, grounded baritone",
    bestFor: "Keynote narration & technical training",
  },
  {
    id: "Fenrir",
    label: "Fenrir",
    tone: "Crisp, decisive tenor",
    bestFor: "High-energy walkthroughs & demos",
  },
  {
    id: "Kore",
    label: "Kore",
    tone: "Warm, articulate alto",
    bestFor: "Editorial explainers & tutorials",
  },
  {
    id: "Zephyr",
    label: "Zephyr",
    tone: "Bright, conversational mezzo",
    bestFor: "Modern builder coaching",
  },
  {
    id: "Puck",
    label: "Puck",
    tone: "Dynamic, expressive mid-range",
    bestFor: "Engaging step-by-step guidance",
  },
];
import {
  renderTrainingFrame,
  buildTrainingCaptionsFromScript,
  scaleTrainingScenesToDuration,
  TRAINING_VISUAL_THEMES,
  TrainingVisualThemeId,
} from "../lib/trainingVideoRenderer";
import {
  base64ToUint8Array,
  parseWavToPcm16,
  stitchPcmSegments,
  encodePcm16ToWav,
  downloadAuthenticatedFile,
  triggerBlobDownload,
  formatTimecode,
  formatFileSize,
} from "../lib/audioEngine";

type StageMode = "deep-dive" | "master" | "live" | "audit";
type ChapterFilter = "all" | TrainingChapterId;

const THEME_LIST = Object.values(TRAINING_VISUAL_THEMES);
const YT_STORAGE_KEY = "roseram-training-youtube-embeds-v1";

interface YouTubeEmbedRecord {
  videoId: string;
  url: string;
  updatedAt: string;
}

interface LocalDeepDiveFile {
  slug: string;
  filename: string;
  sizeBytes: number;
  durationSec: number;
  createdAt: string;
  downloadUrl: string;
  streamUrl: string;
}

interface DeepDiveJobStatus {
  slug: string;
  episodeNumber: number;
  lessonTitle: string;
  status: "idle" | "scripting" | "synthesizing" | "rendering" | "done" | "error";
  phaseLabel: string;
  progressPct: number;
  error?: string;
  durationSec?: number;
  sizeBytes?: number;
  updatedAt: string;
}

interface CustomRenderState {
  audioUrl?: string;
  audioBase64?: string;
  audioExt?: "wav" | "mp3";
  audioDurationSec?: number;
  voiceUsed?: string;
  renderedVideoUrl?: string;
  renderedVideoFilename?: string;
  renderedVideoSizeBytes?: number;
}

function splitScriptIntoTtsChunks(text: string, maxWords = 105): string[] {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  let buf = "";
  const wc = (s: string) => s.split(/\s+/).filter(Boolean).length;
  for (const p of paragraphs) {
    const cand = buf ? `${buf} ${p}` : p;
    if (wc(cand) <= maxWords) {
      buf = cand;
    } else {
      if (buf) chunks.push(buf);
      if (wc(p) <= maxWords) {
        buf = p;
      } else {
        const sents = p.split(/(?<=[.!?])\s+/);
        let sb = "";
        for (const s of sents) {
          const sc = sb ? `${sb} ${s}` : s;
          if (wc(sc) <= maxWords) sb = sc;
          else {
            if (sb) chunks.push(sb);
            sb = s;
          }
        }
        buf = sb;
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const str = String(reader.result || "");
      resolve(str.replace(/^data:[^;]+;base64,/, ""));
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export interface TrainingStudioProps {
  initialLessonSlug?: string | null;
  exportSignal?: number;
}

export const TrainingStudio: React.FC<TrainingStudioProps> = ({
  initialLessonSlug,
  exportSignal = 0,
}) => {
  const initialLesson = useMemo(() => {
    if (initialLessonSlug) {
      const found = ROSERAM_TRAINING_LESSONS.find(
        (l) => l.id === initialLessonSlug
      );
      if (found) return found;
    }
    return ROSERAM_TRAINING_LESSONS[0];
  }, [initialLessonSlug]);

  // Default to "all" so Episodes 24-25 are visible right away
  const [chapterFilter, setChapterFilter] = useState<ChapterFilter>("all");
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    initialLesson.id
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [stageMode, setStageMode] = useState<StageMode>(
    initialLesson.prebuiltReady ? "master" : "deep-dive"
  );

  // Per-lesson editable script, visual theme override & custom synthesized/rendered outputs
  const [scriptsByLesson, setScriptsByLesson] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        ROSERAM_TRAINING_LESSONS.map((l) => [l.id, l.upgradedScript])
      )
  );
  const [themeByLesson, setThemeByLesson] = useState<
    Record<string, TrainingVisualThemeId>
  >(() =>
    Object.fromEntries(ROSERAM_TRAINING_LESSONS.map((l) => [l.id, l.themeId]))
  );
  const [customByLesson, setCustomByLesson] = useState<
    Record<string, CustomRenderState>
  >({});

  // Voice & Canvas controls
  const [selectedVoice, setSelectedVoice] = useState<VoicePreset["id"]>(
    initialLesson.voiceId
  );
  const [showCaptions, setShowCaptions] = useState(true);
  const [showHud, setShowHud] = useState(true);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Live Canvas playback state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const liveAudioRef = useRef<HTMLAudioElement | null>(null);
  const [livePlaying, setLivePlaying] = useState(false);
  const [liveTimeSec, setLiveTimeSec] = useState(0);

  // Async action states
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthProgressText, setSynthProgressText] = useState("");
  const [isRenderingMp4, setIsRenderingMp4] = useState(false);
  const [downloadingMp4Pct, setDownloadingMp4Pct] = useState<number | null>(
    null
  );
  const [downloadingMp3Pct, setDownloadingMp3Pct] = useState<number | null>(
    null
  );
  const [downloading1HrPct, setDownloading1HrPct] = useState<number | null>(
    null
  );
  const [notice, setNotice] = useState<{
    type: "info" | "success" | "error";
    text: string;
  } | null>(null);
  const [videoPlaybackError, setVideoPlaybackError] = useState<string | null>(
    null
  );
  const [videoReloadNonce, setVideoReloadNonce] = useState(0);

  // 1-Hour Deep-Dive Studio & YouTube Embed state
  const [localDeepDives, setLocalDeepDives] = useState<LocalDeepDiveFile[]>([]);
  const [youtubeEmbeds, setYoutubeEmbeds] = useState<
    Record<string, YouTubeEmbedRecord>
  >(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem(YT_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [deepDiveJob, setDeepDiveJob] = useState<DeepDiveJobStatus | null>(null);
  const [youtubeUrlInput, setYoutubeUrlInput] = useState("");
  const [isSavingYoutube, setIsSavingYoutube] = useState(false);
  const [isClearingLocal, setIsClearingLocal] = useState(false);

  const initialAutoSwitchedRef = useRef(false);

  const syncDeepDiveStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/training/deep-dive/status");
      if (!res.ok) return;
      const data = await res.json();
      const files: LocalDeepDiveFile[] = Array.isArray(data.localFiles)
        ? data.localFiles
        : [];
      setLocalDeepDives(files);

      let mergedEmbeds: Record<string, YouTubeEmbedRecord> = {};
      if (data.youtubeEmbeds && typeof data.youtubeEmbeds === "object") {
        setYoutubeEmbeds((prev) => {
          mergedEmbeds = { ...prev, ...data.youtubeEmbeds };
          try {
            window.localStorage.setItem(YT_STORAGE_KEY, JSON.stringify(mergedEmbeds));
          } catch {}
          return mergedEmbeds;
        });
      }
      setDeepDiveJob(data.activeJob ?? null);

      if (!initialAutoSwitchedRef.current) {
        initialAutoSwitchedRef.current = true;
        if (!initialLesson.prebuiltReady) {
          const hasLocal = files.some((f) => f.slug === initialLesson.id);
          const hasYt = Boolean(data.youtubeEmbeds?.[initialLesson.id]);
          if (hasLocal || hasYt) {
            setStageMode("deep-dive");
          }
        }
      }
    } catch {
      // ignore transient poll errors
    }
  }, [initialLesson.id, initialLesson.prebuiltReady]);

  useEffect(() => {
    syncDeepDiveStatus();
  }, [syncDeepDiveStatus]);

  useEffect(() => {
    const isRunning =
      deepDiveJob &&
      (deepDiveJob.status === "scripting" ||
        deepDiveJob.status === "synthesizing" ||
        deepDiveJob.status === "rendering");
    if (!isRunning) return;
    const id = window.setInterval(syncDeepDiveStatus, 2500);
    return () => window.clearInterval(id);
  }, [deepDiveJob, syncDeepDiveStatus]);

  const activeLesson: TrainingLesson = useMemo(
    () =>
      ROSERAM_TRAINING_LESSONS.find((l) => l.id === selectedLessonId) ??
      ROSERAM_TRAINING_LESSONS[0],
    [selectedLessonId]
  );

  const activeLocalDeepDive = useMemo(
    () => localDeepDives.find((f) => f.slug === activeLesson.id) ?? null,
    [localDeepDives, activeLesson.id]
  );
  const totalLocalDeepDiveBytes = useMemo(
    () => localDeepDives.reduce((sum, f) => sum + f.sizeBytes, 0),
    [localDeepDives]
  );
  const activeYoutubeEmbed = youtubeEmbeds[activeLesson.id] ?? null;

  useEffect(() => {
    setYoutubeUrlInput(activeYoutubeEmbed?.url ?? "");
  }, [activeLesson.id, activeYoutubeEmbed?.url]);

  const handleStartOneHourBuild = async () => {
    setNotice(null);
    try {
      const res = await fetch(
        `/api/training/deep-dive/build/${encodeURIComponent(activeLesson.id)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ themeId: activeThemeId }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        if (data?.state?.localFiles) setLocalDeepDives(data.state.localFiles);
        throw new Error(data?.error || `Build request failed (${res.status})`);
      }
      if (data.job) setDeepDiveJob(data.job);
      setStageMode("deep-dive");
      setNotice({
        type: "info",
        text: `Started 1-hour masterclass production for Episode ${String(activeLesson.number).padStart(2, "0")}. Stay on this page to monitor progress and download when ready.`,
      });
    } catch (err: unknown) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not start 1-hour deep-dive build.",
      });
    }
  };

  const handleDownloadOneHourMp4 = async () => {
    if (!activeLocalDeepDive) return;
    setDownloading1HrPct(1);
    setNotice(null);
    try {
      const isWebm = activeLocalDeepDive.filename.endsWith(".webm");
      const ext = isWebm ? "webm" : "mp4";
      const mime = isWebm ? "video/webm" : "video/mp4";
      const filename = `roseram-training-${String(activeLesson.number).padStart(2, "0")}-${activeLesson.id}-1hr-1080p.${ext}`;
      await downloadAuthenticatedFile(
        activeLocalDeepDive.downloadUrl,
        filename,
        mime,
        (pct) => setDownloading1HrPct(pct)
      );
      setNotice({
        type: "success",
        text: `Downloaded 1-Hour Master (${filename}). Upload it to YouTube, then paste the YouTube URL below to embed & clear the local file.`,
      });
    } catch (err: unknown) {
      setNotice({
        type: "error",
        text:
          err instanceof Error ? err.message : "1-hour master download failed.",
      });
    } finally {
      setDownloading1HrPct(null);
    }
  };

  const handleSaveYoutubeAndClear = async (clearLocalFile: boolean) => {
    const trimmed = youtubeUrlInput.trim();
    if (!trimmed) {
      setNotice({
        type: "error",
        text: "Paste a YouTube video URL (youtube.com/watch?v=… or youtu.be/…) first.",
      });
      return;
    }
    setIsSavingYoutube(true);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/training/youtube/${encodeURIComponent(activeLesson.id)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: trimmed, clearLocalFile }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Could not save YouTube embed.");
      }
      if (data.state) {
        setLocalDeepDives(data.state.localFiles ?? []);
        setYoutubeEmbeds((prev) => {
          const next = { ...prev, ...(data.state.youtubeEmbeds ?? {}) };
          try {
            window.localStorage.setItem(YT_STORAGE_KEY, JSON.stringify(next));
          } catch {}
          return next;
        });
        setDeepDiveJob(data.state.activeJob ?? null);
      }
      setStageMode("deep-dive");
      const freedMb =
        data?.cleared?.freedBytes > 0
          ? ` and cleared ${(data.cleared.freedBytes / (1024 * 1024)).toFixed(1)} MB local file`
          : "";
      setNotice({
        type: "success",
        text: `Embedded YouTube 1-hour video for Episode ${String(activeLesson.number).padStart(2, "0")}${freedMb}. Ready to produce the next episode.`,
      });
    } catch (err: unknown) {
      setNotice({
        type: "error",
        text:
          err instanceof Error ? err.message : "Failed to save YouTube embed.",
      });
    } finally {
      setIsSavingYoutube(false);
    }
  };

  const handleClearLocalDeepDive = async (slugToClear: string) => {
    setIsClearingLocal(true);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/training/deep-dive/local/${encodeURIComponent(slugToClear)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (data.state) {
        setLocalDeepDives(data.state.localFiles ?? []);
        setDeepDiveJob(data.state.activeJob ?? null);
      }
      const freedMb =
        data?.freedBytes > 0
          ? `${(data.freedBytes / (1024 * 1024)).toFixed(1)} MB`
          : "local cache";
      setNotice({
        type: "success",
        text: `Cleared ${freedMb} from local 1-hour storage. You can now build the next 1-hour episode.`,
      });
    } catch {
      setNotice({
        type: "error",
        text: "Could not clear local 1-hour file.",
      });
    } finally {
      setIsClearingLocal(false);
    }
  };

  const activeThemeId: TrainingVisualThemeId =
    themeByLesson[activeLesson.id] ?? activeLesson.themeId;
  const activeTheme = TRAINING_VISUAL_THEMES[activeThemeId];

  const customState = customByLesson[activeLesson.id];
  const activeScript =
    scriptsByLesson[activeLesson.id] ?? activeLesson.upgradedScript;

  const isBundledMaster = activeLesson.prebuiltReady;
  const hasMasterVideo = Boolean(
    customState?.renderedVideoUrl || activeLocalDeepDive || isBundledMaster
  );
  const activeMasterVideoUrl =
    customState?.renderedVideoUrl ||
    activeLocalDeepDive?.streamUrl ||
    (isBundledMaster ? activeLesson.prebuiltVideoUrl || "" : "");
  const activeLiveAudioUrl =
    customState?.audioUrl ||
    (activeLocalDeepDive || isBundledMaster
      ? activeLesson.prebuiltAudioUrl
      : "") ||
    "";

  const effectiveDurationSec = useMemo(() => {
    if (customState?.audioDurationSec && customState.audioDurationSec > 2) {
      return customState.audioDurationSec;
    }
    if (activeLesson.prebuiltDurationSec) {
      return activeLesson.prebuiltDurationSec;
    }
    const lastEnd =
      activeLesson.scenes[activeLesson.scenes.length - 1]?.endSec ?? 80;
    return lastEnd;
  }, [activeLesson, customState]);

  const activeScenes = useMemo(
    () => scaleTrainingScenesToDuration(activeLesson.scenes, effectiveDurationSec),
    [activeLesson.scenes, effectiveDurationSec]
  );

  const activeCaptions = useMemo(
    () => buildTrainingCaptionsFromScript(activeScript, effectiveDurationSec),
    [activeScript, effectiveDurationSec]
  );

  // Filtered lessons grouped cleanly by chapter when viewing All (24)
  const visibleGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matches = ROSERAM_TRAINING_LESSONS.filter((l) => {
      if (q) {
        return (
          l.title.toLowerCase().includes(q) ||
          l.summary.toLowerCase().includes(q) ||
          l.id.toLowerCase().includes(q) ||
          l.chapterTitle.toLowerCase().includes(q) ||
          l.themeLabel.toLowerCase().includes(q)
        );
      }
      if (chapterFilter === "all") return true;
      return l.chapter === chapterFilter;
    });

    return TRAINING_CHAPTERS.map((ch) => ({
      chapter: ch,
      lessons: matches.filter((l) => l.chapter === ch.id),
    })).filter((g) => g.lessons.length > 0);
  }, [chapterFilter, searchQuery]);

  // Select a lesson cleanly
  const handleSelectLesson = (lesson: TrainingLesson) => {
    setSelectedLessonId(lesson.id);
    setSelectedVoice(lesson.voiceId);
    setLivePlaying(false);
    setLiveTimeSec(0);
    if (liveAudioRef.current) {
      liveAudioRef.current.pause();
      liveAudioRef.current.currentTime = 0;
    }
    const hasCustomVid = Boolean(customByLesson[lesson.id]?.renderedVideoUrl);
    setStageMode(
      lesson.prebuiltReady || hasCustomVid ? "master" : "deep-dive"
    );
    setNotice(null);
    setVideoPlaybackError(null);
    if (typeof window !== "undefined") {
      const nextUrl = `/training?episode=${encodeURIComponent(lesson.id)}`;
      window.history.replaceState({}, "", nextUrl);
    }
  };

  // Sync live audio element with live canvas playback
  useEffect(() => {
    const audio = liveAudioRef.current;
    if (!audio) return;
    if (activeLiveAudioUrl) {
      if (audio.src !== new URL(activeLiveAudioUrl, window.location.origin).href) {
        audio.src = activeLiveAudioUrl;
      }
    } else {
      audio.removeAttribute("src");
    }
  }, [activeLiveAudioUrl]);

  // Live 1080p motion-graphics animation loop when in "live" mode
  useEffect(() => {
    if (stageMode !== "live") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastStamp = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.1, (now - lastStamp) / 1000);
      lastStamp = now;

      let t = liveTimeSec;
      const audio = liveAudioRef.current;
      if (livePlaying) {
        if (audio && activeLiveAudioUrl && !audio.paused && !audio.ended) {
          t = audio.currentTime;
          setLiveTimeSec(t);
        } else {
          t = liveTimeSec + dt;
          if (t >= effectiveDurationSec) {
            t = 0;
            setLivePlaying(false);
          }
          setLiveTimeSec(t);
        }
      }

      const audioLevel = livePlaying
        ? 0.35 + Math.abs(Math.sin(t * 7.5)) * 0.45
        : 0.16;

      renderTrainingFrame(ctx, {
        width: 1920,
        height: 1080,
        timeSec: t,
        totalDurationSec: effectiveDurationSec,
        episodeNumber: activeLesson.number,
        chapterTitle: activeLesson.chapterTitle,
        lessonTitle: activeLesson.title,
        themeId: activeThemeId,
        scenes: activeScenes,
        captions: activeCaptions,
        showCaptions,
        showHud,
        audioLevel,
      });

      if (livePlaying) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [
    stageMode,
    livePlaying,
    liveTimeSec,
    effectiveDurationSec,
    activeLesson,
    activeThemeId,
    activeScenes,
    activeCaptions,
    showCaptions,
    showHud,
    activeLiveAudioUrl,
  ]);

  const handleToggleLivePlay = async () => {
    const audio = liveAudioRef.current;
    if (livePlaying) {
      setLivePlaying(false);
      if (audio) audio.pause();
    } else {
      setLivePlaying(true);
      if (audio && activeLiveAudioUrl) {
        try {
          audio.currentTime = liveTimeSec;
          await audio.play();
        } catch {
          // Visual playback continues cleanly even if browser blocks autoplay
        }
      }
    }
  };

  const handleSeekLive = (nextSec: number) => {
    const clamped = Math.max(0, Math.min(effectiveDurationSec, nextSec));
    setLiveTimeSec(clamped);
    if (liveAudioRef.current && activeLiveAudioUrl) {
      liveAudioRef.current.currentTime = clamped;
    }
  };

  // Synthesize fresh studio voiceover for the active lesson
  const handleSynthesizeLessonVoice = async (): Promise<CustomRenderState | null> => {
    if (isSynthesizing) return null;
    setIsSynthesizing(true);
    setNotice(null);
    try {
      const chunks = splitScriptIntoTtsChunks(activeScript, 105);
      const pcmItems: Array<{
        segmentId: string;
        chapter: string;
        samples: Int16Array;
        sampleRate: number;
      }> = [];

      for (let i = 0; i < chunks.length; i++) {
        setSynthProgressText(
          `Synthesizing studio voice (${i + 1}/${chunks.length}) with ${selectedVoice}…`
        );
        const res = await fetch("/api/tts/synthesize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: chunks[i],
            voiceName: selectedVoice,
            style:
              "Warm, articulate human tech instructor recording a studio training lesson with clear emphasis and natural conversational pacing",
            model: "gemini-3.8-flash-lite-tts",
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || `TTS failed (${res.status})`);
        }
        const wavBytes = base64ToUint8Array(data.audioBase64);
        const pcm = parseWavToPcm16(wavBytes);
        pcmItems.push({
          segmentId: `c-${i}`,
          chapter: `Chunk ${i + 1}`,
          samples: pcm.samples,
          sampleRate: pcm.sampleRate,
        });
      }

      const stitched = stitchPcmSegments(pcmItems, 350, true);
      const wavBlob = encodePcm16ToWav(stitched.samples, stitched.sampleRate);
      const audioUrl = URL.createObjectURL(wavBlob);
      const audioBase64 = await blobToBase64(wavBlob);

      const nextState: CustomRenderState = {
        ...customByLesson[activeLesson.id],
        audioUrl,
        audioBase64,
        audioExt: "wav",
        audioDurationSec: stitched.durationSec,
        voiceUsed: selectedVoice,
      };

      setCustomByLesson((prev) => {
        const oldUrl = prev[activeLesson.id]?.audioUrl;
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        return { ...prev, [activeLesson.id]: nextState };
      });

      setStageMode("live");
      setLiveTimeSec(0);
      setNotice({
        type: "success",
        text: `Studio voiceover ready (${selectedVoice} · ${formatTimecode(stitched.durationSec)}). Click Play to preview or Re-Render 1080p .MP4.`,
      });
      return nextState;
    } catch (err: unknown) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not synthesize training voiceover.",
      });
      return null;
    } finally {
      setIsSynthesizing(false);
      setSynthProgressText("");
    }
  };

  // Render full native 1920x1080 fluid-motion MP4 on the server with chosen theme
  const handleRenderFluidMp4 = useCallback(async () => {
    if (isRenderingMp4) return;
    setIsRenderingMp4(true);
    setNotice({
      type: "info",
      text: `Rendering native 1920×1080 Full HD (${activeTheme.label}) for Episode ${String(activeLesson.number).padStart(2, "0")}…`,
    });

    try {
      let localCustom = customByLesson[activeLesson.id];
      if (!activeLesson.prebuiltReady && !localCustom?.audioBase64) {
        const synth = await handleSynthesizeLessonVoice();
        if (!synth) {
          setIsRenderingMp4(false);
          return;
        }
        localCustom = synth;
      }

      const targetDur =
        localCustom?.audioDurationSec ??
        activeLesson.prebuiltDurationSec ??
        effectiveDurationSec;
      const scaledScenes = scaleTrainingScenesToDuration(
        activeLesson.scenes,
        targetDur
      );
      const captions = buildTrainingCaptionsFromScript(activeScript, targetDur);

      const res = await fetch("/api/training/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: activeLesson.id,
          episodeNumber: activeLesson.number,
          chapterTitle: activeLesson.chapterTitle,
          lessonTitle: activeLesson.title,
          themeId: activeThemeId,
          scenes: scaledScenes,
          captions,
          durationSec: targetDur,
          showCaptions,
          showHud,
          customAudioBase64: localCustom?.audioBase64 ?? null,
          customAudioExt: localCustom?.audioExt ?? "wav",
          usePrebuiltAudio:
            !localCustom?.audioBase64 && activeLesson.prebuiltReady,
        }),
      });

      if (!res.ok) {
        let errMsg = `Render failed (${res.status})`;
        try {
          const j = await res.json();
          if (j?.error) errMsg = j.error;
        } catch {}
        throw new Error(errMsg);
      }

      const mp4Blob = await res.blob();
      const videoUrl = URL.createObjectURL(mp4Blob);
      const filename = `roseram-training-${String(activeLesson.number).padStart(2, "0")}-${activeLesson.id}-1080p.mp4`;

      setCustomByLesson((prev) => {
        const oldVid = prev[activeLesson.id]?.renderedVideoUrl;
        if (oldVid) URL.revokeObjectURL(oldVid);
        return {
          ...prev,
          [activeLesson.id]: {
            ...prev[activeLesson.id],
            renderedVideoUrl: videoUrl,
            renderedVideoFilename: filename,
            renderedVideoSizeBytes: mp4Blob.size,
          },
        };
      });

      setStageMode("master");
      triggerBlobDownload(mp4Blob, filename);
      setNotice({
        type: "success",
        text: `Rendered ${filename} (${formatFileSize(mp4Blob.size)} · 1920×1080 · ${activeTheme.label}).`,
      });
    } catch (err: unknown) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Server 1080p training video render failed.",
      });
    } finally {
      setIsRenderingMp4(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isRenderingMp4,
    activeLesson,
    activeThemeId,
    activeTheme.label,
    customByLesson,
    activeScript,
    effectiveDurationSec,
    showCaptions,
    showHud,
  ]);

  // Download prebuilt or custom MP4 cleanly
  const handleDownloadMp4 = useCallback(async () => {
    if (customState?.renderedVideoUrl && customState.renderedVideoFilename) {
      const a = document.createElement("a");
      a.href = customState.renderedVideoUrl;
      a.download = customState.renderedVideoFilename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }

    if (!activeLesson.prebuiltReady || !activeLesson.prebuiltDownloadUrl) {
      await handleRenderFluidMp4();
      return;
    }

    setDownloadingMp4Pct(1);
    setNotice(null);
    try {
      const isWebm = Boolean(activeLocalDeepDive?.filename.endsWith(".webm"));
      const ext = isWebm ? "webm" : "mp4";
      const mime = isWebm ? "video/webm" : "video/mp4";
      const filename = `roseram-training-${String(activeLesson.number).padStart(2, "0")}-${activeLesson.id}-1hr-1080p.${ext}`;
      await downloadAuthenticatedFile(
        activeLocalDeepDive?.downloadUrl || activeLesson.prebuiltDownloadUrl,
        filename,
        mime,
        (pct) => setDownloadingMp4Pct(pct)
      );
      setNotice({
        type: "success",
        text: `Downloaded ${filename} (1920×1080 Full HD · ${formatTimecode(activeLocalDeepDive?.durationSec ?? activeLesson.prebuiltDurationSec ?? 3600)} · ${activeTheme.label}).`,
      });
    } catch (err: unknown) {
      setNotice({
        type: "error",
        text:
          err instanceof Error ? err.message : "Download failed. Please retry.",
      });
    } finally {
      setDownloadingMp4Pct(null);
    }
  }, [activeLesson, activeLocalDeepDive, activeTheme.label, customState, handleRenderFluidMp4]);

  // Listen for top-bar primary CTA export click
  const lastExportSignalRef = useRef(exportSignal);
  useEffect(() => {
    if (exportSignal !== lastExportSignalRef.current) {
      lastExportSignalRef.current = exportSignal;
      if (activeLocalDeepDive && stageMode === "deep-dive") {
        void handleDownloadOneHourMp4();
      } else {
        void handleDownloadMp4();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exportSignal, stageMode, activeLocalDeepDive, handleDownloadMp4]);

  const handleDownloadMp3 = async () => {
    if (customState?.audioUrl) {
      const a = document.createElement("a");
      a.href = customState.audioUrl;
      a.download = `roseram-training-${String(activeLesson.number).padStart(2, "0")}-${activeLesson.id}.wav`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }
    if (!activeLesson.prebuiltAudioDownloadUrl) return;
    setDownloadingMp3Pct(1);
    setNotice(null);
    try {
      const filename = `roseram-training-${String(activeLesson.number).padStart(2, "0")}-${activeLesson.id}-1hr.mp3`;
      await downloadAuthenticatedFile(
        activeLesson.prebuiltAudioDownloadUrl,
        filename,
        "audio/mpeg",
        (pct) => setDownloadingMp3Pct(pct)
      );
      setNotice({
        type: "success",
        text: `Downloaded ${filename} (synchronized ${formatTimecode(activeLocalDeepDive?.durationSec ?? activeLesson.prebuiltDurationSec ?? 3600)} studio voiceover).`,
      });
    } catch (err: unknown) {
      setNotice({
        type: "error",
        text:
          err instanceof Error ? err.message : "Audio download failed.",
      });
    } finally {
      setDownloadingMp3Pct(null);
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(activeLesson.prompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {}
  };

  const totalEpisodes = ROSERAM_TRAINING_LESSONS.length;
  const oneHourCount = useMemo(
    () =>
      ROSERAM_TRAINING_LESSONS.filter(
        (l) =>
          l.prebuiltReady ||
          Boolean(youtubeEmbeds[l.id]) ||
          localDeepDives.some((f) => f.slug === l.id)
      ).length,
    [youtubeEmbeds, localDeepDives]
  );

  const youtubeCount = useMemo(
    () =>
      ROSERAM_TRAINING_LESSONS.filter((l) => Boolean(youtubeEmbeds[l.id]))
        .length,
    [youtubeEmbeds]
  );

  return (
    <div className="flex-1 w-full max-w-[1440px] mx-auto flex flex-col lg:flex-row bg-white">
      <audio
        ref={liveAudioRef}
        preload="auto"
        onEnded={() => setLivePlaying(false)}
        className="hidden"
      />

      {/* Left Sidebar: Episodes 24-25 */}
      <aside className="w-full lg:w-[340px] xl:w-[360px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-[#F8F9FB] flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-white">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-bold tracking-tight text-slate-900">
              Episodes 24–25
            </h2>
            <span className="text-xs font-mono text-emerald-700 font-semibold tabular-nums">
              {oneHourCount}/{totalEpisodes} 1-HR · {youtubeCount} YT
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Both episodes (24–25) bundled as full 1-hour+ HD dual-host masters
            ready to play or download.
          </p>

          {/* Search across Episodes 24-25 */}
          <div className="mt-3 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Episodes 24–25…"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F8F9FB] border border-slate-200 rounded-md text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
            />
          </div>

          {/* All + Chapter Filters */}
          {!searchQuery.trim() && TRAINING_CHAPTERS.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setChapterFilter("all")}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer border ${
                  chapterFilter === "all"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900"
                }`}
              >
                All ({totalEpisodes})
              </button>
              {TRAINING_CHAPTERS.map((ch) => {
                const isAct = chapterFilter === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setChapterFilter(ch.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer border ${
                      isAct
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900"
                    }`}
                  >
                    CH {ch.index}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Grouped 24-Video Curriculum List */}
        <div className="flex-1 overflow-y-auto max-h-[380px] lg:max-h-[calc(100vh-225px)]">
          {visibleGroups.map(({ chapter, lessons }) => (
            <div key={chapter.id}>
              <div className="sticky top-0 z-10 px-4 py-2 bg-[#EEF1F5] border-y border-slate-200/90 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-semibold text-slate-600 uppercase tracking-wide truncate">
                  CH {chapter.index} · {chapter.title}
                </span>
                <span className="text-[10px] font-mono text-slate-400 tabular-nums shrink-0">
                  {lessons.length} videos
                </span>
              </div>

              <div className="divide-y divide-slate-200/80">
                {lessons.map((lesson) => {
                  const isSelected = lesson.id === activeLesson.id;
                  const lessonTheme =
                    TRAINING_VISUAL_THEMES[
                      themeByLesson[lesson.id] ?? lesson.themeId
                    ];
                  const isHdReady =
                    lesson.prebuiltReady ||
                    Boolean(customByLesson[lesson.id]?.renderedVideoUrl);

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => handleSelectLesson(lesson)}
                      className={`w-full text-left px-4 py-3 transition-colors cursor-pointer flex items-start gap-3 ${
                        isSelected
                          ? "bg-white border-l-2 border-l-[#C2410C]"
                          : "hover:bg-white/80 border-l-2 border-l-transparent"
                      }`}
                    >
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums mt-0.5 shrink-0 ${
                          isSelected ? "text-[#C2410C]" : "text-slate-400"
                        }`}
                      >
                        {String(lesson.number).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-[13px] leading-snug ${
                            isSelected
                              ? "font-semibold text-slate-900"
                              : "font-medium text-slate-700"
                          }`}
                        >
                          {lesson.title}
                        </div>
                        <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                          <span className="inline-flex items-center gap-1.5 text-slate-500 truncate">
                            <span
                              className="w-2.5 h-2.5 rounded-xs shrink-0 border border-slate-300"
                              style={{ backgroundColor: lessonTheme.accent }}
                              title={lessonTheme.label}
                            />
                            <span className="truncate">{lessonTheme.label}</span>
                            <span className="text-slate-300">·</span>
                            <span>{lesson.voiceId}</span>
                          </span>
                          <span className="text-slate-400 shrink-0 inline-flex items-center gap-1.5">
                            {(() => {
                              const local1Hr = localDeepDives.find(
                                (f) => f.slug === lesson.id
                              );
                              if (youtubeEmbeds[lesson.id]) {
                                return (
                                  <>
                                    <span className="text-[10px] font-mono font-bold text-red-600">
                                      YT
                                    </span>
                                    <span className="text-slate-700 font-semibold">
                                      1HR+
                                    </span>
                                  </>
                                );
                              }
                              if (local1Hr) {
                                return (
                                  <>
                                    <span className="text-[10px] font-mono font-bold text-[#C2410C]">
                                      1HR
                                    </span>
                                    <span className="text-slate-800 font-semibold">
                                      {formatTimecode(local1Hr.durationSec)}
                                    </span>
                                  </>
                                );
                              }
                              if (lesson.prebuiltReady) {
                                return (
                                  <>
                                    <span className="text-[10px] font-mono font-bold text-[#C2410C]">
                                      1HR+
                                    </span>
                                    <span className="text-slate-800 font-semibold">
                                      {formatTimecode(
                                        lesson.prebuiltDurationSec ?? 3600
                                      )}
                                    </span>
                                  </>
                                );
                              }
                              return (
                                <>
                                  {isHdReady ? (
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  ) : null}
                                  <span>On-Demand</span>
                                </>
                              );
                            })()}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {visibleGroups.length === 0 && (
            <div className="p-6 text-center text-xs text-slate-500">
              No training videos match "{searchQuery}".
            </div>
          )}
        </div>
      </aside>

      {/* Main Stage & Studio Production Viewport */}
      <main className="flex-1 min-w-0 flex flex-col bg-white">
        {/* Lesson Header & Unboxed Metadata Strip */}
        <div className="px-5 sm:px-7 py-5 border-b border-slate-200 flex flex-col xl:flex-row xl:items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-mono text-slate-500 uppercase tracking-wide">
              Roseram Training · Episode {String(activeLesson.number).padStart(2, "0")}{" "}
              of 25 · {activeLesson.chapterTitle}
            </div>
            <h1 className="mt-1 text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 text-balance">
              {activeLesson.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{activeLesson.summary}</p>
            <div className="mt-2 text-xs font-mono text-slate-500 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                {activeYoutubeEmbed
                  ? "1920×1080 Full HD · 1-Hour+ YouTube Master"
                  : `1920×1080 Full HD · ${formatTimecode(activeLocalDeepDive?.durationSec ?? activeLesson.prebuiltDurationSec ?? 3600)} Deep-Dive Master`}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5 text-slate-800 font-semibold">
                <span
                  className="w-2.5 h-2.5 rounded-xs border border-slate-300 inline-block"
                  style={{ backgroundColor: activeTheme.accent }}
                />
                {activeTheme.label} ({activeTheme.isLight ? "Light Studio" : "Dark Studio"})
              </span>
              <span>·</span>
              <span>
                {customState?.voiceUsed ?? activeLesson.prebuiltVoice ?? selectedVoice}
              </span>
            </div>
          </div>

          {/* Stage Mode Switcher */}
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg shrink-0 self-start xl:self-end">
            {hasMasterVideo && (
              <button
                type="button"
                onClick={() => setStageMode("master")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
                  stageMode === "master"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Film className="w-3.5 h-3.5 text-[#C2410C]" />
                <span>1080p Studio Master</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setStageMode("deep-dive")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
                stageMode === "deep-dive"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-[#C2410C]" />
              <span>
                {activeYoutubeEmbed
                  ? "1-Hour (YouTube)"
                  : activeLocalDeepDive
                    ? "1-Hour Master Ready"
                    : "1-Hour Deep Dive"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setStageMode("live")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                stageMode === "live"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Live Canvas
            </button>
            <button
              type="button"
              onClick={() => setStageMode("audit")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                stageMode === "audit"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Audit
            </button>
          </div>
        </div>

        {/* Notice banner */}
        {notice && (
          <div
            className={`mx-5 sm:mx-7 mt-4 px-4 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-3 ${
              notice.type === "error"
                ? "bg-red-50 border-red-200 text-red-800"
                : notice.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-slate-50 border-slate-200 text-slate-700"
            }`}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs underline underline-offset-2 shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Primary 16:9 Stage Area */}
        <div className="px-5 sm:px-7 py-5">
          {stageMode === "deep-dive" ? (
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#070B12]">
              {activeYoutubeEmbed ? (
                <>
                  <iframe
                    key={activeYoutubeEmbed.videoId}
                    src={`https://www.youtube.com/embed/${activeYoutubeEmbed.videoId}?rel=0`}
                    title={`Episode ${activeLesson.number}: ${activeLesson.title} — 1-Hour Deep Dive`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full aspect-video block border-0 bg-black"
                  />
                  <div className="px-4 py-3 bg-[#0B111C] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
                    <div className="font-mono flex items-center gap-2">
                      <Youtube className="w-4 h-4 text-red-500 shrink-0" />
                      <span>
                        YouTube 1-Hour Deep-Dive Embedded · Local Disk Cleared
                      </span>
                    </div>
                    <a
                      href={activeYoutubeEmbed.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 hover:text-white underline underline-offset-4"
                    >
                      <span>Open on YouTube</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </>
              ) : activeLocalDeepDive ? (
                <>
                  <video
                    key={activeLocalDeepDive.streamUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full aspect-video bg-[#070B12] block"
                  >
                    <source
                      src={activeLocalDeepDive.streamUrl}
                      type={
                        activeLocalDeepDive.filename.endsWith(".webm")
                          ? "video/webm"
                          : "video/mp4"
                      }
                    />
                  </video>
                  <div className="px-4 py-3 bg-[#0B111C] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
                    <div className="font-mono tabular-nums">
                      1-Hour Full HD Master · 1920×1080 ·{" "}
                      {formatTimecode(activeLocalDeepDive.durationSec)} ·{" "}
                      {formatFileSize(activeLocalDeepDive.sizeBytes)}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadOneHourMp4}
                        disabled={downloading1HrPct !== null}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#C2410C] hover:bg-[#9A3412] text-white font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {downloading1HrPct !== null ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span className="tabular-nums">
                              Downloading {downloading1HrPct}%
                            </span>
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5" />
                            <span>
                              Download 1-Hour Master (
                              {activeLocalDeepDive.filename.endsWith(".webm")
                                ? ".WebM"
                                : ".MP4"}
                              )
                            </span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadMp3}
                        disabled={downloadingMp3Pct !== null}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {downloadingMp3Pct !== null ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span className="tabular-nums">
                              MP3 {downloadingMp3Pct}%
                            </span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>Voiceover .MP3</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleClearLocalDeepDive(activeLesson.id)}
                        disabled={isClearingLocal}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear Local File</span>
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="aspect-video w-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0B111C] via-[#111827] to-[#070B12] text-slate-100">
                  <div className="text-xs font-mono uppercase tracking-widest text-[#F97316]">
                    Roseram 1-Hour Studio Pipeline
                  </div>
                  <h3 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white max-w-xl text-balance">
                    Episode {String(activeLesson.number).padStart(2, "0")}:{" "}
                    {activeLesson.title} (60+ Min Deep Dive)
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-400 max-w-lg leading-relaxed">
                    Generates a full 8-module 60+ minute masterclass script,
                    records human studio narration ({activeLesson.voiceId}), and
                    renders a downloadable 1920×1080 Full HD .MP4 ready for
                    YouTube.
                  </p>

                  {deepDiveJob &&
                  deepDiveJob.slug === activeLesson.id &&
                  (deepDiveJob.status === "scripting" ||
                    deepDiveJob.status === "synthesizing" ||
                    deepDiveJob.status === "rendering") ? (
                    <div className="mt-6 w-full max-w-md space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-mono text-slate-300">
                        <span className="truncate pr-3">
                          {deepDiveJob.phaseLabel}
                        </span>
                        <span className="tabular-nums text-[#F97316] font-bold">
                          {deepDiveJob.progressPct}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-[#EA580C] transition-all duration-500"
                          style={{ width: `${deepDiveJob.progressPct}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleStartOneHourBuild}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <Film className="w-4 h-4" />
                        <span>Build 1-Hour 1080p Studio Master</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStageMode("live")}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors cursor-pointer"
                      >
                        <span>Open Live Canvas</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : stageMode === "master" && hasMasterVideo ? (
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#070B12]">
              <video
                key={`${activeMasterVideoUrl}-${videoReloadNonce}`}
                src={activeMasterVideoUrl}
                controls
                playsInline
                preload="metadata"
                poster={activeLesson.posterUrl}
                onCanPlay={() => setVideoPlaybackError(null)}
                onError={() =>
                  setVideoPlaybackError(
                    "Could not load this episode video stream. Click Retry to reload."
                  )
                }
                className="w-full aspect-video bg-[#070B12] block"
              />
              {videoPlaybackError && (
                <div className="px-4 py-2.5 bg-red-950/80 border-t border-red-900/70 flex items-center justify-between gap-3 text-xs text-red-100">
                  <span>{videoPlaybackError}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setVideoPlaybackError(null);
                      setVideoReloadNonce((n) => n + 1);
                    }}
                    className="px-2.5 py-1 rounded bg-red-800 hover:bg-red-700 text-white font-semibold cursor-pointer shrink-0"
                  >
                    Retry
                  </button>
                </div>
              )}
              <div className="px-4 py-3 bg-[#0B111C] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
                <div className="font-mono tabular-nums">
                  {customState?.renderedVideoFilename
                    ? `Fresh Custom Render (${activeTheme.label}) · ${formatFileSize(customState.renderedVideoSizeBytes ?? 0)}`
                    : activeLesson.prebuiltSpecs}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadMp4}
                    disabled={downloadingMp4Pct !== null}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#C2410C] hover:bg-[#9A3412] text-white font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {downloadingMp4Pct !== null ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span className="tabular-nums">
                          Downloading {downloadingMp4Pct}%
                        </span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Download 1080p .MP4</span>
                      </>
                    )}
                  </button>
                  {(activeLesson.prebuiltAudioDownloadUrl ||
                    customState?.audioUrl) && (
                    <button
                      type="button"
                      onClick={handleDownloadMp3}
                      disabled={downloadingMp3Pct !== null}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>
                        {downloadingMp3Pct !== null
                          ? `${downloadingMp3Pct}%`
                          : "Voiceover .MP3"}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : stageMode === "audit" ? (
            /* Forensic Before / After Audit Comparison */
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
              <div className="px-5 py-4 border-b border-slate-200 bg-[#F8F9FB] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Forensic Asset Audit · roseram.com/training/videos
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Measured directly from{" "}
                    <span className="font-mono">
                      /training-videos/{activeLesson.id}.mp4
                    </span>{" "}
                    vs. the rebuilt Roseram Training Studio master.
                  </p>
                </div>
                <a
                  href={activeLesson.legacyVideoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 underline underline-offset-4"
                >
                  <span>Inspect Legacy File</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs font-mono font-semibold text-red-700 uppercase">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Outdated Live Asset (Unusable)</span>
                  </div>
                  <dl className="mt-4 space-y-2.5 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <dt className="text-slate-500">Voice Synthesis</dt>
                      <dd className="font-mono text-red-700 font-medium text-right">
                        Computer-generated mono TTS (24 kHz)
                      </dd>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <dt className="text-slate-500">Video Spec</dt>
                      <dd className="font-mono text-slate-800 tabular-nums">
                        1280×720 · 12 fps · ~87 kbps
                      </dd>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <dt className="text-slate-500">Legacy File Size</dt>
                      <dd className="font-mono text-slate-800 tabular-nums">
                        {formatFileSize(activeLesson.legacyBytes)} ·{" "}
                        {formatTimecode(activeLesson.legacyDurationSec)}
                      </dd>
                    </div>
                  </dl>
                  <ul className="mt-4 space-y-2 text-xs text-slate-600">
                    {activeLesson.legacyIssues.map((issue, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-red-500 font-mono">×</span>
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 bg-emerald-50/30">
                  <div className="flex items-center gap-2 text-xs font-mono font-semibold text-emerald-800 uppercase">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Rebuilt Roseram Studio Master</span>
                  </div>
                  <dl className="mt-4 space-y-2.5 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-emerald-100">
                      <dt className="text-slate-500">Voice Performance</dt>
                      <dd className="font-mono text-emerald-800 font-semibold text-right">
                        {activeLesson.prebuiltVoice}
                      </dd>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-emerald-100">
                      <dt className="text-slate-500">Visual Art Direction</dt>
                      <dd className="font-mono text-slate-900 font-medium text-right">
                        {activeTheme.label} · 1920×1080 Full HD
                      </dd>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-emerald-100">
                      <dt className="text-slate-500">Master Runtime</dt>
                      <dd className="font-mono text-emerald-800 font-semibold tabular-nums text-right">
                        {formatTimecode(
                          activeLocalDeepDive?.durationSec ??
                            activeLesson.prebuiltDurationSec ??
                            3760
                        )}{" "}
                        · Full Deep-Dive Masterclass
                      </dd>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-emerald-100">
                      <dt className="text-slate-500">Audio Loudness</dt>
                      <dd className="font-mono text-slate-900 tabular-nums">
                        Broadcast Mastered · Highpass 65 Hz
                      </dd>
                    </div>
                  </dl>
                  <ul className="mt-4 space-y-2 text-xs text-slate-700">
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-mono">✓</span>
                      <span>
                        Natural conversational pacing & strict “Rose Ram” brand
                        pronunciation lock
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-mono">✓</span>
                      <span>
                        8 distinct procedural visual themes (light & dark), animated
                        layer stacks, live metric bars & Workspace typing demos
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-mono">✓</span>
                      <span>
                        Zero monotone boilerplate — crisp, high-retention lessons
                        tailored to Episodes 24–25
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            /* Live Interactive 1080p Motion-Graphics Canvas Stage */
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#070B12]">
              <canvas
                ref={canvasRef}
                width={1920}
                height={1080}
                className="w-full aspect-video block bg-[#070B12]"
              />

              {/* Interactive Transport & Scene Beats */}
              <div className="px-4 py-3 bg-[#0B111C] border-t border-slate-800 space-y-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleLivePlay}
                    className="w-8 h-8 rounded-md bg-[#C2410C] hover:bg-[#9A3412] text-white flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label={livePlaying ? "Pause preview" : "Play preview"}
                  >
                    {livePlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSeekLive(0)}
                    className="p-1.5 rounded-md text-slate-400 hover:text-white cursor-pointer"
                    title="Restart lesson"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={effectiveDurationSec}
                    step={0.1}
                    value={liveTimeSec}
                    onChange={(e) => handleSeekLive(Number(e.target.value))}
                    className="flex-1 accent-[#EA580C] cursor-pointer"
                  />

                  <span className="text-xs font-mono text-slate-300 tabular-nums shrink-0">
                    {formatTimecode(liveTimeSec)} /{" "}
                    {formatTimecode(effectiveDurationSec)}
                  </span>

                  <button
                    type="button"
                    onClick={() => setShowCaptions((v) => !v)}
                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                      showCaptions
                        ? "bg-slate-800 text-white"
                        : "text-slate-500 hover:text-slate-300"
                    }`}
                    title="Toggle broadcast captions"
                  >
                    <Subtitles className="w-4 h-4" />
                  </button>
                </div>

                {/* Clickable Animated Scene Beats */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeScenes.map((sc) => {
                    const isCur =
                      liveTimeSec >= sc.startSec && liveTimeSec < sc.endSec;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => handleSeekLive(sc.startSec + 0.05)}
                        className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                          isCur
                            ? "bg-[#C2410C] text-white font-semibold"
                            : "bg-slate-800/80 text-slate-300 hover:bg-slate-700"
                        }`}
                      >
                        {sc.beatLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 1-Hour YouTube Release Workflow: Download -> Upload -> Embed YouTube & Clear Local File */}
          <div className="mt-5 rounded-xl border border-slate-200 bg-[#F8F9FB] p-4 sm:p-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-900 uppercase tracking-wide">
                  <Youtube className="w-4 h-4 text-red-600 shrink-0" />
                  <span>
                    1-Hour YouTube Pipeline · Episode{" "}
                    {String(activeLesson.number).padStart(2, "0")}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  1) Download the 1-hour 1080p master · 2) Upload to YouTube ·
                  3) Paste the YouTube URL below to embed &amp; clear the local
                  file before building the next episode.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {activeLocalDeepDive ? (
                  <button
                    type="button"
                    onClick={handleDownloadOneHourMp4}
                    disabled={downloading1HrPct !== null}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {downloading1HrPct !== null ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span className="tabular-nums">
                          {downloading1HrPct}%
                        </span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>
                          Download 1-Hour{" "}
                          {activeLocalDeepDive.filename.endsWith(".webm")
                            ? ".WebM"
                            : ".MP4"}{" "}
                          ({formatFileSize(activeLocalDeepDive.sizeBytes)})
                        </span>
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStartOneHourBuild}
                    disabled={Boolean(
                      deepDiveJob &&
                        (deepDiveJob.status === "scripting" ||
                          deepDiveJob.status === "synthesizing" ||
                          deepDiveJob.status === "rendering")
                    )}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Build 1-Hour Master</span>
                  </button>
                )}

                {localDeepDives.length > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-600 px-2.5 py-1.5 rounded-md bg-white border border-slate-200 tabular-nums">
                    <HardDrive className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      Local 1-hr library: {localDeepDives.length}/{totalEpisodes} (
                      {formatFileSize(totalLocalDeepDiveBytes)})
                    </span>
                  </span>
                )}
              </div>
            </div>

            <div className="mt-3.5 pt-3.5 border-t border-slate-200/90 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                type="url"
                value={youtubeUrlInput}
                onChange={(e) => setYoutubeUrlInput(e.target.value)}
                placeholder="Paste YouTube URL after uploading (https://youtu.be/… or https://youtube.com/watch?v=…)"
                className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-500 font-mono"
              />
              <button
                type="button"
                onClick={() => handleSaveYoutubeAndClear(true)}
                disabled={isSavingYoutube || !youtubeUrlInput.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 shrink-0"
              >
                {isSavingYoutube ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Youtube className="w-3.5 h-3.5" />
                )}
                <span>Embed YouTube &amp; Clear Local File</span>
              </button>
            </div>
          </div>

          {/* Voiceover Re-Synthesis, Theme Customizer & Fluid 1080p MP4 Studio Controls */}
          <div className="mt-5 grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Script, Visual Theme & Voiceover Mastering Panel */}
            <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Studio Voiceover, Visual Theme & 1080p Producer
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Switch visual themes, swap studio voices, edit copy, or
                    re-render Episodes 24–25.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 bg-[#F8F9FB] border border-slate-200 rounded-md px-2 py-1">
                    <Palette className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <select
                      value={activeThemeId}
                      onChange={(e) => {
                        const nextTheme = e.target.value as TrainingVisualThemeId;
                        setThemeByLesson((prev) => ({
                          ...prev,
                          [activeLesson.id]: nextTheme,
                        }));
                        setStageMode("live");
                      }}
                      className="text-xs font-medium bg-transparent text-slate-800 focus:outline-none cursor-pointer"
                      aria-label="Visual Theme"
                    >
                      {THEME_LIST.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label} ({t.isLight ? "Light" : "Dark"})
                        </option>
                      ))}
                    </select>
                  </div>

                  <select
                    value={selectedVoice}
                    onChange={(e) =>
                      setSelectedVoice(e.target.value as VoicePreset["id"])
                    }
                    className="text-xs font-medium bg-[#F8F9FB] border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-800"
                    aria-label="Studio Voice"
                  >
                    {VOICE_PRESETS.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label} — {v.tone}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <textarea
                value={activeScript}
                onChange={(e) =>
                  setScriptsByLesson((prev) => ({
                    ...prev,
                    [activeLesson.id]: e.target.value,
                  }))
                }
                rows={6}
                className="mt-3 w-full rounded-lg border border-slate-200 bg-[#F8F9FB] p-3 text-xs leading-relaxed text-slate-800 focus:outline-none focus:border-slate-400"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showHud}
                    onChange={(e) => setShowHud(e.target.checked)}
                    className="accent-[#C2410C]"
                  />
                  <span>Include Studio HUD & Waveform</span>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSynthesizeLessonVoice}
                    disabled={isSynthesizing || isRenderingMp4}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isSynthesizing ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{synthProgressText || "Synthesizing…"}</span>
                      </>
                    ) : (
                      <>
                        <AudioLines className="w-3.5 h-3.5" />
                        <span>Re-Voice with {selectedVoice}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleRenderFluidMp4}
                    disabled={isRenderingMp4 || isSynthesizing}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isRenderingMp4 ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Rendering 1080p MP4…</span>
                      </>
                    ) : (
                      <>
                        <Film className="w-3.5 h-3.5" />
                        <span>Re-Render 1080p ({activeTheme.label})</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Practice Task & Copyable Roseram Prompt */}
            <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-[#F8F9FB] p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono font-semibold text-[#C2410C] uppercase tracking-wide">
                  Companion Practice Task
                </div>
                <p className="mt-2 text-sm font-medium text-slate-900 leading-relaxed">
                  {activeLesson.task}
                </p>

                <div className="mt-5 pt-4 border-t border-slate-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-semibold text-slate-600 uppercase tracking-wide inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#C2410C]" />
                      <span>Workspace Prompt</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyPrompt}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                    >
                      {copiedPrompt ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Prompt</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2 p-3 rounded-lg bg-white border border-slate-200 font-mono text-xs text-slate-700 leading-relaxed">
                    {activeLesson.prompt}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Track:{" "}
                  <strong className="text-slate-800">{activeLesson.level}</strong>
                </span>
                <span className="font-mono tabular-nums">
                  {activeScenes.length} Animated Scenes · {activeTheme.label}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
