-- Seed Rally Padel (confirmed venue, Dubai)
INSERT INTO public.venues (id, name, address, maps_url, phone, active)
VALUES (
  'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  'Rally Padel',
  'Dubai, UAE',
  'https://maps.app.goo.gl/dbBwX3T3n2wdeyD68',
  '+971553321137',
  true
)
ON CONFLICT (id) DO NOTHING;

-- Seed 3 courts at Rally Padel
INSERT INTO public.courts (venue_id, name, court_type, highlight_enabled, hourly_rate, active)
VALUES
  ('f47ac10b-58cc-4372-a567-0e02b2c3d479', 'Court 1', 'indoor', true,  200, true),
  ('f47ac10b-58cc-4372-a567-0e02b2c3d479', 'Court 2', 'indoor', true,  200, true),
  ('f47ac10b-58cc-4372-a567-0e02b2c3d479', 'Court 3', 'indoor', false, 200, true);

-- Seed Climb The Court event
INSERT INTO public.events (
  name, description, venue_id, event_date, start_time, end_time,
  entry_fee, max_players, format, status
) VALUES (
  'Climb The Court Series',
  'Sportaura''s first padel event. Mixed doubles court ladder. Every player receives a personal highlight reel, team reel, professional photos, and certified coach analysis.',
  'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  '2026-04-18',
  '14:30:00',
  '16:30:00',
  300,
  12,
  'Court ladder — 3 courts, 3 rounds, mixed doubles, winners move up',
  'open'
);
