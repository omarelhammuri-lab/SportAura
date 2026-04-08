import { create } from 'zustand';
import { PRICING } from '@/constants';

interface BookingState {
  // Selection state
  selectedVenueId: string | null;
  selectedCourtId: string | null;
  selectedDate: string | null;
  selectedStartTime: string | null;
  selectedDuration: number;
  playerCount: number;

  // Add-ons
  highlightPack: boolean;
  fairPlayAddon: boolean;

  // Pricing
  courtHourlyRate: number;
  baseAmount: number;
  highlightAmount: number;
  fairPlayAmount: number;
  vatAmount: number;
  totalAmount: number;

  // Booking result
  bookingId: string | null;
  qrCode: string | null;

  // Actions
  setVenue: (id: string) => void;
  setCourt: (id: string, hourlyRate: number) => void;
  setDateTime: (date: string, time: string, duration: number) => void;
  setPlayerCount: (n: number) => void;
  toggleHighlight: () => void;
  toggleFairPlay: () => void;
  computePricing: () => void;
  setBookingResult: (bookingId: string, qrCode: string) => void;
  resetBooking: () => void;
}

const initialState = {
  selectedVenueId: null,
  selectedCourtId: null,
  selectedDate: null,
  selectedStartTime: null,
  selectedDuration: 1,
  playerCount: 4,
  highlightPack: false,
  fairPlayAddon: false,
  courtHourlyRate: 0,
  baseAmount: 0,
  highlightAmount: 0,
  fairPlayAmount: 0,
  vatAmount: 0,
  totalAmount: 0,
  bookingId: null,
  qrCode: null,
};

export const useBookingStore = create<BookingState>((set, get) => ({
  ...initialState,

  setVenue: (id) => set({ selectedVenueId: id }),

  setCourt: (id, hourlyRate) => {
    set({ selectedCourtId: id, courtHourlyRate: hourlyRate });
    get().computePricing();
  },

  setDateTime: (date, time, duration) => {
    set({ selectedDate: date, selectedStartTime: time, selectedDuration: duration });
    get().computePricing();
  },

  setPlayerCount: (n) => {
    set({ playerCount: n });
    get().computePricing();
  },

  toggleHighlight: () => {
    set((s) => ({ highlightPack: !s.highlightPack }));
    get().computePricing();
  },

  toggleFairPlay: () => {
    set((s) => ({ fairPlayAddon: !s.fairPlayAddon }));
    get().computePricing();
  },

  computePricing: () => {
    const state = get();
    const base = state.courtHourlyRate * state.selectedDuration;
    const highlight = state.highlightPack ? PRICING.HIGHLIGHT_PACK : 0;
    const fairPlay = state.fairPlayAddon ? PRICING.FAIRPLAY_ADDON : 0;
    const subtotal = base + highlight + fairPlay;
    const vat = subtotal * PRICING.VAT_RATE;
    const total = subtotal + vat;

    set({
      baseAmount: base,
      highlightAmount: highlight,
      fairPlayAmount: fairPlay,
      vatAmount: Math.round(vat * 100) / 100,
      totalAmount: Math.round(total * 100) / 100,
    });
  },

  setBookingResult: (bookingId, qrCode) => set({ bookingId, qrCode }),

  resetBooking: () => set(initialState),
}));
