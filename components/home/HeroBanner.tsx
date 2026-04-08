import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import type { Event } from '@/types';

interface HeroBannerProps {
  event: Event;
  onPress: () => void;
}

function useCountdown(targetDate: string) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0 });

  useEffect(() => {
    const update = () => {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, mins: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
      });
    };
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, [targetDate]);

  return timeLeft;
}

export function HeroBanner({ event, onPress }: HeroBannerProps) {
  const countdown = useCountdown(event.event_date);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      className="bg-forest-dark rounded-2xl mx-4 p-5 mb-6 overflow-hidden"
    >
      <View className="flex-row items-center mb-2">
        <Ionicons name="trophy-outline" size={16} color={colors.lime} />
        <Text
          className="text-lime text-xs ml-1 uppercase tracking-wider"
          style={{ fontFamily: 'DMSans_600SemiBold' }}
        >
          Sportaura Event
        </Text>
      </View>

      <Text
        className="text-white text-2xl mb-1"
        style={{ fontFamily: 'BarlowCondensed_700Bold' }}
      >
        {event.name}
      </Text>

      <Text className="text-white/70 text-sm mb-4" style={{ fontFamily: 'DMSans' }}>
        {formatEventDate(event.event_date)} {'\u00B7'} AED {event.entry_fee}
      </Text>

      {/* Countdown */}
      <View className="flex-row mb-4">
        {[
          { val: countdown.days, label: 'Days' },
          { val: countdown.hours, label: 'Hours' },
          { val: countdown.mins, label: 'Mins' },
        ].map((item) => (
          <View key={item.label} className="bg-white/10 rounded-lg px-3 py-2 mr-2 items-center">
            <Text
              className="text-lime text-xl"
              style={{ fontFamily: 'BarlowCondensed_700Bold' }}
            >
              {item.val}
            </Text>
            <Text className="text-white/50 text-[10px]" style={{ fontFamily: 'DMSans' }}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>

      <View className="bg-lime rounded-xl py-3 items-center">
        <Text className="text-forest-dark text-sm" style={{ fontFamily: 'DMSans_600SemiBold' }}>
          Register Now
        </Text>
      </View>
    </TouchableOpacity>
  );
}

function formatEventDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
