import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Button } from '@/components/ui/Button';

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-8 py-16">
      <View className="bg-lime-pale rounded-full p-5 mb-4">
        <Ionicons name={icon} size={40} color={colors.forest} />
      </View>
      <Text
        className="text-black text-lg text-center mb-2"
        style={{ fontFamily: 'DMSans_600SemiBold' }}
      >
        {title}
      </Text>
      <Text
        className="text-muted text-sm text-center mb-6"
        style={{ fontFamily: 'DMSans' }}
      >
        {description}
      </Text>
      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} fullWidth={false} />
      )}
    </View>
  );
}
