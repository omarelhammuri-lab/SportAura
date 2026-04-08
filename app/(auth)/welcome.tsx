import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export default function WelcomeScreen() {
  const router = useRouter();
  const session = useAuthStore((s) => s.session);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Skip to home if already authenticated
  useEffect(() => {
    if (session) router.replace('/(tabs)');
  }, [session]);

  // Lime dot pulse animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.4,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-forest-dark">
      <View className="flex-1 items-center justify-center px-8">
        {/* Skip button */}
        <TouchableOpacity
          onPress={() => router.replace('/(tabs)')}
          className="absolute top-4 right-6 z-10"
        >
          <Text className="text-white/60 text-sm" style={{ fontFamily: 'DMSans' }}>
            Skip
          </Text>
        </TouchableOpacity>

        {/* Wordmark */}
        <View className="flex-row items-center mb-6">
          <Text
            className="text-white text-5xl"
            style={{ fontFamily: 'BarlowCondensed_700Bold' }}
          >
            SPORT
          </Text>
          <Text
            className="text-lime-pale text-5xl"
            style={{ fontFamily: 'BarlowCondensed_700Bold', fontWeight: '300' }}
          >
            AURA
          </Text>
        </View>

        {/* Tagline with animated dots */}
        <View className="flex-row items-center mb-12">
          {['Book', 'Play', 'Replay', 'Share', 'Improve'].map((word, i) => (
            <View key={word} className="flex-row items-center">
              {i > 0 && (
                <Animated.View
                  className="w-1.5 h-1.5 rounded-full bg-lime mx-2"
                  style={{ transform: [{ scale: pulseAnim }] }}
                />
              )}
              <Text
                className="text-white/80 text-sm"
                style={{ fontFamily: 'DMSans_500Medium' }}
              >
                {word}
              </Text>
            </View>
          ))}
        </View>

        {/* CTAs */}
        <View className="w-full gap-3">
          <Button
            title="Get Started"
            variant="lime"
            onPress={() => router.push('/(auth)/signup')}
          />
          <Button
            title="I already have an account"
            variant="ghost"
            onPress={() => router.push('/(auth)/login')}
            style={{ borderWidth: 0 }}
          />
        </View>
      </View>

      <Text
        className="text-white/30 text-xs text-center pb-4"
        style={{ fontFamily: 'DMSans' }}
      >
        Dubai, UAE {'\u00B7'} 2026
      </Text>
    </SafeAreaView>
  );
}
