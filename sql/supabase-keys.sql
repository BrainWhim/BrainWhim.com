-- BrainWhim: streak keys (Dec 7). A silver key for 7 days in a row in a daily room, a gold key for 30.
-- Kept forever: they come from the best run the account has ever had in each room (puzzle_days rows are never
-- removed, so a best run never shrinks). Nothing new is stored. Shield days join a run but don't add to it,
-- like bw_puzzle_calc. Accounts only (the anonymous guest sign-in gets 'signin'). Run in the SQL Editor once.
create or replace function public.bw_puzzle_keys()
returns json language plpgsql stable security definer
set search_path = public as $$
declare uid uuid := public.bw_puzzle_account(); ks json;
begin
  if uid is null then return json_build_object('ok', false, 'error', 'signin'); end if;
  with g as (
    select game, via, day - (row_number() over (partition by game order by day))::integer as grp
      from public.puzzle_days where user_id = uid
  ), isl as (
    select game, grp, count(*) filter (where via <> 'shield') as n from g group by game, grp
  ), b as (
    select game, max(n) as best from isl group by game
  )
  select coalesce(json_agg(json_build_object('g', game, 'b', best) order by game), '[]'::json)
    into ks from b where best >= 7;
  return json_build_object('ok', true, 'keys', ks);
end $$;

revoke all on function public.bw_puzzle_keys() from public;
grant execute on function public.bw_puzzle_keys() to authenticated;
