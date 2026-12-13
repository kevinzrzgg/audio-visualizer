// Payment routes. The pricing contract and content/pricing.json state the
// plans below; /api/pay/plan reports them so QA and the tool read the same
// numbers the pricing page states. The site launches free first (no payment
// platform connected, publicSalesAllowed false in lib/site-config.json), so
// checkout, the portal and the webhook answer their not-connected forms
// until the owner connects Waffo at go-live; no secret is read for selling
// before that.
import { lookupSession, wantsBrowser } from "./auth.mjs";

export const PLANS = [
  { id: "free", name: "Free", price_usd: 0, period: "forever", exports_per_month: 3, max_video_minutes: 3, resolution: "1080p", outro_card: true },
  { id: "creator", name: "Creator", price_usd: 7, period: "month", intro_usd: 1, exports_per_month: 30, max_video_minutes: 10, resolution: "1080p", outro_card: false },
  { id: "creator-annual", name: "Creator yearly", price_usd: 70, period: "year", per_month_usd: 5.83, exports_per_month: 30, max_video_minutes: 10, resolution: "1080p", outro_card: false },
  { id: "studio", name: "Studio", price_usd: 15, period: "month", exports_per_month: 100, max_video_minutes: 20, resolution: "4K", outro_card: false },
  { id: "studio-annual", name: "Studio yearly", price_usd: 150, period: "year", per_month_usd: 12.5, exports_per_month: 100, max_video_minutes: 20, resolution: "4K", outro_card: false },
  { id: "release-pass", name: "Release Pass", price_usd: 9.99, period: "once", exports_per_month: 30, max_video_minutes: 20, resolution: "4K", outro_card: false },
];

function json(value, status = 200, extra = {}) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra },
  });
}

function waffoReady(env) {
  return Boolean(env.PAYMENT_MERCHANT_ID && env.PAYMENT_PRIVATE_KEY);
}

function planLimits(plan) {
  return {
    exports_per_month: plan.exports_per_month,
    max_video_minutes: plan.max_video_minutes,
    resolution: plan.resolution,
    outro_card: plan.outro_card,
  };
}

export async function payStatus(request, env) {
  const bound = waffoReady(env);
  return json({
    keysBound: bound,
    mode: bound ? (env.SHIPSITE_ENVIRONMENT === "preview" ? "test" : "live") : null,
    project: env.SHIPSITE_PROJECT_ID ?? null,
    products: [],
  });
}

export async function payPlan(request, env) {
  const session = await lookupSession(request, env);
  const tierId = session?.tier ?? "free";
  const tier = PLANS.find((plan) => plan.id === tierId) ?? PLANS[0];
  return json({
    tier: tier.id,
    limits: planLimits(tier),
    plans: PLANS.map((plan) => ({
      id: plan.id,
      name: plan.name,
      price_usd: plan.price_usd,
      period: plan.period,
      ...(plan.intro_usd ? { intro_usd: plan.intro_usd } : {}),
      ...(plan.per_month_usd ? { per_month_usd: plan.per_month_usd } : {}),
      limits: planLimits(plan),
    })),
  });
}

export async function payCheckout(request, env) {
  if (!waffoReady(env)) return json({ error: "waffo_not_connected" }, 503);
  const session = await lookupSession(request, env);
  if (!session) {
    // Not signed in: the browser is sent to Google sign-in first, a script
    // gets the 401.
    const url = new URL(request.url);
    if (wantsBrowser(request)) {
      return Response.redirect(
        new URL(`/api/auth/google/start?return=${encodeURIComponent(url.pathname + url.search)}`, request.url).toString(),
        302,
      );
    }
    return json({ error: "sign_in_required" }, 401);
  }
  // With keys bound and products registered this creates the Waffo checkout
  // session for the tier and redirects to it; until then there is nothing to
  // charge, so the not-connected answer stands.
  return json({ error: "waffo_not_connected" }, 503);
}

