import React from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { CourtCard } from '@/components/booking/CourtCard';
import { Header } from '@/components/shared/Header';
import { ScreenWrapper } from '@/components/shared/ScreenWrapper';
import { useVenueDetail } from '@/hooks/useVenues';
import { useBookingStore } from '@/store/bookingStore';

export default function VenueDetailScreen() {
  const { venueId } = useLocalSearchParams<{ venueId: string }>();
  const router = useRouter();
  const { venue, loading } = useVenueDetail(venueId!);
  const { selectedCourtId, setVenue, setCourt } = useBookingStore();

  if (loading || !venue) return <LoadingSpinner fullScreen />;

  const handleSelectCourt = (courtId: string, hourlyRate: number) => {
    setVenue(venue.id);
    setCourt(courtId, hourlyRate);
    router.push('/booking/timeslot');
  };

  return (
    <ScreenWrapper>
      <Header title={venue.name} />

      {/* Hero Image */}
      {venue.image_url ? (
        <Image source={{ uri: venue.image_url }} className="w-full h-48" />
      ) : (
        <View className="w-full h-48 bg-sand items-center justify-center">
          <Ionicons name="tennisball-outline" size={48} color={colors.muted} />
        </View>
      )}

      <View className="px-4 pt-4">
        {/* Venue Info */}
        <Text
          className="text-black text-2xl mb-1"
          style={{ fontFamily: 'BarlowCondensed_700Bold' }}
        >
          {venue.name}
        </Text>

        <TouchableOpacity
          onPress={() => venue.maps_url && Linking.openURL(venue.maps_url)}
          className="flex-row items-center mb-1"
        >
          <Ionicons name="location-outline" size={16} color={colors.forest} />
          <Text className="text-forest text-sm ml-1 underline" style={{ fontFamily: 'DMSans' }}>
            {venue.address}
          </Text>
        </TouchableOpacity>

        {venue.phone && (
          <TouchableOpacity
            onPress={() => Linking.openURL(`tel:${venue.phone}`)}
            className="flex-row items-center mb-4"
          >
            <Ionicons name="call-outline" size={16} color={colors.muted} />
            <Text className="text-muted text-sm ml-1" style={{ fontFamily: 'DMSans' }}>
              {venue.phone}
            </Text>
          </TouchableOpacity>
        )}

        {/* Courts */}
        <Text
          className="text-black text-lg mb-3"
          style={{ fontFamily: 'DMSans_600SemiBold' }}
        >
          Select a Court
        </Text>

        {venue.courts.map((court) => (
          <CourtCard
            key={court.id}
            court={court}
            selected={selectedCourtId === court.id}
            onSelect={() => handleSelectCourt(court.id, court.hourly_rate)}
          />
        ))}
      </View>
    </ScreenWrapper>
  );
}
