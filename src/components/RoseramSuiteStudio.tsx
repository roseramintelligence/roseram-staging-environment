import React, { useState, useMemo, useRef, useEffect, useCallback } from "react";
import {
  Play,
  Pause,
  Download,
  Volume2,
  ExternalLink,
  Copy,
  Check,
  Search,
  RefreshCw,
  Mic,
  Film,
  Sparkles,
  ArrowRight,
  RotateCcw,
  SlidersHorizontal,
  Loader2,
  Trash2,
  X,
} from "lucide-react";
import {
  ROSERAM_SUITE_TIERS,
  ROSERAM_SUITE_EPISODES,
  type SuiteTierId,
  type SuiteEpisode,
  type SuiteDialogueTurn,
} from "../data/roseramSuiteCatalog";
import { SUITE_COVER_IMAGES } from "../lib/suiteCoverImages";
import {
  buildTrainingCaptionsFromScript,
  type TrainingScene,
  type TrainingSceneLayout,
  type TrainingVisualThemeId,
} from "../lib/trainingVideoRenderer";
import { buildUniqueVisualStoryboard, type VisualLayoutId } from "../lib/suiteVisualDirector";
import {
  VFX_HUMAN_LABELS,
  getPrimaryVfxForLesson,
  type UniversalCanvas2D,
} from "../lib/cinemaMotionEngine";
import {
  DOC_SCENE_IMAGE_URLS,
  buildExplainerFilmStoryboard,
  renderExplainerFilmFrame,
  type DocAssetKey,
} from "../lib/explainerFilmEngine";

export type StudioView = "curriculum" | "suite" | "income" | "archive";
type StageMode = "video" | "canvas" | "studio";

interface SuiteMasterRecord {
  slug: string;
  filename: string;
  sizeBytes: number;
  durationSec: number;
  is60MinMaster: boolean;
  storage: "bundled" | "runtime";
  updatedAt: string;
  streamUrl: string;
  downloadUrl: string;
}

interface SuiteMasterJobStatus {
  slug: string;
  episodeNumber: number;
  tierName: string;
  lessonTitle: string;
  status: "idle" | "scripting" | "synthesizing" | "rendering" | "done" | "error";
  phaseLabel: string;
  progressPct: number;
  error?: string;
  durationSec?: number;
  sizeBytes?: number;
  updatedAt: string;
}

interface SuiteMastersApiState {
  totalEpisodes: number;
  ready60MinCount: number;
  readyPreviewCount: number;
  runtimeBytes: number;
  records: Record<string, SuiteMasterRecord>;
  activeJob: SuiteMasterJobStatus | null;
  queue: string[];
}

interface CustomDualHostState {
  audioUrl: string;
  audioBase64: string;
  durationSec: number;
  hostAVoice: string;
  hostBVoice: string;
}

const VOICE_OPTIONS = [
  { id: "Fenrir", label: "Fenrir — Bold High-Conviction Founder" },
  { id: "Puck", label: "Puck — Energetic Sharp Co-Host" },
  { id: "Charon", label: "Charon — Deep Executive Strategist" },
  { id: "Kore", label: "Kore — Crisp Editorial Authority" },
  { id: "Zephyr", label: "Zephyr — Bright High-Energy Closer" },
];

const SUITE_THEME_OPTIONS: Array<{ id: TrainingVisualThemeId; label: string }> = [
  { id: "spark-navy", label: "Spark · Midnight Navy & Silver" },
  { id: "neural-forest", label: "Neural · Forest Green & Brass" },
  { id: "agentic-burgundy", label: "Agentic · Deep Burgundy & Gold" },
  { id: "hyper-obsidian", label: "Hyper · Matte Black & Gold Laurel" },
  { id: "apex-sovereign", label: "Apex · Obsidian, Ivory & Crown Gold" },
];

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }
  return `${m}:${String(rem).padStart(2, "0")}`;
}

function formatMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function triggerBrowserDownload(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export interface RoseramSuiteStudioProps {
  activeView: Exclude<StudioView, "archive">;
  onChangeView: (view: StudioView) => void;
  exportSignal: number;
}

export const RoseramSuiteStudio: React.FC<RoseramSuiteStudioProps> = ({
  activeView,
  onChangeView,
  exportSignal,
}) => {
  const [tierFilter, setTierFilter] = useState<SuiteTierId | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string>(
    ROSERAM_SUITE_EPISODES[0].id
  );
  const [stageMode, setStageMode] = useState<StageMode>("video");
  const [videoError, setVideoError] = useState<string | null>(null);
  const [videoNonce, setVideoNonce] = useState(0);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Dual-Host Studio state (editable dialogue, theme override, live synthesis)
  const [dialogueByEp, setDialogueByEp] = useState<
    Record<string, SuiteDialogueTurn[]>
  >(() =>
    Object.fromEntries(
      ROSERAM_SUITE_EPISODES.map((ep) => [ep.id, ep.dialogue.map((d) => ({ ...d }))])
    )
  );
  const [themeByEp, setThemeByEp] = useState<
    Record<string, TrainingVisualThemeId>
  >(() =>
    Object.fromEntries(ROSERAM_SUITE_EPISODES.map((ep) => [ep.id, ep.themeId]))
  );
  const [hostAVoice, setHostAVoice] = useState("Fenrir");
  const [hostBVoice, setHostBVoice] = useState("Puck");
  const [customAudioByEp, setCustomAudioByEp] = useState<
    Record<string, CustomDualHostState>
  >({});
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isRenderingMp4, setIsRenderingMp4] = useState(false);
  const [studioStatus, setStudioStatus] = useState<string | null>(null);
  const [studioError, setStudioError] = useState<string | null>(null);

  // 60-Minute Master Render Engine state (synced with /api/suite/masters/status)
  const [mastersState, setMastersState] = useState<SuiteMastersApiState | null>(null);
  const [masterActionError, setMasterActionError] = useState<string | null>(null);
  const prevReadyCountRef = useRef<number>(0);

  // Live 1080p 60 FPS Documentary & Animated Explainer Stage playback state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasAudioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const docAssetsRef = useRef<Partial<Record<DocAssetKey, HTMLImageElement>>>({});
  const [assetsReadyTick, setAssetsReadyTick] = useState(0);
  const [canvasPlaying, setCanvasPlaying] = useState(false);
  const [canvasTime, setCanvasTime] = useState(0);
  const canvasTimeRef = useRef(0);

  // Income Modeler state (monthly sales per tier)
  const [monthlySales, setMonthlySales] = useState<Record<SuiteTierId, number>>({
    spark: 20,
    neural: 12,
    agentic: 4,
    hyper: 3,
    apex: 2,
  });

  const activeEpisode = useMemo<SuiteEpisode>(() => {
    return (
      ROSERAM_SUITE_EPISODES.find((e) => e.id === selectedEpisodeId) ??
      ROSERAM_SUITE_EPISODES[0]
    );
  }, [selectedEpisodeId]);

  const activeTier = useMemo(() => {
    return (
      ROSERAM_SUITE_TIERS.find((t) => t.id === activeEpisode.tierId) ??
      ROSERAM_SUITE_TIERS[0]
    );
  }, [activeEpisode.tierId]);

  const activeMaster = mastersState?.records[activeEpisode.id] ?? null;
  const activeJob = mastersState?.activeJob ?? null;
  const isJobRunning = Boolean(
    activeJob &&
      (activeJob.status === "scripting" ||
        activeJob.status === "synthesizing" ||
        activeJob.status === "rendering")
  );
  const isCurrentEpisodeBuilding = Boolean(
    isJobRunning && activeJob?.slug === activeEpisode.id
  );
  const isCurrentEpisodeQueued = Boolean(
    mastersState?.queue.includes(activeEpisode.id)
  );

  const fetchMastersStatus = useCallback(async () => {
    try {
      const resp = await fetch("/api/suite/masters/status");
      if (!resp.ok) return;
      const data = (await resp.json()) as SuiteMastersApiState;
      setMastersState(data);
      if (data.ready60MinCount > prevReadyCountRef.current) {
        setVideoNonce((n) => n + 1);
      }
      prevReadyCountRef.current = data.ready60MinCount;
    } catch {
      // silent retry on next poll
    }
  }, []);

  useEffect(() => {
    void fetchMastersStatus();
  }, [fetchMastersStatus]);

  useEffect(() => {
    if (!isJobRunning && (mastersState?.queue.length ?? 0) === 0) return;
    const timer = window.setInterval(() => {
      void fetchMastersStatus();
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isJobRunning, mastersState?.queue.length, fetchMastersStatus]);

  const handleRender60MinMaster = useCallback(async (slug: string) => {
    setMasterActionError(null);
    try {
      const resp = await fetch(`/api/suite/masters/build/${slug}`, {
        method: "POST",
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Could not start 60-min master build.");
      if (data.state) setMastersState(data.state);
    } catch (err: unknown) {
      setMasterActionError(
        err instanceof Error ? err.message : "Could not start 60-min master build."
      );
    }
  }, []);

  const handleQueueTier60Min = useCallback(
    async (tierId: SuiteTierId | "all") => {
      setMasterActionError(null);
      const targets = ROSERAM_SUITE_EPISODES.filter((ep) => {
        if (tierId !== "all" && ep.tierId !== tierId) return false;
        const rec = mastersState?.records[ep.id];
        return !rec || !rec.is60MinMaster;
      }).map((ep) => ep.id);

      if (targets.length === 0) return;
      try {
        const resp = await fetch("/api/suite/masters/queue", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slugs: targets }),
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || "Could not queue tier renders.");
        if (data.state) setMastersState(data.state);
      } catch (err: unknown) {
        setMasterActionError(
          err instanceof Error ? err.message : "Could not queue tier renders."
        );
      }
    },
    [mastersState]
  );

  const handleCancelQueue = useCallback(async () => {
    try {
      const resp = await fetch("/api/suite/masters/cancel", { method: "POST" });
      const data = await resp.json();
      if (data.state) setMastersState(data.state);
    } catch {
      // ignore
    }
  }, []);

  const handleClearRuntimeCache = useCallback(async () => {
    try {
      const resp = await fetch("/api/suite/masters/cache/all", { method: "DELETE" });
      const data = await resp.json();
      if (data.state) setMastersState(data.state);
    } catch {
      // ignore
    }
  }, []);

  const activeThemeId = themeByEp[activeEpisode.id] ?? activeEpisode.themeId;
  const activeDialogue = dialogueByEp[activeEpisode.id] ?? activeEpisode.dialogue;
  const customAudio = customAudioByEp[activeEpisode.id];
  const effectiveDuration =
    customAudio?.durationSec ??
    activeMaster?.durationSec ??
    activeEpisode.durationSec;

  // Handle top-bar Download .MP4 action
  const lastExportSignal = useRef(exportSignal);
  useEffect(() => {
    if (exportSignal !== lastExportSignal.current) {
      lastExportSignal.current = exportSignal;
      if (activeMaster) {
        triggerBrowserDownload(
          activeEpisode.videoDownloadUrl,
          `roseram-lesson${String(activeEpisode.number).padStart(2, "0")}-${activeEpisode.id}.mp4`
        );
      } else {
        void handleRender60MinMaster(activeEpisode.id);
      }
    }
  }, [exportSignal, activeEpisode, activeMaster, handleRender60MinMaster]);

  // Reset video error and pause canvas audio on lesson switch
  useEffect(() => {
    setVideoError(null);
    setStudioError(null);
    setStudioStatus(null);
    setMasterActionError(null);
    setCanvasPlaying(false);
    setCanvasTime(0);
    canvasTimeRef.current = 0;
    if (canvasAudioRef.current) {
      canvasAudioRef.current.pause();
      canvasAudioRef.current.currentTime = 0;
    }
  }, [selectedEpisodeId]);

  // Preload all 8 real-life documentary 35mm cinema stills once
  useEffect(() => {
    (Object.entries(DOC_SCENE_IMAGE_URLS) as Array<[Exclude<DocAssetKey, "tier-cover">, string]>).forEach(
      ([key, url]) => {
        if (docAssetsRef.current[key]) return;
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          docAssetsRef.current[key] = img;
          setAssetsReadyTick((t) => t + 1);
        };
        img.src = url;
      }
    );
  }, []);

  // Preload active tier's hardcover edition photo for Documentary Finale shot
  useEffect(() => {
    const src = SUITE_COVER_IMAGES[activeTier.id] || activeTier.coverAssetPath;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      docAssetsRef.current["tier-cover"] = img;
      setAssetsReadyTick((t) => t + 1);
    };
    img.src = src;
  }, [activeTier.id, activeTier.coverAssetPath]);

  const scaledScenes = useMemo<TrainingScene[]>(() => {
    const layoutMap: Record<VisualLayoutId, TrainingSceneLayout> = {
      "editorial-cover-stage": "title-kinetic",
      "split-contrast-versus": "before-after",
      "commission-growth-chart": "metric-spotlight",
      "process-blueprint-flow": "concept-diagram",
      "pullquote-spotlight": "title-kinetic",
      "live-script-terminal": "workspace-prompt",
      "staircase-ascension-ladder": "layer-stack",
      "scorecard-kpi-dashboard": "metric-spotlight",
      "objection-reframe-matrix": "before-after",
      "layered-pyramid-stack": "layer-stack",
      "execution-checklist-board": "checklist-steps",
      "closing-action-manifesto": "practice-challenge",
    };

    const storyboard = buildUniqueVisualStoryboard(activeEpisode, effectiveDuration);
    const macroBeats = storyboard.filter((b) => b.stage === 1);
    const count = Math.max(1, macroBeats.length);
    const fallbackCycle: TrainingSceneLayout[] = [
      "before-after",
      "concept-diagram",
      "metric-spotlight",
      "workspace-prompt",
      "layer-stack",
      "checklist-steps",
      "practice-challenge",
      "title-kinetic",
    ];
    let prevLayout: TrainingSceneLayout | null = null;

    return macroBeats.map((beat, idx) => {
      let mapped = layoutMap[beat.layout] ?? "concept-diagram";
      if (mapped === prevLayout) {
        mapped = fallbackCycle[(idx + activeEpisode.number) % fallbackCycle.length];
        if (mapped === prevLayout) {
          mapped = fallbackCycle[(idx + activeEpisode.number + 1) % fallbackCycle.length];
        }
      }
      prevLayout = mapped;

      return {
        id: `${activeEpisode.id}-live-ch-${idx + 1}`,
        startSec: (idx / count) * effectiveDuration,
        endSec: ((idx + 1) / count) * effectiveDuration,
        beatLabel: beat.chapterLabel,
        layout: mapped,
        kicker: beat.kicker,
        headline: beat.headline,
        subheadline: beat.subheadline,
        statValue: beat.statValue,
        statLabel: beat.statLabel,
        beforeLabel: "AMATEUR TRAP",
        beforeTitle: beat.beforeTitle,
        beforePoints: beat.beforePoints,
        afterLabel: `${activeTier.name.toUpperCase()} OPERATOR`,
        afterTitle: beat.afterTitle,
        afterPoints: beat.afterPoints,
        workspaceMode: "Plan",
        promptText: beat.promptText,
        outputTitle: `${activeTier.name} Execution Deliverables`,
        outputItems: beat.outputItems,
        nodes: beat.steps.map((s, si) => ({
          tag: s.tag,
          title: s.title,
          detail: s.detail,
          tone: si === 0 ? "ember" : si === 1 ? "sky" : "emerald",
        })),
        steps: beat.steps.map((s, si) => ({
          step: `0${si + 1}`,
          title: s.title,
          detail: s.detail,
        })),
        metrics: beat.metrics.slice(0, 3).map((m) => ({
          label: m.label,
          value: m.value,
          barPct: m.pct,
          note: m.note,
        })),
        layers: beat.steps.map((s, si) => ({
          badge: s.tag,
          title: s.title,
          role: s.detail,
          example: beat.afterPoints[si] || beat.subheadline,
        })),
        templateText: beat.actionDrill,
        challengePrompt: beat.promptText,
      };
    });
  }, [activeEpisode, activeTier.name, effectiveDuration]);

  const canvasCaptions = useMemo(() => {
    const joined = activeDialogue
      .map(
        (d) =>
          `${d.speaker.toUpperCase()}: ${d.text
            .replace(/<[^>]+>/g, "")
            .replace(/\|[^|]+\|/g, "")
            .trim()}`
      )
      .join(" ");
    return buildTrainingCaptionsFromScript(joined, effectiveDuration);
  }, [activeDialogue, effectiveDuration]);

  const filmStoryboard = useMemo(() => {
    return buildExplainerFilmStoryboard(activeEpisode, effectiveDuration);
  }, [activeEpisode, effectiveDuration]);

  const activeVfxLabel = useMemo(() => {
    if (activeEpisode.number === 1) return "Documentary & Animated Explainer Template";
    return VFX_HUMAN_LABELS[getPrimaryVfxForLesson(activeEpisode.number)];
  }, [activeEpisode.number]);

  // Render live 60 FPS Documentary & Animated Explainer frame in Live Stage mode
  const drawFrame = useCallback(
    (timeSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const dynamicAudio =
        0.34 + 0.56 * Math.abs(Math.sin(timeSec * 6.8) * 0.65 + Math.cos(timeSec * 3.7) * 0.35);
      renderExplainerFilmFrame({
        ctx: ctx as unknown as UniversalCanvas2D,
        width: canvas.width,
        height: canvas.height,
        episode: activeEpisode,
        shots: filmStoryboard.shots,
        captions: filmStoryboard.captions,
        timeSec,
        totalDurationSec: effectiveDuration,
        audioLevel: canvasPlaying ? dynamicAudio : 0.48,
        assets: docAssetsRef.current,
      });
    },
    [
      activeEpisode,
      filmStoryboard,
      effectiveDuration,
      canvasPlaying,
      assetsReadyTick,
    ]
  );

  useEffect(() => {
    if (stageMode !== "canvas") return;
    drawFrame(canvasTime);
  }, [stageMode, canvasTime, drawFrame]);

  useEffect(() => {
    if (stageMode !== "canvas" || !canvasPlaying) return;
    let rafId = 0;
    let lastPerf = performance.now();
    const tick = (now: number) => {
      const audio = canvasAudioRef.current;
      if (audio && !audio.paused && audio.readyState >= 2) {
        canvasTimeRef.current = audio.currentTime;
        setCanvasTime(audio.currentTime);
        drawFrame(audio.currentTime);
        rafId = requestAnimationFrame(tick);
      } else {
        // Smooth 60 FPS clock playback even on lessons without an audio track yet
        const dt = Math.min(0.1, (now - lastPerf) / 1000);
        lastPerf = now;
        const nextT = canvasTimeRef.current + dt;
        if (nextT >= effectiveDuration) {
          canvasTimeRef.current = 0;
          setCanvasTime(0);
          setCanvasPlaying(false);
          drawFrame(0);
          return;
        }
        canvasTimeRef.current = nextT;
        setCanvasTime(nextT);
        drawFrame(nextT);
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stageMode, canvasPlaying, drawFrame, effectiveDuration]);

  const handleToggleCanvasPlay = async () => {
    const audio = canvasAudioRef.current;
    if (canvasPlaying) {
      if (audio) audio.pause();
      setCanvasPlaying(false);
      return;
    }
    const hasAudioSrc = Boolean(customAudio?.audioUrl || activeMaster);
    if (audio && hasAudioSrc) {
      try {
        audio.currentTime = canvasTimeRef.current;
        await audio.play();
      } catch {
        // Fall through to silent 60 FPS visual preview playback
      }
    }
    setCanvasPlaying(true);
  };

  const handleSeekBeat = (beatIndex: number) => {
    const targetSec = filmStoryboard.shots[beatIndex]?.startSec ?? 0;
    if (stageMode === "video" && videoRef.current && activeMaster) {
      videoRef.current.currentTime = targetSec;
      videoRef.current.play().catch(() => {});
    } else if (stageMode === "canvas") {
      canvasTimeRef.current = targetSec;
      if (canvasAudioRef.current) {
        canvasAudioRef.current.currentTime = targetSec;
      }
      setCanvasTime(targetSec);
      drawFrame(targetSec);
    } else if (activeMaster) {
      setStageMode("video");
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.currentTime = targetSec;
          videoRef.current.play().catch(() => {});
        }
      }, 80);
    } else {
      canvasTimeRef.current = targetSec;
      setCanvasTime(targetSec);
      setStageMode("canvas");
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(activeEpisode.prompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      setCopiedPrompt(false);
    }
  };

  const handleUpdateTurn = (
    idx: number,
    patch: Partial<SuiteDialogueTurn>
  ) => {
    setDialogueByEp((prev) => {
      const list = [...(prev[activeEpisode.id] ?? activeEpisode.dialogue)];
      list[idx] = { ...list[idx], ...patch };
      return { ...prev, [activeEpisode.id]: list };
    });
  };

  const handleSynthesizeDualHost = async () => {
    setIsSynthesizing(true);
    setStudioError(null);
    setStudioStatus("Synthesizing genuine dual-host voices with Gemini 3.8 Studio TTS…");
    try {
      const res = await fetch("/api/tts/dual-host", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dialogue: activeDialogue,
          hostAVoice,
          hostBVoice,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Dual-host synthesis failed.");
      }

      const byteStr = atob(data.audioBase64);
      const bytes = new Uint8Array(byteStr.length);
      for (let i = 0; i < byteStr.length; i++) bytes[i] = byteStr.charCodeAt(i);
      const blob = new Blob([bytes], { type: data.mimeType || "audio/wav" });
      const audioUrl = URL.createObjectURL(blob);

      const dur = await new Promise<number>((resolve) => {
        const probe = new Audio(audioUrl);
        probe.addEventListener("loadedmetadata", () => {
          resolve(Number.isFinite(probe.duration) && probe.duration > 0 ? Math.round(probe.duration) : activeEpisode.durationSec);
        });
        probe.addEventListener("error", () => resolve(activeEpisode.durationSec));
      });

      setCustomAudioByEp((prev) => ({
        ...prev,
        [activeEpisode.id]: {
          audioUrl,
          audioBase64: data.audioBase64,
          durationSec: dur,
          hostAVoice,
          hostBVoice,
        },
      }));
      setStudioStatus(
        `Fresh dual-host studio audio ready (${formatClock(dur)} · ${hostAVoice} & ${hostBVoice}).`
      );
    } catch (err) {
      setStudioError(
        err instanceof Error ? err.message : "Could not synthesize dual-host audio."
      );
      setStudioStatus(null);
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleRenderCustomMp4 = async () => {
    setIsRenderingMp4(true);
    setStudioError(null);
    setStudioStatus("Encoding 1080p HD MP4 master on server…");
    try {
      const res = await fetch("/api/training/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: activeEpisode.id,
          episodeNumber: activeEpisode.number,
          chapterTitle: `${activeTier.name} — ${activeTier.tagline}`,
          lessonTitle: activeEpisode.title,
          themeId: activeThemeId,
          scenes: scaledScenes,
          captions: canvasCaptions,
          durationSec: effectiveDuration,
          showCaptions: true,
          showHud: true,
          customAudioBase64: customAudio?.audioBase64 ?? null,
          customAudioExt: "wav",
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Could not render custom MP4.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      triggerBrowserDownload(
        url,
        `roseram-custom-lesson${String(activeEpisode.number).padStart(2, "0")}-${activeEpisode.id}-1080p.mp4`
      );
      setTimeout(() => URL.revokeObjectURL(url), 15000);
      setStudioStatus("Custom 1080p HD MP4 downloaded.");
    } catch (err) {
      setStudioError(
        err instanceof Error ? err.message : "Custom MP4 render failed."
      );
      setStudioStatus(null);
    } finally {
      setIsRenderingMp4(false);
    }
  };

  // Filtered sidebar groups
  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ROSERAM_SUITE_TIERS.filter(
      (t) => tierFilter === "all" || t.id === tierFilter
    )
      .map((tier) => ({
        tier,
        episodes: ROSERAM_SUITE_EPISODES.filter((ep) => {
          if (ep.tierId !== tier.id) return false;
          if (!q) return true;
          return (
            ep.title.toLowerCase().includes(q) ||
            ep.summary.toLowerCase().includes(q) ||
            ep.hook.toLowerCase().includes(q) ||
            tier.name.toLowerCase().includes(q)
          );
        }),
      }))
      .filter((g) => g.episodes.length > 0);
  }, [tierFilter, searchQuery]);

  // Income Modeler calculations
  const incomeMetrics = useMemo(() => {
    let monthlyGross = 0;
    let monthlyComm = 0;
    let totalSales = 0;
    const rows = ROSERAM_SUITE_TIERS.map((tier) => {
      const count = monthlySales[tier.id] || 0;
      const gross = count * tier.priceUsd;
      const comm = count * tier.commissionUsd;
      monthlyGross += gross;
      monthlyComm += comm;
      totalSales += count;
      return { tier, count, gross, comm };
    });
    return {
      rows,
      monthlyGross,
      monthlyComm,
      annualComm: monthlyComm * 12,
      totalSales,
      avgComm: totalSales > 0 ? monthlyComm / totalSales : 0,
    };
  }, [monthlySales]);

  // =========================================================================
  // VIEW 2: PRODUCT SUITE OVERVIEW (5 LUXURY BOOK-CLOTH EDITIONS)
  // =========================================================================
  if (activeView === "suite") {
    return (
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-slate-500 tracking-wide">
              Roseram Product Suite · 5 Tiers · 75% Eligible Net Commission
            </p>
            <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-slate-950 leading-[1.12] [text-wrap:balance]">
              Anyone can create an app. Almost nobody develops the person worthy of real income.
            </h1>
            <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-2xl">
              Five progressive editions — from $25 AI &amp; self-development foundations to $3,000 executive leadership &amp; super intelligence — scaled with {ROSERAM_SUITE_EPISODES.length} full 60+ minute dual-host HD masterclasses ready to stream, render, and download as .MP4 for your platform.
            </p>
          </div>

          <div className="mt-12 divide-y divide-slate-200 border-t border-b border-slate-200">
            {ROSERAM_SUITE_TIERS.map((tier) => {
              const tierEpisodes = ROSERAM_SUITE_EPISODES.filter(
                (e) => e.tierId === tier.id
              );
              const coverSrc = SUITE_COVER_IMAGES[tier.id] || tier.coverAssetPath;
              return (
                <article
                  key={tier.id}
                  className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
                >
                  <div className="lg:col-span-5">
                    <div
                      className="relative w-full aspect-video lg:h-full rounded-xl overflow-hidden border border-slate-200/80"
                      style={{ backgroundColor: tier.surfaceHex }}
                    >
                      <img
                        src={coverSrc}
                        alt={`${tier.name} — ${tier.editionFinish}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 text-white">
                        <p className="text-xs font-mono text-white/75">
                          {tier.index}. {tier.level} · {tier.tagline}
                        </p>
                        <p className="mt-1 text-lg font-bold tracking-tight">
                          {tier.name}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-baseline justify-between gap-4">
                        <div>
                          <p className="text-xs font-mono text-slate-500">
                            {tier.index}. {tier.level} · {tier.subtitle}
                          </p>
                          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950">
                            {tier.name} — {tier.tagline}
                          </h2>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold font-mono tabular-nums text-slate-950">
                            {formatUsd(tier.priceUsd)}
                          </div>
                          <p className="text-xs text-slate-500">
                            USD · one-time price
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                        {tier.description}
                      </p>

                      <div className="mt-5 pt-4 border-t border-slate-200/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                        <span className="font-mono font-semibold text-emerald-800 tabular-nums">
                          75% eligible net commission ({formatUsd(tier.commissionUsd)})
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span>{tier.editionFinish}</span>
                      </div>

                      <div className="mt-5 space-y-1.5">
                        {tierEpisodes.map((ep) => {
                          const rec = mastersState?.records[ep.id];
                          return (
                            <button
                              key={ep.id}
                              type="button"
                              onClick={() => {
                                setSelectedEpisodeId(ep.id);
                                setTierFilter(tier.id);
                                setStageMode("video");
                                onChangeView("curriculum");
                              }}
                              className="w-full text-left flex items-center justify-between gap-4 py-2 px-3 rounded-lg hover:bg-white transition-colors group cursor-pointer"
                            >
                              <span className="text-sm text-slate-800 group-hover:text-slate-950 font-medium truncate">
                                <span className="font-mono text-xs text-slate-400 mr-2.5 tabular-nums">
                                  {String(ep.number).padStart(2, "0")}
                                </span>
                                {ep.title}
                              </span>
                              <span className="text-xs font-mono text-slate-500 shrink-0 tabular-nums">
                                {rec?.is60MinMaster
                                  ? `${formatClock(rec.durationSec)} · HD`
                                  : rec
                                    ? `${formatClock(rec.durationSec)} · 24fps Cinema`
                                    : "60m render"}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEpisodeId(tierEpisodes[0].id);
                          setTierFilter(tier.id);
                          setStageMode("video");
                          onChangeView("curriculum");
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Watch {tier.shortName} ({tierEpisodes.length} Lessons)</span>
                      </button>

                      {tierEpisodes.some((ep) => !mastersState?.records[ep.id]?.is60MinMaster) && (
                        <button
                          type="button"
                          onClick={() => {
                            void handleQueueTier60Min(tier.id);
                            setSelectedEpisodeId(tierEpisodes[0].id);
                            setTierFilter(tier.id);
                            onChangeView("curriculum");
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Film className="w-3.5 h-3.5 text-amber-700" />
                          <span>Render All {tier.shortName} 60m .MP4s</span>
                        </button>
                      )}

                      <a
                        href={tier.productUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>{tier.ctaLabel}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    );
  }

  // =========================================================================
  // VIEW 3: INTERACTIVE 75% COMMISSION INCOME MODELER
  // =========================================================================
  if (activeView === "income") {
    return (
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-mono text-slate-500">
                75% Eligible Net Commission Economics · Roseram 5-Tier Ladder
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 [text-wrap:balance]">
                Model your monthly online income across all five editions.
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                Adjust monthly conversions per tier to see how accessible entry offers ($25–$100) and high-ticket authority ($500–$3,000) combine into a real independent income. Examples reflect 75% eligible net commission before applicable deductions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg">
              {[
                {
                  label: "First Proof",
                  vals: { spark: 12, neural: 4, agentic: 1, hyper: 0, apex: 0 },
                },
                {
                  label: "Full-Time",
                  vals: { spark: 20, neural: 12, agentic: 4, hyper: 3, apex: 1 },
                },
                {
                  label: "Apex Scale",
                  vals: { spark: 25, neural: 15, agentic: 6, hyper: 4, apex: 3 },
                },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setMonthlySales(preset.vals)}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:bg-white hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Summary KPI Row */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 border-y border-slate-200 py-7 bg-white px-6 rounded-xl">
            <div>
              <p className="text-xs font-mono text-slate-500">
                Monthly Eligible Net Commission
              </p>
              <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-slate-950">
                {formatUsd(incomeMetrics.monthlyComm)}
              </p>
            </div>
            <div>
              <p className="text-xs font-mono text-slate-500">
                Annualized Commission Run Rate
              </p>
              <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-emerald-800">
                {formatUsd(incomeMetrics.annualComm)}
              </p>
            </div>
            <div>
              <p className="text-xs font-mono text-slate-500">
                Monthly Unit Conversions
              </p>
              <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-slate-950">
                {incomeMetrics.totalSales}
              </p>
            </div>
            <div>
              <p className="text-xs font-mono text-slate-500">
                Average Commission / Sale
              </p>
              <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-slate-950">
                {formatUsd(incomeMetrics.avgComm)}
              </p>
            </div>
          </div>

          {/* Interactive Sliders + Tier Breakdown */}
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-6">
              {incomeMetrics.rows.map(({ tier, count, comm }) => {
                const max =
                  tier.id === "spark"
                    ? 60
                    : tier.id === "neural"
                      ? 40
                      : tier.id === "agentic"
                        ? 20
                        : tier.id === "hyper"
                          ? 15
                          : 10;
                return (
                  <div
                    key={tier.id}
                    className="pb-6 border-b border-slate-200 last:border-b-0"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div>
                        <label
                          htmlFor={`slider-${tier.id}`}
                          className="text-sm font-bold text-slate-950"
                        >
                          {tier.index}. {tier.name} ({formatUsd(tier.priceUsd)})
                        </label>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {formatUsd(tier.commissionUsd)} commission per sale · {tier.level}
                        </p>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <span className="text-sm font-bold text-slate-950">
                          {count} sales
                        </span>
                        <span className="text-xs text-slate-400 mx-2">/</span>
                        <span className="text-sm font-bold text-emerald-800">
                          {formatUsd(comm)}
                        </span>
                      </div>
                    </div>

                    <input
                      id={`slider-${tier.id}`}
                      type="range"
                      min={0}
                      max={max}
                      step={1}
                      value={count}
                      onChange={(e) =>
                        setMonthlySales((prev) => ({
                          ...prev,
                          [tier.id]: Number(e.target.value),
                        }))
                      }
                      className="mt-3 w-full accent-slate-900 cursor-pointer"
                    />
                    <div className="mt-1 flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                      <span>0</span>
                      <span>{Math.round(max / 2)}</span>
                      <span>{max} / mo</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-950">
                    Revenue Mix by Edition
                  </h2>
                  <SlidersHorizontal className="w-4 h-4 text-slate-400" />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Notice how a handful of Hyper &amp; Apex executive decisions outperform high-volume hustle.
                </p>

                <div className="mt-6 space-y-4">
                  {incomeMetrics.rows.map(({ tier, comm }) => {
                    const share =
                      incomeMetrics.monthlyComm > 0
                        ? (comm / incomeMetrics.monthlyComm) * 100
                        : 0;
                    return (
                      <div key={tier.id}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-800">
                            {tier.name}
                          </span>
                          <span className="font-mono tabular-nums text-slate-600">
                            {formatUsd(comm)} ({share.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-200"
                            style={{
                              width: `${Math.max(share, comm > 0 ? 3 : 0)}%`,
                              backgroundColor: tier.surfaceHex,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Ready to build the personal standards, media distribution, and closing conviction required for this mix?
                  </p>
                  <button
                    type="button"
                    onClick={() => onChangeView("curriculum")}
                    className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <span>Return to 36-Lesson Training Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  // =========================================================================
  // VIEW 1 (DEFAULT): FULL 36-LESSON PRODUCT SUITE TRAINING STUDIO
  // =========================================================================
  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-[calc(100vh-60px)] bg-[#F8F9FB]">
      {/* Hidden audio driver for Live 1080p Canvas mode */}
      <audio
        ref={canvasAudioRef}
        src={customAudio?.audioUrl || (activeMaster ? activeEpisode.audioStreamUrl : undefined)}
        preload="metadata"
        onEnded={() => setCanvasPlaying(false)}
        className="hidden"
      />

      {/* Left Sidebar: 5-Tier 36-Lesson Curriculum */}
      <aside className="w-full lg:w-[364px] xl:w-[388px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-[#F8F9FB] flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-white">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-bold tracking-tight text-slate-950">
              Product Suite Curriculum
            </h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {ROSERAM_SUITE_EPISODES.length} Lessons · {mastersState?.ready60MinCount ?? 10} Ready 60m+
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Full 60+ min Marcus &amp; Devon Documentary &amp; Animated Explainer Films across Spark (5), Neural (6), Agentic (7), Hyper (8), and Apex (10).
          </p>

          {(mastersState?.ready60MinCount ?? 10) < ROSERAM_SUITE_EPISODES.length && (
            <button
              type="button"
              disabled={isJobRunning}
              onClick={() => void handleQueueTier60Min("all")}
              className="mt-3 w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 disabled:opacity-60 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              {isJobRunning ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
                  <span>
                    Rendering Queue ({(mastersState?.queue.length ?? 0) + 1} Remaining)…
                  </span>
                </>
              ) : (
                <>
                  <Film className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    Render All {ROSERAM_SUITE_EPISODES.length - (mastersState?.ready60MinCount ?? 10)} Remaining 60m .MP4s
                  </span>
                </>
              )}
            </button>
          )}

          {/* Search */}
          <div className="mt-3 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics, tiers, or lessons…"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F8F9FB] border border-slate-200 rounded-md text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
            />
          </div>

          {/* Interactive Tier Filter Segmented Controls */}
          <div className="mt-3 flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setTierFilter("all")}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tierFilter === "all"
                  ? "bg-white text-slate-950 shadow-sm"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              All
            </button>
            {ROSERAM_SUITE_TIERS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTierFilter(t.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tierFilter === t.id
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {t.shortName}
              </button>
            ))}
          </div>
        </div>

        {/* Grouped 36-Lesson List */}
        <div className="flex-1 overflow-y-auto max-h-[380px] lg:max-h-[calc(100vh-248px)]">
          {filteredGroups.map(({ tier, episodes }) => {
            const unrenderedInTier = episodes.filter(
              (ep) => !mastersState?.records[ep.id]?.is60MinMaster
            ).length;
            return (
              <div key={tier.id}>
                <div className="sticky top-0 z-10 px-4 py-2 bg-[#EEF1F5] border-y border-slate-200/90 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-semibold text-slate-700 truncate">
                    {tier.index}. {tier.name} · {formatUsd(tier.priceUsd)} ({episodes.length})
                  </span>
                  {unrenderedInTier > 0 ? (
                    <button
                      type="button"
                      onClick={() => void handleQueueTier60Min(tier.id)}
                      className="text-[11px] font-mono font-semibold text-slate-900 hover:text-amber-700 transition-colors shrink-0 cursor-pointer"
                    >
                      Render {unrenderedInTier}× 60m
                    </button>
                  ) : (
                    <span className="text-[11px] font-mono text-emerald-800 tabular-nums shrink-0">
                      All 60m Ready
                    </span>
                  )}
                </div>

                <div className="divide-y divide-slate-200/80">
                  {episodes.map((ep) => {
                    const isSelected = ep.id === activeEpisode.id;
                    const rec = mastersState?.records[ep.id];
                    const isBuildingThis = isJobRunning && activeJob?.slug === ep.id;
                    const isQueuedThis = mastersState?.queue.includes(ep.id);
                    return (
                      <button
                        key={ep.id}
                        type="button"
                        onClick={() => setSelectedEpisodeId(ep.id)}
                        className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-white"
                            : "hover:bg-white/70 bg-transparent"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 tabular-nums">
                              <span
                                className={
                                  isSelected
                                    ? "font-bold text-slate-950"
                                    : "text-slate-500"
                                }
                              >
                                Lesson {String(ep.number).padStart(2, "0")}
                              </span>
                              <span aria-hidden="true">·</span>
                              {rec?.is60MinMaster ? (
                                <span className="text-emerald-800 font-semibold">
                                  {formatClock(rec.durationSec)} · 60m+ HD
                                </span>
                              ) : isBuildingThis ? (
                                <span className="text-amber-700 font-semibold">
                                  Rendering {activeJob?.progressPct ?? 0}%
                                </span>
                              ) : isQueuedThis ? (
                                <span className="text-amber-700">Queued 60m</span>
                              ) : rec ? (
                                <span className="text-slate-700 font-medium">
                                  {formatClock(rec.durationSec)} · 24fps Explainer
                                </span>
                              ) : (
                                <span>60m Ready to Render</span>
                              )}
                            </div>
                            <p
                              className={`mt-1 text-[13px] leading-snug ${
                                isSelected
                                  ? "font-bold text-slate-950"
                                  : "font-medium text-slate-700"
                              }`}
                            >
                              {ep.title}
                            </p>
                          </div>
                          {isSelected && (
                            <span className="mt-1 text-[11px] font-mono font-semibold text-[#B45309] shrink-0">
                              Active
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {filteredGroups.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-500">
              No training lessons match “{searchQuery}”.
            </div>
          )}
        </div>
      </aside>

      {/* Main Broadcast Stage & Editorial Playbook */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-7 lg:py-9">
          {/* Lesson Header */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500">
                <span className="font-semibold text-slate-900">
                  Lesson {String(activeEpisode.number).padStart(2, "0")}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeTier.index}. {activeTier.name}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {formatUsd(activeTier.priceUsd)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-800 font-semibold tabular-nums">
                  {formatUsd(activeTier.commissionUsd)} commission (75%)
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeVfxLabel}</span>
              </div>

              <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 leading-tight [text-wrap:balance]">
                Lesson {activeEpisode.number}: {activeEpisode.title}
              </h1>
              <p className="mt-2 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                {activeEpisode.hook}
              </p>
            </div>

            {/* Stage Mode Switch */}
            <div className="inline-flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg shrink-0">
              <button
                type="button"
                onClick={() => setStageMode("video")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  stageMode === "video"
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                HD Video Master
              </button>
              <button
                type="button"
                onClick={() => setStageMode("canvas")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  stageMode === "canvas"
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                1080p Live Stage
              </button>
              <button
                type="button"
                onClick={() => setStageMode("studio")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  stageMode === "studio"
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                Dual-Host Studio
              </button>
            </div>
          </div>

          {/* Active 60-Min Batch Queue Progress Strip (Only visible when rendering) */}
          {isJobRunning && activeJob && (
            <div className="mt-5 rounded-xl border border-amber-300/80 bg-amber-50/70 px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Loader2 className="w-4 h-4 text-amber-700 animate-spin shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-950 truncate">
                      Rendering 60+ Min Cinema Master · Lesson {String(activeJob.episodeNumber).padStart(2, "0")}: {activeJob.lessonTitle}
                    </p>
                    <p className="text-xs text-slate-600 font-mono truncate">
                      {activeJob.phaseLabel} ({activeJob.progressPct}%)
                      {(mastersState?.queue.length ?? 0) > 0
                        ? ` · ${mastersState?.queue.length} more queued`
                        : ""}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCancelQueue()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-amber-300 bg-white hover:bg-amber-50 text-xs font-semibold text-slate-800 shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Stop Queue</span>
                </button>
              </div>
              <div className="mt-2.5 h-1.5 rounded-full bg-amber-200/80 overflow-hidden">
                <div
                  className="h-full bg-slate-950 transition-all duration-500"
                  style={{ width: `${Math.max(4, activeJob.progressPct)}%` }}
                />
              </div>
            </div>
          )}

          {masterActionError && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
              {masterActionError}
            </div>
          )}

          {/* Dominant Stage Frame */}
          <div className="mt-6">
            {stageMode === "video" && (
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#070B12]">
                <div className="relative aspect-video bg-[#070B12]">
                  {activeMaster ? (
                    <>
                      <video
                        key={`${activeEpisode.id}-${activeMaster.filename}-${videoNonce}`}
                        ref={videoRef}
                        src={`${activeEpisode.videoStreamUrl}?v=${videoNonce}`}
                        poster={activeEpisode.posterUrl}
                        controls
                        playsInline
                        preload="metadata"
                        onCanPlay={() => setVideoError(null)}
                        onError={() =>
                          setVideoError(
                            "Stream momentarily interrupted — retry playback or switch to 1080p Live Stage."
                          )
                        }
                        className="w-full h-full object-contain bg-[#070B12]"
                      />
                      {videoError && (
                        <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center">
                          <p className="text-sm text-slate-200 max-w-md">
                            {videoError}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setVideoError(null);
                              setVideoNonce((n) => n + 1);
                            }}
                            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-slate-950 text-xs font-semibold cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Retry Video Stream</span>
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="relative w-full h-full">
                      <img
                        src={activeEpisode.posterUrl}
                        alt={activeEpisode.title}
                        className="w-full h-full object-cover opacity-55"
                      />
                      <div className="absolute inset-0 bg-slate-950/65 flex flex-col items-center justify-center p-6 text-center">
                        <p className="text-xs font-mono text-amber-300 tracking-wide">
                          LESSON {String(activeEpisode.number).padStart(2, "0")} · {activeTier.name} · 60+ MIN DOCUMENTARY EXPLAINER
                        </p>
                        <h2 className="mt-2 text-lg sm:text-2xl font-bold text-white max-w-xl leading-snug">
                          {activeEpisode.title}
                        </h2>
                        <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed">
                          Render this lesson into a full 60+ minute Marcus &amp; Devon Real-Life Documentary &amp; Animated Explainer .MP4 with multi-cam broadcast studio, 35mm documentary B-roll, live whiteboard diagrams, and synced subtitles — or preview the live 1080p Stage right now.
                        </p>
                        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                          <button
                            type="button"
                            disabled={isCurrentEpisodeBuilding || isCurrentEpisodeQueued}
                            onClick={() => void handleRender60MinMaster(activeEpisode.id)}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
                          >
                            {isCurrentEpisodeBuilding ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Rendering 60m .MP4 ({activeJob?.progressPct ?? 0}%)…</span>
                              </>
                            ) : isCurrentEpisodeQueued ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Queued for 60m Render…</span>
                              </>
                            ) : (
                              <>
                                <Film className="w-4 h-4" />
                                <span>Render 60-Min HD .MP4</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setStageMode("canvas")}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Open 1080p Live Stage</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Clean Action Strip Below Video */}
                <div className="px-4 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-600 font-mono truncate">
                    {activeMaster ? (
                      <>
                        {activeEpisode.hostLabel} ·{" "}
                        <span className="font-semibold text-slate-950 tabular-nums">
                          {formatClock(activeMaster.durationSec)}
                        </span>{" "}
                        · {formatMb(activeMaster.sizeBytes)}
                        {activeMaster.is60MinMaster
                          ? " · 60+ Min Documentary Film"
                          : " · 24fps Documentary Explainer"}
                      </>
                    ) : (
                      <>
                        {activeEpisode.hostLabel} · 60+ Min Documentary Film Ready to Produce
                      </>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(!activeMaster || !activeMaster.is60MinMaster) && (
                      <button
                        type="button"
                        disabled={isCurrentEpisodeBuilding || isCurrentEpisodeQueued}
                        onClick={() => void handleRender60MinMaster(activeEpisode.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-amber-300 bg-amber-50 hover:bg-amber-100 disabled:opacity-60 text-xs font-semibold text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isCurrentEpisodeBuilding ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-700" />
                        ) : (
                          <Film className="w-3.5 h-3.5 text-amber-700" />
                        )}
                        <span>
                          {isCurrentEpisodeBuilding
                            ? `Rendering (${activeJob?.progressPct ?? 0}%)`
                            : activeMaster
                              ? "Upgrade to 60-Min .MP4"
                              : "Render 60-Min .MP4"}
                        </span>
                      </button>
                    )}

                    {activeMaster && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            triggerBrowserDownload(
                              activeEpisode.audioDownloadUrl,
                              `roseram-lesson${String(activeEpisode.number).padStart(2, "0")}-${activeEpisode.id}.mp3`
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-slate-500" />
                          <span>Download .MP3</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            triggerBrowserDownload(
                              activeEpisode.videoDownloadUrl,
                              `roseram-lesson${String(activeEpisode.number).padStart(2, "0")}-${activeEpisode.id}.mp4`
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>
                            {activeMaster.is60MinMaster
                              ? "Download 60-Min .MP4"
                              : "Download 24fps .MP4"}
                          </span>
                        </button>
                      </>
                    )}

                    {(mastersState?.runtimeBytes ?? 0) > 0 && (
                      <button
                        type="button"
                        onClick={() => void handleClearRuntimeCache()}
                        title="Clear temporary server-rendered 60m files after downloading"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear Cache ({formatMb(mastersState?.runtimeBytes ?? 0)})</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {stageMode === "canvas" && (
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#070B12]">
                <canvas
                  ref={canvasRef}
                  width={1920}
                  height={1080}
                  className="w-full aspect-video block bg-[#070B12]"
                />
                <div className="px-4 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-[220px]">
                    <button
                      type="button"
                      onClick={handleToggleCanvasPlay}
                      className="w-9 h-9 rounded-lg bg-slate-950 hover:bg-slate-800 text-white flex items-center justify-center shrink-0 cursor-pointer"
                      aria-label={canvasPlaying ? "Pause" : "Play"}
                    >
                      {canvasPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4 ml-0.5" />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={effectiveDuration}
                      step={0.1}
                      value={canvasTime}
                        onChange={(e) => {
                        const t = Number(e.target.value);
                        canvasTimeRef.current = t;
                        setCanvasTime(t);
                        if (canvasAudioRef.current) {
                          canvasAudioRef.current.currentTime = t;
                        }
                        drawFrame(t);
                      }}
                      aria-label="Playback position"
                      className="flex-1 accent-slate-950 cursor-pointer"
                    />
                    <span className="text-xs font-mono text-slate-600 tabular-nums shrink-0">
                      {formatClock(canvasTime)} / {formatClock(effectiveDuration)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                    <span>60 FPS Documentary &amp; Animated Explainer Stage</span>
                  </div>
                </div>
              </div>
            )}

            {stageMode === "studio" && (
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
                  <div>
                    <h2 className="text-base font-bold text-slate-950">
                      Dual-Host Screenplay &amp; Studio Voice Producer
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Edit any line or delivery direction (supports vocal cues like &lt;laugh&gt;, &lt;breath&gt;, |yeah|), re-synthesize genuine dual-host audio, and export a fresh 1080p MP4.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDialogueByEp((prev) => ({
                        ...prev,
                        [activeEpisode.id]: activeEpisode.dialogue.map((d) => ({
                          ...d,
                        })),
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Script</span>
                  </button>
                </div>

                {/* Host Voice & Edition Theme Controls */}
                <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Marcus (Lead Host Voice)
                    </label>
                    <select
                      value={hostAVoice}
                      onChange={(e) => setHostAVoice(e.target.value)}
                      className="w-full text-xs bg-[#F8F9FB] border border-slate-200 rounded-md px-3 py-2 text-slate-900"
                    >
                      {VOICE_OPTIONS.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Devon (Co-Host Voice)
                    </label>
                    <select
                      value={hostBVoice}
                      onChange={(e) => setHostBVoice(e.target.value)}
                      className="w-full text-xs bg-[#F8F9FB] border border-slate-200 rounded-md px-3 py-2 text-slate-900"
                    >
                      {VOICE_OPTIONS.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Visual Book-Cloth Palette
                    </label>
                    <select
                      value={activeThemeId}
                      onChange={(e) =>
                        setThemeByEp((prev) => ({
                          ...prev,
                          [activeEpisode.id]: e.target
                            .value as TrainingVisualThemeId,
                        }))
                      }
                      className="w-full text-xs bg-[#F8F9FB] border border-slate-200 rounded-md px-3 py-2 text-slate-900"
                    >
                      {SUITE_THEME_OPTIONS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Editable Screenplay Turns */}
                <div className="mt-5 space-y-4">
                  {activeDialogue.map((turn, idx) => (
                    <div
                      key={idx}
                      className="pt-4 border-t border-slate-100 first:border-t-0 first:pt-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-mono font-bold text-slate-900">
                          {String(idx + 1).padStart(2, "0")}. {turn.speaker}
                        </span>
                        <input
                          type="text"
                          value={turn.style}
                          onChange={(e) =>
                            handleUpdateTurn(idx, { style: e.target.value })
                          }
                          aria-label={`${turn.speaker} delivery direction`}
                          className="flex-1 max-w-md text-xs text-slate-500 bg-[#F8F9FB] border border-slate-200 rounded px-2.5 py-1 focus:outline-none focus:border-slate-400"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={turn.text}
                        onChange={(e) =>
                          handleUpdateTurn(idx, { text: e.target.value })
                        }
                        className="w-full text-sm text-slate-800 bg-[#F8F9FB] border border-slate-200 rounded-lg px-3 py-2 leading-relaxed focus:outline-none focus:border-slate-400"
                      />
                    </div>
                  ))}
                </div>

                {/* Production Controls */}
                <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={isSynthesizing}
                      onClick={handleSynthesizeDualHost}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 disabled:opacity-50 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>
                        {isSynthesizing
                          ? "Recording Dual-Host Audio…"
                          : "Re-Synthesize Dual-Host Audio"}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={isRenderingMp4 || isSynthesizing}
                      onClick={handleRenderCustomMp4}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Film className="w-3.5 h-3.5 text-slate-600" />
                      <span>
                        {isRenderingMp4
                          ? "Encoding 1080p MP4…"
                          : "Export Custom 1080p .MP4"}
                      </span>
                    </button>
                  </div>

                  {customAudio && (
                    <audio
                      controls
                      src={customAudio.audioUrl}
                      className="h-9 max-w-xs"
                    />
                  )}
                </div>

                {studioStatus && (
                  <p className="mt-3 text-xs font-medium text-emerald-800">
                    {studioStatus}
                  </p>
                )}
                {studioError && (
                  <p className="mt-3 text-xs font-medium text-rose-700">
                    {studioError}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Documentary & Animated Explainer Scene Scrubber Strip */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {filmStoryboard.shots.slice(0, 12).map((sh, idx) => (
              <button
                key={`${activeEpisode.id}-shot-${idx}`}
                type="button"
                onClick={() => handleSeekBeat(idx)}
                className="text-left p-3 rounded-lg border border-slate-200 bg-white hover:border-slate-400 transition-colors cursor-pointer"
              >
                <div className="text-[11px] font-mono text-slate-500 tabular-nums truncate">
                  {String(idx + 1).padStart(2, "0")} · {formatClock(sh.startSec)}
                </div>
                <p className="mt-1 text-xs font-semibold text-slate-900 line-clamp-1 leading-snug">
                  {sh.actLabel}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-1">
                  {sh.diagramTitle || sh.overlayHeadline || sh.lowerThirdName || sh.slamLines?.join(" ")}
                </p>
              </button>
            ))}
          </div>

          {/* Editorial Lesson Playbook & Tier Edition Showcase (Whitespace + Hairlines, No Nested Boxes) */}
          <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left: Core Truth, Action Drill, Implementation Prompt */}
            <div className="lg:col-span-7 space-y-7">
              <div>
                <h2 className="text-xs font-mono text-slate-500">
                  Core Principle
                </h2>
                <p className="mt-2 text-lg font-semibold text-slate-950 leading-snug">
                  {activeEpisode.coreTruth}
                </p>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {activeEpisode.summary}
                </p>
              </div>

              <div className="pt-6 border-t border-slate-200">
                <h3 className="text-xs font-mono text-slate-500">
                  Field Action Drill
                </h3>
                <p className="mt-2 text-sm text-slate-800 leading-relaxed">
                  {activeEpisode.actionDrill}
                </p>
              </div>

              <div className="pt-6 border-t border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-mono text-slate-500">
                    Implementation Prompt
                  </h3>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
                  >
                    {copiedPrompt ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Prompt</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-2.5 p-4 rounded-lg bg-white border border-slate-200 font-mono text-xs text-slate-800 leading-relaxed">
                  {activeEpisode.prompt}
                </p>
              </div>
            </div>

            {/* Right: Luxury Book-Cloth Edition Card */}
            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
                <div
                  className="relative aspect-video overflow-hidden"
                  style={{ backgroundColor: activeTier.surfaceHex }}
                >
                  <img
                    src={
                      SUITE_COVER_IMAGES[activeTier.id] ||
                      activeTier.coverAssetPath
                    }
                    alt={`${activeTier.name} — ${activeTier.editionFinish}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <p className="text-[11px] font-mono text-white/80">
                      {activeTier.level} · {activeTier.tagline}
                    </p>
                    <p className="text-base font-bold">{activeTier.name}</p>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-950">
                        {activeTier.subtitle}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {activeTier.editionFinish}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-lg font-bold font-mono tabular-nums text-slate-950">
                        {formatUsd(activeTier.priceUsd)}
                      </span>
                      <p className="text-[11px] text-slate-500">one-time</p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-slate-600 leading-relaxed">
                    {activeTier.description}
                  </p>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      75% eligible net commission
                    </span>
                    <span className="font-mono font-bold text-emerald-800 tabular-nums">
                      {formatUsd(activeTier.commissionUsd)}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <a
                      href={activeTier.productUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-white transition-colors whitespace-nowrap"
                    >
                      <span>{activeTier.ctaLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onChangeView("income")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                      <span>Model 75%</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
