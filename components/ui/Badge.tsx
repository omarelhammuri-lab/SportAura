import React from 'react';
import { View, Text } from 'react-native';

type BadgeVariant = 'lime' | 'amber' | 'coral' | 'muted' | 'forest';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const styles: Record<BadgeVariant, { bg: string; text: string }> = {
  lime: { bg: 'bg-lime-pale', text: 'text-forest' },
  amber: { bg: 'bg-amber-pale', text: 'text-amber' },
  coral: { bg: 'bg-red-50', text: 'text-coral' },
  muted: { bg: 'bg-sand', text: 'text-muted' },
  forest: { bg: 'bg-forest', text: 'text-white' },
};

export function Badge({ label, variant = 'lime' }: BadgeProps) {
  const s = styles[variant];
  return (
    <View className={`${s.bg} rounded-full px-3 py-1 self-start`}>
      <Text
        className={`${s.text} text-xs`}
        style={{ fontFamily: 'DMSans_600SemiBold' }}
      >
        {label}
      </Text>
    </View>
  );
}
