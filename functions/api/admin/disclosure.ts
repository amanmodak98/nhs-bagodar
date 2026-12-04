// GET    /api/admin/disclosure → list
// POST   /api/admin/disclosure → create
// DELETE /api/admin/disclosure → delete

import { onRequestGet as listDisclosures } from "../disclosure";
import { isAdminSession } from "../../lib/admin-session";

interface Env {
  ADMIN_SESSION_SECRET?: string;
  DB: D1Database;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  if (!(await isAdminSession(context.request, context.env.ADMIN_SESSION_SECRET))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return listDisclosures(context);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdminSession(request, env.ADMIN_SESSION_SECRET))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!env.DB) return Response.json({ error: "DB not bound" }, { status: 503 });
  const b: any = await request.json();
  const res = await env.DB.prepare(
    "INSERT INTO disclosures (document_title, category, description, file_url, updated_at) VALUES (?, ?, ?, ?, ?) RETURNING id"
  ).bind(
    String(b.documentTitle || ""),
    String(b.category || "general"),
    b.description ? String(b.description) : null,
    String(b.fileUrl || ""),
    String(b.updatedAt || new Date().toISOString().slice(0, 10)),
  ).first<{ id: number }>();
  return Response.json({ ok: true, id: res?.id });
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdminSession(request, env.ADMIN_SESSION_SECRET))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!env.DB) return Response.json({ error: "DB not bound" }, { status: 503 });
  const b: any = await request.json();
  await env.DB.prepare("DELETE FROM disclosures WHERE id = ?").bind(Number(b.id)).run();
  return Response.json({ ok: true });
};