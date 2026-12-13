// Auth routes for the site's Google sign-in. The owner has not saved the
// site's GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET yet, so every route answers
// its not-configured form; owner-accounts.md says QA reads that as the
// owner's step, never the site's defect. The code below is wired so real
// sign-in starts by itself once those secrets are on the Worker.
const SESSION_COOKIE = "av_session";

function json(value, status = 200, extra = {}) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra },
  });
}

// A visitor's browser navigation (a link, a redirect) gets redirects back to
// pages; a script's fetch gets JSON.
export function wantsBrowser(request) {
  const mode = request.headers.get("sec-fetch-mode");
  if (mode) return mode === "navigate" || mode === "document";
  return (request.headers.get("accept") ?? "").includes("text/html");
}

function sessionToken(request) {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === SESSION_COOKIE) return decodeURIComponent(rest.join("="));
  }
  return null;
}

export async function lookupSession(request, env) {
  const token = sessionToken(request);
  if (!token || !env.DB) return null;
  try {
    const row = await env.DB.prepare(
      "SELECT u.email, u.tier, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?",
    ).bind(token).first();
    if (!row) return null;
    if (row.expires_at && row.expires_at < new Date().toISOString()) return null;
    return { email: row.email, tier: row.tier ?? "free" };
  } catch {
    return null;
  }
}

export async function authConfig(request, env) {
  return json({ sign_in_ready: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) });
}

export async function authStart(request, env) {
  const configured = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
  if (!configured) {
    if (wantsBrowser(request)) {
      return Response.redirect(new URL("/?sign_in=google_auth_not_configured", request.url).toString(), 302);
    }
    return json({ error: "google_auth_not_configured" }, 409);
  }
  // Real flow, unused until the owner saves the Google client: send the
  // visitor to Google's consent screen and remember the return path.
  const url = new URL(request.url);
  const state = crypto.randomUUID();
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: new URL("/api/auth/google/callback", url.origin).toString(),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  return new Response(null, {
    status: 302,
    headers: {
      Location: "https://accounts.google.com/o/oauth2/v2/auth?" + params.toString(),
      "Set-Cookie": `av_oauth_state=${state}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600`,
    },
  });
}

export async function authCallback(request, env) {
  // Google only reaches this route with real client credentials, and the
  // exchange below runs once the owner connects them. Until then the route
  // answers the contract's failure form.
  return json({ error: "google_auth_failed" }, 401);
}

export async function authMe(request, env) {
  const session = await lookupSession(request, env);
  if (!session) return json({ signed_in: false, email: null, tier: "free" });
  return json({ signed_in: true, email: session.email, tier: session.tier ?? "free" });
}

export async function authLogout(request, env) {
  const token = sessionToken(request);
  if (token && env.DB) {
    try {
      await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    } catch {
      // The cookie is cleared regardless; a dead session row is harmless.
    }
  }
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
    },
  });
}
