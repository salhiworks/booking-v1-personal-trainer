-- =========================================================
-- FORGE — Personal Trainer Booking Platform
-- Supabase schema, RLS policies, and seed data.
-- Run inside the Supabase SQL editor.
-- =========================================================

create extension if not exists "uuid-ossp";

-- =========================================================
-- Tables
-- =========================================================

create table if not exists public.services (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  duration_minutes int not null check (duration_minutes > 0),
  price numeric(10,2) not null default 0 check (price >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default uuid_generate_v4(),
  full_name text not null,
  email text not null,
  phone text not null,
  service_id uuid not null references public.services(id) on delete restrict,
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'pending'
    check (status in ('pending','confirmed','cancelled','completed')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists appointments_date_idx on public.appointments(appointment_date);
create index if not exists appointments_status_idx on public.appointments(status);

create table if not exists public.business_hours (
  id uuid primary key default uuid_generate_v4(),
  weekday int not null check (weekday between 0 and 6),
  is_open boolean not null default true,
  start_time time not null,
  end_time time not null,
  unique (weekday)
);

create table if not exists public.blocked_dates (
  id uuid primary key default uuid_generate_v4(),
  blocked_date date not null,
  reason text,
  created_at timestamptz not null default now(),
  unique (blocked_date)
);

create table if not exists public.trainer_settings (
  id uuid primary key default uuid_generate_v4(),
  trainer_name text not null default 'FORGE',
  trainer_email text not null default '',
  trainer_phone text not null default '',
  trainer_address text not null default '',
  slot_interval_minutes int not null default 30 check (slot_interval_minutes > 0),
  booking_notice_hours int not null default 4 check (booking_notice_hours >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id)
);

-- =========================================================
-- RLS
-- =========================================================

alter table public.services enable row level security;
alter table public.appointments enable row level security;
alter table public.business_hours enable row level security;
alter table public.blocked_dates enable row level security;
alter table public.trainer_settings enable row level security;
alter table public.admin_users enable row level security;

-- Helper to check admin
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.admin_users where user_id = auth.uid());
$$;

-- Services: public can read active rows; admins can do anything
drop policy if exists "services public read active" on public.services;
create policy "services public read active" on public.services
  for select using (is_active = true or public.is_admin());

drop policy if exists "services admin write" on public.services;
create policy "services admin write" on public.services
  for all using (public.is_admin()) with check (public.is_admin());

-- Appointments: anyone can insert (booking), admins can read/update/delete
drop policy if exists "appointments insert public" on public.appointments;
create policy "appointments insert public" on public.appointments
  for insert with check (true);

drop policy if exists "appointments select admin" on public.appointments;
create policy "appointments select admin" on public.appointments
  for select using (public.is_admin());

drop policy if exists "appointments update admin" on public.appointments;
create policy "appointments update admin" on public.appointments
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "appointments delete admin" on public.appointments;
create policy "appointments delete admin" on public.appointments
  for delete using (public.is_admin());

-- The booking flow needs busy times on the selected date to compute free
-- slots. Visitors cannot read appointments (names, emails, phones, notes):
-- get_booked_slots() returns dates, times and status only.
-- Re-running this file removes the earlier public read rule and view.
drop policy if exists "appointments public select" on public.appointments;
drop view if exists public.appointment_slots;
create or replace function public.get_booked_slots(p_from date, p_to date)
returns table (appointment_date date, start_time time, end_time time, status text)
language sql
stable
security definer
set search_path = ''
as $$
  select a.appointment_date, a.start_time, a.end_time, a.status
  from public.appointments a
  where a.appointment_date between p_from and least(p_to, p_from + 62)
    and a.status <> 'cancelled';
$$;
revoke all on function public.get_booked_slots(date, date) from public;
grant execute on function public.get_booked_slots(date, date) to anon, authenticated;

-- Business hours: public read, admin write
drop policy if exists "business_hours public read" on public.business_hours;
create policy "business_hours public read" on public.business_hours
  for select using (true);

drop policy if exists "business_hours admin write" on public.business_hours;
create policy "business_hours admin write" on public.business_hours
  for all using (public.is_admin()) with check (public.is_admin());

-- Blocked dates: public read, admin write
drop policy if exists "blocked_dates public read" on public.blocked_dates;
create policy "blocked_dates public read" on public.blocked_dates
  for select using (true);

drop policy if exists "blocked_dates admin write" on public.blocked_dates;
create policy "blocked_dates admin write" on public.blocked_dates
  for all using (public.is_admin()) with check (public.is_admin());

-- Trainer settings: public read (one row), admin write
drop policy if exists "trainer_settings public read" on public.trainer_settings;
create policy "trainer_settings public read" on public.trainer_settings
  for select using (true);

drop policy if exists "trainer_settings admin write" on public.trainer_settings;
create policy "trainer_settings admin write" on public.trainer_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- Admin users: only an admin can read/write
drop policy if exists "admin_users admin only" on public.admin_users;
create policy "admin_users admin only" on public.admin_users
  for select using (public.is_admin());

-- =========================================================
-- Seed data (safe to re-run)
-- =========================================================

insert into public.trainer_settings (trainer_name, trainer_email, trainer_phone, trainer_address, slot_interval_minutes, booking_notice_hours)
select 'FORGE — Personal Training', 'hello@forgetraining.com', '+1 (415) 555-0142',
       '441 Bryant St, San Francisco, CA', 30, 4
where not exists (select 1 from public.trainer_settings);

insert into public.business_hours (weekday, is_open, start_time, end_time)
select w, w between 1 and 6, '06:00', '20:00'
from generate_series(0, 6) as w
on conflict (weekday) do nothing;

-- Seed the starter services only once (safe to run this file again).
insert into public.services (name, description, duration_minutes, price)
select * from (values
  ('Personal Training Session',
   'A focused 1:1 coaching block — strength, movement, and conditioning programmed around your weekly plan.',
   60, 120),
  ('Strength Coaching',
   'Heavy compound lifts coached with intent. Built for clients chasing real, repeatable strength.',
   75, 145),
  ('Mobility & Movement Session',
   'Joint-by-joint mobility, motor control, and movement quality. Pairs with strength blocks.',
   45, 95),
  ('Fitness Assessment',
   'Movement screen, strength baseline, goal mapping. The right way to start coaching.',
   60, 75),
  ('Small Group Training',
   'Up to four clients per session. Programmed lifts, supportive crew, individual coaching cues.',
   60, 65),
  ('Conditioning Session',
   'Smartly progressed conditioning — capacity, capacity, and a little more capacity.',
   45, 90)
) as seed (name, description, duration_minutes, price)
where not exists (select 1 from public.services);

-- =============================================================
-- API access (explicit grants). Supabase is making table access opt-in
-- for new tables; these grants work either way. Row Level Security above
-- still decides which rows each role can use. Safe to run again.
-- =============================================================
revoke all on table public.services, public.appointments, public.business_hours, public.blocked_dates, public.trainer_settings, public.admin_users from anon, authenticated, service_role;
grant select on table public.services, public.business_hours, public.blocked_dates, public.trainer_settings to anon, authenticated;
-- Visitors can send booking requests but cannot read any booking.
grant insert on table public.appointments to anon, authenticated;
grant select, update on table public.appointments to authenticated;
grant insert, update, delete on table public.services, public.business_hours, public.blocked_dates, public.trainer_settings to authenticated;
grant select on table public.admin_users to authenticated;
grant select, insert, update, delete on table public.services, public.appointments, public.business_hours, public.blocked_dates, public.trainer_settings, public.admin_users to service_role;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;
