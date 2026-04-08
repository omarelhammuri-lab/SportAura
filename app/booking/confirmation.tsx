import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Share } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Divider';
import { useBookingStore } from '@/store/bookingStore';
import { getCheckinQRValue } from '@/lib/qr';

export default function ConfirmationScreen() {
  const router = useRouter();
  const { bookingId, qrCode, selectedDate, selectedStartTime, selectedDuration, resetBooking } =
    useBookingStore();

  const checkAnim = useRef(new Animated.Value(0)).current;
  const confettiAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(checkAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 5,
      }),
      Animated.timing(confettiAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const dateDisplay = selectedDate
    ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  const timeDisplay = selectedStartTime ? formatTime(selectedStartTime) : '';

  const handleShare = async () => {
    await Share.share({
      message: `I just booked a padel court on Sportaura! Join me on ${dateDisplay} at ${timeDisplay}. ${getCheckinQRValue(bookingId!)}`,
    });
  };

  const handleViewBookings = () => {
    resetBooking();
    router.replace('/(tabs)/my-bookings');
  };

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <View className="flex-1 items-center justify-center px-6">
        {/* Success animation */}
        <Animated.View
          className="bg-lime-pale rounded-full p-5 mb-4"
          style={{
            transform: [{ scale: checkAnim }],
          }}
        >
          <Ionicons name="checkmark-circle" size={64} color={colors.lime} />
        </Animated.View>

        <Text
          className="text-black text-3xl text-center mb-2"
          style={{ fontFamily: 'BarlowCondensed_700Bold' }}
        >
          Your spot is booked!
        </Text>

        {/* Booking reference */}
        <View className="bg-sand rounded-lg px-4 py-2 mb-6">
          <Text
            className="text-slate text-sm"
            style={{ fontFamily: 'DMMono' }}
          >
            REF: {bookingId?.slice(0, 8).toUpperCase()}
          </Text>
        </View>

        {/* Booking details */}
        <View className="bg-white rounded-2xl p-5 w-full mb-4">
          <DetailRow label="Venue" value="Rally Padel" />
          <DetailRow label="Date" value={dateDisplay} />
          <DetailRow label="Time" value={`${timeDisplay} (${selectedDuration}hr)`} />

          <Divider />

          {/* QR Code */}
          <View className="items-center py-4">
            <Text
              className="text-muted text-xs mb-3"
              style={{ fontFamily: 'DMSans' }}
            >
              Show this code at check-in
            </Text>
            {bookingId && (
              <QRCode
                value={getCheckinQRValue(bookingId)}
                size={180}
                color={colors.forest}
                backgroundColor={colors.white}
              />
            )}
          </View>
        </View>

        {/* Actions */}
        <View className="w-full gap-3">
          <Button title="Share" variant="secondary" onPress={handleShare} />
          <Button title="View My Bookings" onPress={handleViewBookings} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between mb-2">
      <Text className="text-muted text-sm" style={{ fontFamily: 'DMSans' }}>
        {label}
      </Text>
      <Text
        className="text-black text-sm"
        style={{ fontFamily: 'DMSans_500Medium' }}
      >
        {value}
      </Text>
    </View>
  );
}

function formatTime(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}
