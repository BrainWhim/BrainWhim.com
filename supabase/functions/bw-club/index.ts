// BrainWhim: bw-club (Dec 6, 2026)
// The signed-in grown-up's Club actions, called from member.html:
//   { action: "checkout", plan: "month" | "year" | "found" } -> { url }  (Stripe Checkout)
//   { action: "portal" }                                      -> { url }  (Stripe's billing portal)
//   { action: "refund" }  -> refunds the first-ever payment within 7 days and ends the membership now
// Secrets (Supabase -> Edge Functions -> Secrets, pasted by Judy, never in the site):
//   STRIPE_SECRET_KEY, STRIPE_PRICE_MONTH, STRIPE_PRICE_YEAR, STRIPE_PRICE_FOUND,
//   CLUB_TESTERS (usernames or sign-in emails allowed to check out while the key is a TEST key),
//   FOUNDING_OPEN (optional: "no" closes the Founding offer early).
// The Club switch itself (profiles.member) is set only by bw-stripe-webhook.
import { createClient } from "jsr:@supabase/supabase-js@2";

const SITE = "https://brainwhim.com";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (o: unknown) =>
  new Response(JSON.stringify(o), { status: 200, headers: { ...CORS, "Content-Type": "application/json" } });

const env = (k: string) => (Deno.env.get(k) || "").trim();
const SK = env("STRIPE_SECRET_KEY");
const TEST = /^(sk|rk)_test_/.test(SK);
const LIVE_STATUSES = ["active", "trialing", "past_due"];

// Stripe's API with plain fetch; the version is pinned so field names never shift under us
function form(o: Record<string, unknown>, pre = "", out: string[] = []): string {
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined || v === null || v === "") continue;
    const key = pre ? `${pre}[${k}]` : k;
    if (typeof v === "object") form(v as Record<string, unknown>, key, out);
    else out.push(encodeURIComponent(key) + "=" + encodeURIComponent(String(v)));
  }
  return out.join("&");
}
async function stripe(path: string, params?: Record<string, unknown>, method = "POST") {
  let url = "https://api.stripe.com/v1/" + path;
  const headers: Record<string, string> = { Authorization: "Bearer " + SK, "Stripe-Version": "2024-06-20" };
  const opt: RequestInit = { method, headers };
  if (params) {
    const body = form(params);
    if (method === "GET") url += "?" + body;
    else { headers["Content-Type"] = "application/x-www-form-urlencoded"; opt.body = body; }
  }
  const r = await fetch(url, opt);
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || "stripe_error");
  return j;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply({ error: "bad_request" });
  if (!SK) return reply({ error: "closed" });
  let body: { action?: string; plan?: string } = {};
  try { body = await req.json(); } catch { return reply({ error: "bad_request" }); }

  const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
  const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const got = await admin.auth.getUser(jwt);
  const user = got.data?.user;
  if (got.error || !user || user.is_anonymous) return reply({ error: "signin" });

  const prof = (await admin.from("profiles").select("username,display_name").eq("id", user.id).maybeSingle()).data || {};
  const uname = String(prof.username || "").toLowerCase();
  if (TEST) {
    const testers = env("CLUB_TESTERS").toLowerCase().split(/[\s,]+/).filter(Boolean);
    const mail = String(user.email || "").toLowerCase();
    if (!((uname && testers.includes(uname)) || (mail && testers.includes(mail)))) return reply({ error: "closed" });
  }

  let row = (await admin.from("club_members").select("*").eq("user_id", user.id).maybeSingle()).data;
  if (row && row.livemode === TEST) row = null; // a test-mode row means nothing to live mode, and back

  try {
    if (body.action === "checkout") {
      const plan = String(body.plan || "");
      const price = { month: env("STRIPE_PRICE_MONTH"), year: env("STRIPE_PRICE_YEAR"), found: env("STRIPE_PRICE_FOUND") }[plan];
      if (!price) return reply({ error: "bad_request" });
      if (row && LIVE_STATUSES.includes(row.status)) return reply({ error: "member" });
      if (plan === "found") {
        if (env("FOUNDING_OPEN") === "no") return reply({ error: "founding_closed" });
        const c = await admin.from("club_members").select("user_id", { count: "exact", head: true })
          .eq("founding", true).eq("livemode", !TEST).in("status", LIVE_STATUSES);
        if ((c.count || 0) >= 500) return reply({ error: "founding_closed" });
      }
      let customer = row?.customer_id;
      if (!customer) {
        const c = await stripe("customers", {
          email: user.email || undefined,
          name: String(prof.display_name || prof.username || ""),
          metadata: { uid: user.id, username: uname },
        });
        customer = c.id;
        await admin.from("club_members").upsert({
          user_id: user.id, customer_id: customer, livemode: !TEST,
          subscription_id: null, status: null, plan: null, updated_at: new Date().toISOString(),
        });
      }
      const s = await stripe("checkout/sessions", {
        mode: "subscription",
        customer,
        client_reference_id: user.id,
        line_items: [{ price, quantity: 1 }],
        metadata: { uid: user.id, plan },
        subscription_data: { metadata: { uid: user.id, plan } },
        success_url: SITE + "/member.html?joined=1",
        cancel_url: SITE + "/member.html",
      });
      return reply({ url: s.url });
    }

    if (body.action === "portal") {
      if (!row?.customer_id) return reply({ error: "none" });
      const p = await stripe("billing_portal/sessions", { customer: row.customer_id, return_url: SITE + "/member.html" });
      return reply({ url: p.url });
    }

    if (body.action === "refund") {
      const week = 7 * 24 * 3600 * 1000;
      const ok = row && row.subscription_id && row.first_paid_at && !row.refunded_at &&
        Date.now() - new Date(row.first_paid_at).getTime() < week && ["active", "trialing"].includes(row.status);
      if (!ok) return reply({ error: "not_eligible" });
      const inv = await stripe("invoices", { subscription: row.subscription_id, status: "paid", limit: 100 }, "GET");
      const paid = (inv.data || []).filter((i: { amount_paid: number }) => i.amount_paid > 0);
      const first = paid[paid.length - 1]; // Stripe lists newest first
      if (!first || !first.payment_intent) return reply({ error: "manual" });
      const rf = await stripe("refunds", { payment_intent: first.payment_intent, metadata: { uid: user.id, reason: "7-day refund" } });
      await stripe("subscriptions/" + row.subscription_id, undefined, "DELETE");
      const now = new Date().toISOString();
      await admin.from("club_members").update({ refunded_at: now, status: "canceled", updated_at: now }).eq("user_id", user.id);
      await admin.from("profiles").update({ member: false }).eq("id", user.id);
      await admin.from("club_refunds").insert({ user_id: user.id, refund_id: rf.id, amount: rf.amount });
      return reply({ ok: true });
    }
  } catch (e) {
    console.error("bw-club", body.action, String(e));
    return reply({ error: "stripe" });
  }
  return reply({ error: "bad_request" });
});
