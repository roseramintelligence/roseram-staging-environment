import React, { useState, useMemo, useRef, useEffect, useCallback } from "react";
import {
  Play,
  Pause,
  Download,
  Volume2,
  VolumeX,
  ExternalLink,
  Copy,
  Check,
  Search,
  RefreshCw,
  Sparkles,
  ArrowRight,
  SlidersHorizontal,
  Loader2,
  Trash2,
  X,
  CloudUpload,
  FolderOpen,
  LogOut,
  AlertTriangle,
} from "lucide-react";
import type { User } from "firebase/auth";
import {
  initGoogleDriveAuth,
  signInWithGoogleDrive,
  signOutGoogleDrive,
  fetchDriveLibrary,
  uploadLessonMasterToDrive,
  deleteLessonFileFromDrive,
  startDrivePublishQueue,
  extractGoogleDriveFileId,
  type DriveEmbedRecord,
} from "../lib/googleDriveAuth";
import publishedDriveEmbedsJson from "../data/publishedDriveEmbeds.json";
import {
  ROSERAM_SUITE_TIERS,
  ROSERAM_SUITE_EPISODES,
  type SuiteTierId,
  type SuiteEpisode,
} from "../data/roseramSuiteCatalog";
import { SUITE_COVER_IMAGES } from "../lib/suiteCoverImages";
import {
  VFX_HUMAN_LABELS,
  getPrimaryVfxForLesson,
  type UniversalCanvas2D,
} from "../lib/cinemaMotionEngine";
import {
  buildExplainerFilmStoryboard,
  renderExplainerFilmFrame,
  type DocAssetKey,
} from "../lib/explainerFilmEngine";

interface StudioChapterManifestItem {
  index: number;
  beatLabel: string;
  title: string;
  angle: string;
  caseStudy: {
    id: string;
    operatorName: string;
    city: string;
    industry: string;
    startingSituation: string;
    breakthroughAction: string;
    measurableResult: string;
    statTag: string;
  };
  startSec: number;
  durationSec: number;
  cached: boolean;
  audioUrl: string;
  scriptUrl: string;
}

interface StudioChaptersManifest {
  slug: string;
  episodeNumber: number;
  title: string;
  totalDurationSec: number;
  chapters: StudioChapterManifestItem[];
}

export type StudioView = "curriculum" | "suite" | "income" | "archive";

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
  status:
    | "idle"
    | "scripting"
    | "synthesizing"
    | "rendering"
    | "uploading"
    | "done"
    | "error";
  phaseLabel: string;
  progressPct: number;
  error?: string;
  durationSec?: number;
  sizeBytes?: number;
  updatedAt: string;
  drivePublishMode?: boolean;
  driveAuthExpired?: boolean;
}

