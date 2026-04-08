export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';
export type HighlightPackStatus = 'pending' | 'processing' | 'ready' | 'delivered';
export type EventStatus = 'draft' | 'open' | 'full' | 'completed' | 'cancelled';
export type CourtType = 'indoor' | 'outdoor';

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  skill_level: SkillLevel | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  maps_url: string | null;
  phone: string | null;
  image_url: string | null;
  active: boolean;
  created_at: string;
}

export interface Court {
  id: string;
  venue_id: string;
  name: string;
  court_type: CourtType;
  highlight_enabled: boolean;
  hourly_rate: number;
  active: boolean;
}

export interface Booking {
  id: string;
  user_id: string;
  court_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  duration_hours: number;
  players: number;
  status: BookingStatus;
  highlight_pack: boolean;
  fairplay_addon: boolean;
  base_amount: number;
  highlight_amount: number;
  total_amount: number;
  currency: string;
  stripe_payment_id: string | null;
  payment_status: PaymentStatus;
  qr_code: string | null;
  checked_in: boolean;
  checked_in_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface BookingPlayer {
  id: string;
  booking_id: string;
  user_id: string;
  waiver_signed: boolean;
  waiver_signed_at: string | null;
}

export interface HighlightPack {
  id: string;
  booking_id: string;
  user_id: string;
  status: HighlightPackStatus;
  reel_url: string | null;
  photos_url: string | null;
  coach_notes: string | null;
  delivered_at: string | null;
  created_at: string;
}

export interface Event {
  id: string;
  name: string;
  description: string | null;
  venue_id: string;
  event_date: string;
  start_time: string;
  end_time: string;
  entry_fee: number;
  max_players: number;
  format: string | null;
  status: EventStatus;
  image_url: string | null;
  created_at: string;
}

export interface EventRegistration {
  id: string;
  event_id: string;
  user_id: string;
  partner_user_id: string | null;
  partner_name: string | null;
  status: string;
  payment_status: PaymentStatus;
  stripe_payment_id: string | null;
  amount_paid: number | null;
  waiver_signed: boolean;
  created_at: string;
}
