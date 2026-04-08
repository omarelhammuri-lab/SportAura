import React from 'react';
import { View, Text } from 'react-native';

const stats = [
  { label: 'Matches', value: '0' },
  { label: 'Events', value: '0' },
  { label: 'Courts', value: '0' },
];

export function QuickStats() {
  return (
    <View className="flex-row justify-around bg-white rounded-2xl mx-4 py-4 px-2">
      {stats.map((s, i) => (
        <View key={s.label} className="items-center">
          <Text
            className="text-forest text-2xl"
            style={{ fontFamily: 'BarlowCondensed_700Bold' }}
          >
            {s.value}
          </Text>
          <Text className="text-muted text-xs" style={{ fontFamily: 'DMSans' }}>
            {s.label}
          </Text>
        </View>
      ))}
    </View>
  );
}
