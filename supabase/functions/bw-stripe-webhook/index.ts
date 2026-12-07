// BrainWhim: bw-stripe-webhook (Dec 6, 2026)
// Stripe calls this whenever a membership changes. It checks Stripe's signature, then keeps
// public.club_members and the site's Club switch (profiles.member) in step with Stripe.
// In Supabase this function must have "Verify JWT" turned OFF (Stripe has no BrainWhim sign-in);
// the Stripe signature check below is what keeps strangers out.
// Secrets: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_MONTH, STRIPE_PRICE_YEAR, STRIPE_PRICE_FOUND.
// Events to send (Stripe -> Developers -> Webhooks): checkout.session.completed,
//   customer.subscription.created, customer.subscription.updated, customer.subscription.deleted,
//   invoice.paid, charge.refunded
import { createClient } from "jsr:@supabase/supabase-js@2";

const env = (k: string) => (Deno.env.get(k) || "").trim();
const SK = env("STRIPE_SECRET_KEY");
const LIVE_STATUSES = ["active", "trialing", "past_due"];
const ok = (t = "ok", status = 200) => new Response(t, { status });

async function stripeGet(path: string) {
  const r = await fetch("https://api.stripe.com/v1/" + path, {
    headers: { Authorization: "Bearer " + SK, "Stripe-Version": "2024-06-20" },
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || "stripe_error");
  return j;
}

// Stripe-Signature: t=<time>,v1=<hex hmac of "<time>.<raw body>">
async function verified(raw: string, header: string) {
  const secret = env("STRIPE_WEBHOOK_SECRET");
  if (!secret || !header) return false;
  const parts = header.split(",").map((p) => p.split("="));
  const t = parts.find((p) => p[0] === "t")?.[1];
  const sigs = parts.filter((p) => p[0] === "v1").map((p) => p[1]);
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - Number(t)) > 600) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(t + "." + raw));
  const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return sigs.some((s) => s.length === hex.length && [...s].every((c, i) => c === hex[i]));
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return ok("BrainWhim");
  const raw = await req.text();
  if (!(await verified(raw, req.headers.get("Stripe-Signature") || ""))) return ok("bad signature", 400);
  const ev = JSON.parse(raw);
  const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

  const seen = await admin.from("club_events").select("id").eq("id", ev.id).maybeSingle();
  if (seen.data) return ok("already");

  const PRICE: Record<string, string> = {
    [env("STRIPE_PRICE_MONTH")]: "month", [env("STRIPE_PRICE_YEAR")]: "year", [env("STRIPE_PRICE_FOUND")]: "found",
  };

  // read the subscription fresh from Stripe and copy it onto the member's row
  async function sync(subId: string, uidHint?: string): Promise<string | null> {
    const sub = await stripeGet("subscriptions/" + subId);
    let uid: string | undefined = sub.metadata?.uid || uidHint;
    if (!uid) {
      const r = await admin.from("club_members").select("user_id").eq("customer_id", sub.customer).maybeSingle();
      uid = r.data?.user_id;
    }
    if (!uid) { console.error("no member for", subId); return null; }
    const row = (await admin.from("club_members").select("subscription_id,status").eq("user_id", uid).maybeSingle()).data;
    const live = LIVE_STATUSES.includes(sub.status);
    // an old, ended subscription mustn't switch off a newer one that's running
    if (row?.subscription_id && row.subscription_id !== sub.id && !live && LIVE_STATUSES.includes(row.status)) return uid;
    const price = sub.items?.data?.[0]?.price?.id || "";
    const plan = PRICE[price] || sub.metadata?.plan || null;
    await admin.from("club_members").upsert({
      user_id: uid,
      customer_id: sub.customer,
      subscription_id: sub.id,
      plan,
      status: sub.status,
      renews_at: sub.current_period_end ? new Date(sub.current_period_end * 1000).toISOString() : null,
      cancel_at_end: !!sub.cancel_at_period_end,
      founding: plan === "found",
      livemode: !!sub.livemode,
      updated_at: new Date().toISOString(),
    });
    await admin.from("profiles").update({ member: live }).eq("id", uid);
    return uid;
  }

  try {
    const o = ev.data?.object || {};
    switch (ev.type) {
      case "checkout.session.completed":
        if (o.mode === "subscription" && o.subscription) await sync(o.subscription, o.client_reference_id || o.metadata?.uid);
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await sync(o.id);
        break;
      case "invoice.paid": {
        const subId = o.subscription || o.parent?.subscription_details?.subscription;
        if (!subId) break;
        const uid = await sync(subId);
        if (uid && o.amount_paid > 0) {
          await admin.from("club_members").update({ first_paid_at: new Date((o.status_transitions?.paid_at || ev.created) * 1000).toISOString() })
            .eq("user_id", uid).is("first_paid_at", null);
        }
        break;
      }
      case "charge.refunded":
        if (o.customer) {
          await admin.from("club_members").update({ refunded_at: new Date().toISOString() })
            .eq("customer_id", o.customer).is("refunded_at", null);
        }
        break;
    }
  } catch (e) {
    console.error("bw-stripe-webhook", ev.type, String(e));
    return ok("retry", 500); // Stripe tries again later
  }
  await admin.from("club_events").insert({ id: ev.id, type: ev.type });
  return ok();
});
