// GET /api/gallery — published images in gallery display order.
// Used by the /gallery page and the homepage spotlight sections.

interface Env {
  DB: D1Database;
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!env.DB) return Response.json({ error: "DB not bound" }, { status: 503 });
  try {
    const rows = await env.DB.prepare(
      "SELECT id, stem, r2_key as r2Key, category, caption, caption_hi as captionHi, is_published as isPublished, order_index as orderIndex FROM gallery_images WHERE is_published = 1 ORDER BY order_index, CASE WHEN r2_key LIKE 'gallery/%' THEN id END DESC, category, stem"
    ).all<any>();
    return Response.json({ items: rows.results ?? [] }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "Gallery unavailable" }, { status: 503 });
  }
};
