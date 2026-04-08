import React from 'react';
import { View, TextInput, Text, type TextInputProps } from 'react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  prefix?: string;
}

export function Input({ label, error, prefix, style, ...props }: InputProps) {
  return (
    <View className="w-full">
      {label && (
        <Text
          className="text-slate text-sm mb-1"
          style={{ fontFamily: 'DMSans_500Medium' }}
        >
          {label}
        </Text>
      )}
      <View
        className={`flex-row items-center bg-white border rounded-xl px-4 py-3 ${
          error ? 'border-coral' : 'border-border'
        }`}
      >
        {prefix && (
          <Text
            className="text-slate mr-2"
            style={{ fontFamily: 'DMSans_500Medium' }}
          >
            {prefix}
          </Text>
        )}
        <TextInput
          className="flex-1 text-black text-base"
          style={[{ fontFamily: 'DMSans' }, style]}
          placeholderTextColor="#8A9098"
          {...props}
        />
      </View>
      {error && (
        <Text className="text-coral text-xs mt-1" style={{ fontFamily: 'DMSans' }}>
          {error}
        </Text>
      )}
    </View>
  );
}
