import React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ScreenWrapperProps {
  children: React.ReactNode;
  scroll?: boolean;
  bg?: 'cream' | 'white' | 'dark';
}

const bgMap = {
  cream: 'bg-cream',
  white: 'bg-white',
  dark: 'bg-forest-dark',
};

export function ScreenWrapper({
  children,
  scroll = true,
  bg = 'cream',
}: ScreenWrapperProps) {
  const Wrapper = scroll ? ScrollView : View;

  return (
    <SafeAreaView className={`flex-1 ${bgMap[bg]}`} edges={['top']}>
      <Wrapper
        className="flex-1"
        {...(scroll && {
          contentContainerStyle: { flexGrow: 1 },
          showsVerticalScrollIndicator: false,
          keyboardShouldPersistTaps: 'handled' as const,
        })}
      >
        {children}
      </Wrapper>
    </SafeAreaView>
  );
}
