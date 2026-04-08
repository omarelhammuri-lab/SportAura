import React from 'react';
import { View, Text, Switch } from 'react-native';
import { colors } from '@/theme/colors';

interface AddOnCardProps {
  icon: string;
  title: string;
  subtitle: string;
  bullets?: string[];
  price: number;
  enabled: boolean;
  onToggle: () => void;
  variant?: 'dark' | 'light' | 'disabled';
  disabledMessage?: string;
}

export function AddOnCard({
  icon,
  title,
  subtitle,
  bullets,
  price,
  enabled,
  onToggle,
  variant = 'light',
  disabledMessage,
}: AddOnCardProps) {
  const isDark = variant === 'dark';
  const isDisabled = variant === 'disabled';

  return (
    <View
      className={`rounded-2xl p-5 mb-4 ${
        isDark
          ? 'bg-forest-dark border-l-4 border-l-lime'
          : isDisabled
          ? 'bg-sand border-l-4 border-l-muted opacity-60'
          : 'bg-cream border-l-4 border-l-amber'
      }`}
    >
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-row items-center flex-1">
          <Text className="text-2xl mr-3">{icon}</Text>
          <View className="flex-1">
            <Text
              className={`text-lg ${isDark ? 'text-white' : 'text-black'}`}
              style={{ fontFamily: 'DMSans_600SemiBold' }}
            >
              {title}
            </Text>
            <Text
              className={`text-sm mt-0.5 ${isDark ? 'text-white/70' : 'text-muted'}`}
              style={{ fontFamily: 'DMSans' }}
            >
              {subtitle}
            </Text>
          </View>
        </View>

        {!isDisabled && (
          <Switch
            value={enabled}
            onValueChange={onToggle}
            trackColor={{ false: '#D8D3CA', true: colors.lime }}
            thumbColor={colors.white}
          />
        )}
      </View>

      {bullets && bullets.length > 0 && (
        <View className="mt-3 ml-10">
          {bullets.map((bullet) => (
            <View key={bullet} className="flex-row items-start mb-1">
              <Text className={`mr-2 ${isDark ? 'text-lime' : 'text-forest'}`}>
                {'\u00B7'}
              </Text>
              <Text
                className={`text-sm flex-1 ${isDark ? 'text-white/80' : 'text-slate'}`}
                style={{ fontFamily: 'DMSans' }}
              >
                {bullet}
              </Text>
            </View>
          ))}
        </View>
      )}

      <View className="flex-row items-center justify-between mt-3 ml-10">
        <Text
          className={`text-lg ${isDark ? 'text-lime' : 'text-amber'}`}
          style={{ fontFamily: 'BarlowCondensed_700Bold' }}
        >
          AED {price}
        </Text>
        {disabledMessage && (
          <Text className="text-muted text-xs" style={{ fontFamily: 'DMSans' }}>
            {disabledMessage}
          </Text>
        )}
      </View>
    </View>
  );
}
