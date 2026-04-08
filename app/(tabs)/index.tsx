import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { HeroBanner } from '@/components/home/HeroBanner';
import { VenueCard } from '@/components/home/VenueCard';
import { useVenues } from '@/hooks/useVenues';
import { useMyBookings } from '@/hooks/useBooking';
import { useProfile } from '@/hooks/useProfile';
import { supabase } from '@/lib/supabase';
import type { Event as SportEvent } from '@/types';

export default function HomeScreen() {
  const router = useRouter();
  const { venues, loading: venuesLoading } = useVenues();
  const { bookings, fetchBookings } = useMyBookings();
  const { profile } = useProfile();
  const [nextEvent, setNextEvent] = useState<SportEvent | null>(null);

  useEffect(() => {
    fetchBookings();
    fetchNextEvent();
  }, []);

  const fetchNextEvent = async () => {
    const { data } = await supabase
      .from('events')
      .select('*')
      .in('status', ['open', 'full'])
      .gte('event_date', new Date().toISOString().split('T')[0])
      .order('event_date')
      .limit(1)
      .single();
    if (data) setNextEvent(data as SportEvent);
  };

  const upcomingBooking = bookings.find(
    (b) => b.status === 'confirmed' && b.booking_date >= new Date().toISOString().split('T')[0]
  );

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 pt-2 pb-4">
          <View className="flex-row items-center">
            <Text
              className="text-forest text-xl"
              style={{ fontFamily: 'BarlowCondensed_700Bold' }}
            >
              SPORT
            </Text>
            <Text
              className="text-forest-mid text-xl"
              style={{ fontFamily: 'BarlowCondensed_700Bold', fontWeight: '300' }}
            >
              AURA
            </Text>
          </View>
          <TouchableOpacity className="p-1">
            <Ionicons name="notifications-outline" size={24} color={colors.forest} />
          </TouchableOpacity>
        </View>

        {/* Greeting */}
        {profile && (
          <View className="px-4 mb-4">
            <Text className="text-muted text-sm" style={{ fontFamily: 'DMSans' }}>
              Welcome back,
            </Text>
            <Text
              className="text-black text-xl"
              style={{ fontFamily: 'DMSans_600SemiBold' }}
            >
              {profile.full_name.split(' ')[0]}
            </Text>
          </View>
        )}

        {/* Hero Banner — Next Event */}
        {nextEvent && (
          <HeroBanner
            event={nextEvent}
            onPress={() => router.push(`/event/${nextEvent.id}`)}
          />
        )}

        {/* Your Next Match */}
        {upcomingBooking && (
          <View className="px-4 mb-6">
            <Text
              className="text-black text-lg mb-3"
              style={{ fontFamily: 'DMSans_600SemiBold' }}
            >
              Your Next Match
            </Text>
            <Card>
              <View className="flex-row items-center justify-between">
                <View>
                  <Text
                    className="text-black text-base"
                    style={{ fontFamily: 'DMSans_600SemiBold' }}
                  >
                    {upcomingBooking.court.venue.name}
                  </Text>
                  <Text className="text-muted text-sm" style={{ fontFamily: 'DMSans' }}>
                    {upcomingBooking.court.name} {'\u00B7'}{' '}
                    {formatDate(upcomingBooking.booking_date)}
                  </Text>
                  <Text className="text-forest text-sm mt-1" style={{ fontFamily: 'DMSans_500Medium' }}>
                    {formatTime(upcomingBooking.start_time)}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => router.push(`/checkin/${upcomingBooking.id}`)}
                  className="bg-forest rounded-xl px-4 py-2"
                >
                  <Text className="text-white text-sm" style={{ fontFamily: 'DMSans_600SemiBold' }}>
                    View QR
                  </Text>
                </TouchableOpacity>
              </View>
            </Card>
          </View>
        )}

        {/* Book a Court */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between px-4 mb-3">
            <Text
              className="text-black text-lg"
              style={{ fontFamily: 'DMSans_600SemiBold' }}
            >
              Book a Court
            </Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/book')}>
              <Text className="text-forest text-sm" style={{ fontFamily: 'DMSans_500Medium' }}>
                See All
              </Text>
            </TouchableOpacity>
          </View>

          {venuesLoading ? (
            <LoadingSpinner />
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16 }}
            >
              {venues.map((venue) => (
                <VenueCard
                  key={venue.id}
                  venue={venue}
                  hasHighlightCourts
                  priceFrom={200}
                  onPress={() => router.push(`/booking/${venue.id}`)}
                />
              ))}
            </ScrollView>
          )}
        </View>

        {/* Your Highlights — Coming Soon */}
        <View className="mx-4 mb-8">
          <View className="flex-row items-center justify-between mb-3">
            <Text
              className="text-black text-lg"
              style={{ fontFamily: 'DMSans_600SemiBold' }}
            >
              Your Highlights
            </Text>
            <Badge label="Coming Soon" variant="muted" />
          </View>
          <Card variant="cream">
            <View className="items-center py-4">
              <Ionicons name="videocam-outline" size={32} color={colors.muted} />
              <Text className="text-muted text-sm mt-2 text-center" style={{ fontFamily: 'DMSans' }}>
                Your highlight reels will appear here{'\n'}after playing on a Highlight Court.
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

function formatTime(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}
