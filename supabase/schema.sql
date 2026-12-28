-- SolarSync Optional Supabase Schema
-- Run this script in your Supabase SQL Editor.
-- NEVER place your service_role key inside the React frontend.
-- Use ONLY VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.

create extension if not exists pgcrypto;

-- 1. User Profiles & Preferences
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  preferred_temp_unit text not null default 'C' check (preferred_temp_unit in ('C', 'F')),
  preferred_refresh_ms integer not null default 1500 check (preferred_refresh_ms between 1000 and 10000),
  notifications_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Automatically create a profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Device Configurations (NO Wi-Fi passwords or hardware secrets stored here!)
create table if not exists public.device_configurations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  device_name text not null default 'SolarSync ESP32 Controller',
  base_url text,
  timeout_ms integer not null default 4000 check (timeout_ms between 1000 and 15000),
  refresh_interval_ms integer not null default 1500 check (refresh_interval_ms between 1000 and 10000),
  temp_warning_c numeric(5,2) not null default 45.0,
  temp_critical_c numeric(5,2) not null default 60.0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.device_configurations enable row level security;

create policy "Users manage own device configurations"
  on public.device_configurations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Telemetry History Records
create table if not exists public.telemetry_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  device_name text not null,
  voltage numeric(8,3),
  current numeric(8,3),
  power numeric(9,3),
  temp1 numeric(6,2),
  temp2 numeric(6,2),
  servo_x integer check (servo_x is null or (servo_x between 0 and 180)),
  servo_y integer check (servo_y is null or (servo_y between 0 and 180)),
  pump boolean,
  recorded_at timestamptz not null default now()
);

create index if not exists idx_telemetry_history_user_time
  on public.telemetry_history (user_id, recorded_at desc);

alter table public.telemetry_history enable row level security;

create policy "Users can view own telemetry"
  on public.telemetry_history for select
  using (auth.uid() = user_id);

create policy "Users can insert own telemetry"
  on public.telemetry_history for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own telemetry"
  on public.telemetry_history for delete
  using (auth.uid() = user_id);
