-- BrainWhim: THE CLUB (Dec 6, 2026). Run once in Supabase -> SQL Editor (safe to run again).
-- Stripe's events arrive at the bw-stripe-webhook Edge Function, which writes here with the
-- built-in service key. Browsers can't read or change these tables (RLS on, no policies, no grants).
-- A member reads only their own details through bw_my_club(). profiles.member stays the one switch
-- the whole site already checks (browsers can't change it: supabase-lockdown.sql).

create table if not exists public.club_members (
  user_id         uuid primary key references auth.users(id) on delete cascade,
  customer_id     text,
  subscription_id text,
  plan            text,                      -- month | year | found
  status          text,                      -- Stripe's subscription status
  renews_at       timestamptz,
  cancel_at_end   boolean not null default false,
  founding        boolean not null default false,
  first_paid_at   timestamptz,               -- the first-ever payment (the 7-day refund window)
  refunded_at     timestamptz,
  livemode        boolean not null default false,
  updated_at      timestamptz not null default now()
);
create index if not exists club_members_customer on public.club_members (customer_id);
alter table public.club_members enable row level security;
revoke all on public.club_members from anon, authenticated;

-- every Stripe event handled once (Stripe can send the same event twice)
create table if not exists public.club_events (
  id         text primary key,
  type       text,
  created_at timestamptz not null default now()
);
alter table public.club_events enable row level security;
revoke all on public.club_events from anon, authenticated;

-- the 7-day refunds, logged
create table if not exists public.club_refunds (
  id          bigserial primary key,
  user_id     uuid,
  refund_id   text,
  amount      integer,                       -- cents
  created_at  timestamptz not null default now()
);
alter table public.club_refunds enable row level security;
revoke all on public.club_refunds from anon, authenticated;

-- Manage Membership: the signed-in member's own plan, renewal date and refund window
create or replace function public.bw_my_club() returns json
language sql security definer stable set search_path = public as $$
  select coalesce((
    select json_build_object(
      'plan', plan, 'status', status, 'renews', renews_at, 'cancelAtEnd', cancel_at_end,
      'founding', founding, 'test', not livemode,
      'refundOk', first_paid_at is not null and refunded_at is null
                  and first_paid_at > now() - interval '7 days'
                  and status in ('active', 'trialing'))
    from public.club_members where user_id = auth.uid()), '{}'::json);
$$;
revoke all on function public.bw_my_club() from public, anon;
grant execute on function public.bw_my_club() to authenticated;

-- Dec 6 fix: newer Supabase projects don't give new tables to the server's own key automatically,
-- so the Edge Functions' writes were refused (silently). The service key gets these tables; browsers still don't.
grant select, insert, update, delete on public.club_members, public.club_events, public.club_refunds to service_role;
grant usage, select on sequence public.club_refunds_id_seq to service_role;
