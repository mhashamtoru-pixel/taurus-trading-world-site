-- AI chart analyzer: counts each VIP member's readings so the AI account cannot be used up.
-- Run once in the Supabase SQL editor, after 20270103_vip_rooms.sql. Safe to run again.
begin;
create table if not exists public.chart_readings (
  member_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  used int not null default 0,
  returned int not null default 0,
  primary key (member_id, day)
);
alter table public.chart_readings enable row level security;
revoke all on public.chart_readings from anon, authenticated;

create or replace function public.ttw_chart_left() returns int
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.ttw_is_vip() then raise exception 'VIP only'; end if;
  return 5 - coalesce((select r.used from public.chart_readings r
    where r.member_id = auth.uid() and r.day = (now() at time zone 'Asia/Karachi')::date), 0);
end $$;

-- Takes one reading. 5 a day for each member, 200 a day for the whole site.
create or replace function public.ttw_chart_take() returns int
language plpgsql security definer set search_path = '' as $$
declare today date := (now() at time zone 'Asia/Karachi')::date; n int;
begin
  if not public.ttw_is_vip() then raise exception 'VIP only'; end if;
  perform pg_advisory_xact_lock(727001);
  if (select coalesce(sum(used), 0) from public.chart_readings where day = today) >= 200 then raise exception 'Site limit reached'; end if;
  insert into public.chart_readings as r (member_id, day, used) values (auth.uid(), today, 1)
    on conflict (member_id, day) do update set used = r.used + 1 where r.used < 5 returning r.used into n;
  if n is null then raise exception 'Daily limit reached'; end if;
  return 5 - n;
end $$;

-- Gives a reading back when the AI did not answer, at most 3 times a day.
create or replace function public.ttw_chart_return() returns void
language sql security definer set search_path = '' as $$
  update public.chart_readings set used = used - 1, returned = returned + 1
  where member_id = auth.uid() and day = (now() at time zone 'Asia/Karachi')::date and used > 0 and returned < 3
$$;
revoke all on function public.ttw_chart_left(), public.ttw_chart_take(), public.ttw_chart_return() from public, anon;
grant execute on function public.ttw_chart_left(), public.ttw_chart_take(), public.ttw_chart_return() to authenticated;
commit;
notify pgrst, 'reload schema';
select 'Chart analyzer is ready' as result;
