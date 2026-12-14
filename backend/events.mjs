// POST /api/_site/events: store the page's measurement events in D1 (binding DB).
// The measurement kit (components/SiteEvents.tsx → lib/shipsite-events.ts) posts one
// event at a time ({ name, path, props, sid }) or, flushed on pagehide, a batch
// ({ events: [ … ] }). The site's own helper posts the same body shape.
const REFUSED = new Set(["purchase", "refund", "checkout_completed"]);
const NAME = /^[a-z][a-z0-9_]{1,39}$/;
const SID = /^[0-9a-f]{16}$/;
const MAXS = { name: 40, path: 500, props: 4000, sid: 16 };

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
  const events = Array.isArray(body?.events) ? body.events : [body];
  if (events.length === 0 || events.length > 25) return json({ ok: false, error: "bad_request" });
  const rows = [];
  for (const sent of events) {
    const name = String(sent?.name ?? "").trim();
    if (!NAME.test(name)) return json({ ok: false, error: "bad_request" });
    // Money events are refused: a purchase is granted only by the payment
    // platform's webhook, never by anything a visitor's browser can send.
    if (REFUSED.has(name)) return json({ ok: false, error: "refused" }, 400);
    const path = String(sent?.path ?? "/").trim().slice(0, MAXS.path) || "/";
    const props = sent?.props == null ? null : JSON.stringify(sent.props).slice(0, MAXS.props);
    const sidRaw = String(sent?.sid ?? "").trim();
    const sid = SID.test(sidRaw) ? sidRaw : "";
    const occurredAt = typeof sent?.at === "string" && /^\d{4}-\d{2}-\d{2}T/.test(sent.at) && !Number.isNaN(Date.parse(sent.at))
      ? sent.at
      : new Date().toISOString();
    rows.push([`evt_${hex(8)}`, name.slice(0, MAXS.name), path, props, occurredAt, sid]);
  }
  try {
    const statement = env.DB.prepare(
      "INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)",
    );
    await env.DB.batch(rows.map((row) => statement.bind(...row)));
    return json({ ok: true, stored: rows.length });
  } catch (error) {
    console.error("event_store_failed", error?.message);
    return json({ ok: false, error: "store_failed" }, 500);
  }
}

function hex(bytes) {
  const values = new Uint8Array(bytes);
  crypto.getRandomValues(values);
  return Array.from(values, (b) => b.toString(16).padStart(2, "0")).join("");
}

function json(value, status = 200, extra = {}) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra },
  });
}
