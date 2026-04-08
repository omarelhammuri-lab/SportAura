import React from 'react';
import { View, type ViewProps } from 'react-native';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  variant?: 'white' | 'dark' | 'cream';
}

const bgMap = {
  white: 'bg-white',
  dark: 'bg-forest-dark',
  cream: 'bg-cream',
};

export function Card({
  children,
  variant = 'white',
  className = '',
  ...props
}: CardProps) {
  return (
    <View
      className={`${bgMap[variant]} rounded-2xl p-4 ${className}`}
      style={{ shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}
      {...props}
    >
      {children}
    </View>
  );
}
