import React, { useState, useEffect } from 'react';
import { View, Text, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Button } from '@/components/ui/Button';
import { Header } from '@/components/shared/Header';
import { ScreenWrapper } from '@/components/shared/ScreenWrapper';
import { BookingSummary } from '@/components/booking/BookingSummary';
import { useBookingStore } from '@/store/bookingStore';
import { useBooking } from '@/hooks/useBooking';
import { isStripeConfigured } from '@/lib/stripe';
import { useUIStore } from '@/store/uiStore';

export default function CheckoutScreen() {
  const router = useRouter();
  const store = useBookingStore();
  const { createBooking, loading, error } = useBooking();
  const demoMode = useUIStore((s) => s.demoMode);

  const dateDisplay = store.selectedDate
    ? new Date(store.selectedDate + 'T00:00:00').toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  const timeDisplay = store.selectedStartTime
    ? formatTime(store.selectedStartTime)
    : '';

  const handlePay = async () => {
    if (isStripeConfigured()) {
      // In production: call Supabase edge function to create PaymentIntent,
      // then present Stripe Payment Sheet
      Alert.alert('Stripe', 'Stripe integration will be configured with live keys.');
      return;
    }

    // Demo mode — simulate payment success
    const result = await createBooking();
    if (result) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/booking/confirmation');
    } else if (error) {
      Alert.alert('Booking failed', error);
    }
  };

  return (
    <ScreenWrapper>
      <Header title="Checkout" />

      <View className="px-4">
        {demoMode && (
          <View className="bg-amber-pale rounded-xl px-4 py-3 mb-4 flex-row items-center">
            <Ionicons name="information-circle" size={20} color={colors.amber} />
            <Text className="text-amber text-sm ml-2 flex-1" style={{ fontFamily: 'DMSans' }}>
              Demo Mode — Payment will be simulated
            </Text>
          </View>
        )}

        <BookingSummary
          courtName={store.selectedCourtId ? 'Court' : ''}
          venueName="Rally Padel"
          dateDisplay={dateDisplay}
          timeDisplay={timeDisplay}
        />

        {/* Trust signals */}
        <View className="flex-row items-center justify-center mt-4 gap-1">
          <Ionicons name="lock-closed" size={14} color={colors.muted} />
          <Text className="text-muted text-xs" style={{ fontFamily: 'DMSans' }}>
            Secure payment {'\u00B7'} Powered by Stripe
          </Text>
        </View>

        {/* Cancellation policy */}
        <View className="bg-sand rounded-xl p-4 mt-4">
          <Text
            className="text-slate text-xs"
            style={{ fontFamily: 'DMSans' }}
          >
            Free cancellation up to 24 hours before your booking. Cancellations
            within 24 hours may be subject to a fee. Highlight Pack purchases are
            non-refundable once the session has started.
          </Text>
        </View>
      </View>

      {/* Pay CTA */}
      <View className="px-4 py-4 mt-4 border-t border-border bg-white">
        <Button
          title={`Pay AED ${store.totalAmount}`}
          onPress={handlePay}
          loading={loading}
        />
      </View>
    </ScreenWrapper>
  );
}

function formatTime(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}
