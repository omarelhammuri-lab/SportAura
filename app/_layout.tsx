import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  BarlowCondensed_400Regular,
  BarlowCondensed_700Bold,
} from '@expo-google-fonts/barlow-condensed';
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
} from '@expo-google-fonts/dm-sans';
import { DMMono_400Regular } from '@expo-google-fonts/dm-mono';
import { StripeProvider } from '@stripe/stripe-react-native';
import { stripeConfig, isStripeConfigured } from '@/lib/stripe';
import { useUIStore } from '@/store/uiStore';
import { useAuth } from '@/hooks/useAuth';

import '../global.css';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { loading } = useAuth();
  const setDemoMode = useUIStore((s) => s.setDemoMode);

  const [fontsLoaded] = useFonts({
    BarlowCondensed: BarlowCondensed_400Regular,
    BarlowCondensed_700Bold,
    DMSans: DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMMono: DMMono_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded && !loading) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, loading]);

  useEffect(() => {
    setDemoMode(!isStripeConfigured());
  }, []);

  if (!fontsLoaded || loading) return null;

  const content = (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="booking" />
        <Stack.Screen name="checkin" />
        <Stack.Screen name="event" />
      </Stack>
    </>
  );

  if (isStripeConfigured()) {
    return (
      <StripeProvider
        publishableKey={stripeConfig.publishableKey}
        merchantIdentifier={stripeConfig.merchantIdentifier}
      >
        {content}
      </StripeProvider>
    );
  }

  return content;
}
