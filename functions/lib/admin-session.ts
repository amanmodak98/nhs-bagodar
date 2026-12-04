/** Verify the signed session issued by /api/admin/login. */
export async function isAdminSession(request: Request, secret?: string): Promise<boolean> {
  const cookie = request.headers.get("Cookie") ?? "";
  const match = cookie.match(/(?:^|;\s*)nhs_admin_session=([^;.]+)\.([a-f0-9]{64})(?:;|$)/);
  if (!match) return false;

  try {
    const [, payload, signature] = match;
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw", encoder.encode(secret || "dev-only-insecure-secret-please-override"),
      { name: "HMAC", hash: "SHA-256" }, false, ["verify"],
    );
    const bytes = Uint8Array.from(signature.match(/../g)!, hex => parseInt(hex, 16));
    if (!(await crypto.subtle.verify("HMAC", key, bytes, encoder.encode(payload)))) return false;
    const session = JSON.parse(atob(payload));
    return !!session.username && Number.isFinite(session.exp) && session.exp >= Date.now();
  } catch {
    return false;
  }
}
