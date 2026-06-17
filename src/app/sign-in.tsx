import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function SignInScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const handleAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please enter both email and password.');
      return;
    }
    setLoading(true);
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      router.replace('/(tabs)');
    } catch (error: any) {
      let message = error.message || 'Authentication failed.';
      if (message.includes('auth/invalid-credential')) message = 'Invalid email or password.';
      else if (message.includes('auth/email-already-in-use')) message = 'Email already registered. Try signing in.';
      else if (message.includes('auth/weak-password')) message = 'Password must be at least 6 characters.';
      else if (message.includes('auth/invalid-email')) message = 'Please enter a valid email address.';
      Alert.alert('Authentication Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: '#080C14' }}>
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 28 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* ── Brand section ── */}
            <View className="items-center pt-16 pb-12">
              <View
                className="w-20 h-20 rounded-3xl items-center justify-center mb-5"
                style={{
                  backgroundColor: '#3B82F618',
                  borderWidth: 1,
                  borderColor: '#3B82F630',
                }}
              >
                <Ionicons name="game-controller" size={40} color="#3B82F6" />
              </View>

              <Text className="font-bold tracking-tight text-3xl mb-1.5" style={{ color: '#EDF2FF' }}>
                OffGrid Gaming
              </Text>
              <Text className="text-sm" style={{ color: '#3B5070' }}>
                Staff management portal
              </Text>
            </View>

            {/* ── Form ── */}
            <View className="mb-5">
              {/* Email */}
              <Text
                className="text-xs font-bold uppercase tracking-widest mb-2"
                style={{ color: '#3B5070' }}
              >
                Email address
              </Text>
              <View
                className="flex-row items-center px-4 rounded-2xl mb-4"
                style={{
                  backgroundColor: '#111722',
                  borderWidth: 1,
                  borderColor: emailFocused ? '#3B82F660' : '#1E2A3A',
                  height: 52,
                }}
              >
                <Ionicons name="mail-outline" size={18} color={emailFocused ? '#3B82F6' : '#3B5070'} />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  placeholder="you@example.com"
                  placeholderTextColor="#2D4060"
                  style={{ flex: 1, color: '#EDF2FF', marginLeft: 12, fontSize: 15 }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </View>

              {/* Password */}
              <Text
                className="text-xs font-bold uppercase tracking-widest mb-2"
                style={{ color: '#3B5070' }}
              >
                Password
              </Text>
              <View
                className="flex-row items-center px-4 rounded-2xl"
                style={{
                  backgroundColor: '#111722',
                  borderWidth: 1,
                  borderColor: passwordFocused ? '#3B82F660' : '#1E2A3A',
                  height: 52,
                }}
              >
                <Ionicons name="lock-closed-outline" size={18} color={passwordFocused ? '#3B82F6' : '#3B5070'} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  placeholder="••••••••"
                  placeholderTextColor="#2D4060"
                  style={{ flex: 1, color: '#EDF2FF', marginLeft: 12, fontSize: 15 }}
                  secureTextEntry={!showPassword}
                />
                <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color="#3B5070"
                  />
                </Pressable>
              </View>
            </View>

            {/* ── Primary CTA ── */}
            <Pressable
              onPress={handleAuth}
              disabled={loading}
              className="rounded-2xl items-center justify-center mb-4"
              style={{
                backgroundColor: '#3B82F6',
                height: 52,
                opacity: loading ? 0.6 : 1,
                shadowColor: '#3B82F6',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
                elevation: 6,
              }}
            >
              <Text className="text-white font-bold text-base">
                {loading ? 'Please wait…' : isSignUp ? 'Create Account' : 'Sign In'}
              </Text>
            </Pressable>

            {/* Toggle */}
            <Pressable onPress={() => setIsSignUp(!isSignUp)} className="items-center mb-8">
              <Text className="text-sm" style={{ color: '#3B5070' }}>
                {isSignUp ? 'Already have an account?  ' : "Don't have an account?  "}
                <Text className="font-bold" style={{ color: '#3B82F6' }}>
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </Text>
              </Text>
            </Pressable>

            {/* Divider */}
            <View className="flex-row items-center mb-6">
              <View className="flex-1 h-px" style={{ backgroundColor: '#1A2335' }} />
              <Text className="text-xs mx-4" style={{ color: '#253045' }}>
                OR
              </Text>
              <View className="flex-1 h-px" style={{ backgroundColor: '#1A2335' }} />
            </View>

            {/* Guest access */}
            <Pressable
              onPress={() => router.replace('/(tabs)')}
              className="rounded-2xl items-center justify-center mb-8"
              style={{
                height: 52,
                backgroundColor: '#111722',
                borderWidth: 1,
                borderColor: '#1E2A3A',
              }}
            >
              <Text className="font-semibold text-sm" style={{ color: '#3B5070' }}>
                Continue without signing in
              </Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
