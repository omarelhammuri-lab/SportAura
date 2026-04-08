import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { colors } from '@/theme/colors';
import type { TimeSlot } from '@/types';
import { BOOKING_HOURS } from '@/constants';

interface TimeSlotPickerProps {
  slots: TimeSlot[];
  selectedTime: string | null;
  onSelect: (time: string) => void;
}

export function TimeSlotPicker({
  slots,
  selectedTime,
  onSelect,
}: TimeSlotPickerProps) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {slots.map((slot) => {
        const isSelected = slot.time === selectedTime;
        const isDisabled = !slot.available;

        return (
          <TouchableOpacity
            key={slot.time}
            onPress={() => slot.available && onSelect(slot.time)}
            disabled={isDisabled}
            className={`rounded-xl px-4 py-3 min-w-[80px] items-center ${
              isSelected
                ? 'bg-forest'
                : isDisabled
                ? 'bg-sand opacity-40'
                : 'bg-white border border-border'
            }`}
          >
            <Text
              className={`text-sm ${
                isSelected ? 'text-white' : isDisabled ? 'text-muted' : 'text-black'
              }`}
              style={{ fontFamily: 'DMSans_500Medium' }}
            >
              {slot.display}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

/** Generate time slots for a given day */
export function generateTimeSlots(): TimeSlot[] {
  const slots: TimeSlot[] = [];
  for (let hour = BOOKING_HOURS.START; hour < BOOKING_HOURS.END; hour++) {
    for (const mins of [0, 30]) {
      const time = `${String(hour).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
      const h12 = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const display = `${h12}:${String(mins).padStart(2, '0')} ${ampm}`;

      slots.push({
        time,
        display,
        available: true, // In production, check against existing bookings
      });
    }
  }
  return slots;
}
