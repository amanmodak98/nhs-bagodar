import { isAdminSession } from "../../lib/admin-session";

interface Env {
  DB: D1Database;
  ADMIN_SESSION_SECRET?: string;
}

function s(v: any) { return v == null || v === "" ? null : String(v); }
function n(v: any): number { const x = Number(v); return Number.isFinite(x) ? x : 0; }

const ALLOWED_CATEGORIES = new Set([
  'independence-day',
  'annual-function',
  'flag-ceremony',
  'leadership',
  'life-at-nhs',
]);

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdminSession(request, env.ADMIN_SESSION_SECRET))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!env.DB) return Response.json({ error: "DB not bound" }, { status: 503 });
  const { results: rows = [] } = await env.DB.prepare(
    "SELECT id, stem, r2_key as r2Key, category, caption, caption_hi as captionHi, is_published as isPublished, order_index as orderIndex, created_at as createdAt, updated_at as updatedAt FROM gallery_images ORDER BY order_index, CASE WHEN r2_key LIKE 'gallery/%' THEN id END DESC, category, stem"
  ).all<any>();

  return Response.json({ items: rows }, { headers: { "cache-control": "private, no-store" } });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdminSession(request, env.ADMIN_SESSION_SECRET))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!env.DB) return Response.json({ error: "DB not bound" }, { status: 503 });
  const b: any = await request.json();

  if (!b.stem || !b.category) {
    return Response.json({ error: "stem and category are required" }, { status: 400 });
  }
  if (!ALLOWED_CATEGORIES.has(b.category)) {
    return Response.json({ error: "invalid category" }, { status: 400 });
  }
  const isPublished = b.isPublished === false || b.isPublished === 0 ? 0 : 1;
  await env.DB.prepare(
    `INSERT INTO gallery_images (stem, r2_key, category, caption, caption_hi, is_published, order_index, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(stem) DO UPDATE SET
       r2_key = excluded.r2_key,
       category = excluded.category,
       caption = excluded.caption,
       caption_hi = excluded.caption_hi,
       is_published = excluded.is_published,
       order_index = excluded.order_index,
       updated_at = datetime('now')`
  ).bind(
    String(b.stem),
    s(b.r2Key),
    String(b.category),
    String(b.caption || ""),
    s(b.captionHi),
    isPublished,
    n(b.orderIndex),
  ).run();
  return Response.json({ ok: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdminSession(request, env.ADMIN_SESSION_SECRET))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!env.DB) return Response.json({ error: "DB not bound" }, { status: 503 });
  const b: any = await request.json();
  if (!b.stem) return Response.json({ error: "stem required" }, { status: 400 });
  await env.DB.prepare("DELETE FROM gallery_images WHERE stem = ?").bind(String(b.stem)).run();
  return Response.json({ ok: true });
};
