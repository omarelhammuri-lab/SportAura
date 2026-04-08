export const PRICING = {
  HIGHLIGHT_PACK: 35,
  FAIRPLAY_ADDON: 19,
  VAT_RATE: 0.05,
  CURRENCY: 'AED',
  STRIPE_CURRENCY: 'aed',
} as const;

export const STRIPE_CONFIG = {
  PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '',
} as const;

export const SUPABASE_CONFIG = {
  URL: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
} as const;

export const APP_CONFIG = {
  NAME: 'Sportaura',
  TAGLINE: 'Book \u00B7 Play \u00B7 Replay \u00B7 Share \u00B7 Improve',
  SUPPORT: 'hello@sportaura.ae',
  INSTAGRAM: 'https://instagram.com/sportaura.ae',
  WEBSITE: 'https://sportaura.netlify.app',
} as const;

export const DURATION_OPTIONS = [
  { label: '1 hr', value: 1 },
  { label: '1.5 hr', value: 1.5 },
  { label: '2 hr', value: 2 },
] as const;

export const PLAYER_OPTIONS = [2, 4] as const;

export const BOOKING_HOURS = {
  START: 7,  // 7:00 AM
  END: 23,   // 11:00 PM
} as const;
