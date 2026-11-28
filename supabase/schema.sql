-- =========================================================
-- FORGE — Personal Trainer Booking Platform
-- Supabase schema, RLS policies, booking rules, and seed data.
-- Run inside the Supabase SQL editor.
-- =========================================================

create table services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  duration_minutes integer not null check (duration_minutes > 0),
  price numeric(10,2),
  is_active boolean not null default true,
  created_at timestamp with time zone default now()
);

create table appointments (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  service_id uuid not null references services(id) on delete restrict,
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  notes text,
  created_at timestamp with time zone default now(),
  constraint appointments_valid_times check (end_time > start_time),
  constraint appointments_valid_lengths check (char_length(full_name) between 1 and 100 and char_length(email) <= 254 and char_length(phone) <= 40 and char_length(coalesce(notes, '')) <= 1000),
  constraint appointments_no_overlap exclude using gist (tsrange(appointment_date + start_time, appointment_date + end_time) with &&) where (status in ('pending', 'confirmed'))
);

create table business_hours (
  id uuid primary key default gen_random_uuid(),
  weekday integer not null check (weekday between 0 and 6),
  is_open boolean not null default true,
  start_time time,
  end_time time
);

create table blocked_dates (
  id uuid primary key default gen_random_uuid(),
  blocked_date date not null unique,
  reason text,
  created_at timestamp with time zone default now()
);

create table trainer_settings (
  id uuid primary key default gen_random_uuid(),
  trainer_name text not null default 'Peak Performance Coaching',
  trainer_email text,
  trainer_phone text,
  trainer_address text,
  slot_interval_minutes integer not null default 30,
  booking_notice_hours integer not null default 2,
  time_zone text not null default 'America/New_York',
  requests_per_customer_per_day integer not null default 5 check (requests_per_customer_per_day between 1 and 50),
  requests_per_hour integer not null default 30 check (requests_per_hour between 1 and 1000),
  created_at timestamp with time zone default now()
);

create table admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamp with time zone default now()
);

insert into services (name, description, duration_minutes, price)
values
  ('Personal Training Session', 'A focused one-on-one coaching session tailored to the client''s goals and fitness level.', 60, 85),
  ('Strength Coaching', 'Guided strength training focused on safe technique, progression, and confidence.', 60, 95),
  ('Mobility & Movement Session', 'A movement-focused session to improve flexibility, control, and overall mobility.', 45, 65),
  ('Fitness Assessment', 'A structured intro session to understand goals, current level, and create a training direction.', 45, 55),
  ('Small Group Training', 'A semi-private training session for two to four clients with focused coaching.', 60, 120),
  ('Conditioning Session', 'A guided conditioning session focused on stamina, movement quality, and balanced effort.', 45, 75);

insert into business_hours (weekday, is_open, start_time, end_time)
values
  (0, false, null, null),
  (1, true, '06:00', '18:00'),
  (2, true, '06:00', '18:00'),
  (3, true, '06:00', '18:00'),
  (4, true, '06:00', '18:00'),
  (5, true, '06:00', '17:00'),
  (6, true, '08:00', '13:00');

insert into trainer_settings (trainer_name, trainer_email, trainer_phone, trainer_address, slot_interval_minutes, booking_notice_hours)
values
  ('Peak Performance Coaching', 'hello@peakcoach.com', '+1 555 567 7890', '450 Fitness Avenue, New York, NY', 30, 2);

alter table admin_users enable row level security;
alter table services enable row level security;
alter table appointments enable row level security;
alter table business_hours enable row level security;
alter table blocked_dates enable row level security;
alter table trainer_settings enable row level security;

create policy "Anyone can read active services"
on services
for select
to anon, authenticated
using (is_active = true);

create policy "Admins can manage services"
on services
for all
to authenticated
using (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
);

create policy "Anyone can create appointments"
on appointments
for insert
to anon, authenticated
with check (true);

create policy "Admins can read appointments"
on appointments
for select
to authenticated
using (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
);

