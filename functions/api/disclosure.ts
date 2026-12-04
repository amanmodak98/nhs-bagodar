interface Env {
  DB: D1Database;
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const { results } = await env.DB.prepare(
      `SELECT id, document_title AS documentTitle, category, description,
              file_url AS fileUrl, updated_at AS updatedAt
       FROM disclosures ORDER BY updated_at DESC, id DESC`
    ).all();
    return Response.json({ items: results }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not load disclosures" }, { status: 503 });
  }
};
