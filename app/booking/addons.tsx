import React from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/theme/colors';
import { Button } from '@/components/ui/Button';
import { Header } from '@/components/shared/Header';
import { ScreenWrapper } from '@/components/shared/ScreenWrapper';
import { AddOnCard } from '@/components/booking/AddOnCard';
import { useBookingStore } from '@/store/bookingStore';
import { PRICING } from '@/constants';

export default function AddonsScreen() {
  const router = useRouter();
  const {
    highlightPack,
    fairPlayAddon,
    totalAmount,
    toggleHighlight,
    toggleFairPlay,
  } = useBookingStore();

  return (
    <ScreenWrapper>
      <Header title="Enhance Your Game" />

      <View className="px-4">
        <Text
          className="text-black text-2xl mb-1"
          style={{ fontFamily: 'BarlowCondensed_700Bold' }}
        >
          Add-Ons
        </Text>
        <Text className="text-muted text-sm mb-6" style={{ fontFamily: 'DMSans' }}>
          Elevate your experience with premium add-ons
        </Text>

        {/* Highlight Pack — Primary upsell */}
        <AddOnCard
          icon={'\uD83C\uDFAC'}
          title="Highlight Pack"
          subtitle="Your best moments, delivered within 24 hours"
          bullets={[
            'Personal highlight reel (60\u201390 sec)',
            'Team reel',
            '3\u20135 professional photos',
            'Shareable link + Instagram-ready format',
          ]}
          price={PRICING.HIGHLIGHT_PACK}
          enabled={highlightPack}
          onToggle={toggleHighlight}
          variant="dark"
        />

        {/* Fair-Play Replay */}
        <AddOnCard
          icon={'\u26A1'}
          title="Fair-Play Instant Replay"
          subtitle="Settle line calls instantly. Trigger a replay on demand."
          price={PRICING.FAIRPLAY_ADDON}
          enabled={fairPlayAddon}
          onToggle={toggleFairPlay}
          variant="light"
        />

        {/* Coach Analysis — Coming soon */}
        <AddOnCard
          icon={'\uD83C\uDFC6'}
          title="Coach Analysis"
          subtitle="Certified coach reviews your game and provides feedback"
          price={49}
          enabled={false}
          onToggle={() => {}}
          variant="disabled"
          disabledMessage="Available at Sportaura events"
        />
      </View>

      {/* Bottom CTA */}
      <View className="px-4 py-4 mt-4 border-t border-border bg-white">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-muted text-sm" style={{ fontFamily: 'DMSans' }}>
            Total
          </Text>
          <Text
            className="text-lime text-2xl"
            style={{ fontFamily: 'BarlowCondensed_700Bold' }}
          >
            AED {totalAmount}
          </Text>
        </View>
        <Button title="Continue to Checkout" onPress={() => router.push('/booking/checkout')} />
      </View>
    </ScreenWrapper>
  );
}
