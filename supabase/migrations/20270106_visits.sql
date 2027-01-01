-- Visitor counts for the admin page. A visitor is a random number kept in the browser; no IP address is stored.
-- Run once in the Supabase SQL editor, after 20270101_referral_vip.sql. Safe to run again.
begin;
create table if not exists public.visit_people (
  day date not null, visitor uuid not null,
  member_id uuid references auth.users(id) on delete cascade,
  country text not null default '', device text not null default '', source text not null default '',
  first_at timestamptz not null default now(), last_at timestamptz not null default now(),
  primary key (day, visitor)
);
create index if not exists visit_people_last on public.visit_people (last_at);
create index if not exists visit_people_member on public.visit_people (member_id, last_at);
create table if not exists public.visit_pages (day date not null, page text not null, views int not null default 0, primary key (day, page));
alter table public.visit_people enable row level security;
alter table public.visit_pages enable row level security;
revoke all on public.visit_people, public.visit_pages from anon, authenticated;

-- p_page is empty for the quiet "still here" signal. The admin is not counted.
create or replace function public.ttw_visit(p_visitor uuid, p_page text, p_device text, p_source text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Asia/Karachi')::date; land text := ''; n int;
  pages constant text[] := array['overview','gold','gold-page','game','poll','basics','quiz','news','calendar','trump','fed','charts','watchlist','risk','journal','join','support','app','vip-updates','vip','vip-report','analyzer','challenges','videos'];
begin
  if p_visitor is null or public.ttw_is_admin() then return; end if;
  begin land := upper(coalesce(current_setting('request.headers', true)::json ->> 'cf-ipcountry', '')); exception when others then land := ''; end;
  if land !~ '^[A-Z]{2}$' or land = 'XX' then land := ''; end if;
  update public.visit_people set last_at = now(), member_id = coalesce(auth.uid(), member_id) where day = today and visitor = p_visitor;
  if not found then
    if (select count(*) from public.visit_people where day = today) >= 20000 then return; end if; -- stops a flood from filling the database
    insert into public.visit_people (day, visitor, member_id, country, device, source) values (today, p_visitor, auth.uid(), land,
      case when p_device in ('phone','computer','app') then p_device else '' end,
      case when p_source in ('google','youtube','whatsapp','facebook','instagram','tiktok','x','telegram','direct','other') then p_source else 'other' end) on conflict do nothing;
  end if;
  if p_page = any(pages) then
    insert into public.visit_pages as v (day, page, views) values (today, p_page, 1) on conflict (day, page) do update set views = least(v.views + 1, 1000000);
  end if;
end $$;

create or replace function public.ttw_visit_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare today date := (now() at time zone 'Asia/Karachi')::date; since date := today - 29;
begin
  if not public.ttw_is_admin() then raise exception 'Admins only'; end if;
  return jsonb_build_object(
    'now', (select count(distinct visitor) from public.visit_people where last_at > now() - interval '5 minutes'),
    'today', (select count(*) from public.visit_people where day = today),
    'yesterday', (select count(*) from public.visit_people where day = today - 1),
    'week', (select count(distinct visitor) from public.visit_people where day > today - 7),
    'month', (select count(distinct visitor) from public.visit_people where day >= since),
    'all', (select count(distinct visitor) from public.visit_people),
    'days', (select jsonb_agg(jsonb_build_object('day', d::date, 'people', (select count(*) from public.visit_people p where p.day = d::date)) order by d) from generate_series(since::timestamp, today::timestamp, interval '1 day') d),
    'pages', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select page as name, sum(views) as n from public.visit_pages where day >= since group by page order by n desc, page limit 10) t),
    'countries', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select country as name, count(distinct visitor) as n from public.visit_people where day >= since group by country order by n desc, country limit 8) t),
    'sources', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select source as name, count(distinct visitor) as n from public.visit_people where day >= since group by source order by n desc, source limit 10) t),
    'devices', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select device as name, count(distinct visitor) as n from public.visit_people where day >= since group by device order by n desc, device) t),
    'members', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select p.email, max(v.last_at) as last_at, count(distinct v.day) as days from public.visit_people v join public.profiles p on p.user_id = v.member_id where v.day >= since group by p.email order by last_at desc limit 30) t));
end $$;
revoke all on function public.ttw_visit(uuid, text, text, text), public.ttw_visit_stats() from public, anon, authenticated;
grant execute on function public.ttw_visit(uuid, text, text, text) to anon, authenticated;
grant execute on function public.ttw_visit_stats() to authenticated;
commit;
notify pgrst, 'reload schema';
select 'Visitor counts are ready' as result;
