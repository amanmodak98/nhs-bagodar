import { isAdminSession } from "../../lib/admin-session";

// /api/admin/upload — accepts JSON { filename, contentType, base64, folder? }
//   → stores in R2 bucket nhs-bagodar-files, returns { url, key, size }

interface Env {
  FILES: R2Bucket;
  DB: D1Database;
  ADMIN_SESSION_SECRET?: string;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdminSession(request, env.ADMIN_SESSION_SECRET))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!env.FILES) return Response.json({ error: "R2 not bound" }, { status: 503 });

  let body: any;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const filename = String(body.filename || "");
  const contentType = String(body.contentType || "application/octet-stream");
  const base64 = String(body.base64 || "");
  const folder = String(body.folder || "uploads");
  if (!filename || !base64) {
    return Response.json({ error: "filename and base64 are required" }, { status: 400 });
  }

  const galleryUpload = folder === "gallery";
  if (galleryUpload && !["image/jpeg", "image/png", "image/webp"].includes(contentType)) {
    return Response.json({ error: "Choose a JPEG, PNG or WebP image" }, { status: 400 });
  }
  if (galleryUpload && !env.DB) return Response.json({ error: "DB not bound" }, { status: 503 });

  // Decode base64 → ArrayBuffer
  let bytes: ArrayBuffer;
  try {
    // Strip data URL prefix if present
    const cleaned = base64.replace(/^data:[^;]+;base64,/, "");
    const binary = atob(cleaned);
    const len = binary.length;
    const buf = new Uint8Array(len);
    for (let i = 0; i < len; i++) buf[i] = binary.charCodeAt(i);
    bytes = buf.buffer;
  } catch (e) {
    return Response.json({ error: "Invalid base64" }, { status: 400 });
  }

  const safe = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const folderPrefix = folder.replace(/[^a-zA-Z0-9_-]/g, "_");
  const key = `${folderPrefix}/${crypto.randomUUID()}-${safe}`;

  try {
    await env.FILES.put(key, bytes, {
      httpMetadata: { contentType },
    });
  } catch (e: any) {
    return Response.json({ error: "Upload failed: " + String(e?.message || e) }, { status: 500 });
  }

  if (galleryUpload) {
    try {
      await env.DB.prepare(
        "INSERT INTO gallery_images (stem, r2_key, category, caption, is_published) VALUES (?, ?, 'life-at-nhs', ?, 1)"
      ).bind(`r2:${key}`, key, filename.replace(/\.[^.]+$/, "")).run();
    } catch {
      await env.FILES.delete(key);
      return Response.json({ error: "Could not save the gallery entry" }, { status: 500 });
    }
  }

  return Response.json({
    ok: true,
    key,
    url: `/api/files/${key.split("/").map(encodeURIComponent).join("/")}`,
    size: bytes.byteLength,
    contentType,
  });
};