interface SuiteMastersApiState {
  totalEpisodes: number;
  ready60MinCount: number;
  readyPreviewCount: number;
  runtimeBytes: number;
  records: Record<string, SuiteMasterRecord>;
  activeJob: SuiteMasterJobStatus | null;
  queue: string[];
  driveEmbeds?: Record<string, DriveEmbedRecord>;
  driveHostedCount?: number;
}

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
  const [videoError, setVideoError] = useState<string | null>(null);
  const [videoNonce, setVideoNonce] = useState(0);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Server Master & Google Drive Sync State
  const [mastersState, setMastersState] = useState<SuiteMastersApiState | null>(null);
  const prevReadyCountRef = useRef<number>(0);

  // Unified 1080p Production Stage & Seamless 60+ Minute 12-Chapter Voiceover State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const docAssetsRef = useRef<Partial<Record<DocAssetKey, HTMLImageElement>>>({});
  const [assetsReadyTick, setAssetsReadyTick] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingVoiceover, setIsLoadingVoiceover] = useState(false);
  const [loadingChapterLabel, setLoadingChapterLabel] = useState<string>("Producing 60+ Min Studio Voiceover…");
  const [voiceoverError, setVoiceoverError] = useState<string | null>(null);
  const [chaptersManifest, setChaptersManifest] = useState<StudioChaptersManifest | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const activeChapterIdxRef = useRef(0);
  const chapterBlobCacheRef = useRef<Record<string, { blobUrl: string; durationSec: number }>>({});
  const chapterFetchPromisesRef = useRef<Record<string, Promise<{ blobUrl: string; durationSec: number }>>>({});
  const [chapterDialogueMap, setChapterDialogueMap] = useState<
    Record<string, Array<{ speaker: "Marcus" | "Devon"; text: string }>>
  >({});
  const [isMuted, setIsMuted] = useState(false);
  const [playheadSec, setPlayheadSec] = useState(0);
  const playheadRef = useRef(0);
  const isPlayingRef = useRef(false);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Income Modeler State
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

  // Google Drive Auth & Hosting State (strict in-memory token, never in storage)
  const [driveUser, setDriveUser] = useState<User | null>(null);
  const [driveToken, setDriveToken] = useState<string | null>(null);
  const [isCheckingDriveAuth, setIsCheckingDriveAuth] = useState(true);
  const [isDriveSigningIn, setIsDriveSigningIn] = useState(false);
  const [isSyncingDrive, setIsSyncingDrive] = useState(false);
  const [driveFolderUrl, setDriveFolderUrl] = useState<string | null>(null);
  const [driveEmbeds, setDriveEmbeds] = useState<Record<string, DriveEmbedRecord>>(
    () => ({ ...(publishedDriveEmbedsJson as Record<string, DriveEmbedRecord>) })
  );
  const [driveNotice, setDriveNotice] = useState<string | null>(null);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [uploadingDriveSlug, setUploadingDriveSlug] = useState<string | null>(null);
  const [deletingDriveFileId, setDeletingDriveFileId] = useState<string | null>(null);
  const [clearLocalAfterDriveUpload, setClearLocalAfterDriveUpload] = useState(true);
  const [showDriveDrawer, setShowDriveDrawer] = useState(false);
  const [driveConfirmAction, setDriveConfirmAction] = useState<
    | null
    | {
        kind: "upload";
        slug: string;
        episodeNumber: number;
        lessonTitle: string;
        sizeBytes: number;
        overwriteFileId?: string;
        existingFileName?: string;
      }
    | {
        kind: "batch-publish";
        slugs: string[];
        label: string;
      }
    | {
        kind: "delete";
        slug: string;
        episodeNumber: number;
        fileId: string;
        fileName: string;
      }
  >(null);

  const [externalHostBaseUrl, setExternalHostBaseUrl] = useState<string>(() => {
    try {
      return localStorage.getItem("roseram_external_video_base_url") || "";
    } catch {
      return "";
    }
  });
  const [externalLessonUrls, setExternalLessonUrls] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem("roseram_external_video_urls_v1");
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  // Load published Drive embed registry on mount
  useEffect(() => {
    fetch("/api/drive/embeds")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.files && typeof data.files === "object") {
          setDriveEmbeds((prev) => ({
            ...prev,
            ...(data.files as Record<string, DriveEmbedRecord>),
          }));
        }
      })
      .catch(() => {});
  }, []);

  const syncDriveLibrary = useCallback(async (token: string) => {
    setIsSyncingDrive(true);
    setDriveError(null);
    try {
      const lib = await fetchDriveLibrary(token);
      setDriveFolderUrl(lib.folderUrl);
      setDriveEmbeds((prev) => ({ ...prev, ...lib.files }));
    } catch (err: unknown) {
      if (err instanceof Error && err.message === "AUTH_EXPIRED") {
        setDriveToken(null);
        setDriveError("Google Drive session expired. Please sign in with Google again.");
      } else {
        setDriveError(
          err instanceof Error ? err.message : "Could not sync Google Drive folder."
        );
      }
    } finally {
      setIsSyncingDrive(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = initGoogleDriveAuth(
      (signedInUser, accessToken) => {
        setDriveUser(signedInUser);
        setDriveToken(accessToken);
        setIsCheckingDriveAuth(false);
        void syncDriveLibrary(accessToken);
      },
      () => {
        setDriveUser(null);
        setDriveToken(null);
        setIsCheckingDriveAuth(false);
      }
    );
    return unsubscribe;
  }, [syncDriveLibrary]);

  const handleGoogleDriveSignIn = useCallback(async () => {
    setIsDriveSigningIn(true);
    setDriveError(null);
    setDriveNotice(null);
    try {
      const res = await signInWithGoogleDrive();
      setDriveUser(res.user);
      setDriveToken(res.accessToken);
      setDriveNotice(
        `Connected Google Drive as ${res.user.email || res.user.displayName || "Google Account"}.`
      );
      await syncDriveLibrary(res.accessToken);
    } catch (err: unknown) {
      setDriveError(
        err instanceof Error
          ? err.message
          : "Google sign-in was cancelled or blocked. Please allow pop-ups and try again."
      );
    } finally {
      setIsDriveSigningIn(false);
    }
  }, [syncDriveLibrary]);

  const handleGoogleDriveSignOut = useCallback(async () => {
    await signOutGoogleDrive();
    setDriveUser(null);
    setDriveToken(null);
    setDriveFolderUrl(null);
    setDriveNotice("Signed out of Google Drive.");
  }, []);

  const executeConfirmedDriveAction = useCallback(async () => {
    if (!driveConfirmAction || !driveToken) return;
    const action = driveConfirmAction;
    setDriveConfirmAction(null);
    setDriveError(null);
    setDriveNotice(null);

    if (action.kind === "batch-publish") {
      try {
        const res = await startDrivePublishQueue({
          slugs: action.slugs,
          accessToken: driveToken,
          clearLocalAfterUpload: clearLocalAfterDriveUpload,
        });
        if (res.state) {
          const nextState = res.state as SuiteMastersApiState;
          setMastersState(nextState);
          if (nextState.driveEmbeds) {
            setDriveEmbeds((prev) => ({ ...prev, ...nextState.driveEmbeds }));
          }
        }
        setDriveNotice(
          res.queuedCount > 0
            ? `Started 1080p Google Drive production & embedding for ${res.queuedCount} lesson${res.queuedCount === 1 ? "" : "s"}.`
            : "All selected lessons are already embedded from Google Drive."
        );
      } catch (err: unknown) {
        if (err instanceof Error && err.message === "AUTH_EXPIRED") {
          setDriveToken(null);
          setDriveError("Google Drive session expired. Please sign in with Google again.");
        } else {
          setDriveError(
            err instanceof Error
              ? err.message
              : "Could not start Google Drive publish pipeline."
          );
        }
      }
      return;
    }

    if (action.kind === "upload") {
      setUploadingDriveSlug(action.slug);
      try {
        const res = await uploadLessonMasterToDrive({
          slug: action.slug,
          accessToken: driveToken,
          overwriteFileId: action.overwriteFileId,
          clearLocalAfterUpload: clearLocalAfterDriveUpload,
        });
        setDriveEmbeds((prev) => ({ ...prev, [action.slug]: res.record }));
        setDriveFolderUrl(res.folderUrl);
        setDriveNotice(
          `Uploaded Lesson ${String(action.episodeNumber).padStart(2, "0")} to Google Drive and embedded it.`
        );
      } catch (err: unknown) {
        if (err instanceof Error && err.message === "AUTH_EXPIRED") {
          setDriveToken(null);
          setDriveError("Google Drive session expired. Please sign in with Google again.");
        } else {
          setDriveError(
            err instanceof Error ? err.message : "Could not upload video to Google Drive."
          );
        }
      } finally {
        setUploadingDriveSlug(null);
      }
      return;
    }

    if (action.kind === "delete") {
      setDeletingDriveFileId(action.fileId);
      try {
        await deleteLessonFileFromDrive({
          fileId: action.fileId,
          slug: action.slug,
          accessToken: driveToken,
        });
        setDriveEmbeds((prev) => {
          const next = { ...prev };
          delete next[action.slug];
          return next;
        });
        setDriveNotice(`Removed "${action.fileName}" from Google Drive.`);
      } catch (err: unknown) {
        if (err instanceof Error && err.message === "AUTH_EXPIRED") {
          setDriveToken(null);
          setDriveError("Google Drive session expired. Please sign in with Google again.");
        } else {
          setDriveError(
            err instanceof Error ? err.message : "Could not delete file from Google Drive."
          );
        }
      } finally {
        setDeletingDriveFileId(null);
      }
    }
  }, [driveConfirmAction, driveToken, clearLocalAfterDriveUpload]);

  const resolveExternalVideoUrl = useCallback(
    (episodeId: string): string | null => {
      const direct = (externalLessonUrls[episodeId] || "").trim();
      if (/^https?:\/\//i.test(direct) && !extractGoogleDriveFileId(direct)) {
        return direct;
      }
      const base = externalHostBaseUrl.trim().replace(/\/+$/, "");
      if (/^https?:\/\//i.test(base)) {
        return `${base}/suite-${episodeId}.mp4`;
      }
      return null;
    },
    [externalHostBaseUrl, externalLessonUrls]
  );

  const resolveDriveEmbed = useCallback(
    (episodeId: string): DriveEmbedRecord | null => {
      if (driveEmbeds[episodeId]) return driveEmbeds[episodeId];
      const pasted = (externalLessonUrls[episodeId] || "").trim();
      const pastedId = extractGoogleDriveFileId(pasted);
      if (pastedId) {
        const ep = ROSERAM_SUITE_EPISODES.find((e) => e.id === episodeId);
        return {
          slug: episodeId,
          episodeNumber: ep?.number ?? 1,
          fileId: pastedId,
          name: `roseram-${episodeId}-1080p.mp4`,
          sizeBytes: 0,
          durationSec: ep?.durationSec ?? 3660,
          embedUrl: `https://drive.google.com/file/d/${pastedId}/preview`,
          viewUrl: `https://drive.google.com/file/d/${pastedId}/view`,
          downloadUrl: `https://drive.google.com/uc?export=download&id=${pastedId}`,
          uploadedAt: "",
          resolution: "1920x1080",
        };
      }
      return null;
    },
    [driveEmbeds, externalLessonUrls]
  );

  const saveExternalBaseUrl = useCallback((val: string) => {
    setExternalHostBaseUrl(val);
    try {
      localStorage.setItem("roseram_external_video_base_url", val.trim());
    } catch {
      // ignore
    }
  }, []);

  const saveExternalLessonUrl = useCallback((episodeId: string, val: string) => {
    setExternalLessonUrls((prev) => {
      const next = { ...prev };
      if (val.trim()) next[episodeId] = val.trim();
      else delete next[episodeId];
      try {
        localStorage.setItem("roseram_external_video_urls_v1", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    const driveId = extractGoogleDriveFileId(val);
    if (driveId) {
      fetch(`/api/drive/link/${episodeId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId: driveId }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.files) {
            setDriveEmbeds(data.files as Record<string, DriveEmbedRecord>);
          }
        })
        .catch(() => {});
    }
  }, []);

  const activeMaster = mastersState?.records[activeEpisode.id] ?? null;
  const activeDriveEmbed = resolveDriveEmbed(activeEpisode.id);
  const activeExternalUrl = resolveExternalVideoUrl(activeEpisode.id);
  const activePlayableVideoUrl = activeExternalUrl
    ? activeExternalUrl
    : activeMaster
      ? `${activeEpisode.videoStreamUrl}?v=${videoNonce}`
      : null;

  const driveHostedCount = Object.keys(driveEmbeds).length;
  const remainingUnpublishedSlugs = useMemo(
    () =>
      ROSERAM_SUITE_EPISODES.filter((ep) => !resolveDriveEmbed(ep.id)).map(
        (ep) => ep.id
      ),
    [resolveDriveEmbed]
  );
  const activeJob = mastersState?.activeJob ?? null;
  const isJobRunning = Boolean(
    activeJob &&
      (activeJob.status === "scripting" ||
        activeJob.status === "synthesizing" ||
        activeJob.status === "rendering" ||
        activeJob.status === "uploading")
  );

  const requestDriveBatchPublish = useCallback(
    async (slugs: string[], label: string) => {
      const pending = slugs.filter((slug) => !resolveDriveEmbed(slug));
      if (pending.length === 0) {
        setDriveNotice("All selected lessons are already embedded from Google Drive.");
        return;
      }
      if (!driveToken) {
        setShowDriveDrawer(true);
        setIsDriveSigningIn(true);
        setDriveError(null);
        try {
          const res = await signInWithGoogleDrive();
          setDriveUser(res.user);
          setDriveToken(res.accessToken);
          const lib = await fetchDriveLibrary(res.accessToken);
          setDriveFolderUrl(lib.folderUrl);
          setDriveEmbeds((prev) => ({ ...prev, ...lib.files }));
          const stillPending = pending.filter(
            (slug) => !lib.files[slug] && !resolveDriveEmbed(slug)
          );
          if (stillPending.length === 0) {
            setDriveNotice("All lessons are already uploaded and embedded from Google Drive.");
            return;
          }
          setDriveConfirmAction({
            kind: "batch-publish",
            slugs: stillPending,
            label,
          });
        } catch (err: unknown) {
          setDriveError(
            err instanceof Error
              ? err.message
              : "Click Sign in with Google below to authorize Google Drive uploads."
          );
        } finally {
          setIsDriveSigningIn(false);
        }
        return;
      }
      setDriveConfirmAction({
        kind: "batch-publish",
        slugs: pending,
        label,
      });
    },
    [driveToken, resolveDriveEmbed]
  );

  const handleReconnectAndResumeDrive = useCallback(async () => {
    setIsDriveSigningIn(true);
    setDriveError(null);
    try {
      const res = await signInWithGoogleDrive();
      setDriveUser(res.user);
      setDriveToken(res.accessToken);
      await syncDriveLibrary(res.accessToken);
      const pending = ROSERAM_SUITE_EPISODES.filter(
        (ep) => !resolveDriveEmbed(ep.id)
      ).map((ep) => ep.id);
      if (pending.length > 0) {
        setDriveConfirmAction({
          kind: "batch-publish",
          slugs: pending,
          label: `Resume ${pending.length} Remaining Lessons`,
        });
      }
    } catch (err: unknown) {
      setDriveError(
        err instanceof Error
          ? err.message
          : "Google sign-in was cancelled or blocked. Please try again."
      );
    } finally {
      setIsDriveSigningIn(false);
    }
  }, [syncDriveLibrary, resolveDriveEmbed]);

  const fetchMastersStatus = useCallback(async () => {
    try {
      const resp = await fetch("/api/suite/masters/status");
      if (!resp.ok) return;
      const data = (await resp.json()) as SuiteMastersApiState;
      setMastersState(data);
      if (data.driveEmbeds && Object.keys(data.driveEmbeds).length > 0) {
        setDriveEmbeds((prev) => ({ ...prev, ...data.driveEmbeds }));
      }
      if (data.ready60MinCount > prevReadyCountRef.current) {
        setVideoNonce((n) => n + 1);
      }
      prevReadyCountRef.current = data.ready60MinCount;
    } catch {
      // silent retry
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

  const handleCancelQueue = useCallback(async () => {
    try {
      const resp = await fetch("/api/suite/masters/cancel", { method: "POST" });
      const data = await resp.json();
      if (data.state) setMastersState(data.state);
    } catch {
      // ignore
    }
  }, []);

  // Synchronized effective duration: ALWAYS full 60+ minute masterclass duration (3,660s–3,900s+)
  const effectiveDuration = useMemo(() => {
    if (activeDriveEmbed?.durationSec && activeDriveEmbed.durationSec >= 3540) {
      return activeDriveEmbed.durationSec;
    }
    if (activeMaster?.durationSec && activeMaster.durationSec >= 3540) {
      return activeMaster.durationSec;
    }
    if (chaptersManifest && chaptersManifest.slug === activeEpisode.id) {
      return Math.max(3660, chaptersManifest.totalDurationSec);
    }
    return Math.max(3660, activeEpisode.durationSec);
  }, [activeDriveEmbed, activeMaster, chaptersManifest, activeEpisode.id, activeEpisode.durationSec]);

  // Handle top-bar Download .MP4 button
  const lastExportSignal = useRef(exportSignal);
  useEffect(() => {
    if (exportSignal !== lastExportSignal.current) {
      lastExportSignal.current = exportSignal;
      const dlUrl =
        activeDriveEmbed?.downloadUrl ??
        activeExternalUrl ??
        (activeMaster ? activeEpisode.videoDownloadUrl : null);
      if (dlUrl) {
        triggerBrowserDownload(
          dlUrl,
          `roseram-lesson${String(activeEpisode.number).padStart(2, "0")}-${activeEpisode.id}-1080p.mp4`
        );
      } else {
        setShowDriveDrawer(true);
        setDriveNotice(
          "Connect Google Drive below to produce and download full 1080p .MP4 files."
        );
      }
    }
  }, [exportSignal, activeEpisode, activeMaster, activeExternalUrl, activeDriveEmbed]);

  // Load 12-chapter 60+ minute manifest & reset playback state cleanly on lesson switch
  useEffect(() => {
    let cancelled = false;
    setVideoError(null);
    setVoiceoverError(null);
    setIsLoadingVoiceover(false);
    setIsPlaying(false);
    setPlayheadSec(0);
    playheadRef.current = 0;
    setActiveChapterIdx(0);
    activeChapterIdxRef.current = 0;
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      voiceAudioRef.current.removeAttribute("src");
      voiceAudioRef.current.load();
    }

    fetch(`/api/suite/chapters/${encodeURIComponent(selectedEpisodeId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: StudioChaptersManifest | null) => {
        if (!cancelled && data && data.slug === selectedEpisodeId) {
          setChaptersManifest(data);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [selectedEpisodeId]);

  // Preload active tier hardcover photo ONLY (zero shared human stock photos!)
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

  const activeChapterDialogue = chapterDialogueMap[`${activeEpisode.id}:${activeChapterIdx}`];

  const filmStoryboard = useMemo(() => {
    return buildExplainerFilmStoryboard(activeEpisode, effectiveDuration, activeChapterDialogue);
  }, [activeEpisode, effectiveDuration, activeChapterDialogue]);

  const activeVfxLabel = useMemo(() => {
    if (activeEpisode.number === 1) return "60+ Min Masterclass · 1080p Studio";
    return VFX_HUMAN_LABELS[getPrimaryVfxForLesson(activeEpisode.number)];
  }, [activeEpisode.number]);

  const isCanvasProductionMode = !activeDriveEmbed && !activePlayableVideoUrl;

  // Compute chapter start/end timing cleanly for any chapter 0..11
  const getChapterWindow = useCallback(
    (chIdx: number): { startSec: number; durationSec: number } => {
      if (
        chaptersManifest &&
        chaptersManifest.slug === activeEpisode.id &&
        chaptersManifest.chapters[chIdx]
      ) {
        return {
          startSec: chaptersManifest.chapters[chIdx].startSec,
          durationSec: chaptersManifest.chapters[chIdx].durationSec,
        };
      }
      const perCh = effectiveDuration / 12;
      return { startSec: chIdx * perCh, durationSec: perCh };
    },
    [chaptersManifest, activeEpisode.id, effectiveDuration]
  );

  const findChapterForGlobalTime = useCallback(
    (globalSec: number): { chapterIdx: number; offsetSec: number } => {
      if (chaptersManifest && chaptersManifest.slug === activeEpisode.id) {
        const chs = chaptersManifest.chapters;
        for (let i = 0; i < chs.length; i++) {
          const end = chs[i].startSec + chs[i].durationSec;
          if (globalSec < end || i === chs.length - 1) {
            return {
              chapterIdx: i,
              offsetSec: Math.max(0, globalSec - chs[i].startSec),
            };
          }
        }
      }
      const perCh = effectiveDuration / 12;
      const idx = Math.max(0, Math.min(11, Math.floor(globalSec / perCh)));
      return { chapterIdx: idx, offsetSec: Math.max(0, globalSec - idx * perCh) };
    },
    [chaptersManifest, activeEpisode.id, effectiveDuration]
  );

  // Fetch & cache a chapter's crystal-clear zero-static MP3 (+ synchronized chapter dialogue script)
  const fetchChapterAudioCached = useCallback(
    async (slug: string, chIdx: number): Promise<{ blobUrl: string; durationSec: number }> => {
      const key = `${slug}:${chIdx}`;
      const existing = chapterBlobCacheRef.current[key];
      if (existing) return existing;

      const inflight = chapterFetchPromisesRef.current[key];
      if (inflight) return inflight;

      const promise = (async () => {
        const audioUrl = `/api/suite/chapter-audio/${encodeURIComponent(slug)}/${chIdx}`;
        const resp = await fetch(audioUrl, { method: "GET" });
        if (!resp.ok) {
          const errJson = await resp.json().catch(() => null);
          throw new Error(
            errJson?.error || `Could not produce Chapter ${chIdx + 1} studio voiceover.`
          );
        }
        const blob = await resp.blob();
        const blobUrl = URL.createObjectURL(blob);

        // Fetch synchronized spoken script turns for this chapter quietly
        fetch(`/api/suite/chapter-script/${encodeURIComponent(slug)}/${chIdx}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((doc) => {
            if (doc && Array.isArray(doc.turns) && doc.turns.length > 0) {
              setChapterDialogueMap((prev) => ({
                ...prev,
                [key]: doc.turns,
              }));
            }
          })
          .catch(() => {});

        // Refresh chapter manifest so cached flags and exact durations stay up to date
        fetch(`/api/suite/chapters/${encodeURIComponent(slug)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((manifest: StudioChaptersManifest | null) => {
            if (manifest && manifest.slug === slug) {
              setChaptersManifest(manifest);
            }
          })
          .catch(() => {});

        const entry = { blobUrl, durationSec: 315 };
        chapterBlobCacheRef.current[key] = entry;
        return entry;
      })();

      chapterFetchPromisesRef.current[key] = promise;
      try {
        return await promise;
      } finally {
        delete chapterFetchPromisesRef.current[key];
      }
    },
    []
  );

  // Draw crisp 1920x1080 Zero-Duplicate Animated Masterclass Frame
  const drawFrame = useCallback(
    (timeSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const dynamicAudio =
        0.34 +
        0.56 *
          Math.abs(Math.sin(timeSec * 6.8) * 0.65 + Math.cos(timeSec * 3.7) * 0.35);
      renderExplainerFilmFrame({
        ctx: ctx as unknown as UniversalCanvas2D,
        width: canvas.width,
        height: canvas.height,
        episode: activeEpisode,
        shots: filmStoryboard.shots,
        captions: filmStoryboard.captions,
        timeSec,
        totalDurationSec: effectiveDuration,
        audioLevel: isPlaying ? dynamicAudio : 0.42,
        assets: docAssetsRef.current,
      });
    },
    [activeEpisode, filmStoryboard, effectiveDuration, isPlaying, assetsReadyTick]
  );

  useEffect(() => {
    if (!isCanvasProductionMode) return;
    drawFrame(playheadSec);
  }, [isCanvasProductionMode, playheadSec, drawFrame]);

  // Load & play a specific chapter + offset seamlessly, and prefetch the next chapter in background!
  const playChapterAtOffset = useCallback(
    async (chIdx: number, offsetSec: number, autoStart = true) => {
      const audio = voiceAudioRef.current;
      if (!audio) return;

      const targetSlug = activeEpisode.id;
      const boundedCh = Math.max(0, Math.min(11, chIdx));
      setVoiceoverError(null);

      try {
        const key = `${targetSlug}:${boundedCh}`;
        const alreadyCached = Boolean(chapterBlobCacheRef.current[key]);
        if (!alreadyCached) {
          setIsLoadingVoiceover(true);
          setLoadingChapterLabel(
            `Producing Chapter ${boundedCh + 1} of 12 (Zero-Static Studio Audio)…`
          );
        }

        const loaded = await fetchChapterAudioCached(targetSlug, boundedCh);

        // Guard against lesson switch while loading
        if (activeEpisode.id !== targetSlug) return;

        const needsSrcSwap =
          audio.src !== loaded.blobUrl || activeChapterIdxRef.current !== boundedCh;

        if (needsSrcSwap) {
          await new Promise<void>((resolve, reject) => {
            const onLoaded = () => {
              cleanup();
              if (Number.isFinite(audio.duration) && audio.duration > 10) {
                chapterBlobCacheRef.current[key] = {
                  blobUrl: loaded.blobUrl,
                  durationSec: Math.round(audio.duration),
                };
              }
              resolve();
            };
            const onErr = () => {
              cleanup();
              reject(new Error("Chapter audio stream failed to decode."));
            };
            const cleanup = () => {
              audio.removeEventListener("loadedmetadata", onLoaded);
              audio.removeEventListener("error", onErr);
            };
            audio.addEventListener("loadedmetadata", onLoaded);
            audio.addEventListener("error", onErr);
            audio.src = loaded.blobUrl;
            audio.muted = isMuted;
            audio.load();
          });
        }

        activeChapterIdxRef.current = boundedCh;
        setActiveChapterIdx(boundedCh);

        const clampedOffset = Math.max(
          0,
          Number.isFinite(audio.duration)
            ? Math.min(offsetSec, Math.max(0, audio.duration - 0.5))
            : offsetSec
        );
        audio.currentTime = clampedOffset;
        audio.muted = isMuted;

        const chWin = getChapterWindow(boundedCh);
        const globalPos = chWin.startSec + clampedOffset;
        playheadRef.current = globalPos;
        setPlayheadSec(globalPos);
        drawFrame(globalPos);

        if (autoStart) {
          await audio.play();
          setIsPlaying(true);
        }

        // Automatically prefetch next chapter (k + 1) in the background for uninterrupted 60+ min flow!
        if (boundedCh + 1 < 12) {
          void fetchChapterAudioCached(targetSlug, boundedCh + 1).catch(() => {});
        }
      } catch (err: unknown) {
        setVoiceoverError(
          err instanceof Error
            ? err.message
            : "Could not start chapter voiceover playback."
        );
        setIsPlaying(false);
      } finally {
        setIsLoadingVoiceover(false);
      }
    },
    [activeEpisode.id, fetchChapterAudioCached, isMuted, getChapterWindow, drawFrame]
  );

  // 60 FPS lockstep sync with crystal-clear Marcus & Devon 12-chapter studio voiceover
  useEffect(() => {
    if (!isCanvasProductionMode || !isPlaying) return;
    let rafId = 0;
    const tick = () => {
      const audio = voiceAudioRef.current;
      if (audio && !audio.paused && audio.readyState >= 2) {
        const chWin = getChapterWindow(activeChapterIdxRef.current);
        const globalT = Math.min(effectiveDuration, chWin.startSec + audio.currentTime);
        playheadRef.current = globalT;
        setPlayheadSec(globalT);
        drawFrame(globalT);
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isCanvasProductionMode, isPlaying, getChapterWindow, effectiveDuration, drawFrame]);

  const handleChapterAudioEnded = useCallback(() => {
    const nextCh = activeChapterIdxRef.current + 1;
    if (nextCh < 12) {
      void playChapterAtOffset(nextCh, 0, true);
    } else {
      setIsPlaying(false);
      playheadRef.current = 0;
      setPlayheadSec(0);
      activeChapterIdxRef.current = 0;
      setActiveChapterIdx(0);
      drawFrame(0);
    }
  }, [playChapterAtOffset, drawFrame]);

  const handleTogglePlay = async () => {
    const audio = voiceAudioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    const { chapterIdx, offsetSec } = findChapterForGlobalTime(playheadRef.current);
    await playChapterAtOffset(chapterIdx, offsetSec, true);
  };

  const handleSeekGlobalTime = (targetGlobalSec: number, startPlayback = false) => {
    const clamped = Math.max(0, Math.min(effectiveDuration, targetGlobalSec));
    playheadRef.current = clamped;
    setPlayheadSec(clamped);
    drawFrame(clamped);

    const { chapterIdx, offsetSec } = findChapterForGlobalTime(clamped);
    const shouldPlay = startPlayback || isPlayingRef.current;
    if (chapterIdx === activeChapterIdxRef.current && voiceAudioRef.current?.src) {
      const audio = voiceAudioRef.current;
      if (Number.isFinite(audio.duration)) {
        audio.currentTime = Math.min(offsetSec, Math.max(0, audio.duration - 0.5));
      }
      if (shouldPlay && audio.paused) {
        audio.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    } else if (shouldPlay) {
      void playChapterAtOffset(chapterIdx, offsetSec, true);
    } else {
      activeChapterIdxRef.current = chapterIdx;
      setActiveChapterIdx(chapterIdx);
    }
  };

  const handleSeekChapter = (chIdx: number) => {
    const chWin = getChapterWindow(chIdx);
    if (videoRef.current && activePlayableVideoUrl) {
      videoRef.current.currentTime = chWin.startSec;
      videoRef.current.play().catch(() => {});
      return;
    }
    if (isCanvasProductionMode) {
      void playChapterAtOffset(chIdx, 0, true);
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

  // Filtered 36-lesson sidebar groups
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
            ep.hook.toLowerCase().includes(q) ||
            ep.coreTruth.toLowerCase().includes(q) ||
            tier.name.toLowerCase().includes(q)
          );
        }),
      }))
      .filter((g) => g.episodes.length > 0);
  }, [tierFilter, searchQuery]);

  // 75% Commission Income Modeler calculations
  const incomeMetrics = useMemo(() => {
    const rows = ROSERAM_SUITE_TIERS.map((tier) => {
      const count = monthlySales[tier.id] ?? 0;
      const gross = count * tier.priceUsd;
      const comm = count * tier.commissionUsd;
      return { tier, count, gross, comm };
    });
    const monthlyComm = rows.reduce((acc, r) => acc + r.comm, 0);
    const totalSales = rows.reduce((acc, r) => acc + r.count, 0);
    return {
      rows,
      monthlyComm,
      annualComm: monthlyComm * 12,
      totalSales,
      avgComm: totalSales > 0 ? monthlyComm / totalSales : 0,
    };
  }, [monthlySales]);

  // =========================================================================
  // VIEW 2: PRODUCT SUITE EDITION SHOWCASE
  // =========================================================================
  if (activeView === "suite") {
    return (
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-slate-500">
              Roseram Five-Tier Curriculum &amp; 75% Commission Architecture
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 [text-wrap:balance]">
              Five editions built to elevate your personal standards and online income.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Every edition pairs real AI education with personal development, positioning, and ethical monetization across all 36 studio lessons.
            </p>
          </div>

          <div className="mt-12 space-y-10">
            {ROSERAM_SUITE_TIERS.map((tier) => {
              const tierEpisodes = ROSERAM_SUITE_EPISODES.filter(
                (ep) => ep.tierId === tier.id
              );
              return (
                <article
                  key={tier.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-10 border-t border-slate-200 first:border-t-0 first:pt-0"
                >
                  <div className="lg:col-span-5">
                    <div
                      className="relative rounded-xl overflow-hidden aspect-video border border-slate-200/80"
                      style={{ backgroundColor: tier.surfaceHex }}
                    >
                      <img
                        src={SUITE_COVER_IMAGES[tier.id] || tier.coverAssetPath}
                        alt={`${tier.name} — ${tier.editionFinish}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 text-white">
                        <p className="text-[11px] font-mono text-white/80">
                          {tier.index} · {tier.level}
                        </p>
                        <p className="text-lg font-bold tracking-tight">
                          {tier.name}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-baseline justify-between gap-4">
                      <div>
                        <p className="text-xs font-mono text-slate-500">
                          {tier.tagline} · {tier.editionFinish}
                        </p>
                        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
                          {tier.subtitle}
                        </h2>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <p className="text-2xl font-bold text-slate-950">
                          {formatUsd(tier.priceUsd)}
                        </p>
                        <p className="text-xs text-emerald-800 font-semibold">
                          {formatUsd(tier.commissionUsd)} commission (75%)
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                      {tier.description}
                    </p>

                    <div className="mt-5 pt-4 border-t border-slate-200">
                      <p className="text-xs font-mono text-slate-500 mb-2">
                        {tierEpisodes.length} Studio Lessons Included
                      </p>
                      <div className="divide-y divide-slate-200/70">
                        {tierEpisodes.map((ep) => (
                          <button
                            key={ep.id}
                            type="button"
                            onClick={() => {
                              setSelectedEpisodeId(ep.id);
                              setTierFilter(tier.id);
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
                              {resolveDriveEmbed(ep.id) ? "1080p HD" : formatClock(ep.durationSec)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEpisodeId(tierEpisodes[0].id);
                          setTierFilter(tier.id);
                          onChangeView("curriculum");
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Watch {tier.shortName} ({tierEpisodes.length} Lessons)</span>
                      </button>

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
                Adjust monthly conversions per tier to see how accessible entry offers ($25–$100) and high-ticket authority ($500–$3,000) combine into a real independent income.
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
                  <button
                    type="button"
                    onClick={() => onChangeView("curriculum")}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <span>Return to 36-Lesson Curriculum</span>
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
  // VIEW 1 (DEFAULT): STREAMLINED 36-LESSON CURRICULUM (ONE UNIFIED PLAYER)
  // =========================================================================
  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-[calc(100vh-60px)] bg-[#F8F9FB]">
      {/* Studio Voiceover Audio Driver for Unified 60+ Minute 12-Chapter Production Stage */}
      <audio
        ref={voiceAudioRef}
        preload="none"
        onEnded={handleChapterAudioEnded}
        className="hidden"
      />

      {/* Left Sidebar: Clean 5-Tier 36-Lesson Curriculum */}
      <aside className="w-full lg:w-[356px] xl:w-[380px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-[#F8F9FB] flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-white">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-bold tracking-tight text-slate-950">
              Product Suite Curriculum
            </h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {ROSERAM_SUITE_EPISODES.length} Lessons
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Marcus &amp; Devon 1080p Studio Productions across Spark, Neural, Agentic, Hyper, and Apex.
          </p>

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

          {/* Tier Filter */}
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
        <div className="flex-1 overflow-y-auto max-h-[380px] lg:max-h-[calc(100vh-220px)]">
          {filteredGroups.map(({ tier, episodes }) => (
            <div key={tier.id}>
              <div className="sticky top-0 z-10 px-4 py-2 bg-[#EEF1F5] border-y border-slate-200/90 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-semibold text-slate-700 truncate">
                  {tier.index}. {tier.name} · {formatUsd(tier.priceUsd)}
                </span>
                <span className="text-[11px] font-mono text-slate-500 tabular-nums shrink-0">
                  {episodes.length} lessons
                </span>
              </div>

              <div className="divide-y divide-slate-200/80">
                {episodes.map((ep) => {
                  const isSelected = ep.id === activeEpisode.id;
                  const hasDrive = Boolean(resolveDriveEmbed(ep.id));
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
                            {hasDrive ? (
                              <span className="text-emerald-800 font-semibold">
                                60m+ HD
                              </span>
                            ) : (
                              <span>60m+ Studio</span>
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
                            Playing
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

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
          {/* Clean Lesson Header (No Mode Switcher Clutter) */}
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
              <span className="tabular-nums">{formatUsd(activeTier.priceUsd)}</span>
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

          {/* Active Background Google Drive Publish Progress (Only when actively running) */}
          {isJobRunning && activeJob && (
            <div className="mt-5 rounded-xl border border-amber-300/80 bg-amber-50/70 px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Loader2 className="w-4 h-4 text-amber-700 animate-spin shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-950 truncate">
                      {activeJob.status === "uploading"
                        ? "Uploading 1080p Lesson to Google Drive"
                        : "Producing 1080p Studio Lesson"}{" "}
                      · Lesson {String(activeJob.episodeNumber).padStart(2, "0")}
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
                  <span>Stop</span>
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

          {/* Session Expired Resume Banner (Only if a Drive batch paused due to token expiry) */}
          {!isJobRunning && activeJob?.driveAuthExpired && (
            <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-950">
                    Google Drive session expired mid-upload
                  </p>
                  <p className="text-xs text-slate-600">
                    {driveHostedCount}/36 lessons are safely embedded. Reconnect to resume the remaining {remainingUnpublishedSlugs.length}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isDriveSigningIn}
                onClick={() => void handleReconnectAndResumeDrive()}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 disabled:opacity-60 text-xs font-semibold text-white shrink-0 cursor-pointer"
              >
                {isDriveSigningIn ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CloudUpload className="w-3.5 h-3.5 text-emerald-300" />
                )}
                <span>Reconnect &amp; Resume</span>
              </button>
            </div>
          )}

          {/* ONE UNIFIED PRODUCTION STAGE */}
          <div className="mt-6 rounded-xl overflow-hidden border border-slate-200 bg-[#070B12]">
            <div className="relative aspect-video bg-[#070B12]">
              {activeDriveEmbed ? (
                <iframe
                  key={`${activeEpisode.id}-drive-${activeDriveEmbed.fileId}`}
                  src={activeDriveEmbed.embedUrl}
                  title={`Lesson ${activeEpisode.number}: ${activeEpisode.title}`}
                  allow="autoplay; fullscreen"
                  allowFullScreen
                  className="w-full h-full border-0 bg-[#070B12]"
                />
              ) : activePlayableVideoUrl ? (
                <>
                  <video
                    key={`${activeEpisode.id}-${activePlayableVideoUrl}-${videoNonce}`}
                    ref={videoRef}
                    src={activePlayableVideoUrl}
                    poster={activeEpisode.posterUrl}
                    controls
                    playsInline
                    preload="metadata"
                    onCanPlay={() => setVideoError(null)}
                    onError={() =>
                      setVideoError("Video stream interrupted. Click retry below.")
                    }
                    className="w-full h-full object-contain bg-[#070B12]"
                  />
                  {videoError && (
                    <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center">
                      <p className="text-sm text-slate-200 max-w-md">{videoError}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setVideoError(null);
                          setVideoNonce((n) => n + 1);
                        }}
                        className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-slate-950 text-xs font-semibold cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Retry Playback</span>
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div
                  className="relative w-full h-full cursor-pointer group"
                  onClick={() => {
                    if (!isLoadingVoiceover) void handleTogglePlay();
                  }}
                >
                  <canvas
                    ref={canvasRef}
                    width={1920}
                    height={1080}
                    className="w-full h-full block bg-[#070B12]"
                  />

                  {/* Clean Center Play Trigger when Paused */}
                  {!isPlaying && (
                    <div className="absolute inset-0 bg-slate-950/25 group-hover:bg-slate-950/35 transition-colors flex flex-col items-center justify-center p-4">
                      <button
                        type="button"
                        disabled={isLoadingVoiceover}
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleTogglePlay();
                        }}
                        aria-label="Play lesson with studio voiceover"
                        className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-white/95 hover:bg-white text-slate-950 shadow-xl transition-transform group-hover:scale-105 disabled:opacity-90 cursor-pointer"
                      >
                        {isLoadingVoiceover ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin text-slate-900" />
                            <span className="text-xs font-bold tracking-tight">
                              {loadingChapterLabel}
                            </span>
                          </>
                        ) : (
                          <>
                            <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
                            <span className="text-xs font-bold tracking-tight">
                              Play Lesson {String(activeEpisode.number).padStart(2, "0")} ({formatClock(effectiveDuration)})
                            </span>
                          </>
                        )}
                      </button>
                      {voiceoverError && (
                        <p className="mt-3 px-3 py-1.5 rounded-md bg-rose-950/90 border border-rose-500/40 text-xs text-rose-100 max-w-md text-center">
                          {voiceoverError}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Unified Clean Player Footer & Transport Bar */}
            <div className="px-4 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              {isCanvasProductionMode ? (
                <div className="flex items-center gap-3 flex-1 min-w-[240px]">
                  <button
                    type="button"
                    disabled={isLoadingVoiceover}
                    onClick={() => void handleTogglePlay()}
                    className="w-9 h-9 rounded-lg bg-slate-950 hover:bg-slate-800 disabled:opacity-60 text-white flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label={isPlaying ? "Pause lesson" : "Play lesson"}
                  >
                    {isLoadingVoiceover ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" />
                    )}
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={effectiveDuration}
                    step={0.5}
                    value={Math.min(playheadSec, effectiveDuration)}
                    onChange={(e) => handleSeekGlobalTime(Number(e.target.value), false)}
                    aria-label="Lesson playback timeline"
                    className="flex-1 accent-slate-950 cursor-pointer"
                  />

                  <span className="text-xs font-mono text-slate-600 tabular-nums shrink-0">
                    {formatClock(playheadSec)} / {formatClock(effectiveDuration)}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      const nextMuted = !isMuted;
                      setIsMuted(nextMuted);
                      if (voiceAudioRef.current) {
                        voiceAudioRef.current.muted = nextMuted;
                      }
                    }}
                    aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                    className="p-1.5 rounded-md text-slate-600 hover:text-slate-950 hover:bg-slate-100 cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ) : (
                <div className="text-xs text-slate-600 font-mono truncate">
                  {activeEpisode.hostLabel} · 1080p HD ·{" "}
                  <span className="font-semibold text-slate-950 tabular-nums">
                    {formatClock(effectiveDuration)}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {activeDriveEmbed && (
                  <a
                    href={activeDriveEmbed.viewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                    <span>Open in Drive</span>
                  </a>
                )}

                {(activeDriveEmbed || activePlayableVideoUrl) && (
                  <button
                    type="button"
                    onClick={() =>
                      triggerBrowserDownload(
                        activeDriveEmbed?.downloadUrl ??
                          activeExternalUrl ??
                          activeEpisode.videoDownloadUrl,
                        `roseram-lesson${String(activeEpisode.number).padStart(2, "0")}-${activeEpisode.id}-1080p.mp4`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .MP4</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowDriveDrawer((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  <span>
                    {driveHostedCount > 0 ? `Drive (${driveHostedCount}/36)` : "Drive"}
                  </span>
                </button>
              </div>
            </div>

            {/* Optional Creator Google Drive Drawer (Closed by Default) */}
            {showDriveDrawer && (
              <div className="px-4 py-4 bg-slate-50 border-t border-slate-200 space-y-3.5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-bold text-slate-950">
                    Google Drive 1080p Video Hosting ({driveHostedCount}/36 Embedded)
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowDriveDrawer(false)}
                    className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                    aria-label="Close Google Drive drawer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {driveNotice && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                    {driveNotice}
                  </div>
                )}
                {driveError && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 flex items-center justify-between gap-3">
                    <span>{driveError}</span>
                    {!driveToken && (
                      <button
                        type="button"
                        onClick={() => void handleGoogleDriveSignIn()}
                        className="text-xs font-semibold underline shrink-0 cursor-pointer"
                      >
                        Sign in again
                      </button>
                    )}
                  </div>
                )}

                {isCheckingDriveAuth ? (
                  <div className="p-3 rounded-lg border border-slate-200 bg-white flex items-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Checking Google Drive connection…</span>
                  </div>
                ) : !driveToken ? (
                  <div className="p-3.5 rounded-lg border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-600 max-w-lg">
                      Sign in with Google to produce &amp; upload 1080p .MP4 lessons to your{" "}
                      <span className="font-mono font-semibold text-slate-900">
                        Roseram Academy 1080p Masters
                      </span>{" "}
                      Google Drive folder and embed them automatically.
                    </p>
                    <button
                      type="button"
                      disabled={isDriveSigningIn}
                      onClick={() => void handleGoogleDriveSignIn()}
                      className="inline-flex items-center gap-2.5 px-4 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-xs font-semibold text-slate-800 shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isDriveSigningIn ? (
                        <Loader2 className="w-4 h-4 animate-spin text-slate-600" />
                      ) : (
                        <svg
                          version="1.1"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 48 48"
                          className="w-4 h-4 shrink-0"
                        >
                          <path
                            fill="#EA4335"
                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                          />
                          <path
                            fill="#4285F4"
                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                          />
                          <path
                            fill="#34A853"
                            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                          />
                        </svg>
                      )}
                      <span>
                        {isDriveSigningIn ? "Connecting…" : "Sign in with Google"}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-lg border border-slate-200 bg-white space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {driveUser?.email || driveUser?.displayName || "Connected"}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {remainingUnpublishedSlugs.length > 0 && (
                          <button
                            type="button"
                            disabled={isJobRunning}
                            onClick={() =>
                              void requestDriveBatchPublish(
                                remainingUnpublishedSlugs,
                                `All ${remainingUnpublishedSlugs.length} Remaining Lessons`
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-950 hover:bg-slate-800 disabled:opacity-60 text-xs font-semibold text-white cursor-pointer"
                          >
                            {isJobRunning ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-300" />
                            ) : (
                              <CloudUpload className="w-3.5 h-3.5 text-emerald-300" />
                            )}
                            <span>
                              Upload &amp; Embed All ({remainingUnpublishedSlugs.length})
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isSyncingDrive}
                          onClick={() => void syncDriveLibrary(driveToken)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${isSyncingDrive ? "animate-spin" : ""}`}
                          />
                          <span>Sync</span>
                        </button>
                        {driveFolderUrl && (
                          <a
                            href={driveFolderUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800"
                          >
                            <FolderOpen className="w-3.5 h-3.5 text-slate-500" />
                            <span>Folder</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleGoogleDriveSignOut()}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-600 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign out</span>
                        </button>
                      </div>
                    </div>

                    {activeDriveEmbed && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                        <span className="font-mono text-slate-700 truncate">
                          Embedded: {activeDriveEmbed.name}
                        </span>
                        <button
                          type="button"
                          disabled={deletingDriveFileId === activeDriveEmbed.fileId}
                          onClick={() =>
                            setDriveConfirmAction({
                              kind: "delete",
                              slug: activeEpisode.id,
                              episodeNumber: activeEpisode.number,
                              fileId: activeDriveEmbed.fileId,
                              fileName: activeDriveEmbed.name,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    )}

                    {!activeDriveEmbed && activeMaster && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                        <span className="text-slate-600">
                          Local 1080p master ready ({formatMb(activeMaster.sizeBytes)})
                        </span>
                        <button
                          type="button"
                          disabled={uploadingDriveSlug === activeEpisode.id}
                          onClick={() =>
                            setDriveConfirmAction({
                              kind: "upload",
                              slug: activeEpisode.id,
                              episodeNumber: activeEpisode.number,
                              lessonTitle: activeEpisode.title,
                              sizeBytes: activeMaster.sizeBytes,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-800 hover:bg-emerald-900 text-xs font-semibold text-white cursor-pointer"
                        >
                          <CloudUpload className="w-3.5 h-3.5" />
                          <span>Upload Lesson {String(activeEpisode.number).padStart(2, "0")}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono text-slate-600 mb-1">
                      Paste Google Drive Link (Lesson {String(activeEpisode.number).padStart(2, "0")})
                    </label>
                    <input
                      type="url"
                      value={externalLessonUrls[activeEpisode.id] || ""}
                      onChange={(e) => saveExternalLessonUrl(activeEpisode.id, e.target.value)}
                      placeholder="https://drive.google.com/file/d/.../view"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-slate-600 mb-1">
                      Optional Video CDN Base URL
                    </label>
                    <input
                      type="url"
                      value={externalHostBaseUrl}
                      onChange={(e) => saveExternalBaseUrl(e.target.value)}
                      placeholder="https://cdn.roseram.com/suite-videos"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-500 font-mono"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mandatory Confirmation Dialog for Mutating / Destructive Google Drive Actions */}
          {driveConfirmAction && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
            >
              <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-xl p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2 rounded-lg shrink-0 ${
                      driveConfirmAction.kind === "delete"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-emerald-50 text-emerald-800"
                    }`}
                  >
                    {driveConfirmAction.kind === "delete" ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : (
                      <CloudUpload className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-950">
                      {driveConfirmAction.kind === "delete"
                        ? "Delete video from Google Drive?"
                        : driveConfirmAction.kind === "batch-publish"
                          ? `Produce & embed ${driveConfirmAction.slugs.length} lesson${driveConfirmAction.slugs.length === 1 ? "" : "s"} on Google Drive?`
                          : "Upload 1080p lesson to Google Drive?"}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {driveConfirmAction.kind === "delete" ? (
                        <>
                          Permanently delete{" "}
                          <span className="font-mono font-semibold text-slate-900">
                            {driveConfirmAction.fileName}
                          </span>{" "}
                          from your Google Drive and remove its embedded player? This cannot be undone.
                        </>
                      ) : driveConfirmAction.kind === "batch-publish" ? (
                        <>
                          Produce{" "}
                          <span className="font-semibold text-slate-950">
                            {driveConfirmAction.slugs.length} full 1920×1080 HD lessons
                          </span>{" "}
                          with studio voiceovers, upload them into{" "}
                          <span className="font-mono font-semibold text-slate-900">
                            Roseram Academy 1080p Masters
                          </span>{" "}
                          on Google Drive with link-view sharing, and embed them automatically?
                        </>
                      ) : (
                        <>
                          Upload Lesson{" "}
                          {String(driveConfirmAction.episodeNumber).padStart(2, "0")} (
                          {formatMb(driveConfirmAction.sizeBytes)}) to Google Drive and enable embedded playback?
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {(driveConfirmAction.kind === "upload" ||
                  driveConfirmAction.kind === "batch-publish") && (
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={clearLocalAfterDriveUpload}
                      onChange={(e) => setClearLocalAfterDriveUpload(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    <span>
                      Auto-clear temporary local .MP4 after Google Drive confirms upload
                    </span>
                  </label>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setDriveConfirmAction(null)}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => void executeConfirmedDriveAction()}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold text-white cursor-pointer ${
                      driveConfirmAction.kind === "delete"
                        ? "bg-rose-700 hover:bg-rose-800"
                        : "bg-slate-950 hover:bg-slate-800"
                    }`}
                  >
                    {driveConfirmAction.kind === "delete"
                      ? "Delete from Drive"
                      : driveConfirmAction.kind === "batch-publish"
                        ? `Start Upload (${driveConfirmAction.slugs.length})`
                        : "Confirm Upload"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 12 Full Masterclass Chapters (60+ Minutes · Zero-Duplicate Case Studies) */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {(chaptersManifest && chaptersManifest.slug === activeEpisode.id
              ? chaptersManifest.chapters
              : Array.from({ length: 12 }, (_, idx) => {
                  const shot = filmStoryboard.shots[idx * 4];
                  return {
                    index: idx,
                    beatLabel: `CH ${String(idx + 1).padStart(2, "0")}`,
                    title: shot?.actLabel || `Chapter ${idx + 1}`,
                    startSec: Math.round((effectiveDuration / 12) * idx),
                    caseStudy: shot?.caseStudy,
                  };
                })
            ).map((ch, idx) => {
              const isCurrentCh = idx === activeChapterIdx;
              return (
                <button
                  key={`${activeEpisode.id}-ch-${idx}`}
                  type="button"
                  onClick={() => handleSeekChapter(idx)}
                  className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    isCurrentCh
                      ? "border-slate-950 bg-slate-950 text-white"
                      : "border-slate-200 bg-white hover:border-slate-400 text-slate-900"
                  }`}
                >
                  <div
                    className={`text-[11px] font-mono tabular-nums truncate ${
                      isCurrentCh ? "text-amber-300" : "text-slate-500"
                    }`}
                  >
                    {ch.beatLabel} · {formatClock(ch.startSec)}
                  </div>
                  <p
                    className={`mt-1 text-xs font-semibold line-clamp-1 leading-snug ${
                      isCurrentCh ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {ch.caseStudy?.operatorName || ch.title}
                  </p>
                  <p
                    className={`mt-0.5 text-[11px] line-clamp-1 ${
                      isCurrentCh ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {ch.caseStudy
                      ? `${ch.caseStudy.city} · ${ch.caseStudy.measurableResult}`
                      : ch.title}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Editorial Lesson Playbook & Edition Showcase */}
          <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-7">
              <div>
                <h2 className="text-xs font-mono text-slate-500">Core Principle</h2>
                <p className="mt-2 text-lg font-semibold text-slate-950 leading-snug">
                  {activeEpisode.coreTruth}
                </p>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {activeEpisode.summary}
                </p>
              </div>

              <div className="pt-6 border-t border-slate-200">
                <h3 className="text-xs font-mono text-slate-500">Field Action Drill</h3>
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

            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
                <div
                  className="relative aspect-video overflow-hidden"
                  style={{ backgroundColor: activeTier.surfaceHex }}
                >
                  <img
                    src={
                      SUITE_COVER_IMAGES[activeTier.id] || activeTier.coverAssetPath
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