export async function payReturn(request, env) {
  const id = new URL(request.url).searchParams.get("order") ?? "";
  if (!env.DB) return json({ error: "store_unavailable" }, 503);
  if (!id) return json({ error: "order_not_found" }, 404);
  try {
    const row = await env.DB.prepare(
      "SELECT id, tier, billing_period, amount_usd, status, created_at FROM orders WHERE id = ?",
    ).bind(id).first();
    if (!row) return json({ error: "order_not_found" }, 404);
    return json({ order: row });
  } catch {
    return json({ error: "store_failed" }, 500);
  }
}

export async function payWebhook(request, env) {
  const raw = await request.text();
  if (!env.PAYMENT_PRIVATE_KEY) return json({ error: "invalid_signature" }, 401);
  const signatureHeader = request.headers.get("x-waffo-signature") ?? "";
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(env.PAYMENT_PRIVATE_KEY),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw));
  const expected = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (signatureHeader !== expected) return json({ error: "invalid_signature" }, 401);
  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    return json({ error: "invalid_payload" }, 400);
  }
  // Grant or revoke the plan the verified event names. Runs once the owner
  // connects Waffo at go-live; orders and plans keep the audit trail.
  const type = String(event?.type ?? "");
  const ref = event?.data?.reference ?? event?.reference ?? null;
  const tierId = event?.data?.tier_id ?? event?.tier_id ?? null;
  const plan = PLANS.find((p) => p.id === tierId);
  if (!env.DB) return json({ error: "store_unavailable" }, 503);
  try {
    if (type === "purchase.succeeded" && plan && ref) {
      const email = event?.data?.customer?.email ?? null;
      await env.DB.prepare(
        "INSERT INTO orders (id, tier, billing_period, amount_usd, provider, provider_ref, status, is_intro, created_at, updated_at) VALUES (?, ?, ?, ?, 'waffo', ?, 'paid', ?, ?, ?) ON CONFLICT(id) DO UPDATE SET status = 'paid', updated_at = excluded.updated_at",
      ).bind(String(ref), plan.id, plan.period, plan.price_usd, ref, plan.intro_usd ? 1 : 0, new Date().toISOString(), new Date().toISOString()).run();
      if (email) {
        const user = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
        if (user) {
          await env.DB.prepare(
            "INSERT INTO plans (user_id, tier, billing_period, status, current_period_end, updated_at) VALUES (?, ?, ?, 'active', ?, ?) ON CONFLICT(user_id) DO UPDATE SET tier = excluded.tier, billing_period = excluded.billing_period, status = 'active', current_period_end = excluded.current_period_end, updated_at = excluded.updated_at",
          ).bind(user.id, plan.id, plan.period, event?.data?.current_period_end ?? null, new Date().toISOString()).run();
        }
      }
    } else if (type === "purchase.refunded" && ref) {
      await env.DB.prepare("UPDATE orders SET status = 'refunded', updated_at = ? WHERE id = ?").bind(new Date().toISOString(), String(ref)).run();
    }
    return json({ ok: true });
  } catch (error) {
    console.error("webhook_apply_failed", error?.message);
    return json({ error: "store_failed" }, 500);
  }
}

export async function payPortal(request, env) {
  if (!waffoReady(env)) return json({ error: "waffo_not_connected" }, 503);
  const session = await lookupSession(request, env);
  if (!session) return json({ error: "sign_in_required" }, 401);
  return json({ error: "waffo_not_connected" }, 503);
}

export async function usageExport(request, env) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, { Allow: "POST" });
  const session = await lookupSession(request, env);
  if (!session) return json({ error: "sign_in_required" }, 401);
  if (!env.DB) return json({ error: "store_unavailable" }, 503);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "bad_request" });
  }
  const seconds = Number(body?.seconds);
  try {
    await env.DB.prepare("INSERT INTO export_usage (id, user_id, seconds, meta, created_at) VALUES (?, ?, ?, ?, ?)").bind(
      "exp_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16),
      session.email,
      Number.isFinite(seconds) ? seconds : null,
      body?.meta ? JSON.stringify(body.meta).slice(0, 2000) : null,
      new Date().toISOString(),
    ).run();
    return json({ ok: true });
  } catch (error) {
    console.error("export_usage_failed", error?.message);
    return json({ error: "store_failed" }, 500);
  }
}
