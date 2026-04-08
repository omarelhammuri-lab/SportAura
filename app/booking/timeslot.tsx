import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/theme/colors';
import { Button } from '@/components/ui/Button';
import { Header } from '@/components/shared/Header';
import { ScreenWrapper } from '@/components/shared/ScreenWrapper';
import { TimeSlotPicker, generateTimeSlots } from '@/components/booking/TimeSlotPicker';
import { useBookingStore } from '@/store/bookingStore';
import { DURATION_OPTIONS, PLAYER_OPTIONS } from '@/constants';

export default function TimeslotScreen() {
  const router = useRouter();
  const {
    selectedDate,
    selectedStartTime,
    selectedDuration,
    playerCount,
    totalAmount,
    setDateTime,
    setPlayerCount,
    computePricing,
  } = useBookingStore();

  const [localDate, setLocalDate] = useState(selectedDate);
  const [localTime, setLocalTime] = useState(selectedStartTime);
  const [localDuration, setLocalDuration] = useState(selectedDuration);

  // Generate next 14 days
  const dates = useMemo(() => {
    const result = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      result.push({
        iso: d.toISOString().split('T')[0],
        day: d.toLocaleDateString('en-GB', { weekday: 'short' }),
        date: d.getDate(),
        month: d.toLocaleDateString('en-GB', { month: 'short' }),
      });
    }
    return result;
  }, []);

  const timeSlots = useMemo(() => generateTimeSlots(), []);

  const handleContinue = () => {
    if (!localDate || !localTime) return;
    setDateTime(localDate, localTime, localDuration);
    computePricing();
    router.push('/booking/addons');
  };

  return (
    <ScreenWrapper>
      <Header title="Select Date & Time" />

      <View className="px-4">
        {/* Date Picker */}
        <Text
          className="text-black text-base mb-3"
          style={{ fontFamily: 'DMSans_600SemiBold' }}
        >
          Date
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mb-6"
        >
          {dates.map((d) => {
            const isSelected = localDate === d.iso;
            return (
              <TouchableOpacity
                key={d.iso}
                onPress={() => setLocalDate(d.iso)}
                className={`items-center rounded-xl px-3 py-3 mr-2 min-w-[60px] ${
                  isSelected ? 'bg-forest' : 'bg-white border border-border'
                }`}
              >
                <Text
                  className={`text-xs ${isSelected ? 'text-white/60' : 'text-muted'}`}
                  style={{ fontFamily: 'DMSans' }}
                >
                  {d.day}
                </Text>
                <Text
                  className={`text-xl ${isSelected ? 'text-white' : 'text-black'}`}
                  style={{ fontFamily: 'BarlowCondensed_700Bold' }}
                >
                  {d.date}
                </Text>
                <Text
                  className={`text-xs ${isSelected ? 'text-white/60' : 'text-muted'}`}
                  style={{ fontFamily: 'DMSans' }}
                >
                  {d.month}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Duration */}
        <Text
          className="text-black text-base mb-3"
          style={{ fontFamily: 'DMSans_600SemiBold' }}
        >
          Duration
        </Text>
        <View className="flex-row gap-2 mb-6">
          {DURATION_OPTIONS.map((opt) => {
            const isSelected = localDuration === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setLocalDuration(opt.value)}
                className={`flex-1 py-3 rounded-xl items-center ${
                  isSelected ? 'bg-forest' : 'bg-white border border-border'
                }`}
              >
                <Text
                  className={`text-sm ${isSelected ? 'text-white' : 'text-slate'}`}
                  style={{ fontFamily: 'DMSans_500Medium' }}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Players */}
        <Text
          className="text-black text-base mb-3"
          style={{ fontFamily: 'DMSans_600SemiBold' }}
        >
          Players
        </Text>
        <View className="flex-row gap-2 mb-6">
          {PLAYER_OPTIONS.map((n) => {
            const isSelected = playerCount === n;
            return (
              <TouchableOpacity
                key={n}
                onPress={() => setPlayerCount(n)}
                className={`flex-1 py-3 rounded-xl items-center ${
                  isSelected ? 'bg-forest' : 'bg-white border border-border'
                }`}
              >
                <Text
                  className={`text-sm ${isSelected ? 'text-white' : 'text-slate'}`}
                  style={{ fontFamily: 'DMSans_500Medium' }}
                >
                  {n} Players
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Time Grid */}
        <Text
          className="text-black text-base mb-3"
          style={{ fontFamily: 'DMSans_600SemiBold' }}
        >
          Time
        </Text>
        <TimeSlotPicker
          slots={timeSlots}
          selectedTime={localTime}
          onSelect={setLocalTime}
        />
      </View>

      {/* Bottom CTA */}
      <View className="px-4 py-4 mt-4 border-t border-border bg-white">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-muted text-sm" style={{ fontFamily: 'DMSans' }}>
            Estimated total
          </Text>
          <Text
            className="text-forest text-xl"
            style={{ fontFamily: 'BarlowCondensed_700Bold' }}
          >
            AED {totalAmount || '--'}
          </Text>
        </View>
        <Button
          title="Continue to Add-ons"
          onPress={handleContinue}
          disabled={!localDate || !localTime}
        />
      </View>
    </ScreenWrapper>
  );
}
