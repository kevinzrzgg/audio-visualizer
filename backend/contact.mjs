// POST /api/contact: store a contact message in D1 (binding DB).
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
  const id = "msg_" + Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
  let path = "/contact/";
  const referer = request.headers.get("referer");
  if (referer) {
    try { path = new URL(referer).pathname || "/contact/"; } catch { /* keep the fallback */ }
  }
  const payload = JSON.stringify({ name, email, message });
  const createdAt = new Date().toISOString();
  try {
    // The owner's inbox table and the platform's contact-inbox table both
    // receive the message (Shipsite reads shipsite_contact_messages).
    await env.DB.batch([
      env.DB.prepare(
        "INSERT INTO contact_messages (name, email, topic, message) VALUES (?, ?, ?, ?)",
      ).bind(name, email, topic, message),
      env.DB.prepare(
        "INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?, ?, ?, ?)",
      ).bind(id, path, payload, createdAt),
    ]);
    return json({ ok: true });
  } catch (error) {
    console.error("contact_store_failed", error?.message);
    return json({ ok: false, error: "store_failed" }, 500);
  }
}

function json(value, status = 200, extra = {}) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra },
  });
}
