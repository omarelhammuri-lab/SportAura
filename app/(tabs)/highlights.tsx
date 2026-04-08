import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function HighlightsScreen() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleNotify = () => {
    if (!email.includes('@')) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }
    // In production, save to Supabase
    setSubmitted(true);
  };

  return (
    <SafeAreaView className="flex-1 bg-forest-dark" edges={['top']}>
      <View className="flex-1 items-center justify-center px-8">
        <View className="bg-white/10 rounded-full p-6 mb-6">
          <Ionicons name="videocam" size={48} color={colors.lime} />
        </View>

        <Text
          className="text-white text-3xl text-center mb-3"
          style={{ fontFamily: 'BarlowCondensed_700Bold' }}
        >
          Your highlights are coming.
        </Text>

        <Text
          className="text-white/60 text-base text-center mb-8 leading-6"
          style={{ fontFamily: 'DMSans' }}
        >
          Highlight Reels, Progress Cards, and Player Rankings launch with
          Highlight Courts in Q3 2026.
        </Text>

        {submitted ? (
          <View className="bg-lime/20 rounded-xl px-6 py-4 items-center">
            <Ionicons name="checkmark-circle" size={32} color={colors.lime} />
            <Text
              className="text-lime text-base mt-2"
              style={{ fontFamily: 'DMSans_600SemiBold' }}
            >
              You're on the list!
            </Text>
            <Text className="text-white/50 text-sm mt-1" style={{ fontFamily: 'DMSans' }}>
              We'll notify you when highlights go live.
            </Text>
          </View>
        ) : (
          <View className="w-full gap-3">
            <Input
              placeholder="your@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <Button
              title="Notify me when it's live"
              variant="lime"
              onPress={handleNotify}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
