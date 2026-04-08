-- USERS (extends Supabase auth.users)
create table public.profiles (
  id            uuid references auth.users(id) primary key,
  full_name     text not null,
  phone         text,
  skill_level   text check (skill_level in ('beginner','intermediate','advanced')),
  avatar_url    text,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- VENUES
create table public.venues (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  address       text not null,
  maps_url      text,
  phone         text,
  image_url     text,
  active        boolean default true,
  created_at    timestamptz default now()
);

-- COURTS
create table public.courts (
  id            uuid primary key default gen_random_uuid(),
  venue_id      uuid references public.venues(id),
  name          text not null,           -- e.g. "Court 1", "Court A"
  court_type    text default 'indoor',   -- indoor / outdoor
  highlight_enabled boolean default false,
  hourly_rate   numeric(8,2) not null,
  active        boolean default true
);

-- BOOKINGS
create table public.bookings (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid references public.profiles(id),
  court_id          uuid references public.courts(id),
  booking_date      date not null,
  start_time        time not null,
  end_time          time not null,
  duration_hours    numeric(3,1) not null,
  players           integer default 4,
  status            text default 'pending'
                    check (status in ('pending','confirmed','cancelled','completed')),
  highlight_pack    boolean default false,
  fairplay_addon    boolean default false,
  base_amount       numeric(8,2) not null,
  highlight_amount  numeric(8,2) default 0,
  total_amount      numeric(8,2) not null,
  currency          text default 'AED',
  stripe_payment_id text,
  payment_status    text default 'unpaid'
                    check (payment_status in ('unpaid','paid','refunded')),
  qr_code           text unique,         -- UUID used to generate QR
  checked_in        boolean default false,
  checked_in_at     timestamptz,
  notes             text,
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

-- BOOKING PLAYERS (who's playing in a booking)
create table public.booking_players (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid references public.bookings(id),
  user_id     uuid references public.profiles(id),
  waiver_signed boolean default false,
  waiver_signed_at timestamptz
);

-- HIGHLIGHT PACKS (for future delivery tracking)
create table public.highlight_packs (
  id            uuid primary key default gen_random_uuid(),
  booking_id    uuid references public.bookings(id),
  user_id       uuid references public.profiles(id),
  status        text default 'pending'
                check (status in ('pending','processing','ready','delivered')),
  reel_url      text,
  photos_url    text,
  coach_notes   text,
  delivered_at  timestamptz,
  created_at    timestamptz default now()
);

-- EVENTS (for Climb The Court series)
create table public.events (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  description     text,
  venue_id        uuid references public.venues(id),
  event_date      date not null,
  start_time      time not null,
  end_time        time not null,
  entry_fee       numeric(8,2) not null,
  max_players     integer not null,
  format          text,
  status          text default 'open'
                  check (status in ('draft','open','full','completed','cancelled')),
  image_url       text,
  created_at      timestamptz default now()
);

-- EVENT REGISTRATIONS
create table public.event_registrations (
  id              uuid primary key default gen_random_uuid(),
  event_id        uuid references public.events(id),
  user_id         uuid references public.profiles(id),
  partner_user_id uuid references public.profiles(id),
  partner_name    text,                  -- if partner not on platform yet
  status          text default 'confirmed',
  payment_status  text default 'unpaid',
  stripe_payment_id text,
  amount_paid     numeric(8,2),
  waiver_signed   boolean default false,
  created_at      timestamptz default now(),
  unique(event_id, user_id)
);

-- RLS POLICIES
alter table public.profiles enable row level security;
alter table public.bookings enable row level security;
alter table public.highlight_packs enable row level security;
alter table public.event_registrations enable row level security;

-- Users can only see/edit their own profile
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Users can only see their own bookings
create policy "Users can view own bookings"
  on public.bookings for select using (auth.uid() = user_id);
create policy "Users can create bookings"
  on public.bookings for insert with check (auth.uid() = user_id);

-- Venues and courts are public read
create policy "Venues are public"
  on public.venues for select using (true);
create policy "Courts are public"
  on public.courts for select using (true);
create policy "Events are public"
  on public.events for select using (true);
