-- Club launch day (step 6): clear the SANDBOX memberships before the live Stripe keys go in.
-- Run in the Supabase SQL Editor AFTER the secrets are swapped to live ones and BEFORE tools/launch-day.py.
-- profiles.member is the one Club switch; sandbox checkouts (and accounts set by hand for testing) left it on.
-- After this, only the live webhook turns it on. Sandbox rows in club_members stay as history: bw-club already
-- ignores test rows when the key is live (row.livemode === TEST), and they never count toward the 500 Founding seats.

-- 1. LOOK FIRST: who is a member right now without a live, active membership?
select p.username, p.member, c.plan, c.status, c.livemode
  from public.profiles p
  left join public.club_members c on c.user_id = p.id
 where p.member = true
   and not (coalesce(c.livemode, false) and c.status in ('active', 'trialing', 'past_due'));

-- 2. THEN: turn them off. Any account BrainWhim keeps as a free (staff) member goes in the keep list.
update public.profiles p
   set member = false
 where p.member = true
   and coalesce(p.username, '') not in ('brainwhim')            -- keep list: edit before running
   and not exists (select 1 from public.club_members c
                    where c.user_id = p.id and c.livemode
                      and c.status in ('active', 'trialing', 'past_due'));

-- 3. CHECK: should list only the keep list (and, later, real members).
select username from public.profiles where member = true;