create policy "Admins can update appointments"
on appointments
for update
to authenticated
using (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
);

create policy "Anyone can read business hours"
on business_hours
for select
to anon, authenticated
using (true);

create policy "Admins can manage business hours"
on business_hours
for all
to authenticated
using (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
);

create policy "Anyone can read blocked dates"
on blocked_dates
for select
to anon, authenticated
using (true);

create policy "Admins can manage blocked dates"
on blocked_dates
for all
to authenticated
using (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
);

create policy "Anyone can read trainer settings"
on trainer_settings
for select
to anon, authenticated
using (true);

create policy "Admins can manage trainer settings"
on trainer_settings
for all
to authenticated
using (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
);

create policy "Users can read their own admin row"
on admin_users
for select
to authenticated
using (auth.uid() = user_id);

insert into admin_users (user_id) values ('PASTE_YOUR_AUTH_USER_ID_HERE');

-- API access: lets the website use these tables (Supabase is making this opt-in for new tables).
-- Row Level Security above still decides which rows each role can use.
revoke all on table public.services, public.appointments, public.business_hours, public.blocked_dates, public.trainer_settings, public.admin_users from anon, authenticated, service_role;
grant select on table public.services, public.business_hours, public.blocked_dates, public.trainer_settings to anon, authenticated;
-- Visitors can send booking requests but cannot read any booking (busy times come from get_booked_slots below).
grant insert on table public.appointments to anon;
grant select, insert, update on table public.appointments to authenticated;
grant insert, update, delete on table public.services, public.business_hours, public.blocked_dates, public.trainer_settings to authenticated;
grant select on table public.admin_users to authenticated;
grant select, insert, update, delete on table public.services, public.appointments, public.business_hours, public.blocked_dates, public.trainer_settings, public.admin_users to service_role;

-- Booking rules: the database checks every booking request and refuses double bookings.
-- Visitors see only busy times (never names, emails or phone numbers) through get_booked_slots.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

-- The business time zone must be a real time zone name, such as America/New_York.
create or replace function private.check_settings()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.time_zone := btrim(new.time_zone);
  if new.time_zone ~ '^(posix/|right/|Factory$)' or not exists (
    select 1 from pg_catalog.pg_timezone_names z where z.name = new.time_zone
  ) then
    raise exception 'Please choose a valid time zone, such as America/New_York.';
  end if;
  return new;
end;
$$;

revoke all on function private.check_settings() from public, anon, authenticated;
create or replace trigger check_settings
before insert or update of time_zone on public.trainer_settings
for each row execute function private.check_settings();

create or replace function private.check_appointment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  is_admin boolean;
  duration integer;
  settings record;
  local_now timestamp;
