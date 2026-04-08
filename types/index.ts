export type {
  SkillLevel,
  BookingStatus,
  PaymentStatus,
  HighlightPackStatus,
  EventStatus,
  CourtType,
  Profile,
  Venue,
  Court,
  Booking,
  BookingPlayer,
  HighlightPack,
  Event,
  EventRegistration,
} from './database';

// Venue with nested courts for display
export interface VenueWithCourts {
  id: string;
  name: string;
  address: string;
  maps_url: string | null;
  phone: string | null;
  image_url: string | null;
  active: boolean;
  created_at: string;
  courts: import('./database').Court[];
}

// Booking with joined venue/court info for display
export interface BookingWithDetails {
  id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  duration_hours: number;
  players: number;
  status: import('./database').BookingStatus;
  highlight_pack: boolean;
  fairplay_addon: boolean;
  total_amount: number;
  currency: string;
  payment_status: import('./database').PaymentStatus;
  qr_code: string | null;
  checked_in: boolean;
  created_at: string;
  court: {
    id: string;
    name: string;
    court_type: import('./database').CourtType;
    highlight_enabled: boolean;
    venue: {
      id: string;
      name: string;
      address: string;
    };
  };
}

// Event with registration count
export interface EventWithRegistrations {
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
  status: import('./database').EventStatus;
  image_url: string | null;
  created_at: string;
  registration_count: number;
  venue: {
    name: string;
    address: string;
  };
}

// Time slot for booking
export interface TimeSlot {
  time: string;       // "14:00"
  display: string;    // "2:00 PM"
  available: boolean;
}
