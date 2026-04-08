import React from 'react';
import { View, Text, TouchableOpacity, Alert, ScrollView, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Badge } from '@/components/ui/Badge';
import { Divider } from '@/components/ui/Divider';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { APP_CONFIG } from '@/constants';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, initials } = useProfile();
  const { signOut, isAuthenticated } = useAuth();

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/welcome');
        },
      },
    ]);
  };

  if (!isAuthenticated || !profile) {
    return (
      <SafeAreaView className="flex-1 bg-cream items-center justify-center" edges={['top']}>
        <Text className="text-muted text-base mb-4" style={{ fontFamily: 'DMSans' }}>
          Sign in to view your profile
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/(auth)/login')}
          className="bg-forest rounded-xl px-6 py-3"
        >
          <Text className="text-white text-base" style={{ fontFamily: 'DMSans_600SemiBold' }}>
            Sign In
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const menuItems = [
    {
      icon: 'receipt-outline' as const,
      label: 'My Bookings',
      onPress: () => router.push('/(tabs)/my-bookings'),
    },
    {
      icon: 'videocam-outline' as const,
      label: 'My Highlights',
      onPress: () => router.push('/(tabs)/highlights'),
    },
    {
      icon: 'notifications-outline' as const,
      label: 'Notifications',
      onPress: () => Alert.alert('Coming soon', 'Notification settings will be available soon.'),
    },
    {
      icon: 'help-circle-outline' as const,
      label: 'Help & Support',
      onPress: () => Linking.openURL(`mailto:${APP_CONFIG.SUPPORT}`),
    },
    {
      icon: 'shield-outline' as const,
      label: 'Privacy Policy',
      onPress: () => Linking.openURL(APP_CONFIG.WEBSITE),
    },
    {
      icon: 'document-text-outline' as const,
      label: 'Terms of Service',
      onPress: () => Linking.openURL(APP_CONFIG.WEBSITE),
    },
  ];

  const skillLabel = profile.skill_level
    ? profile.skill_level.charAt(0).toUpperCase() + profile.skill_level.slice(1)
    : null;

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="items-center pt-6 pb-4">
          {/* Avatar */}
          <View className="w-20 h-20 rounded-full bg-forest items-center justify-center mb-3">
            <Text
              className="text-white text-2xl"
              style={{ fontFamily: 'BarlowCondensed_700Bold' }}
            >
              {initials}
            </Text>
          </View>

          <Text
            className="text-black text-xl"
            style={{ fontFamily: 'DMSans_600SemiBold' }}
          >
            {profile.full_name}
          </Text>

          <View className="flex-row items-center gap-2 mt-2">
            {skillLabel && <Badge label={skillLabel} variant="lime" />}
            <Text className="text-muted text-xs" style={{ fontFamily: 'DMSans' }}>
              Member since {new Date(profile.created_at).getFullYear()}
            </Text>
          </View>
        </View>

        {/* Stats — stubbed */}
        <View className="flex-row justify-around bg-white rounded-2xl mx-4 py-4 mb-4">
          {[
            { label: 'Matches', value: '0' },
            { label: 'Events', value: '0' },
            { label: 'Courts', value: '0' },
          ].map((s) => (
            <View key={s.label} className="items-center">
              <Text
                className="text-forest text-2xl"
                style={{ fontFamily: 'BarlowCondensed_700Bold' }}
              >
                {s.value}
              </Text>
              <Text className="text-muted text-xs" style={{ fontFamily: 'DMSans' }}>
                {s.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Menu */}
        <View className="bg-white rounded-2xl mx-4 mb-4">
          {menuItems.map((item, i) => (
            <React.Fragment key={item.label}>
              <TouchableOpacity
                onPress={item.onPress}
                className="flex-row items-center px-4 py-3.5"
              >
                <Ionicons name={item.icon} size={22} color={colors.slate} />
                <Text
                  className="flex-1 text-black text-base ml-3"
                  style={{ fontFamily: 'DMSans' }}
                >
                  {item.label}
                </Text>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </TouchableOpacity>
              {i < menuItems.length - 1 && <Divider className="mx-4 my-0" />}
            </React.Fragment>
          ))}
        </View>

        {/* Sign Out */}
        <TouchableOpacity
          onPress={handleSignOut}
          className="flex-row items-center justify-center mx-4 py-3 mb-4"
        >
          <Ionicons name="log-out-outline" size={20} color={colors.coral} />
          <Text
            className="text-coral text-base ml-2"
            style={{ fontFamily: 'DMSans_600SemiBold' }}
          >
            Sign Out
          </Text>
        </TouchableOpacity>

        {/* Version */}
        <Text
          className="text-muted text-xs text-center pb-8"
          style={{ fontFamily: 'DMSans' }}
        >
          Sportaura v1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
