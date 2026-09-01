-- TradeVault: execute in Supabase SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  plan text not null default 'free' check (plan in ('free','pro')),
  subscription_status text not null default 'inactive',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  symbol text not null,
  side text check (side in ('long','short','buy','sell')),
  entry_price numeric,
  exit_price numeric,
  stop_loss numeric,
  take_profit numeric,
  quantity numeric,
  pnl numeric,
  pnl_percent numeric,
  fees numeric default 0,
  opened_at timestamptz,
  closed_at timestamptz,
  strategy text,
  notes text,
  screenshot_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.strategies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  category text,
  rules text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  platform text,
  amount numeric not null,
  currency text not null default 'EUR',
  status text not null default 'pending' check (status in ('pending','paid','rejected')),
  paid_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.trades enable row level security;
alter table public.strategies enable row level security;
alter table public.payouts enable row level security;
create policy "profiles own select" on public.profiles for select to authenticated using (id=auth.uid());
create policy "profiles own update" on public.profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid());
create policy "trades own select" on public.trades for select to authenticated using (user_id=auth.uid());
create policy "trades own insert" on public.trades for insert to authenticated with check (user_id=auth.uid());
create policy "trades own update" on public.trades for update to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "trades own delete" on public.trades for delete to authenticated using (user_id=auth.uid());
create policy "strategies own all" on public.strategies for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "payouts own all" on public.payouts for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into public.profiles(id,display_name) values(new.id,coalesce(new.raw_user_meta_data->>'display_name','')); return new; end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
