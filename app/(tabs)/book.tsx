import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useVenues } from '@/hooks/useVenues';
import type { Venue } from '@/types';

type Filter = 'all' | 'indoor' | 'outdoor' | 'highlight';

export default function BookScreen() {
  const router = useRouter();
  const { venues, loading } = useVenues();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const filteredVenues = venues.filter((v) => {
    if (search && !v.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'indoor', label: 'Indoor' },
    { key: 'outdoor', label: 'Outdoor' },
    { key: 'highlight', label: 'Highlight Courts' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top']}>
      <View className="px-4 pt-2 pb-3">
        <Text
          className="text-black text-2xl mb-4"
          style={{ fontFamily: 'BarlowCondensed_700Bold' }}
        >
          Book a Court
        </Text>

        {/* Search */}
        <View className="flex-row items-center bg-white border border-border rounded-xl px-3 py-2.5 mb-3">
          <Ionicons name="search-outline" size={20} color={colors.muted} />
          <TextInput
            className="flex-1 ml-2 text-base text-black"
            style={{ fontFamily: 'DMSans' }}
            placeholder="Search venues..."
            placeholderTextColor={colors.muted}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Filter chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {filters.map((f) => (
            <TouchableOpacity
              key={f.key}
              onPress={() => setFilter(f.key)}
              className={`rounded-full px-4 py-2 mr-2 ${
                filter === f.key ? 'bg-forest' : 'bg-white border border-border'
              }`}
            >
              <Text
                className={`text-sm ${filter === f.key ? 'text-white' : 'text-slate'}`}
                style={{ fontFamily: 'DMSans_500Medium' }}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <LoadingSpinner fullScreen />
      ) : (
        <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
          {filteredVenues.map((venue) => (
            <VenueListCard
              key={venue.id}
              venue={venue}
              onPress={() => router.push(`/booking/${venue.id}`)}
            />
          ))}

          {filteredVenues.length === 0 && (
            <View className="items-center py-16">
              <Ionicons name="search-outline" size={40} color={colors.muted} />
              <Text className="text-muted text-base mt-3" style={{ fontFamily: 'DMSans' }}>
                No venues found
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function VenueListCard({ venue, onPress }: { venue: Venue; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      className="bg-white rounded-2xl p-4 mb-3 border-l-4 border-l-lime"
      style={{
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 1 },
        elevation: 1,
      }}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text
            className="text-black text-lg"
            style={{ fontFamily: 'DMSans_600SemiBold' }}
          >
            {venue.name}
          </Text>
          <View className="flex-row items-center mt-1">
            <Ionicons name="location-outline" size={14} color={colors.muted} />
            <Text className="text-muted text-sm ml-1" style={{ fontFamily: 'DMSans' }}>
              {venue.address}
            </Text>
          </View>
          <View className="flex-row items-center mt-2 gap-2">
            <Badge label="Highlight Courts" variant="lime" />
            <View className="flex-row items-center">
              <View className="w-2 h-2 rounded-full bg-lime mr-1" />
              <Text className="text-muted text-xs" style={{ fontFamily: 'DMSans' }}>
                Available
              </Text>
            </View>
          </View>
        </View>

        <View className="items-end">
          <Text
            className="text-forest text-xl"
            style={{ fontFamily: 'BarlowCondensed_700Bold' }}
          >
            AED 200
          </Text>
          <Text className="text-muted text-xs" style={{ fontFamily: 'DMSans' }}>
            /hr
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
