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
} from "lucide-react";
import {
  ROSERAM_TRAINING_LESSONS,
  TRAINING_CHAPTERS,
  TrainingChapterId,
  TrainingLesson,
} from "../data/roseramTrainingCatalog";
import { VOICE_PRESETS, VoicePreset } from "../data/roseramScript";
import {
  renderTrainingFrame,
  buildTrainingCaptionsFromScript,
  scaleTrainingScenesToDuration,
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

type StageMode = "master" | "live" | "audit";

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

function splitScriptIntoTtsChunks(text: string, maxWords = 115): string[] {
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
    return (
      ROSERAM_TRAINING_LESSONS.find((l) => l.prebuiltReady) ??
      ROSERAM_TRAINING_LESSONS[0]
    );
  }, [initialLessonSlug]);

  const [activeChapter, setActiveChapter] = useState<TrainingChapterId>(
    initialLesson.chapter
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    initialLesson.id
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [stageMode, setStageMode] = useState<StageMode>(
    initialLesson.prebuiltReady ? "master" : "live"
  );

  // Per-lesson editable script & custom synthesized/rendered outputs
  const [scriptsByLesson, setScriptsByLesson] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        ROSERAM_TRAINING_LESSONS.map((l) => [l.id, l.upgradedScript])
      )
  );
  const [customByLesson, setCustomByLesson] = useState<
    Record<string, CustomRenderState>
  >({});

  // Voice & Canvas controls
  const [selectedVoice, setSelectedVoice] =
    useState<VoicePreset["id"]>("Charon");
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
  const [notice, setNotice] = useState<{
    type: "info" | "success" | "error";
    text: string;
  } | null>(null);

  const activeLesson: TrainingLesson = useMemo(
    () =>
      ROSERAM_TRAINING_LESSONS.find((l) => l.id === selectedLessonId) ??
      ROSERAM_TRAINING_LESSONS[0],
    [selectedLessonId]
  );

  const customState = customByLesson[activeLesson.id];
  const activeScript =
    scriptsByLesson[activeLesson.id] ?? activeLesson.upgradedScript;

  const hasMasterVideo = Boolean(
    customState?.renderedVideoUrl || activeLesson.prebuiltReady
  );
  const activeMasterVideoUrl =
    customState?.renderedVideoUrl || activeLesson.prebuiltVideoUrl || "";
  const activeLiveAudioUrl =
    customState?.audioUrl || activeLesson.prebuiltAudioUrl || "";

  const effectiveDurationSec = useMemo(() => {
    if (customState?.audioDurationSec && customState.audioDurationSec > 2) {
      return customState.audioDurationSec;
    }
    if (activeLesson.prebuiltDurationSec) {
      return activeLesson.prebuiltDurationSec;
    }
    const lastEnd =
      activeLesson.scenes[activeLesson.scenes.length - 1]?.endSec ?? 95;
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

  // Filtered lessons list
  const visibleLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return ROSERAM_TRAINING_LESSONS.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.summary.toLowerCase().includes(q) ||
          l.id.toLowerCase().includes(q) ||
          l.chapterTitle.toLowerCase().includes(q)
      );
    }
    return ROSERAM_TRAINING_LESSONS.filter((l) => l.chapter === activeChapter);
  }, [activeChapter, searchQuery]);

  // Select a lesson cleanly
  const handleSelectLesson = (lesson: TrainingLesson) => {
    setSelectedLessonId(lesson.id);
    setActiveChapter(lesson.chapter);
    setLivePlaying(false);
    setLiveTimeSec(0);
    if (liveAudioRef.current) {
      liveAudioRef.current.pause();
      liveAudioRef.current.currentTime = 0;
    }
    const hasCustomVid = Boolean(customByLesson[lesson.id]?.renderedVideoUrl);
    setStageMode(lesson.prebuiltReady || hasCustomVid ? "master" : "live");
    setNotice(null);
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
        : 0.14;

      renderTrainingFrame(ctx, {
        width: 1920,
        height: 1080,
        timeSec: t,
        totalDurationSec: effectiveDurationSec,
        episodeNumber: activeLesson.number,
        chapterTitle: activeLesson.chapterTitle,
        lessonTitle: activeLesson.title,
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
      const chunks = splitScriptIntoTtsChunks(activeScript, 110);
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
        text: `Studio voiceover ready (${selectedVoice} · ${formatTimecode(stitched.durationSec)}). Click Play to preview or Render 1080p Fluid .MP4.`,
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

  // Render full native 1920x1080 20fps fluid-motion MP4 on the server
  const handleRenderFluidMp4 = useCallback(async () => {
    if (isRenderingMp4) return;
    setIsRenderingMp4(true);
    setNotice({
      type: "info",
      text: `Rendering native 1920×1080 Full HD fluid motion video for Episode ${String(activeLesson.number).padStart(2, "0")}…`,
    });

    try {
      let localCustom = customByLesson[activeLesson.id];
      // If lesson has no prebuilt audio and no custom audio yet, synthesize voice first!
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
        text: `Rendered ${filename} (${formatFileSize(mp4Blob.size)} · 1920×1080 Full HD · 20 fps Fluid Motion).`,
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
      const filename = `roseram-training-${String(activeLesson.number).padStart(2, "0")}-${activeLesson.id}-1080p.mp4`;
      await downloadAuthenticatedFile(
        activeLesson.prebuiltDownloadUrl,
        filename,
        "video/mp4",
        (pct) => setDownloadingMp4Pct(pct)
      );
      setNotice({
        type: "success",
        text: `Downloaded ${filename} (1920×1080 Full HD Fluid Motion).`,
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
  }, [activeLesson, customState, handleRenderFluidMp4]);

  // Listen for top-bar primary CTA export click
  const lastExportSignalRef = useRef(exportSignal);
  useEffect(() => {
    if (exportSignal !== lastExportSignalRef.current) {
      lastExportSignalRef.current = exportSignal;
      handleDownloadMp4();
    }
  }, [exportSignal, handleDownloadMp4]);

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
    try {
      const filename = `roseram-training-${String(activeLesson.number).padStart(2, "0")}-${activeLesson.id}.mp3`;
      await downloadAuthenticatedFile(
        activeLesson.prebuiltAudioDownloadUrl,
        filename,
        "audio/mpeg",
        (pct) => setDownloadingMp3Pct(pct)
      );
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

  const prebuiltCount = useMemo(
    () =>
      ROSERAM_TRAINING_LESSONS.filter(
        (l) => l.prebuiltReady || Boolean(customByLesson[l.id]?.renderedVideoUrl)
      ).length,
    [customByLesson]
  );

  return (
    <div className="flex-1 w-full max-w-[1440px] mx-auto flex flex-col lg:flex-row bg-white">
      <audio
        ref={liveAudioRef}
        preload="auto"
        onEnded={() => setLivePlaying(false)}
        className="hidden"
      />

      {/* Left Sidebar: Complete 24-Episode Audited Curriculum Browser */}
      <aside className="w-full lg:w-[320px] xl:w-[340px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-[#F8F9FB] flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-white">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-bold tracking-tight text-slate-900">
              Build Something Useful
            </h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {prebuiltCount}/24 HD Ready
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Audited from roseram.com/training/videos · Upgraded from 720p robotic
            TTS to 1080p fluid motion & studio narration.
          </p>

          {/* Search across all 24 lessons */}
          <div className="mt-3 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter 24 training lessons…"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F8F9FB] border border-slate-200 rounded-md text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
            />
          </div>

          {/* 4 Partitioned Chapters */}
          {!searchQuery.trim() && (
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {TRAINING_CHAPTERS.map((ch) => {
                const isAct = activeChapter === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActiveChapter(ch.id)}
                    className={`px-2.5 py-1.5 rounded-md text-left transition-colors cursor-pointer border ${
                      isAct
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900"
                    }`}
                  >
                    <div className="text-[10px] font-mono opacity-75">
                      CH {ch.index}
                    </div>
                    <div className="text-xs font-semibold truncate">
                      {ch.id === "direction"
                        ? "Direction"
                        : ch.id === "build"
                          ? "Build Parts"
                          : ch.id === "business"
                            ? "Business"
                            : "Growth"}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Lesson Rows */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-200/80 max-h-[360px] lg:max-h-[calc(100vh-230px)]">
          {visibleLessons.map((lesson) => {
            const isSelected = lesson.id === activeLesson.id;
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
                  <div className="mt-1 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                    <span
                      className={
                        isHdReady
                          ? "text-[#15803D] font-semibold inline-flex items-center gap-1"
                          : "text-slate-400"
                      }
                    >
                      {isHdReady ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>1080p HD Ready</span>
                        </>
                      ) : (
                        <span>On-Demand Render</span>
                      )}
                    </span>
                    <span className="text-slate-400">
                      {formatTimecode(
                        customByLesson[lesson.id]?.audioDurationSec ??
                          lesson.prebuiltDurationSec ??
                          100
                      )}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
          {visibleLessons.length === 0 && (
            <div className="p-6 text-center text-xs text-slate-500">
              No lessons match "{searchQuery}".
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
              · {activeLesson.chapterTitle}
            </div>
            <h1 className="mt-1 text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 text-balance">
              {activeLesson.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{activeLesson.summary}</p>
            <div className="mt-2 text-xs font-mono text-slate-500 tabular-nums">
              1920×1080 Full HD · 20 fps Fluid Motion · 48 kHz Stereo Studio Voice ·{" "}
              {customState?.voiceUsed ??
                activeLesson.prebuiltVoice ??
                `${selectedVoice} (Ready to Synthesize)`}
            </div>
          </div>

          {/* Stage Mode Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg shrink-0 self-start xl:self-end">
            <button
              type="button"
              onClick={() => setStageMode("master")}
              disabled={!hasMasterVideo}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                stageMode === "master"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              1080p Studio Master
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
              Live Motion Canvas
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
              Before / After Audit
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
          {stageMode === "master" && hasMasterVideo ? (
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#070B12]">
              <video
                key={activeMasterVideoUrl}
                src={activeMasterVideoUrl}
                controls
                playsInline
                preload="metadata"
                className="w-full aspect-video bg-[#070B12] block"
              />
              <div className="px-4 py-3 bg-[#0B111C] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
                <div className="font-mono tabular-nums">
                  {customState?.renderedVideoFilename
                    ? `Fresh Custom Render · ${formatFileSize(customState.renderedVideoSizeBytes ?? 0)}`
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
                    Real measurements pulled from{" "}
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
                        Human-grade Gemini Charon · 48 kHz Stereo
                      </dd>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-emerald-100">
                      <dt className="text-slate-500">Video Mastering</dt>
                      <dd className="font-mono text-slate-900 tabular-nums font-medium">
                        1920×1080 Full HD · 20 fps Fluid Motion
                      </dd>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-emerald-100">
                      <dt className="text-slate-500">Audio Loudness</dt>
                      <dd className="font-mono text-slate-900 tabular-nums">
                        Broadcast -16 LUFS · Highpass 65 Hz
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
                        Kinetic typography, animated before/after splits, live
                        typing Workspace simulator & moving data-flow diagrams
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-mono">✓</span>
                      <span>
                        Eliminates robotic boilerplate filler — tight, high-retention
                        studio instruction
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

          {/* Voiceover Re-Synthesis & Fluid 1080p MP4 Studio Controls */}
          <div className="mt-5 grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Script & Voiceover Mastering Panel */}
            <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Studio Voiceover & Fluid 1080p Producer
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Edit narration copy, switch studio voices, or render a fresh
                    1920×1080 20 fps MP4 for any of the 24 lessons.
                  </p>
                </div>

                <div className="flex items-center gap-2">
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
                        <span>
                          {hasMasterVideo
                            ? "Re-Render Fluid 1080p .MP4"
                            : "Produce & Render 1080p .MP4"}
                        </span>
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
                  Track: <strong className="text-slate-800">{activeLesson.level}</strong>
                </span>
                <span className="font-mono tabular-nums">
                  {activeScenes.length} Animated Scenes
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
