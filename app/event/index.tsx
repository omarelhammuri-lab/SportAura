import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { Header } from '@/components/shared/Header';
import { supabase } from '@/lib/supabase';
import type { Event as SportEvent, EventStatus } from '@/types';

const statusBadge: Record<EventStatus, { label: string; variant: 'lime' | 'amber' | 'coral' | 'muted' | 'forest' }> = {
  draft: { label: 'Draft', variant: 'muted' },
  open: { label: 'Open', variant: 'lime' },
  full: { label: 'Full', variant: 'amber' },
  completed: { label: 'Completed', variant: 'muted' },
  cancelled: { label: 'Cancelled', variant: 'coral' },
};

export default function EventsScreen() {
  const router = useRouter();
  const [events, setEvents] = useState<SportEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    const { data } = await supabase
      .from('events')
      .select('*')
      .neq('status', 'draft')
      .order('event_date');
    setEvents((data as SportEvent[]) ?? []);
    setLoading(false);
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top']}>
      <Header title="Events" showBack />

      {events.length === 0 ? (
        <EmptyState
          icon="trophy-outline"
          title="No events yet"
          description="Sportaura events will be listed here. Stay tuned!"
        />
      ) : (
        <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onPress={() => router.push(`/event/${event.id}`)}
            />
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function EventCard({ event, onPress }: { event: SportEvent; onPress: () => void }) {
  const badge = statusBadge[event.status];
  const dateDisplay = new Date(event.event_date + 'T00:00:00').toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      className="bg-white rounded-2xl overflow-hidden mb-4"
      style={{
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
      }}
    >
      {event.image_url ? (
        <Image source={{ uri: event.image_url }} className="w-full h-40" />
      ) : (
        <View className="w-full h-40 bg-forest-dark items-center justify-center">
          <Ionicons name="trophy" size={40} color={colors.lime} />
        </View>
      )}

      <View className="p-4">
        <View className="flex-row items-center justify-between mb-1">
          <Text
            className="text-black text-lg flex-1"
            style={{ fontFamily: 'DMSans_600SemiBold' }}
          >
            {event.name}
          </Text>
          <Badge label={badge.label} variant={badge.variant} />
        </View>

        <Text className="text-muted text-sm mb-2" style={{ fontFamily: 'DMSans' }}>
          {dateDisplay} {'\u00B7'} AED {event.entry_fee}
        </Text>

        {/* Spots bar */}
        <View className="flex-row items-center gap-2">
          <View className="flex-1 h-2 bg-sand rounded-full overflow-hidden">
            <View className="h-full bg-lime rounded-full" style={{ width: '25%' }} />
          </View>
          <Text className="text-muted text-xs" style={{ fontFamily: 'DMSans' }}>
            {event.max_players} spots
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
