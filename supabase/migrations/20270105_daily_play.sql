-- Daily chart game, weekly gold poll and player names. Names are chosen by players; emails are never shown.
-- Run once in the Supabase SQL editor, after 20270103_vip_rooms.sql. Safe to run again.
begin;
create table if not exists public.player_names (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 3 and 20)
);
create unique index if not exists player_names_once on public.player_names (lower(name));
create table if not exists public.game_plays (
  member_id uuid not null references auth.users(id) on delete cascade,
  day date not null, up boolean not null, correct boolean not null,
  primary key (member_id, day)
);
create index if not exists game_plays_day on public.game_plays (day);
create table if not exists public.gold_votes (
  member_id uuid not null references auth.users(id) on delete cascade,
  week date not null, up boolean not null,
  primary key (member_id, week)
);
create index if not exists gold_votes_week on public.gold_votes (week);
alter table public.player_names enable row level security;
alter table public.game_plays enable row level security;
alter table public.gold_votes enable row level security;
revoke all on public.player_names, public.game_plays, public.gold_votes from anon, authenticated;

create or replace function public.ttw_today() returns date language sql stable set search_path = '' as
$$ select (now() at time zone 'Asia/Karachi')::date $$;

-- One answer a day. The charts repeat after 365 days, in the same order as daily.js.
create or replace function public.ttw_game_play(p_up boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  answers constant text := '00010101001111110010010101001011101101111010111000100110111011111010111110011100101010101100100100100101010001111010010110110001000101010101101001111010100011100010101101111101111100101110111101101111011010110011000000100101100000010100101000111010010001000010000001000000100100001110100110111010100101111010111001001011011001101110100001100101000111100010100000110';
  today date := public.ttw_today(); right_way boolean; saved boolean;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if p_up is null then raise exception 'Choose up or down'; end if;
  right_way := substr(answers, 1 + (((today - date '2027-01-01') % 365 + 365) % 365), 1) = '1';
  insert into public.game_plays (member_id, day, up, correct) values (auth.uid(), today, p_up, p_up = right_way) on conflict do nothing;
  select correct into saved from public.game_plays where member_id = auth.uid() and day = today;
  return saved;
end $$;

create or replace function public.ttw_set_name(p_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare n text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if char_length(n) not between 3 and 20 or n ~ '[<>@/\\:]' then raise exception 'Bad name'; end if;
  if not public.ttw_is_admin() and lower(n) ~ '(taurus|ttw|admin|support|team)' then raise exception 'Name reserved'; end if;
  insert into public.player_names (user_id, name) values (auth.uid(), n) on conflict (user_id) do update set name = excluded.name;
  return n;
exception when unique_violation then raise exception 'Name taken';
end $$;

-- The last 30 days. Everyone may read it; only chosen names appear.
create or replace function public.ttw_game_board() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'top', coalesce((select jsonb_agg(t) from (
      select n.name, count(*) filter (where g.correct) as won, count(*) as played
      from public.game_plays g join public.player_names n on n.user_id = g.member_id
      where g.day > public.ttw_today() - 30 group by n.name order by won desc, played, n.name limit 10) t), '[]'::jsonb),
    'name', (select name from public.player_names where user_id = auth.uid()))
$$;

create or replace function public.ttw_remove_name(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.ttw_is_admin() then raise exception 'Admins only'; end if;
  delete from public.player_names where name = p_name;
end $$;

-- Votes for a week are open on Saturday, Sunday and Monday, Pakistan time. A member may change the vote until then.
create or replace function public.ttw_gold_vote(p_up boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare today date := public.ttw_today(); d int := extract(isodow from today);
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if p_up is null then raise exception 'Choose up or down'; end if;
  if d not in (1, 6, 7) then raise exception 'Voting is closed'; end if;
  insert into public.gold_votes (member_id, week, up) values (auth.uid(), today + case d when 6 then 2 when 7 then 1 else 0 end, p_up)
    on conflict (member_id, week) do update set up = excluded.up;
end $$;

create or replace function public.ttw_gold_poll(p_week date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('up', count(*) filter (where up), 'down', count(*) filter (where not up), 'mine', bool_or(up) filter (where member_id = auth.uid()))
  from public.gold_votes where week = p_week
$$;
revoke all on function public.ttw_today(), public.ttw_game_play(boolean), public.ttw_set_name(text), public.ttw_game_board(), public.ttw_remove_name(text), public.ttw_gold_vote(boolean), public.ttw_gold_poll(date) from public, anon, authenticated;
grant execute on function public.ttw_game_play(boolean), public.ttw_set_name(text), public.ttw_remove_name(text), public.ttw_gold_vote(boolean) to authenticated;
grant execute on function public.ttw_game_board(), public.ttw_gold_poll(date) to anon, authenticated;
commit;
notify pgrst, 'reload schema';
select 'Game and poll are ready' as result;
