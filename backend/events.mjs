// POST /api/_site/events: one event from the site's own client kit
// ({name, path, props, sid}). Aggregate mode (empty sid) stores no
// identifiers: sid stays null and the props lose attempt_id and checkout
// references before they are written. Consented session events keep their
// sid; nothing else carries one.
export async function handleSiteEvent(request, env) {
  if (request.method !== "POST") {
    return json({ ok: false, error: "method_not_allowed" }, 405, { Allow: "POST" });
  }
  if (!env.DB) return json({ ok: false, error: "store_unavailable" }, 503);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" });
  }
  const name = String(body?.name ?? "").trim().slice(0, 64);
  const path = String(body?.path ?? "").slice(0, 256);
  if (!/^[a-z0-9_.]+$/.test(name)) return json({ ok: false, error: "bad_request" });
  const raw = body?.props && typeof body.props === "object" ? body.props : {};
  const sid = typeof body?.sid === "string" && body.sid.trim() ? body.sid.trim().slice(0, 64) : null;
  let props = { ...raw };
  if (!sid) {
    delete props.attempt_id;
    for (const key of Object.keys(props)) {
      if (key.startsWith("checkout_")) delete props[key];
    }
  }
  const id = "evt_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  try {
    await env.DB.prepare(
      "INSERT INTO shipsite_events (id, name, path, props, sid, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    ).bind(id, name, path, JSON.stringify(props), sid, new Date().toISOString()).run();
    return json({ ok: true });
  } catch (error) {
    console.error("event_store_failed", error?.message);
    return json({ ok: false, error: "store_failed" }, 500);
  }
}

function json(value, status = 200, extra = {}) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra },
  });
}
