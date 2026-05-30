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
import { useRouter } from 'expo-router';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

type PlatformType = 'ps4' | 'ps5' | 'pc';

const platforms: { key: PlatformType; label: string; emoji: string; color: string }[] = [
  { key: 'ps4', label: 'PS4', emoji: '🎮', color: '#3B82F6' },
  { key: 'ps5', label: 'PS5', emoji: '🕹️', color: '#8B5CF6' },
  { key: 'pc', label: 'PC', emoji: '🖥️', color: '#10B981' },
];

export default function AddSlotScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [group, setGroup] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType>('ps5');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert('Missing Name', 'Please enter a station name.');
      return;
    }

    setSaving(true);
    try {
      const finalGroup = group.trim() || 'General';
      await addDoc(collection(db, 'slots'), {
        name: trimmedName,
        group: finalGroup,
        platform: selectedPlatform,
        gameCount: 0,
        createdAt: serverTimestamp(),
        createdBy: 'staff',
      });
      setName('');
      setGroup('');
      Alert.alert('Success! 🎉', `${trimmedName} has been added.`, [
        { text: 'OK', onPress: () => router.push('/(tabs)') },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Could not save. Check Firebase configuration.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-[#0F1117]">
      <SafeAreaView className="flex-1" edges={['top']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
            <Text className="text-slate-400 text-xs font-semibold uppercase tracking-[2px]">
              New Station
            </Text>
            <Text className="text-white text-2xl font-bold tracking-tight mt-1 mb-8">
              Add Gaming Slot
            </Text>

            {/* Station Name */}
            <Text className="text-slate-300 text-sm font-semibold mb-2">Station Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Station 1, VIP Booth..."
              placeholderTextColor="#4A4D5A"
              className="bg-[#1A1D27] border border-[#2A2D37] text-white rounded-xl px-4 py-3.5 text-base mb-5"
              autoCapitalize="words"
              returnKeyType="next"
            />

            {/* Group Name */}
            <Text className="text-slate-300 text-sm font-semibold mb-2">Group Section (Zone)</Text>
            <TextInput
              value={group}
              onChangeText={setGroup}
              placeholder="e.g. VIP Room, Main Hall, PC Zone (Default: General)"
              placeholderTextColor="#4A4D5A"
              className="bg-[#1A1D27] border border-[#2A2D37] text-white rounded-xl px-4 py-3.5 text-base mb-6"
              autoCapitalize="words"
              returnKeyType="done"
            />

            {/* Platform Selector */}
            <Text className="text-slate-300 text-sm font-semibold mb-3">Platform</Text>
            <View className="flex-row mb-8">
              {platforms.map((p) => {
                const isSelected = selectedPlatform === p.key;
                return (
                  <Pressable
                    key={p.key}
                    onPress={() => setSelectedPlatform(p.key)}
                    className={`flex-1 mr-2 last:mr-0 rounded-xl p-4 items-center border ${
                      isSelected ? 'border-opacity-50' : 'border-[#2A2D37] bg-[#1A1D27]'
                    }`}
                    style={
                      isSelected
                        ? {
                            backgroundColor: p.color + '15',
                            borderColor: p.color + '40',
                          }
                        : undefined
                    }
                  >
                    <Text className="text-3xl mb-2">{p.emoji}</Text>
                    <Text
                      className="font-bold text-sm"
                      style={{ color: isSelected ? p.color : '#94A3B8' }}
                    >
                      {p.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Preview */}
            <View className="bg-[#1A1D27] border border-[#2A2D37] rounded-2xl p-5 mb-8">
              <Text className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">
                Preview
              </Text>
              <View className="flex-row items-center">
                <Text className="text-3xl mr-3">
                  {platforms.find((p) => p.key === selectedPlatform)?.emoji}
                </Text>
                <View className="flex-1">
                  <Text className="text-white font-bold text-base" numberOfLines={1}>
                    {name.trim() || 'Station Name'}
                  </Text>
                  <Text
                    className="text-xs font-semibold mt-0.5"
                    style={{
                      color: platforms.find((p) => p.key === selectedPlatform)?.color,
                    }}
                  >
                    {platforms.find((p) => p.key === selectedPlatform)?.label} · {group.trim() || 'General'} · 0 games
                  </Text>
                </View>
              </View>
            </View>

            {/* Save Button */}
            <Pressable
              onPress={handleSave}
              disabled={saving}
              className="bg-[#3B82F6] rounded-xl py-4 items-center active:opacity-80"
              style={{ opacity: saving ? 0.6 : 1 }}
            >
              <Text className="text-white font-bold text-base">
                {saving ? 'Creating...' : 'Create Station'}
              </Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
