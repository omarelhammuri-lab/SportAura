import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { useMyBookings } from '@/hooks/useBooking';
import type { BookingWithDetails, BookingStatus } from '@/types';

type Tab = 'upcoming' | 'past';

const statusBadge: Record<BookingStatus, { label: string; variant: 'lime' | 'amber' | 'coral' | 'muted' }> = {
  pending: { label: 'Pending', variant: 'amber' },
  confirmed: { label: 'Confirmed', variant: 'lime' },
  cancelled: { label: 'Cancelled', variant: 'coral' },
  completed: { label: 'Completed', variant: 'muted' },
};

export default function MyBookingsScreen() {
  const router = useRouter();
  const { bookings, loading, fetchBookings } = useMyBookings();
  const [tab, setTab] = useState<Tab>('upcoming');

  useEffect(() => {
    fetchBookings();
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const filtered = bookings.filter((b) =>
    tab === 'upcoming' ? b.booking_date >= today : b.booking_date < today
  );

  const renderBooking = ({ item }: { item: BookingWithDetails }) => {
    const badge = statusBadge[item.status];
    return (
      <Card className="mb-3 mx-4">
        <View className="flex-row items-start justify-between">
          <View className="flex-1">
            <Text
              className="text-black text-base"
              style={{ fontFamily: 'DMSans_600SemiBold' }}
            >
              {item.court.venue.name}
            </Text>
            <Text className="text-muted text-sm" style={{ fontFamily: 'DMSans' }}>
              {item.court.name}
            </Text>
            <Text className="text-slate text-sm mt-1" style={{ fontFamily: 'DMSans_500Medium' }}>
              {formatDate(item.booking_date)}
            </Text>
            <Text className="text-forest text-sm" style={{ fontFamily: 'DMSans_500Medium' }}>
              {formatTime(item.start_time)} - {formatTime(item.end_time)}
            </Text>
            <View className="flex-row items-center mt-2 gap-2">
              <Badge label={badge.label} variant={badge.variant} />
              {item.highlight_pack && <Badge label="Highlight Pack" variant="lime" />}
            </View>
          </View>

          {tab === 'upcoming' && item.status === 'confirmed' && (
            <TouchableOpacity
              onPress={() => router.push(`/checkin/${item.id}`)}
              className="bg-forest rounded-xl px-4 py-2"
            >
              <Text className="text-white text-sm" style={{ fontFamily: 'DMSans_600SemiBold' }}>
                View QR
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top']}>
      <View className="px-4 pt-2 pb-3">
        <Text
          className="text-black text-2xl mb-4"
          style={{ fontFamily: 'BarlowCondensed_700Bold' }}
        >
          My Bookings
        </Text>

        {/* Tabs */}
        <View className="flex-row bg-sand rounded-xl p-1">
          {(['upcoming', 'past'] as Tab[]).map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg items-center ${
                tab === t ? 'bg-white' : ''
              }`}
            >
              <Text
                className={`text-sm capitalize ${tab === t ? 'text-forest' : 'text-muted'}`}
                style={{ fontFamily: 'DMSans_500Medium' }}
              >
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {loading ? (
        <LoadingSpinner fullScreen />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title={tab === 'upcoming' ? 'No upcoming bookings' : 'No past bookings'}
          description={
            tab === 'upcoming'
              ? 'Book your first court and start playing!'
              : 'Your completed bookings will appear here.'
          }
          actionLabel={tab === 'upcoming' ? 'Book a Court' : undefined}
          onAction={tab === 'upcoming' ? () => router.push('/(tabs)/book') : undefined}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderBooking}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </SafeAreaView>
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}
