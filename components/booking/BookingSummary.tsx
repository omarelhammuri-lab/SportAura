import React from 'react';
import { View, Text } from 'react-native';
import { Divider } from '@/components/ui/Divider';
import { useBookingStore } from '@/store/bookingStore';
import { PRICING } from '@/constants';

interface BookingSummaryProps {
  courtName: string;
  venueName: string;
  dateDisplay: string;
  timeDisplay: string;
}

export function BookingSummary({
  courtName,
  venueName,
  dateDisplay,
  timeDisplay,
}: BookingSummaryProps) {
  const {
    selectedDuration,
    playerCount,
    highlightPack,
    fairPlayAddon,
    baseAmount,
    highlightAmount,
    fairPlayAmount,
    vatAmount,
    totalAmount,
  } = useBookingStore();

  return (
    <View className="bg-white rounded-2xl p-5">
      <Text
        className="text-black text-lg mb-3"
        style={{ fontFamily: 'DMSans_600SemiBold' }}
      >
        Order Summary
      </Text>

      <SummaryRow label={courtName} sublabel={venueName} />
      <SummaryRow label="Date" value={dateDisplay} />
      <SummaryRow label="Time" value={`${timeDisplay} (${selectedDuration}hr)`} />
      <SummaryRow label="Players" value={String(playerCount)} />

      <Divider />

      <SummaryRow label="Court booking" value={`AED ${baseAmount}`} />
      {highlightPack && (
        <SummaryRow label="Highlight Pack" value={`AED ${highlightAmount}`} />
      )}
      {fairPlayAddon && (
        <SummaryRow label="Fair-Play Replay" value={`AED ${fairPlayAmount}`} />
      )}
      <SummaryRow label={`VAT (${PRICING.VAT_RATE * 100}%)`} value={`AED ${vatAmount}`} />

      <Divider />

      <View className="flex-row items-center justify-between">
        <Text
          className="text-black text-base"
          style={{ fontFamily: 'DMSans_600SemiBold' }}
        >
          Total
        </Text>
        <Text
          className="text-lime text-2xl"
          style={{ fontFamily: 'BarlowCondensed_700Bold' }}
        >
          AED {totalAmount}
        </Text>
      </View>
    </View>
  );
}

function SummaryRow({
  label,
  sublabel,
  value,
}: {
  label: string;
  sublabel?: string;
  value?: string;
}) {
  return (
    <View className="flex-row items-start justify-between mb-2">
      <View className="flex-1">
        <Text className="text-slate text-sm" style={{ fontFamily: 'DMSans' }}>
          {label}
        </Text>
        {sublabel && (
          <Text className="text-muted text-xs" style={{ fontFamily: 'DMSans' }}>
            {sublabel}
          </Text>
        )}
      </View>
      {value && (
        <Text
          className="text-black text-sm"
          style={{ fontFamily: 'DMSans_500Medium' }}
        >
          {value}
        </Text>
      )}
    </View>
  );
}
