import fs from "fs/promises";
import { existsSync, mkdirSync, readFileSync, statSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ROSERAM_SUITE_EPISODES } from "../data/roseramSuiteCatalog.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, "../..");
const DATA_DIR = path.join(WORKSPACE_ROOT, "data");
const DRIVE_EMBEDS_FILE = path.join(DATA_DIR, "drive-embeds.json");
const SRC_DRIVE_EMBEDS_FILE = path.join(
  WORKSPACE_ROOT,
  "src/data/publishedDriveEmbeds.json"
);

export const DRIVE_FOLDER_NAME = "Roseram Academy 1080p Masters";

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

function makeDriveUrls(fileId: string) {
  return {
    embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
    viewUrl: `https://drive.google.com/file/d/${fileId}/view`,
    downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
  };
}

export function readPublishedDriveEmbeds(): Record<string, DriveEmbedRecord> {
  const merged: Record<string, DriveEmbedRecord> = {};
  for (const candidate of [SRC_DRIVE_EMBEDS_FILE, DRIVE_EMBEDS_FILE]) {
    try {
      if (!existsSync(candidate)) continue;
      const raw = readFileSync(candidate, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        Object.assign(merged, parsed as Record<string, DriveEmbedRecord>);
      }
    } catch {
      // ignore malformed candidate
    }
  }
  return merged;
}

export async function writePublishedDriveEmbeds(
  map: Record<string, DriveEmbedRecord>
): Promise<void> {
  const payload = JSON.stringify(map, null, 2);
  mkdirSync(DATA_DIR, { recursive: true });
  await fs.writeFile(DRIVE_EMBEDS_FILE, payload, "utf8");
  try {
    await fs.writeFile(SRC_DRIVE_EMBEDS_FILE, payload, "utf8");
  } catch {
    // src/ may be read-only in some production containers; data/ remains authoritative
  }
}

export function extractBearerToken(authHeader?: string): string | null {
  if (!authHeader || typeof authHeader !== "string") return null;
  const m = authHeader.match(/^Bearer\s+(.+)$/i);
  return m?.[1]?.trim() || null;
}

class DriveApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function driveJsonFetch<T>(
  url: string,
  token: string,
  init?: RequestInit
): Promise<T> {
  const resp = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.headers || {}),
    },
  });
  if (resp.status === 401) {
    throw new DriveApiError("Google Drive session expired. Please sign in again.", 401);
  }
  const text = await resp.text();
  let json: Record<string, unknown> = {};
  try {
    json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    // non-json error response
  }
  if (!resp.ok) {
    const errObj = json.error as { message?: string } | undefined;
    throw new DriveApiError(
      errObj?.message || `Google Drive API error (${resp.status})`,
      resp.status
    );
  }
  return json as T;
}

export async function findOrCreateRoseramDriveFolder(
  token: string,
  createIfMissing: boolean
): Promise<{ folderId: string; folderUrl: string } | null> {
  const q = encodeURIComponent(
    `mimeType='application/vnd.google-apps.folder' and name='${DRIVE_FOLDER_NAME}' and trashed=false`
  );
  const search = await driveJsonFetch<{
    files?: Array<{ id: string; name: string }>;
  }>(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)&pageSize=5`,
    token
  );

  const existing = search.files?.[0];
  if (existing?.id) {
    return {
      folderId: existing.id,
      folderUrl: `https://drive.google.com/drive/folders/${existing.id}`,
    };
  }

  if (!createIfMissing) return null;

  const created = await driveJsonFetch<{ id: string }>(
    "https://www.googleapis.com/drive/v3/files?fields=id",
    token,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: DRIVE_FOLDER_NAME,
        mimeType: "application/vnd.google-apps.folder",
      }),
    }
  );

  return {
    folderId: created.id,
    folderUrl: `https://drive.google.com/drive/folders/${created.id}`,
  };
}

