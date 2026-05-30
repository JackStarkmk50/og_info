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
      // Clean up Firebase error messages
      if (message.includes('auth/invalid-credential')) {
        message = 'Invalid email or password.';
      } else if (message.includes('auth/email-already-in-use')) {
        message = 'This email is already registered. Try signing in.';
      } else if (message.includes('auth/weak-password')) {
        message = 'Password must be at least 6 characters.';
      } else if (message.includes('auth/invalid-email')) {
        message = 'Please enter a valid email address.';
      }
      Alert.alert('Authentication Error', message);
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  return (
    <View className="flex-1 bg-[#0F1117]">
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            className="flex-1"
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: 'center',
              paddingHorizontal: 28,
            }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Logo */}
            <View className="items-center mb-10">
              <View className="w-20 h-20 rounded-2xl bg-[#3B82F6]/15 items-center justify-center mb-4">
                <Text className="text-4xl">🎮</Text>
              </View>
              <Text className="text-white text-2xl font-bold tracking-tight">
                OffGrid Gaming
              </Text>
              <Text className="text-slate-400 text-sm mt-1">
                Manage your gaming cafe stations
              </Text>
            </View>

            {/* Form */}
            <View className="mb-6">
              <Text className="text-slate-300 text-sm font-semibold mb-2">Email</Text>
              <View className="bg-[#1A1D27] border border-[#2A2D37] rounded-xl flex-row items-center px-4 mb-4">
                <Ionicons name="mail-outline" size={18} color="#64748B" />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor="#4A4D5A"
                  className="flex-1 text-white py-3.5 ml-3 text-base"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </View>

              <Text className="text-slate-300 text-sm font-semibold mb-2">Password</Text>
              <View className="bg-[#1A1D27] border border-[#2A2D37] rounded-xl flex-row items-center px-4">
                <Ionicons name="lock-closed-outline" size={18} color="#64748B" />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor="#4A4D5A"
                  className="flex-1 text-white py-3.5 ml-3 text-base"
                  secureTextEntry={!showPassword}
                />
                <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color="#64748B"
                  />
                </Pressable>
              </View>
            </View>

            {/* Auth Button */}
            <Pressable
              onPress={handleAuth}
              disabled={loading}
              className="bg-[#3B82F6] rounded-xl py-4 items-center active:opacity-80 mb-4"
              style={{ opacity: loading ? 0.6 : 1 }}
            >
              <Text className="text-white font-bold text-base">
                {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
              </Text>
            </Pressable>

            {/* Toggle Sign Up / Sign In */}
            <Pressable onPress={() => setIsSignUp(!isSignUp)} className="items-center mb-6">
              <Text className="text-slate-400 text-sm">
                {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
                <Text className="text-[#3B82F6] font-semibold">
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </Text>
              </Text>
            </Pressable>

            {/* Divider */}
            <View className="flex-row items-center mb-6">
              <View className="flex-1 h-px bg-[#2A2D37]" />
              <Text className="text-slate-500 text-xs mx-4">OR</Text>
              <View className="flex-1 h-px bg-[#2A2D37]" />
            </View>

            {/* Skip */}
            <Pressable
              onPress={handleSkip}
              className="border border-[#2A2D37] rounded-xl py-3.5 items-center active:opacity-80"
            >
              <Text className="text-slate-400 font-semibold text-sm">
                Continue without signing in
              </Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
