import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';

type Mode = 'phone' | 'email';

export default function LoginScreen() {
  const router = useRouter();
  const { signInWithOtp, verifyOtp, signInWithEmail } = useAuth();

  const [mode, setMode] = useState<Mode>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePhoneLogin = async () => {
    setLoading(true);
    if (!otpSent) {
      const fullPhone = phone.startsWith('+') ? phone : `+971${phone}`;
      const { error } = await signInWithOtp(fullPhone);
      if (error) Alert.alert('Error', error.message);
      else setOtpSent(true);
    } else {
      const fullPhone = phone.startsWith('+') ? phone : `+971${phone}`;
      const { error } = await verifyOtp(fullPhone, otp);
      if (error) Alert.alert('Error', error.message);
      else router.replace('/(tabs)');
    }
    setLoading(false);
  };

  const handleEmailLogin = async () => {
    setLoading(true);
    const { error } = await signInWithEmail(email, password);
    if (error) Alert.alert('Error', error.message);
    else router.replace('/(tabs)');
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="flex-1 px-6 pt-4">
          {/* Back button */}
          <TouchableOpacity onPress={() => router.back()} className="mb-6">
            <Ionicons name="arrow-back" size={24} color={colors.black} />
          </TouchableOpacity>

          <Text
            className="text-black text-3xl mb-2"
            style={{ fontFamily: 'BarlowCondensed_700Bold' }}
          >
            Welcome back
          </Text>
          <Text className="text-muted text-base mb-8" style={{ fontFamily: 'DMSans' }}>
            Sign in to your Sportaura account
          </Text>

          {/* Mode toggle */}
          <View className="flex-row bg-sand rounded-xl p-1 mb-6">
            {(['phone', 'email'] as Mode[]).map((m) => (
              <TouchableOpacity
                key={m}
                onPress={() => { setMode(m); setOtpSent(false); }}
                className={`flex-1 py-2 rounded-lg items-center ${
                  mode === m ? 'bg-white' : ''
                }`}
              >
                <Text
                  className={`text-sm ${mode === m ? 'text-forest' : 'text-muted'}`}
                  style={{ fontFamily: 'DMSans_500Medium' }}
                >
                  {m === 'phone' ? 'Phone' : 'Email'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {mode === 'phone' ? (
            <View className="gap-4">
              <Input
                label="Phone Number"
                prefix="+971"
                placeholder="55 332 1137"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
              {otpSent && (
                <Input
                  label="Verification Code"
                  placeholder="Enter 6-digit code"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={setOtp}
                />
              )}
              <Button
                title={otpSent ? 'Verify & Sign In' : 'Send Code'}
                onPress={handlePhoneLogin}
                loading={loading}
              />
            </View>
          ) : (
            <View className="gap-4">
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
                placeholder="Your password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              <Button
                title="Sign In"
                onPress={handleEmailLogin}
                loading={loading}
              />
            </View>
          )}

          <TouchableOpacity
            onPress={() => router.push('/(auth)/signup')}
            className="mt-6 items-center"
          >
            <Text className="text-muted text-sm" style={{ fontFamily: 'DMSans' }}>
              Don't have an account?{' '}
              <Text className="text-forest" style={{ fontFamily: 'DMSans_600SemiBold' }}>
                Sign Up
              </Text>
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
