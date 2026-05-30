import React, { useState } from 'react';
import { View, Text, Pressable, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { signOut, updateProfile } from 'firebase/auth';
import { auth } from '@/lib/firebase';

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
      await updateProfile(auth.currentUser, {
        displayName: trimmed,
      });
      setIsEditing(false);
      Alert.alert('Success 🎉', 'Name updated successfully.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Could not update name.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <View className="flex-1 bg-[#0F1117]">
      <SafeAreaView className="flex-1 px-5 pt-4" edges={['top']}>
        {/* Header */}
        <Text className="text-slate-400 text-xs font-semibold uppercase tracking-[2px]">
          Account
        </Text>
        <Text className="text-white text-2xl font-bold tracking-tight mt-1 mb-6">Settings</Text>

        {/* Profile Section */}
        <View className="bg-[#1A1D27] border border-[#2A2D37] rounded-2xl p-5 mb-6">
          <View className="flex-row items-center mb-4">
            <View className="w-12 h-12 rounded-full bg-[#3B82F6]/20 items-center justify-center mr-3">
              <Ionicons name="person" size={22} color="#3B82F6" />
            </View>
            <View className="flex-1">
              {isEditing ? (
                <View className="flex-row items-center mt-1">
                  <TextInput
                    value={nameInput}
                    onChangeText={setNameInput}
                    placeholder="Enter name"
                    placeholderTextColor="#4A4D5A"
                    className="flex-1 bg-[#0F1117] border border-[#2A2D37] text-white rounded-lg px-3 py-1.5 text-sm mr-2"
                    autoFocus
                  />
                  <Pressable
                    onPress={handleUpdateName}
                    disabled={updating}
                    className="bg-[#3B82F6] px-3 py-2 rounded-lg mr-1 active:opacity-80"
                  >
                    <Ionicons name="checkmark" size={16} color="#fff" />
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setIsEditing(false);
                      setNameInput(user?.displayName || '');
                    }}
                    className="bg-[#2A2D37] px-3 py-2 rounded-lg active:opacity-80"
                  >
                    <Ionicons name="close" size={16} color="#94A3B8" />
                  </Pressable>
                </View>
              ) : (
                <View className="flex-row items-center justify-between">
                  <View className="flex-1 pr-2">
                    <Text className="text-white font-bold text-base">
                      {user?.displayName || 'Staff Member'}
                    </Text>
                    <Text className="text-slate-400 text-sm">
                      {user?.email || user?.phoneNumber || 'Not signed in'}
                    </Text>
                  </View>
                  {user && (
                    <Pressable
                      onPress={() => setIsEditing(true)}
                      className="p-2 rounded-lg bg-[#2A2D37] active:bg-[#3B82F6]/20"
                    >
                      <Ionicons name="pencil-outline" size={16} color="#3B82F6" />
                    </Pressable>
                  )}
                </View>
              )}
            </View>
          </View>
          <View className="border-t border-[#2A2D37] pt-3">
            <Text className="text-slate-550 text-xs">
              UID: {user?.uid || 'N/A'}
            </Text>
          </View>
        </View>

        {/* Sign In / Sign Out */}
        {user ? (
          <Pressable
            onPress={handleSignOut}
            className="bg-red-500/10 border border-red-500/20 rounded-xl py-4 items-center active:opacity-85 mt-auto mb-6"
          >
            <View className="flex-row items-center">
              <Ionicons name="log-out-outline" size={18} color="#EF4444" />
              <Text className="text-red-400 font-bold text-sm ml-2">Sign Out</Text>
            </View>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => router.push('/sign-in')}
            className="bg-[#3B82F6] rounded-xl py-4 items-center active:opacity-85 mt-auto mb-6"
          >
            <View className="flex-row items-center">
              <Ionicons name="log-in-outline" size={18} color="#fff" />
              <Text className="text-white font-bold text-sm ml-2">Sign In</Text>
            </View>
          </Pressable>
        )}
      </SafeAreaView>
    </View>
  );
}
