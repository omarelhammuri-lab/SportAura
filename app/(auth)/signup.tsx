import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import type { SkillLevel } from '@/types';

const SKILL_LEVELS: { label: string; value: SkillLevel }[] = [
  { label: 'Beginner', value: 'beginner' },
  { label: 'Intermediate', value: 'intermediate' },
  { label: 'Advanced', value: 'advanced' },
];

export default function SignupScreen() {
  const router = useRouter();
  const { signUpWithEmail, updateProfile } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [skillLevel, setSkillLevel] = useState<SkillLevel>('beginner');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Missing info', 'Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    const { error } = await signUpWithEmail(email, password, fullName);
    if (error) {
      Alert.alert('Error', error.message);
      setLoading(false);
      return;
    }

    // Update profile with skill level
    await updateProfile({ skill_level: skillLevel });
    setLoading(false);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          className="flex-1 px-6 pt-4"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back button */}
          <TouchableOpacity onPress={() => router.back()} className="mb-6">
            <Ionicons name="arrow-back" size={24} color={colors.black} />
          </TouchableOpacity>

          <Text
            className="text-black text-3xl mb-2"
            style={{ fontFamily: 'BarlowCondensed_700Bold' }}
          >
            Create your account
          </Text>
          <Text className="text-muted text-base mb-8" style={{ fontFamily: 'DMSans' }}>
            Join the Sportaura community
          </Text>

          <View className="gap-4">
            <Input
              label="Full Name"
              placeholder="Omar El-Hammuri"
              autoCapitalize="words"
              value={fullName}
              onChangeText={setFullName}
            />
            <Input
              label="Email"
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <Input
              label="Password"
              placeholder="Min. 6 characters"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {/* Skill Level */}
            <View>
              <Text
                className="text-slate text-sm mb-2"
                style={{ fontFamily: 'DMSans_500Medium' }}
              >
                Skill Level
              </Text>
              <View className="flex-row gap-2">
                {SKILL_LEVELS.map((level) => (
                  <TouchableOpacity
                    key={level.value}
                    onPress={() => setSkillLevel(level.value)}
                    className={`flex-1 py-3 rounded-xl items-center border ${
                      skillLevel === level.value
                        ? 'bg-forest border-forest'
                        : 'bg-white border-border'
                    }`}
                  >
                    <Text
                      className={`text-sm ${
                        skillLevel === level.value ? 'text-white' : 'text-slate'
                      }`}
                      style={{ fontFamily: 'DMSans_500Medium' }}
                    >
                      {level.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <Button
              title="Create Account"
              variant="lime"
              onPress={handleSignup}
              loading={loading}
            />
          </View>

          <TouchableOpacity
            onPress={() => router.push('/(auth)/login')}
            className="mt-6 mb-8 items-center"
          >
            <Text className="text-muted text-sm" style={{ fontFamily: 'DMSans' }}>
              Already have an account?{' '}
              <Text className="text-forest" style={{ fontFamily: 'DMSans_600SemiBold' }}>
                Sign In
              </Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
