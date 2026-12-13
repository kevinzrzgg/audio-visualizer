// POST /api/_site/events: the site's measurement route (owner-accounts.md,
// Events). The Worker keeps one row per event in its D1 (binding DB), table
// shipsite_events (migrations/0002_shipsite_events.sql). The route answers
// POST with 2xx, or 4xx for a refused body; it never answers 404.
const NAME = /^[a-z][a-z0-9_]{1,39}$/;
// Only the Worker itself writes these (the pay webhook), never a browser body.
const WORKER_ONLY = new Set(["purchase", "refund", "checkout_started", "checkout_completed"]);
const PATH_MAX = 200;
const SID_MAX = 16;
const PROPS_MAX = 2000;
const RATE_PER_MINUTE = 240;

// A light per-visitor rate limit: QA's probe visits carry x-shipsite-qa-visit,
// so a runaway probe cannot fill the store.
const rate = new Map();

function rateLimited(key) {
  const now = Date.now();
  const slot = Math.floor(now / 60_000);
  let kept = rate.get(key);
  if (!kept || kept.slot !== slot) {
    kept = { slot, count: 0 };
    rate.set(key, kept);
    if (rate.size > 5_000) {
      for (const [k, v] of rate) if (v.slot !== slot) rate.delete(k);
    }
  }
  kept.count += 1;
  return kept.count > RATE_PER_MINUTE;
}

function eventRow(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!NAME.test(name)) return { error: "invalid_name" };
  if (WORKER_ONLY.has(name)) return { error: "worker_only_event" };
  const path = typeof body?.path === "string" && body.path.trim() ? body.path.trim().slice(0, PATH_MAX) : "/";
  const sid = typeof body?.sid === "string" && /^[0-9a-f]{16}$/.test(body.sid) ? body.sid : "";
  let props = null;
  if (body?.props != null) {
    if (typeof body.props !== "object" || Array.isArray(body.props)) return { error: "invalid_props" };
    props = JSON.stringify(body.props);
    if (props.length > PROPS_MAX) return { error: "invalid_props" };
  }
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const id = "evt_" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return { row: { id, name, path, props, occurred_at: new Date().toISOString(), sid } };
}

export async function handleEvents(request, env) {
  if (request.method !== "POST") {
    return json({ ok: false, error: "method_not_allowed" }, 405, { Allow: "POST" });
  }
  if (!env.DB) return json({ ok: false, error: "store_unavailable" }, 503);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const visit = request.headers.get("x-shipsite-qa-visit") || "";
  const rateKey = visit || `${request.headers.get("cf-connecting-ip") || ""}|${request.headers.get("user-agent") || ""}`;
  if (rateLimited(rateKey)) return json({ ok: false, error: "rate_limited" }, 429);

  // One event per body, or a batch under "events" (the site's helper sends both shapes).
  const batch = Array.isArray(body?.events) ? body.events : [body];
  if (!batch.length) return json({ ok: false, error: "bad_request" }, 400);
  const rows = [];
  for (const item of batch) {
    const made = eventRow(item);
    if (made.error) return json({ ok: false, error: made.error }, 400);
    rows.push(made.row);
  }
  try {
    const inserts = rows.map((row) =>
      env.DB.prepare(
        "INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)",
      ).bind(row.id, row.name, row.path, row.props, row.occurred_at, row.sid),
    );
    await env.DB.batch(inserts);
    // Prune rows older than 90 days, on a few requests per window.
    if (Math.random() < 0.05) {
      await env.DB.prepare(
        "DELETE FROM shipsite_events WHERE occurred_at < ?",
      ).bind(new Date(Date.now() - 90 * 86_400_000).toISOString()).run();
    }
    return json({ ok: true });
  } catch (error) {
    console.error("events_store_failed", error?.message);
    return json({ ok: false, error: "store_failed" }, 500);
  }
}

function json(value, status = 200, extra = {}) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra },
  });
}