export async function listGoogleDriveLessonLibrary(token: string): Promise<{
  folderId: string | null;
  folderUrl: string | null;
  files: Record<string, DriveEmbedRecord>;
}> {
  const folder = await findOrCreateRoseramDriveFolder(token, false);
  if (!folder) {
    return { folderId: null, folderUrl: null, files: {} };
  }

  const q = encodeURIComponent(`'${folder.folderId}' in parents and trashed=false`);
  const list = await driveJsonFetch<{
    files?: Array<{
      id: string;
      name: string;
      size?: string;
      modifiedTime?: string;
      appProperties?: Record<string, string>;
    }>;
  }>(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,size,modifiedTime,appProperties)&pageSize=100&orderBy=modifiedTime%20desc`,
    token
  );

  const discovered: Record<string, DriveEmbedRecord> = {};
  for (const f of list.files || []) {
    let slug = f.appProperties?.roseramLessonSlug || "";
    if (!slug) {
      const matched = ROSERAM_SUITE_EPISODES.find((ep) =>
        f.name.toLowerCase().includes(ep.id.toLowerCase())
      );
      if (matched) slug = matched.id;
    }
    const ep = ROSERAM_SUITE_EPISODES.find((e) => e.id === slug);
    if (!ep || discovered[ep.id]) continue;

    const urls = makeDriveUrls(f.id);
    discovered[ep.id] = {
      slug: ep.id,
      episodeNumber: ep.number,
      fileId: f.id,
      name: f.name,
      sizeBytes: Number(f.size || 0),
      durationSec: Number(f.appProperties?.roseramDurationSec || ep.durationSec),
      ...urls,
      uploadedAt: f.modifiedTime || new Date().toISOString(),
      resolution: f.appProperties?.roseramResolution || "1920x1080",
    };
  }

  // Merge newly synced Drive files into the published embed registry
  if (Object.keys(discovered).length > 0) {
    const current = readPublishedDriveEmbeds();
    await writePublishedDriveEmbeds({ ...current, ...discovered });
  }

  return {
    folderId: folder.folderId,
    folderUrl: folder.folderUrl,
    files: discovered,
  };
}

export async function uploadMp4ToGoogleDrive(params: {
  token: string;
  slug: string;
  filePath: string;
  durationSec: number;
  overwriteFileId?: string;
}): Promise<{ record: DriveEmbedRecord; folderUrl: string }> {
  const ep = ROSERAM_SUITE_EPISODES.find((e) => e.id === params.slug);
  if (!ep) {
    throw new DriveApiError("Product suite lesson not found.", 404);
  }
  if (!existsSync(params.filePath)) {
    throw new DriveApiError("Rendered .MP4 file not found on server.", 404);
  }

  const stat = statSync(params.filePath);
  const totalBytes = stat.size;
  const folder = (await findOrCreateRoseramDriveFolder(params.token, true))!;
  const fileName = `roseram-lesson${String(ep.number).padStart(2, "0")}-${ep.id}-1080p.mp4`;

  const metadata: Record<string, unknown> = {
    name: fileName,
    mimeType: "video/mp4",
    appProperties: {
      roseramLessonSlug: ep.id,
      roseramLessonNumber: String(ep.number),
      roseramDurationSec: String(Math.round(params.durationSec || ep.durationSec)),
      roseramResolution: "1920x1080",
    },
  };
  if (!params.overwriteFileId) {
    metadata.parents = [folder.folderId];
  }

  // Step 1: Initiate Google Drive v3 Resumable Upload session
  const initUrl = params.overwriteFileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(
        params.overwriteFileId
      )}?uploadType=resumable&fields=id,name,size,modifiedTime`
    : "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,size,modifiedTime";

  const initResp = await fetch(initUrl, {
    method: params.overwriteFileId ? "PATCH" : "POST",
    headers: {
      Authorization: `Bearer ${params.token}`,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": "video/mp4",
      "X-Upload-Content-Length": String(totalBytes),
    },
    body: JSON.stringify(metadata),
  });

  if (initResp.status === 401) {
    throw new DriveApiError("Google Drive session expired. Please sign in again.", 401);
  }
  if (!initResp.ok) {
    const errText = await initResp.text();
    throw new DriveApiError(
      `Could not start Google Drive upload (${initResp.status}): ${errText.slice(0, 200)}`,
      initResp.status
    );
  }

  const uploadUrl = initResp.headers.get("location");
  if (!uploadUrl) {
    throw new DriveApiError("Google Drive did not return a resumable upload URL.", 502);
  }

  // Step 2: Stream file in 8 MB chunks (exact multiple of 256 KB) for low RAM footprint
  const CHUNK_SIZE = 8 * 1024 * 1024;
  const fh = await fs.open(params.filePath, "r");
  let uploadedFile: { id: string; name: string; size?: string; modifiedTime?: string } | null = null;

  try {
    let offset = 0;
    const buffer = Buffer.allocUnsafe(Math.min(CHUNK_SIZE, Math.max(1, totalBytes)));

    while (offset < totalBytes) {
      const toRead = Math.min(CHUNK_SIZE, totalBytes - offset);
      const { bytesRead } = await fh.read(buffer, 0, toRead, offset);
      if (bytesRead <= 0) break;

      const chunk = buffer.subarray(0, bytesRead);
      const endByte = offset + bytesRead - 1;

      const putResp = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "video/mp4",
          "Content-Length": String(bytesRead),
          "Content-Range": `bytes ${offset}-${endByte}/${totalBytes}`,
        },
        body: chunk,
      });

      if (putResp.status === 308) {
        offset += bytesRead;
        continue;
      }
      if (putResp.ok) {
        uploadedFile = (await putResp.json()) as {
          id: string;
          name: string;
          size?: string;
          modifiedTime?: string;
        };
        offset += bytesRead;
        break;
      }
      if (putResp.status === 401) {
        throw new DriveApiError("Google Drive session expired during upload.", 401);
      }
      const errTxt = await putResp.text();
      throw new DriveApiError(
        `Google Drive chunk upload failed (${putResp.status}): ${errTxt.slice(0, 200)}`,
        putResp.status
      );
    }
  } finally {
    await fh.close();
  }

  if (!uploadedFile?.id) {
    throw new DriveApiError("Upload finished without a Google Drive file ID.", 502);
  }

  // Step 3: Grant "anyone with the link can view" so the embedded Drive HD player streams in the published app
  try {
    await driveJsonFetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
        uploadedFile.id
      )}/permissions`,
      params.token,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "reader", type: "anyone" }),
      }
    );
  } catch (permErr) {
    console.warn("[GoogleDrive] Could not set public reader permission:", permErr);
  }

  const urls = makeDriveUrls(uploadedFile.id);
  const record: DriveEmbedRecord = {
    slug: ep.id,
    episodeNumber: ep.number,
    fileId: uploadedFile.id,
    name: uploadedFile.name || fileName,
    sizeBytes: Number(uploadedFile.size || totalBytes),
    durationSec: Math.round(params.durationSec || ep.durationSec),
    ...urls,
    uploadedAt: uploadedFile.modifiedTime || new Date().toISOString(),
    resolution: "1920x1080",
  };

  const current = readPublishedDriveEmbeds();
  current[ep.id] = record;
  await writePublishedDriveEmbeds(current);

  return { record, folderUrl: folder.folderUrl };
}

export async function deleteFileFromGoogleDrive(params: {
  token: string;
  fileId: string;
  slug?: string;
}): Promise<void> {
  const resp = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(params.fileId)}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${params.token}` },
    }
  );

  if (resp.status === 401) {
    throw new DriveApiError("Google Drive session expired. Please sign in again.", 401);
  }
  if (!resp.ok && resp.status !== 404) {
    const errTxt = await resp.text();
    throw new DriveApiError(
      `Could not delete file from Google Drive (${resp.status}): ${errTxt.slice(0, 180)}`,
      resp.status
    );
  }

  const current = readPublishedDriveEmbeds();
  let changed = false;
  for (const [k, rec] of Object.entries(current)) {
    if (rec.fileId === params.fileId || (params.slug && k === params.slug)) {
      delete current[k];
      changed = true;
    }
  }
  if (changed) {
    await writePublishedDriveEmbeds(current);
  }
}

export async function saveManualDriveEmbedLink(params: {
  slug: string;
  fileId: string;
}): Promise<DriveEmbedRecord> {
  const ep = ROSERAM_SUITE_EPISODES.find((e) => e.id === params.slug);
  if (!ep) {
    throw new DriveApiError("Product suite lesson not found.", 404);
  }
  const cleanId = params.fileId.trim();
  if (!/^[a-zA-Z0-9_-]{15,120}$/.test(cleanId)) {
    throw new DriveApiError("Invalid Google Drive file ID.", 400);
  }
  const urls = makeDriveUrls(cleanId);
  const record: DriveEmbedRecord = {
    slug: ep.id,
    episodeNumber: ep.number,
    fileId: cleanId,
    name: `roseram-lesson${String(ep.number).padStart(2, "0")}-${ep.id}-1080p.mp4`,
    sizeBytes: 0,
    durationSec: ep.durationSec,
    ...urls,
    uploadedAt: new Date().toISOString(),
    resolution: "1920x1080",
  };
  const current = readPublishedDriveEmbeds();
  current[ep.id] = record;
  await writePublishedDriveEmbeds(current);
  return record;
}
