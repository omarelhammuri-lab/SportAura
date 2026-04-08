import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
}

export function Header({ title, showBack = true, rightAction }: HeaderProps) {
  const router = useRouter();

  return (
    <View className="flex-row items-center justify-between px-4 py-3">
      {showBack ? (
        <TouchableOpacity onPress={() => router.back()} className="p-1">
          <Ionicons name="arrow-back" size={24} color={colors.black} />
        </TouchableOpacity>
      ) : (
        <View className="w-8" />
      )}

      <Text
        className="text-black text-lg flex-1 text-center"
        style={{ fontFamily: 'DMSans_600SemiBold' }}
        numberOfLines={1}
      >
        {title}
      </Text>

      {rightAction ?? <View className="w-8" />}
    </View>
  );
}
