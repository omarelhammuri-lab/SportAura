import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Badge } from '@/components/ui/Badge';
import type { Court } from '@/types';

interface CourtCardProps {
  court: Court;
  selected?: boolean;
  onSelect: () => void;
}

export function CourtCard({ court, selected, onSelect }: CourtCardProps) {
  return (
    <TouchableOpacity
      onPress={onSelect}
      activeOpacity={0.85}
      className={`bg-white rounded-xl p-4 mb-3 border-2 ${
        selected ? 'border-lime' : 'border-transparent'
      }`}
      style={{
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 1 },
        elevation: 1,
      }}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text
            className="text-black text-base mb-1"
            style={{ fontFamily: 'DMSans_600SemiBold' }}
          >
            {court.name}
          </Text>
          <View className="flex-row items-center gap-2">
            <Badge
              label={court.court_type === 'indoor' ? 'Indoor' : 'Outdoor'}
              variant="muted"
            />
            {court.highlight_enabled && (
              <Badge label="Highlight Enabled" variant="lime" />
            )}
          </View>
        </View>

        <View className="items-end">
          <Text
            className="text-forest text-lg"
            style={{ fontFamily: 'BarlowCondensed_700Bold' }}
          >
            AED {court.hourly_rate}
          </Text>
          <Text className="text-muted text-xs" style={{ fontFamily: 'DMSans' }}>
            per hour
          </Text>
        </View>
      </View>

      {selected && (
        <View className="absolute top-3 right-3">
          <Ionicons name="checkmark-circle" size={24} color={colors.lime} />
        </View>
      )}
    </TouchableOpacity>
  );
}
