import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  type TouchableOpacityProps,
} from 'react-native';
import { colors } from '@/theme/colors';

type Variant = 'primary' | 'secondary' | 'ghost' | 'lime';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: Variant;
  loading?: boolean;
  fullWidth?: boolean;
}

const variantStyles: Record<
  Variant,
  { bg: string; text: string; border?: string }
> = {
  primary: { bg: 'bg-forest', text: 'text-white' },
  secondary: { bg: 'bg-white', text: 'text-forest', border: 'border border-border' },
  ghost: { bg: 'bg-transparent', text: 'text-forest' },
  lime: { bg: 'bg-lime', text: 'text-forest-dark' },
};

export function Button({
  title,
  variant = 'primary',
  loading = false,
  fullWidth = true,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const v = variantStyles[variant];
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      className={`
        ${v.bg} ${v.border ?? ''} rounded-xl py-4 px-6 items-center justify-center
        ${fullWidth ? 'w-full' : ''}
        ${isDisabled ? 'opacity-50' : ''}
      `}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={style}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? colors.white : colors.forest}
        />
      ) : (
        <Text
          className={`${v.text} font-body-semibold text-base`}
          style={{ fontFamily: 'DMSans_600SemiBold' }}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