begin
  -- The owner (admin dashboard, SQL Editor, Edge Functions) may book outside opening hours.
  is_admin := coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated')
    or exists (select 1 from public.admin_users u where u.user_id = auth.uid());
  if not is_admin then
    -- Visitors cannot choose the status, the end time or the creation time.
    new.status := 'pending';
    new.created_at := now();
    new.full_name := btrim(new.full_name);
    new.email := lower(btrim(new.email));
    new.phone := btrim(new.phone);
    new.notes := nullif(btrim(new.notes), '');
    if char_length(new.full_name) not between 2 and 100 or new.full_name ~ '[<>]|://' then
      raise exception 'Please enter your full name.';
    end if;
    if char_length(new.email) > 254 or new.email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
      raise exception 'Please enter a valid email address.';
    end if;
    if new.phone !~ '^[0-9+(). -]+$' or char_length(regexp_replace(new.phone, '[^0-9]', '', 'g')) not between 7 and 15 then
      raise exception 'Please enter a valid phone number.';
    end if;
    if char_length(coalesce(new.notes, '')) > 1000 then
      raise exception 'Please keep your message under 1000 characters.';
    end if;
    select s.duration_minutes into duration from public.services s where s.id = new.service_id and s.is_active;
    if duration is null then
      raise exception 'This service is not available for booking.';
    end if;
    new.end_time := new.start_time + make_interval(mins => duration);
    select * into settings from public.trainer_settings order by created_at limit 1;
    -- "Now" is the business's wall clock, never the visitor's.
    begin
      local_now := now() at time zone coalesce(settings.time_zone, 'America/New_York');
    exception when others then
      raise exception 'Online booking is paused: the business time zone setting is not valid.';
    end;
    if new.end_time <= new.start_time then
      raise exception 'This time is outside opening hours.';
    end if;
    if new.appointment_date + new.start_time < local_now + make_interval(hours => coalesce(settings.booking_notice_hours, 0)) then
      raise exception 'This time is too soon to book. Please choose a later time.';
    end if;
    if new.appointment_date > local_now::date + 365 then
      raise exception 'Please choose a date within the next 12 months.';
    end if;
    if exists (select 1 from public.blocked_dates b where b.blocked_date = new.appointment_date) then
      raise exception 'This date is not available. Please choose another date.';
    end if;
    if not exists (
      select 1 from public.business_hours h
      where h.weekday = extract(dow from new.appointment_date)
        and h.is_open and h.start_time is not null and h.end_time is not null
        and new.start_time >= h.start_time and new.end_time <= h.end_time
    ) then
      raise exception 'This time is outside opening hours.';
    end if;
    -- Requests are checked one at a time, so the limits below also hold for requests sent together.
    perform pg_advisory_xact_lock(hashtext('public.appointments'));
    -- Simple abuse limits. Change the two numbers in your trainer_settings table if your business needs more.
    if (select count(*) from public.appointments x
        where x.status = 'pending' and x.created_at > now() - interval '1 day'
          and (lower(x.email) = new.email
            or regexp_replace(x.phone, '[^0-9]', '', 'g') = regexp_replace(new.phone, '[^0-9]', '', 'g'))
       ) >= coalesce(settings.requests_per_customer_per_day, 5) then
      raise exception 'You already have pending requests. We will contact you soon.';
    end if;
    if (select count(*) from public.appointments x
        where x.status = 'pending' and x.created_at > now() - interval '1 hour'
       ) >= coalesce(settings.requests_per_hour, 30) then
      raise exception 'We are receiving many requests right now. Please try again later.';
    end if;
  end if;
  if new.end_time <= new.start_time then
    raise exception 'The end time must be after the start time.';
  end if;
  -- No double bookings: pending and confirmed appointments may not overlap (cancelled ones free the time).
  if new.status in ('pending', 'confirmed') and exists (
    select 1 from public.appointments a
    where a.id <> new.id and a.status in ('pending', 'confirmed')
      and a.appointment_date = new.appointment_date
      and a.start_time < new.end_time and a.end_time > new.start_time
  ) then
    raise exception 'That time is no longer available. Please choose another time.' using errcode = '23P01';
  end if;
  return new;
end;
$$;

revoke all on function private.check_appointment() from public, anon, authenticated;
create or replace trigger check_appointment
before insert or update on public.appointments
for each row execute function private.check_appointment();

create or replace function private.booked_slots(p_from date, p_to date)
returns table (appointment_date date, start_time time, end_time time)
language sql
stable
security definer
set search_path = ''
as $$
  select a.appointment_date, a.start_time, a.end_time
  from public.appointments a
  where a.status in ('pending', 'confirmed')
    and a.appointment_date between greatest(p_from, current_date - 1) and least(p_to, p_from + 62)
  order by 1, 2;
$$;

create or replace function public.get_booked_slots(p_from date, p_to date)
returns table (appointment_date date, start_time time, end_time time)
language sql
stable
security invoker
set search_path = ''
as $$
  select * from private.booked_slots(p_from, p_to);
$$;

revoke all on function private.booked_slots(date, date) from public;
revoke all on function public.get_booked_slots(date, date) from public;
grant execute on function private.booked_slots(date, date) to anon, authenticated, service_role;
grant execute on function public.get_booked_slots(date, date) to anon, authenticated, service_role;

create index if not exists appointments_date_idx on public.appointments (appointment_date);