-- Adds the signal price columns and performance settings that the site expects.
-- Run once in the Supabase SQL editor. Existing signals are kept. Safe to run again.
begin;

alter table public.vip_signals
  add column if not exists timeframe text,
  add column if not exists notes text,
  add column if not exists direction text not null default 'Buy',
  add column if not exists entry_price numeric,
  add column if not exists target_price numeric,
  add column if not exists stop_loss numeric,
  add column if not exists pip_size numeric,
  add column if not exists usd_per_pip numeric,
  add column if not exists outcome text not null default 'Pending';

create table if not exists public.vip_performance_settings (
  id boolean primary key default true check (id),
  starting_balance_usdt numeric not null default 1000 check (starting_balance_usdt >= 0)
);
insert into public.vip_performance_settings (id) values (true) on conflict (id) do nothing;
alter table public.vip_performance_settings enable row level security;
revoke all on public.vip_performance_settings from anon;
grant select, update on public.vip_performance_settings to authenticated;
drop policy if exists ttw_settings_read on public.vip_performance_settings;
create policy ttw_settings_read on public.vip_performance_settings for select to authenticated
  using (exists (select 1 from public.profiles p where p.user_id = auth.uid() and (p.is_admin or p.vip_access)));
drop policy if exists ttw_settings_edit on public.vip_performance_settings;
create policy ttw_settings_edit on public.vip_performance_settings for update to authenticated
  using (public.ttw_is_admin()) with check (public.ttw_is_admin());

commit;
notify pgrst, 'reload schema';

-- Shows every account and whether it is an admin.
select email, is_admin, vip_access from public.profiles order by created_at;
