import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";

export const GOOGLE_DRIVE_SCOPES = [
  "https://www.googleapis.com/auth/drive.file",
] as const;

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of GOOGLE_DRIVE_SCOPES) {
  provider.addScope(scope);
}

// Strict in-memory access token cache (never written to localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export interface DriveEmbedRecord {
  slug: string;
  episodeNumber: number;
  fileId: string;
  name: string;
  sizeBytes: number;
  durationSec: number;
  embedUrl: string;
  viewUrl: string;
  downloadUrl: string;
  uploadedAt: string;
  resolution?: string;
}

export interface DriveLibraryResponse {
  folderId: string | null;
  folderUrl: string | null;
  files: Record<string, DriveEmbedRecord>;
}

export function initGoogleDriveAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
}

export async function signInWithGoogleDrive(): Promise<{
  user: User;
  accessToken: string;
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error(
        "Google Drive access token was not returned. Please grant Drive file permission and try again."
      );
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getGoogleDriveAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearGoogleDriveAccessToken(): void {
  cachedAccessToken = null;
}

export async function signOutGoogleDrive(): Promise<void> {
  await auth.signOut();
  cachedAccessToken = null;
}

export function extractGoogleDriveFileId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const patterns = [
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{15,})/,
    /drive\.google\.com\/open\?id=([a-zA-Z0-9_-]{15,})/,
    /drive\.google\.com\/uc\?[^#]*id=([a-zA-Z0-9_-]{15,})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

export async function fetchDriveLibrary(
  accessToken: string
): Promise<DriveLibraryResponse> {
  const resp = await fetch("/api/drive/library", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (resp.status === 401) {
    clearGoogleDriveAccessToken();
    throw new Error("AUTH_EXPIRED");
  }
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || "Could not load Google Drive library.");
  }
  return data as DriveLibraryResponse;
}

export async function uploadLessonMasterToDrive(params: {
  slug: string;
  accessToken: string;
  overwriteFileId?: string;
  clearLocalAfterUpload?: boolean;
}): Promise<{ record: DriveEmbedRecord; folderUrl: string }> {
  const resp = await fetch(`/api/drive/upload/${params.slug}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      overwriteFileId: params.overwriteFileId,
      clearLocalAfterUpload: Boolean(params.clearLocalAfterUpload),
    }),
  });
  if (resp.status === 401) {
    clearGoogleDriveAccessToken();
    throw new Error("AUTH_EXPIRED");
  }
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || "Google Drive upload failed.");
  }
  return data as { record: DriveEmbedRecord; folderUrl: string };
}

export async function deleteLessonFileFromDrive(params: {
  fileId: string;
  slug: string;
  accessToken: string;
}): Promise<void> {
  const resp = await fetch(
    `/api/drive/file/${encodeURIComponent(params.fileId)}?slug=${encodeURIComponent(params.slug)}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${params.accessToken}` },
    }
  );
  if (resp.status === 401) {
    clearGoogleDriveAccessToken();
    throw new Error("AUTH_EXPIRED");
  }
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || "Could not delete file from Google Drive.");
  }
}

export async function startDrivePublishQueue(params: {
  slugs: string[];
  accessToken: string;
  clearLocalAfterUpload?: boolean;
}): Promise<{ ok: boolean; queuedCount: number; state: unknown }> {
  const resp = await fetch("/api/drive/publish-queue", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      slugs: params.slugs,
      clearLocalAfterUpload: params.clearLocalAfterUpload !== false,
    }),
  });
  if (resp.status === 401) {
    clearGoogleDriveAccessToken();
    throw new Error("AUTH_EXPIRED");
  }
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || "Could not start Google Drive publish pipeline.");
  }
  return data as { ok: boolean; queuedCount: number; state: unknown };
}
