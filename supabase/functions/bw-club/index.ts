// BrainWhim: bw-club (Dec 6, 2026)
// The signed-in grown-up's Club actions, called from member.html:
//   { action: "checkout", plan: "month" | "year" | "found" } -> { url }  (Stripe Checkout)
//   { action: "portal" }                                      -> { url }  (Stripe's billing portal)
//   { action: "refund" }  -> within 7 days of the first-ever payment: refunds EVERY payment made since then
//                            (a plan switch in that week too) and ends the membership now (Dec 7, Judy)
//   { action: "quote" }   -> yearly plans after the 7 days: { paid, months, keep, back } (cents) for
//   { action: "prorate" }    "Cancel and Refund the Rest": the months started this year are kept at the
//                            monthly price ($4.99), the rest goes back to the card, the membership ends now
// Secrets (Supabase -> Edge Functions -> Secrets, pasted by Judy, never in the site):
//   STRIPE_SECRET_KEY, STRIPE_PRICE_MONTH, STRIPE_PRICE_YEAR, STRIPE_PRICE_FOUND,
//   CLUB_TESTERS (usernames or sign-in emails allowed to check out while the key is a TEST key),
//   FOUNDING_OPEN (optional: "no" closes the Founding offer early).
// The Club switch itself (profiles.member) is set only by bw-stripe-webhook.
import { createClient } from "jsr:@supabase/supabase-js@2";

const SITE = "https://brainwhim.com";
// the renewal terms Checkout shows above the pay button (keep in step with member.html and terms.html)
const RENEW_TEXT: Record<string, string> = {
  month: "Your Club membership renews automatically at $4.99 a month, charged to this card, until you cancel. Cancel online anytime from Manage Membership at brainwhim.com/member.html. Your perks continue to the end of the month you've paid for.",
  year: "Your Club membership renews automatically at $39.99 a year, charged to this card, until you cancel. Cancel online anytime from Manage Membership at brainwhim.com/member.html. Your perks continue to the end of the year you've paid for.",
  found: "Your Founding membership renews automatically at $29.99 a year, charged to this card, until you cancel, and your price stays $29.99 for as long as it renews without a break. Cancel online anytime from Manage Membership at brainwhim.com/member.html. Your perks continue to the end of the year you've paid for.",
};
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
const MONTH_CENTS = 499;                       // the monthly price, used to count a yearly plan's months
const WEEK = 7 * 24 * 3600 * 1000;
const MONTH_MS = 30.4375 * 24 * 3600 * 1000;
type Inv = { id: string; amount_paid: number; payment_intent: string | null; created: number };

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

// paid invoices for a subscription, newest first
async function paidInvoices(sub: string): Promise<Inv[]> {
  const inv = await stripe("invoices", { subscription: sub, status: "paid", limit: 100 }, "GET");
  return (inv.data || []).filter((i: Inv) => i.amount_paid > 0);
}
// refund a total across invoices (newest first), each up to what it was paid
async function refundAcross(invs: Inv[], total: number, uid: string, reason: string) {
  const done: { id: string; amount: number }[] = [];
  let left = total;
  for (const i of invs) {
    if (left <= 0) break;
    if (!i.payment_intent) throw new Error("no_payment_intent");
    const amt = Math.min(left, i.amount_paid);
    const rf = await stripe("refunds", { payment_intent: i.payment_intent, amount: amt, metadata: { uid, reason } });
    done.push({ id: rf.id, amount: rf.amount }); left -= amt;
  }
  return done;
}
// "Cancel and Refund the Rest": what this year's payments were and what comes back
async function prorateQuote(row: Record<string, any>) {
  const sub = await stripe("subscriptions/" + row.subscription_id, undefined, "GET");
  const price = sub.items?.data?.[0]?.price;
  if (price?.recurring?.interval !== "year") return null;
  const start = sub.current_period_start * 1000;
  const invs = (await paidInvoices(row.subscription_id)).filter((i) => i.created * 1000 >= start - 3600 * 1000);
  const paid = invs.reduce((a, i) => a + i.amount_paid, 0);
  const months = Math.min(12, Math.max(1, Math.ceil((Date.now() - start) / MONTH_MS)));
  const keep = Math.min(paid, months * MONTH_CENTS);
  return { invs, paid, months, keep, back: paid - keep, start };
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
        // auto-renewal terms shown right above the pay button, and a required "I agree" box
        // (needs the Terms of Service URL set in Stripe: Settings > Business > Public details)
        consent_collection: { terms_of_service: "required" },
        custom_text: {
          submit: { message: RENEW_TEXT[plan] },
          terms_of_service_acceptance: { message: "I agree to the BrainWhim [Terms of Service](" + SITE + "/terms.html) and [Refund Policy](" + SITE + "/refunds.html), and that my Club membership renews automatically until I cancel." },
        },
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
      const ok = row && row.subscription_id && row.first_paid_at && !row.refunded_at &&
        Date.now() - new Date(row.first_paid_at).getTime() < WEEK && ["active", "trialing"].includes(row.status);
      if (!ok) return reply({ error: "not_eligible" });
      // every payment since the first one (the first week), e.g. the first month + a switch to yearly
      const since = new Date(row.first_paid_at).getTime() - 3600 * 1000;
      const invs = (await paidInvoices(row.subscription_id)).filter((i) => i.created * 1000 >= since);
      if (!invs.length || invs.some((i) => !i.payment_intent)) return reply({ error: "manual" });
      const total = invs.reduce((a, i) => a + i.amount_paid, 0);
      const done = await refundAcross(invs, total, user.id, "7-day refund");
      await stripe("subscriptions/" + row.subscription_id, undefined, "DELETE");
      const now = new Date().toISOString();
      await admin.from("club_members").update({ refunded_at: now, status: "canceled", updated_at: now }).eq("user_id", user.id);
      await admin.from("profiles").update({ member: false }).eq("id", user.id);
      for (const d of done) await admin.from("club_refunds").insert({ user_id: user.id, refund_id: d.id, amount: d.amount });
      return reply({ ok: true, back: total });
    }

    if (body.action === "quote" || body.action === "prorate") {
      const ok = row && row.subscription_id && ["active", "trialing", "past_due"].includes(row.status);
      if (!ok) return reply({ error: "not_eligible" });
      if (row.first_paid_at && Date.now() - new Date(row.first_paid_at).getTime() < WEEK) return reply({ error: "use_refund" });
      const q = await prorateQuote(row);
      if (!q) return reply({ error: "not_yearly" });
      if (row.refunded_at && new Date(row.refunded_at).getTime() >= q.start - 3600 * 1000) return reply({ error: "not_eligible" }); // already refunded this year
      if (body.action === "quote") return reply({ paid: q.paid, months: q.months, keep: q.keep, back: q.back });
      if (q.back <= 0) return reply({ error: "nothing" });
      const done = await refundAcross(q.invs, q.back, user.id, "yearly rest at the monthly rate");
      await stripe("subscriptions/" + row.subscription_id, undefined, "DELETE");
      const now = new Date().toISOString();
      await admin.from("club_members").update({ refunded_at: now, status: "canceled", updated_at: now }).eq("user_id", user.id);
      await admin.from("profiles").update({ member: false }).eq("id", user.id);
      for (const d of done) await admin.from("club_refunds").insert({ user_id: user.id, refund_id: d.id, amount: d.amount });
      return reply({ ok: true, back: q.back, months: q.months, keep: q.keep });
    }
  } catch (e) {
    console.error("bw-club", body.action, String(e));
    return reply({ error: "stripe" });
  }
  return reply({ error: "bad_request" });
});
