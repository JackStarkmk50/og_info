import React, { useState } from 'react';
import { View, Text, Pressable, Alert, TextInput, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { signOut, updateProfile } from 'firebase/auth';
import { auth } from '@/lib/firebase';

const ROW_BG = '#111722';
const BORDER = '#1E2A3A';

function SectionLabel({ label }: { label: string }) {
  return (
    <Text
      className="text-[10px] font-bold uppercase tracking-[2px] mb-2 px-1"
      style={{ color: '#3B5070' }}
    >
      {label}
    </Text>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const user = auth.currentUser;

  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(user?.displayName || '');
  const [updating, setUpdating] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.replace('/sign-in');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleUpdateName = async () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      Alert.alert('Missing Name', 'Please enter a name.');
      return;
    }
    if (!auth.currentUser) return;
    setUpdating(true);
    try {
      await updateProfile(auth.currentUser, { displayName: trimmed });
      setIsEditing(false);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Could not update name.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: '#080C14' }}>
      <SafeAreaView className="flex-1" edges={['top']}>
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 48 }}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Page header ── */}
          <Text
            className="text-xs font-bold uppercase tracking-[3px] mb-1"
            style={{ color: '#3B5070' }}
          >
            Account
          </Text>
          <Text className="text-3xl font-bold tracking-tight mb-8" style={{ color: '#EDF2FF' }}>
            Settings
          </Text>

          {/* ── Profile ── */}
          <SectionLabel label="Profile" />
          <View
            className="rounded-2xl overflow-hidden mb-6"
            style={{ backgroundColor: ROW_BG, borderWidth: 1, borderColor: BORDER }}
          >
            {/* Avatar + info row */}
            <View className="flex-row items-center p-5">
              <View
                className="w-14 h-14 rounded-2xl items-center justify-center mr-4"
                style={{ backgroundColor: '#3B82F618', borderWidth: 1, borderColor: '#3B82F630' }}
              >
                <Ionicons name="person" size={24} color="#3B82F6" />
              </View>

              <View className="flex-1">
                {isEditing ? (
                  <View className="flex-row items-center">
                    <TextInput
                      value={nameInput}
                      onChangeText={setNameInput}
                      placeholder="Display name"
                      placeholderTextColor="#2D4060"
                      style={{
                        flex: 1,
                        color: '#EDF2FF',
                        backgroundColor: '#080C14',
                        borderWidth: 1,
                        borderColor: BORDER,
                        borderRadius: 10,
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        fontSize: 14,
                        marginRight: 8,
                      }}
                      autoFocus
                    />
                    <Pressable
                      onPress={handleUpdateName}
                      disabled={updating}
                      className="rounded-xl px-3 py-2 mr-2"
                      style={{ backgroundColor: '#3B82F6', opacity: updating ? 0.6 : 1 }}
                    >
                      <Ionicons name="checkmark" size={16} color="#fff" />
                    </Pressable>
                    <Pressable
                      onPress={() => { setIsEditing(false); setNameInput(user?.displayName || ''); }}
                      className="rounded-xl px-3 py-2"
                      style={{ backgroundColor: '#1E2A3A' }}
                    >
                      <Ionicons name="close" size={16} color="#64748B" />
                    </Pressable>
                  </View>
                ) : (
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1 pr-2">
                      <Text className="font-bold text-base" style={{ color: '#EDF2FF' }}>
                        {user?.displayName || 'Staff Member'}
                      </Text>
                      <Text className="text-sm mt-0.5" style={{ color: '#3B5070' }}>
                        {user?.email || 'Not signed in'}
                      </Text>
                    </View>
                    {user && (
                      <Pressable
                        onPress={() => setIsEditing(true)}
                        className="rounded-xl p-2"
                        style={{ backgroundColor: '#1E2A3A' }}
                      >
                        <Ionicons name="pencil-outline" size={16} color="#3B82F6" />
                      </Pressable>
                    )}
                  </View>
                )}
              </View>
            </View>

            {/* UID row */}
            {user?.uid && (
              <View
                className="flex-row items-center px-5 py-3"
                style={{ borderTopWidth: 1, borderTopColor: BORDER }}
              >
                <Ionicons name="finger-print-outline" size={14} color="#253045" />
                <Text
                  className="text-xs ml-2 flex-1"
                  style={{ color: '#253045', fontVariant: ['small-caps'] }}
                  numberOfLines={1}
                  ellipsizeMode="middle"
                >
                  {user.uid}
                </Text>
              </View>
            )}
          </View>

          {/* ── App info ── */}
          <SectionLabel label="App" />
          <View
            className="rounded-2xl mb-6"
            style={{ backgroundColor: ROW_BG, borderWidth: 1, borderColor: BORDER }}
          >
            <View
              className="flex-row items-center px-5 py-4"
              style={{ borderBottomWidth: 1, borderBottomColor: BORDER }}
            >
              <Ionicons name="information-circle-outline" size={18} color="#3B5070" />
              <Text className="text-sm font-medium ml-3 flex-1" style={{ color: '#8E9AB5' }}>
                Version
              </Text>
              <Text className="text-sm" style={{ color: '#3B5070' }}>1.0.0</Text>
            </View>
            <View className="flex-row items-center px-5 py-4">
              <Ionicons name="shield-checkmark-outline" size={18} color="#3B5070" />
              <Text className="text-sm font-medium ml-3 flex-1" style={{ color: '#8E9AB5' }}>
                Data storage
              </Text>
              <Text className="text-sm" style={{ color: '#3B5070' }}>Firebase</Text>
            </View>
          </View>

          {/* ── Auth action ── */}
          <SectionLabel label="Session" />
          {user ? (
            <Pressable
              onPress={handleSignOut}
              className="rounded-2xl items-center justify-center"
              style={{
                height: 52,
                backgroundColor: '#FF444415',
                borderWidth: 1,
                borderColor: '#FF444430',
              }}
            >
              <View className="flex-row items-center">
                <Ionicons name="log-out-outline" size={18} color="#FF6060" />
                <Text className="font-bold text-sm ml-2" style={{ color: '#FF6060' }}>
                  Sign Out
                </Text>
              </View>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => router.push('/sign-in')}
              className="rounded-2xl items-center justify-center"
              style={{
                height: 52,
                backgroundColor: '#3B82F6',
                shadowColor: '#3B82F6',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
                elevation: 6,
              }}
            >
              <View className="flex-row items-center">
                <Ionicons name="log-in-outline" size={18} color="#fff" />
                <Text className="font-bold text-sm ml-2 text-white">Sign In</Text>
              </View>
            </Pressable>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
