import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Divider } from '@/components/ui/Divider';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Header } from '@/components/shared/Header';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import type { Event as SportEvent } from '@/types';

export default function EventDetailScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const router = useRouter();
  const session = useAuthStore((s) => s.session);

  const [event, setEvent] = useState<SportEvent | null>(null);
  const [registrationCount, setRegistrationCount] = useState(0);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, []);

  const fetchEvent = async () => {
    const { data: eventData } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .single();

    if (eventData) {
      setEvent(eventData as SportEvent);

      const { count } = await supabase
        .from('event_registrations')
        .select('*', { count: 'exact', head: true })
        .eq('event_id', eventId);
      setRegistrationCount(count ?? 0);

      if (session?.user) {
        const { data: reg } = await supabase
          .from('event_registrations')
          .select('id')
          .eq('event_id', eventId)
          .eq('user_id', session.user.id)
          .maybeSingle();
        setIsRegistered(!!reg);
      }
    }
    setLoading(false);
  };

  const handleRegister = async () => {
    if (!session?.user) {
      Alert.alert('Sign in required', 'Please sign in to register for events.');
      router.push('/(auth)/login');
      return;
    }

    setRegistering(true);
    const { error } = await supabase.from('event_registrations').insert({
      event_id: eventId,
      user_id: session.user.id,
      amount_paid: event?.entry_fee,
      payment_status: 'paid', // Demo mode
      waiver_signed: true,
    });

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsRegistered(true);
      setRegistrationCount((c) => c + 1);
    }
    setRegistering(false);
  };

  if (loading || !event) return <LoadingSpinner fullScreen />;

  const spotsRemaining = event.max_players - registrationCount;
  const dateDisplay = new Date(event.event_date + 'T00:00:00').toLocaleDateString(
    'en-GB',
    { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
  );

  const includes = [
    'Personal highlight reel (60\u201390 sec)',
    'Team reel',
    '3\u20135 professional photos',
    'Certified coach analysis',
    'Shareable links + Instagram-ready format',
  ];

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top']}>
      <Header title="" showBack />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View className="bg-forest-dark mx-4 rounded-2xl p-6 mb-4">
          <View className="flex-row items-center mb-2">
            <Ionicons name="trophy" size={18} color={colors.lime} />
            <Text
              className="text-lime text-xs ml-1 uppercase tracking-wider"
              style={{ fontFamily: 'DMSans_600SemiBold' }}
            >
              Sportaura Event
            </Text>
          </View>
          <Text
            className="text-white text-3xl mb-1"
            style={{ fontFamily: 'BarlowCondensed_700Bold' }}
          >
            {event.name}
          </Text>
          <Text className="text-white/70 text-sm" style={{ fontFamily: 'DMSans' }}>
            {dateDisplay}
          </Text>
        </View>

        <View className="px-4">
          {/* Details */}
          <View className="bg-white rounded-2xl p-4 mb-4">
            <DetailRow icon="calendar-outline" label="Date" value={dateDisplay} />
            <DetailRow
              icon="time-outline"
              label="Time"
              value={`${formatTime(event.start_time)} - ${formatTime(event.end_time)}`}
            />
            <DetailRow icon="cash-outline" label="Entry Fee" value={`AED ${event.entry_fee}`} />
            {event.format && (
              <DetailRow icon="people-outline" label="Format" value={event.format} />
            )}
          </View>

          {/* Description */}
          {event.description && (
            <View className="mb-4">
              <Text
                className="text-black text-base mb-2"
                style={{ fontFamily: 'DMSans_600SemiBold' }}
              >
                About
              </Text>
              <Text className="text-slate text-sm leading-5" style={{ fontFamily: 'DMSans' }}>
                {event.description}
              </Text>
            </View>
          )}

          {/* What's included */}
          <View className="bg-white rounded-2xl p-4 mb-4">
            <Text
              className="text-black text-base mb-3"
              style={{ fontFamily: 'DMSans_600SemiBold' }}
            >
              What's Included
            </Text>
            {includes.map((item) => (
              <View key={item} className="flex-row items-start mb-2">
                <Ionicons name="checkmark-circle" size={18} color={colors.lime} />
                <Text
                  className="text-slate text-sm ml-2 flex-1"
                  style={{ fontFamily: 'DMSans' }}
                >
                  {item}
                </Text>
              </View>
            ))}
          </View>

          {/* Spots */}
          <View className="bg-white rounded-2xl p-4 mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text
                className="text-black text-base"
                style={{ fontFamily: 'DMSans_600SemiBold' }}
              >
                Spots
              </Text>
              <Text
                className="text-forest text-lg"
                style={{ fontFamily: 'BarlowCondensed_700Bold' }}
              >
                {spotsRemaining} of {event.max_players} remaining
              </Text>
            </View>
            <View className="h-3 bg-sand rounded-full overflow-hidden">
              <View
                className="h-full bg-lime rounded-full"
                style={{
                  width: `${(registrationCount / event.max_players) * 100}%`,
                }}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Register CTA */}
      <View className="px-4 py-4 border-t border-border bg-white">
        {isRegistered ? (
          <View className="bg-lime-pale rounded-xl py-4 items-center">
            <Ionicons name="checkmark-circle" size={24} color={colors.forest} />
            <Text
              className="text-forest text-base mt-1"
              style={{ fontFamily: 'DMSans_600SemiBold' }}
            >
              You're registered!
            </Text>
          </View>
        ) : (
          <Button
            title={`Register \u00B7 AED ${event.entry_fee}`}
            variant="lime"
            onPress={handleRegister}
            loading={registering}
            disabled={spotsRemaining <= 0}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View className="flex-row items-center mb-3">
      <Ionicons name={icon} size={18} color={colors.muted} />
      <Text className="text-muted text-sm ml-2 w-16" style={{ fontFamily: 'DMSans' }}>
        {label}
      </Text>
      <Text
        className="text-black text-sm flex-1"
        style={{ fontFamily: 'DMSans_500Medium' }}
      >
        {value}
      </Text>
    </View>
  );
}

function formatTime(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}
