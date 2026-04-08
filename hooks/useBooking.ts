import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import { useBookingStore } from '@/store/bookingStore';
import { isStripeConfigured } from '@/lib/stripe';
import type { Booking, BookingWithDetails } from '@/types';

export function useBooking() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const session = useAuthStore((s) => s.session);
  const store = useBookingStore();

  const createBooking = async (): Promise<{ bookingId: string; qrCode: string } | null> => {
    if (!session?.user) {
      setError('Please sign in to book');
      return null;
    }

    setLoading(true);
    setError(null);

    const qrCode = crypto.randomUUID();

    const endTime = computeEndTime(
      store.selectedStartTime!,
      store.selectedDuration
    );

    const bookingData = {
      user_id: session.user.id,
      court_id: store.selectedCourtId,
      booking_date: store.selectedDate,
      start_time: store.selectedStartTime,
      end_time: endTime,
      duration_hours: store.selectedDuration,
      players: store.playerCount,
      highlight_pack: store.highlightPack,
      fairplay_addon: store.fairPlayAddon,
      base_amount: store.baseAmount,
      highlight_amount: store.highlightAmount,
      total_amount: store.totalAmount,
      currency: 'AED',
      qr_code: qrCode,
      // In demo mode, auto-confirm; otherwise pending until Stripe webhook
      status: isStripeConfigured() ? 'pending' : 'confirmed',
      payment_status: isStripeConfigured() ? 'unpaid' : 'paid',
    };

    const { data, error: err } = await supabase
      .from('bookings')
      .insert(bookingData)
      .select('id, qr_code')
      .single();

    if (err) {
      setError(err.message);
      setLoading(false);
      return null;
    }

    store.setBookingResult(data.id, data.qr_code);
    setLoading(false);
    return { bookingId: data.id, qrCode: data.qr_code };
  };

  return { createBooking, loading, error };
}

export function useMyBookings() {
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const session = useAuthStore((s) => s.session);

  const fetchBookings = async () => {
    if (!session?.user) return;
    setLoading(true);

    const { data, error: err } = await supabase
      .from('bookings')
      .select(`
        id, booking_date, start_time, end_time, duration_hours, players,
        status, highlight_pack, fairplay_addon, total_amount, currency,
        payment_status, qr_code, checked_in, created_at,
        court:courts (
          id, name, court_type, highlight_enabled,
          venue:venues ( id, name, address )
        )
      `)
      .eq('user_id', session.user.id)
      .order('booking_date', { ascending: false });

    if (err) setError(err.message);
    else setBookings(data as unknown as BookingWithDetails[]);
    setLoading(false);
  };

  return { bookings, loading, error, fetchBookings };
}

function computeEndTime(startTime: string, durationHours: number): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes + durationHours * 60;
  const endHours = Math.floor(totalMinutes / 60) % 24;
  const endMinutes = totalMinutes % 60;
  return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
}
