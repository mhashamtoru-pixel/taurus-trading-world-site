-- Notifications for iPhone (Taurus added to the home screen) and for browsers. Run once, after 20270108_push.sql. Safe to run again.
begin;
-- For these the "token" is the address the browser gives, and p256dh and auth lock the message so that only that device can read it.
alter table public.push_devices add column if not exists p256dh text, add column if not exists auth text;
alter table public.push_devices drop constraint if exists push_devices_token_check;
alter table public.push_devices add constraint push_devices_token_check check (length(token) between 60 and 1000 and case when p256dh is null
  then token ~ '^[A-Za-z0-9_:.-]+$' and auth is null
  else token ~ '^https://([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)/[!-~]+$'
    and p256dh ~ '^[A-Za-z0-9_-]{87}$' and auth ~ '^[A-Za-z0-9_-]{22}$' end);

-- The key pair that proves a notification comes from this site. The function "push" makes it on its first run.
create table if not exists public.push_keys (one boolean primary key default true check (one), public_key text not null, private_key jsonb not null);
alter table public.push_keys enable row level security;
revoke all on public.push_keys from anon, authenticated;

create or replace function public.ttw_push_public() returns text
language sql stable security definer set search_path = '' as $$ select public_key from public.push_keys $$;
create or replace function public.ttw_push_keys(p_public text, p_private jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if p_public is not null then insert into public.push_keys (public_key, private_key) values (p_public, p_private) on conflict do nothing; end if;
  return (select jsonb_build_object('public', public_key, 'private', private_key) from public.push_keys);
end $$;

create or replace function public.ttw_push_register_web(p_endpoint text, p_p256dh text, p_auth text, p_lang text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_p256dh is null or p_auth is null then raise exception 'Keys are missing'; end if;
  if not exists (select 1 from public.push_devices where token = p_endpoint) and (select count(*) from public.push_devices) >= 50000 then return; end if;
  insert into public.push_devices as d (token, user_id, lang, p256dh, auth) values (p_endpoint, auth.uid(), case when p_lang = 'ur' then 'ur' else 'en' end, p_p256dh, p_auth)
    on conflict (token) do update set user_id = excluded.user_id, lang = excluded.lang, p256dh = excluded.p256dh, auth = excluded.auth, seen_at = now();
end $$;
create or replace function public.ttw_push_web_off(p_endpoint text) returns void
language sql security definer set search_path = '' as $$ delete from public.push_devices where token = p_endpoint and p256dh is not null $$;

create or replace function public.ttw_push_claim() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare out jsonb;
begin
  with taken as (
    update public.push_queue set sent_at = now() where id in (
      select id from public.push_queue where sent_at is null and due_at <= now() order by id limit 20 for update skip locked)
    returning *)
  select jsonb_agg(jsonb_build_object('kind', q.kind, 'title', q.title, 'body', q.body, 'phones', p.phones)) into out
  from taken q cross join lateral (
    select jsonb_agg(jsonb_build_array(d.token, d.lang, d.p256dh, d.auth)) as phones
    from public.push_devices d left join public.profiles f on f.user_id = d.user_id
    where case
      when q.kind = 'news' then true
      when q.kind in ('vip', 'video', 'signal', 'challenge') then coalesce(f.is_admin or f.vip_access, false)
      when q.kind in ('team', 'request') then coalesce(f.is_admin, false)
      else d.user_id = q.member end) p
  where p.phones is not null
    and q.created_at > now() - interval '6 hours'
    and (q.kind <> 'team' or exists (select 1 from public.support_messages m where m.member_id = q.member and not m.from_admin and m.read_at is null));
  return coalesce(out, '[]'::jsonb);
end $$;
revoke all on function public.ttw_push_public(), public.ttw_push_keys(text, jsonb), public.ttw_push_register_web(text, text, text, text), public.ttw_push_web_off(text), public.ttw_push_claim() from public, anon, authenticated;
grant execute on function public.ttw_push_public(), public.ttw_push_register_web(text, text, text, text), public.ttw_push_web_off(text) to anon, authenticated;
grant execute on function public.ttw_push_keys(text, jsonb), public.ttw_push_claim() to service_role;
commit;
notify pgrst, 'reload schema';
select 'iPhone notifications are ready' as result;
