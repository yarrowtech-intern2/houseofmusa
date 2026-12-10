import { v2 as cloudinary } from "cloudinary";
import { DataError, safeFilename } from "./core";

// Server-only (Node Cloudinary SDK, reads process.env directly) — never import
// this from client-bundled code. Candidate resume/cover-letter files are
// uploaded with `type: "private"`, Cloudinary's delivery mode that is never
// servable from a plain CDN URL; viewing one always requires generating a
// fresh signed, time-limited download URL through the Admin API, mirroring
// the short-lived signed URLs the Supabase Storage bucket used to produce.
const APPLICATIONS_FOLDER = "applications";
const DOWNLOAD_URL_TTL_SECONDS = 60 * 60;

let configured = false;

function ensureConfigured() {
  if (configured) return;
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud_name || !api_key || !api_secret) {
    throw new DataError(
      500,
      "CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET are not configured.",
    );
  }
  cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
  configured = true;
}

/** Uploads a candidate-submitted file privately; returns its Cloudinary public_id. */
export async function uploadPrivateFile(file: File, label: string): Promise<string> {
  ensureConfigured();
  const buffer = Buffer.from(await file.arrayBuffer());
  const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

  try {
    const result = await cloudinary.uploader.upload(dataUri, {
      resource_type: "raw",
      type: "private",
      folder: APPLICATIONS_FOLDER,
      use_filename: true,
      unique_filename: true,
      filename_override: safeFilename(file.name) || label,
    });
    return result.public_id;
  } catch (err) {
    const message = err instanceof Error ? err.message : "upload failed";
    throw new DataError(500, `Could not upload ${label}: ${message}`);
  }
}

/** Generates a short-lived signed download URL for a previously-uploaded private file. */
export function signPrivateFileUrl(publicId: string): string {
  ensureConfigured();
  return cloudinary.utils.private_download_url(publicId, "", {
    resource_type: "raw",
    type: "private",
    expires_at: Math.floor(Date.now() / 1000) + DOWNLOAD_URL_TTL_SECONDS,
  });
}
