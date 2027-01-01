-- AI support assistant: marks its replies, hands over to the team, and limits how often the AI is asked.
-- Run once in the Supabase SQL editor, after 20270103_vip_rooms.sql. Safe to run again.
begin;
-- null = written by a person, 'answer' = written by the AI, 'handoff' = the AI passed the member to the team
alter table public.support_messages add column if not exists ai text check (ai in ('answer', 'handoff'));

create table if not exists public.support_ai_use (
  day date not null,
  who text not null, -- a member id, or a one-day code for a guest; never an IP address
  guest boolean not null,
  used int not null default 1,
  primary key (day, who)
);
alter table public.support_ai_use enable row level security;
revoke all on public.support_ai_use from anon, authenticated;

-- Takes one question. 40 a day for a member, 15 for a guest, 250 for all guests and 400 for the site.
create or replace function public.ttw_ai_take(p_who text, p_guest boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare today date := (now() at time zone 'Asia/Karachi')::date; n int;
begin
  perform pg_advisory_xact_lock(727002);
  delete from public.support_ai_use where day < today - 1;
  if (select coalesce(sum(used), 0) from public.support_ai_use where day = today) >= 400 then return false; end if;
  if p_guest and (select coalesce(sum(used), 0) from public.support_ai_use where day = today and guest) >= 250 then return false; end if;
  insert into public.support_ai_use as u (day, who, guest) values (today, left(p_who, 80), p_guest)
    on conflict (day, who) do update set used = u.used + 1 where u.used < case when p_guest then 15 else 40 end
    returning u.used into n;
  return n is not null;
end $$;

-- What the AI needs to answer a member, or null when it should stay quiet because the team has the conversation.
create or replace function public.ttw_ai_context(p_member uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare newest public.support_messages;
begin
  select * into newest from public.support_messages where member_id = p_member order by id desc limit 1;
  if newest.id is null or newest.from_admin then return null; end if;
  if exists (select 1 from public.profiles where user_id = p_member and is_admin) then return null; end if;
  if exists (select 1 from public.support_messages where member_id = p_member and (
      (from_admin and ai is null and created_at > now() - interval '6 hours')
      or (ai = 'handoff' and created_at > now() - interval '24 hours'))) then return null; end if;
  return jsonb_build_object(
    'upto', newest.id,
    'vip', coalesce((select vip_access from public.profiles where user_id = p_member), false),
    'request', (select status from public.vip_requests where user_id = p_member order by id desc limit 1),
    -- replies written by the team are left out, they stay between the member and the team
    'history', (select jsonb_agg(jsonb_build_object('me', not h.from_admin, 'text', left(h.body, 1000)) order by h.id) from (
      select id, from_admin, body from public.support_messages
      where member_id = p_member and (not from_admin or ai = 'answer') and created_at > now() - interval '2 days'
      order by id desc limit 10) h));
end $$;

-- Saves the AI's reply, unless the member or the team wrote something newer meanwhile.
create or replace function public.ttw_ai_save(p_member uuid, p_upto bigint, p_body text, p_handoff boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare since bigint;
begin
  perform pg_advisory_xact_lock(727003, hashtext(p_member::text));
  if exists (select 1 from public.support_messages where member_id = p_member and id > p_upto) then return false; end if;
  select coalesce(max(id), 0) into since from public.support_messages where member_id = p_member and from_admin;
  insert into public.support_messages (member_id, from_admin, body, ai)
    values (p_member, true, left(btrim(p_body), 2000), case when p_handoff then 'handoff' else 'answer' end);
  -- An answered question is not left waiting for the team. A handed over one is.
  if not p_handoff then
    update public.support_messages set read_at = now()
      where member_id = p_member and not from_admin and read_at is null and id > since and id <= p_upto and created_at > now() - interval '1 day';
  end if;
  return true;
end $$;

-- The member's own "Talk to the team" button. Works even when the AI is down.
create or replace function public.ttw_ask_team(p_body text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if exists (select 1 from public.support_messages where member_id = auth.uid() and ai = 'handoff' and created_at > now() - interval '5 minutes') then return; end if;
  insert into public.support_messages (member_id, from_admin, body) values (auth.uid(), false, left(btrim(p_body), 200));
  insert into public.support_messages (member_id, from_admin, body, ai) values (auth.uid(), true, 'The TTW Team has your conversation now. They will reply here.', 'handoff');
end $$;

revoke all on function public.ttw_ai_take(text, boolean), public.ttw_ai_context(uuid), public.ttw_ai_save(uuid, bigint, text, boolean), public.ttw_ask_team(text) from public, anon, authenticated;
grant execute on function public.ttw_ai_take(text, boolean), public.ttw_ai_context(uuid), public.ttw_ai_save(uuid, bigint, text, boolean) to service_role;
grant execute on function public.ttw_ask_team(text) to authenticated;
commit;
notify pgrst, 'reload schema';
select 'Support assistant is ready' as result;
