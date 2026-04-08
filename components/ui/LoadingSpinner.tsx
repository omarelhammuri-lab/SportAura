import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { colors } from '@/theme/colors';

interface LoadingSpinnerProps {
  message?: string;
  fullScreen?: boolean;
}

export function LoadingSpinner({
  message,
  fullScreen = false,
}: LoadingSpinnerProps) {
  return (
    <View
      className={`items-center justify-center ${fullScreen ? 'flex-1 bg-cream' : 'py-8'}`}
    >
      <ActivityIndicator size="large" color={colors.forest} />
      {message && (
        <Text
          className="text-muted text-sm mt-3"
          style={{ fontFamily: 'DMSans' }}
        >
          {message}
        </Text>
      )}
    </View>
  );
}
