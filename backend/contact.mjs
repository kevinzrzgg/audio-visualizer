// POST /api/_site/contact (the /api/contact alias answers the same): store a
// contact message in the D1 bound as DB, table shipsite_contact_messages, in
// the shape the owner's Studio inbox reads (id "msg_" + 16 lowercase hex
// characters, path, payload JSON, created_at an ISO time). Rate-limited per
// visitor: on a preview QA's requests carry x-shipsite-qa-visit, so that key
// is used when it is present, never the address alone.
const MAXS = { name: 200, email: 254, topic: 60, message: 20000 };

export async function handleContact(request, env) {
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
  const field = (key) => String(body?.[key] ?? "").trim().slice(0, MAXS[key]);
  const name = field("name");
  const email = field("email");
  const topic = field("topic") || "general";
  const message = field("message");
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: "invalid" });
  }
  // A filled honeypot is a bot: answer as if sent, store nothing.
  if (String(body?.website ?? "").trim()) return json({ ok: true });
  const path = String(body?.path ?? "").slice(0, 256) || "/contact/";
  const visit = request.headers.get("x-shipsite-qa-visit") ?? "";
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  try {
    const recent = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM shipsite_contact_messages WHERE created_at > ? AND (json_extract(payload, '$.email') = ? OR json_extract(payload, '$.visit') = ?)",
    ).bind(hourAgo, email, visit).first();
    if ((recent?.n ?? 0) >= 3) return json({ ok: false, error: "rate_limited" }, 429);
    const payload = { name, email, topic, message };
    if (visit) payload.visit = visit;
    await env.DB.prepare(
      "INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?, ?, ?, ?)",
    ).bind(msgId(), path, JSON.stringify(payload), new Date().toISOString()).run();
    return json({ ok: true });
  } catch (error) {
    console.error("contact_store_failed", error?.message);
    return json({ ok: false, error: "store_failed" }, 500);
  }
}

function msgId() {
  return "msg_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16);
}

function json(value, status = 200, extra = {}) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra },
  });
}
