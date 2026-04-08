import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Badge } from '@/components/ui/Badge';
import type { Venue } from '@/types';

interface VenueCardProps {
  venue: Venue;
  hasHighlightCourts?: boolean;
  priceFrom?: number;
  onPress: () => void;
}

export function VenueCard({
  venue,
  hasHighlightCourts = false,
  priceFrom,
  onPress,
}: VenueCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      className={`bg-white rounded-2xl overflow-hidden w-64 mr-4 ${
        hasHighlightCourts ? 'border-l-4 border-l-lime' : ''
      }`}
      style={{
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
      }}
    >
      {venue.image_url ? (
        <Image source={{ uri: venue.image_url }} className="w-full h-32" />
      ) : (
        <View className="w-full h-32 bg-sand items-center justify-center">
          <Ionicons name="tennisball-outline" size={32} color={colors.muted} />
        </View>
      )}

      <View className="p-3">
        <Text
          className="text-black text-base mb-1"
          style={{ fontFamily: 'DMSans_600SemiBold' }}
          numberOfLines={1}
        >
          {venue.name}
        </Text>
        <View className="flex-row items-center mb-2">
          <Ionicons name="location-outline" size={14} color={colors.muted} />
          <Text className="text-muted text-xs ml-1" style={{ fontFamily: 'DMSans' }} numberOfLines={1}>
            {venue.address}
          </Text>
        </View>
        <View className="flex-row items-center justify-between">
          {priceFrom != null && (
            <Text className="text-forest text-sm" style={{ fontFamily: 'DMSans_600SemiBold' }}>
              From AED {priceFrom}/hr
            </Text>
          )}
          {hasHighlightCourts && <Badge label="Highlight Courts" variant="lime" />}
        </View>
      </View>
    </TouchableOpacity>
  );
}
