import React, { useEffect, useState } from 'react';
import { View, Text, Platform } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Brightness from 'expo-brightness';
import QRCode from 'react-native-qrcode-svg';
import { colors } from '@/theme/colors';
import { Badge } from '@/components/ui/Badge';
import { Header } from '@/components/shared/Header';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { supabase } from '@/lib/supabase';
import { getCheckinQRValue } from '@/lib/qr';
import type { BookingWithDetails } from '@/types';
import { useAuthStore } from '@/store/authStore';

export default function CheckinScreen() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const [booking, setBooking] = useState<BookingWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const profile = useAuthStore((s) => s.profile);
  const [originalBrightness, setOriginalBrightness] = useState<number | null>(null);

  useEffect(() => {
    fetchBooking();
    increaseBrightness();
    return () => {
      restoreBrightness();
    };
  }, []);

  const increaseBrightness = async () => {
    try {
      if (Platform.OS !== 'web') {
        const current = await Brightness.getBrightnessAsync();
        setOriginalBrightness(current);
        await Brightness.setBrightnessAsync(1);
      }
    } catch {
      // Brightness permissions may not be granted
    }
  };

  const restoreBrightness = async () => {
    try {
      if (originalBrightness !== null && Platform.OS !== 'web') {
        await Brightness.setBrightnessAsync(originalBrightness);
      }
    } catch {
      // Ignore
    }
  };

  const fetchBooking = async () => {
    const { data } = await supabase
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
      .eq('id', bookingId)
      .single();

    setBooking(data as unknown as BookingWithDetails);
    setLoading(false);
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!booking) return null;

  const dateDisplay = new Date(booking.booking_date + 'T00:00:00').toLocaleDateString(
    'en-GB',
    { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
  );

  return (
    <SafeAreaView className="flex-1 bg-forest-dark">
      <Header title="" showBack />

      <View className="flex-1 items-center justify-center px-6">
        {/* Wordmark */}
        <View className="flex-row items-center mb-6">
          <Text
            className="text-white text-2xl"
            style={{ fontFamily: 'BarlowCondensed_700Bold' }}
          >
            SPORT
          </Text>
          <Text
            className="text-lime-pale text-2xl"
            style={{ fontFamily: 'BarlowCondensed_700Bold', fontWeight: '300' }}
          >
            AURA
          </Text>
        </View>

        {/* Player name */}
        {profile && (
          <Text
            className="text-white text-xl mb-1"
            style={{ fontFamily: 'DMSans_600SemiBold' }}
          >
            {profile.full_name}
          </Text>
        )}
        <Text className="text-white/60 text-sm mb-6" style={{ fontFamily: 'DMSans' }}>
          {booking.court.venue.name} {'\u00B7'} {booking.court.name}
        </Text>

        {/* QR Code — large, white on dark for scanner readability */}
        <View className="bg-white rounded-2xl p-6 mb-6">
          {booking.qr_code && (
            <QRCode
              value={getCheckinQRValue(booking.id)}
              size={220}
              color={colors.forestDark}
              backgroundColor={colors.white}
            />
          )}
        </View>

        {/* Booking details */}
        <Text className="text-white/70 text-sm" style={{ fontFamily: 'DMSans' }}>
          {dateDisplay}
        </Text>
        <Text
          className="text-white text-lg"
          style={{ fontFamily: 'DMSans_600SemiBold' }}
        >
          {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
        </Text>

        {booking.highlight_pack && (
          <View className="mt-4">
            <Badge label="Highlight Pack Included" variant="lime" />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

function formatTime(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}
