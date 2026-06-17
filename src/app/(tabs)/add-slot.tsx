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
import { Ionicons } from '@expo/vector-icons';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

type PlatformType = 'ps4' | 'ps5' | 'pc';

const platforms: { key: PlatformType; label: string; icon: string; color: string; desc: string }[] = [
  { key: 'ps4', label: 'PS4', icon: 'game-controller-outline', color: '#3B82F6', desc: 'PlayStation 4' },
  { key: 'ps5', label: 'PS5', icon: 'game-controller',         color: '#8B5CF6', desc: 'PlayStation 5' },
  { key: 'pc',  label: 'PC',  icon: 'desktop-outline',         color: '#10B981', desc: 'Windows / PC' },
];

const FIELD_H = 52;
const INPUT_BG = '#111722';
const INPUT_BORDER = '#1E2A3A';
const INPUT_FOCUS_BORDER = '#3B82F660';

export default function AddSlotScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [group, setGroup] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType>('ps5');
  const [saving, setSaving] = useState(false);
  const [nameFocused, setNameFocused] = useState(false);
  const [groupFocused, setGroupFocused] = useState(false);

  const activePlatform = platforms.find((p) => p.key === selectedPlatform)!;

  const handleSave = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert('Missing Name', 'Please enter a station name.');
      return;
    }
    setSaving(true);
    try {
      await addDoc(collection(db, 'slots'), {
        name: trimmedName,
        group: group.trim() || 'General',
        platform: selectedPlatform,
        gameCount: 0,
        createdAt: serverTimestamp(),
        createdBy: 'staff',
      });
      setName('');
      setGroup('');
      Alert.alert('Station Created', `${trimmedName} is ready to go.`, [
        { text: 'Done', onPress: () => router.push('/(tabs)') },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: '#080C14' }}>
      <SafeAreaView className="flex-1" edges={['top']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 48 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* ── Page header ── */}
            <Text
              className="text-xs font-bold uppercase tracking-[3px] mb-1"
              style={{ color: '#3B5070' }}
            >
              New Station
            </Text>
            <Text className="text-3xl font-bold tracking-tight mb-8" style={{ color: '#EDF2FF' }}>
              Add Gaming Slot
            </Text>

            {/* ── Station Name ── */}
            <Text
              className="text-xs font-bold uppercase tracking-widest mb-2"
              style={{ color: '#3B5070' }}
            >
              Station Name
            </Text>
            <View
              className="flex-row items-center rounded-2xl px-4 mb-5"
              style={{
                backgroundColor: INPUT_BG,
                borderWidth: 1,
                borderColor: nameFocused ? INPUT_FOCUS_BORDER : INPUT_BORDER,
                height: FIELD_H,
              }}
            >
              <Ionicons name="tv-outline" size={18} color={nameFocused ? '#3B82F6' : '#3B5070'} />
              <TextInput
                value={name}
                onChangeText={setName}
                onFocus={() => setNameFocused(true)}
                onBlur={() => setNameFocused(false)}
                placeholder="e.g. Station 1, VIP Booth…"
                placeholderTextColor="#2D4060"
                style={{ flex: 1, color: '#EDF2FF', marginLeft: 12, fontSize: 15 }}
                autoCapitalize="words"
                returnKeyType="next"
              />
            </View>

            {/* ── Zone ── */}
            <Text
              className="text-xs font-bold uppercase tracking-widest mb-2"
              style={{ color: '#3B5070' }}
            >
              Zone / Group
            </Text>
            <View
              className="flex-row items-center rounded-2xl px-4 mb-7"
              style={{
                backgroundColor: INPUT_BG,
                borderWidth: 1,
                borderColor: groupFocused ? INPUT_FOCUS_BORDER : INPUT_BORDER,
                height: FIELD_H,
              }}
            >
              <Ionicons name="location-outline" size={18} color={groupFocused ? '#3B82F6' : '#3B5070'} />
              <TextInput
                value={group}
                onChangeText={setGroup}
                onFocus={() => setGroupFocused(true)}
                onBlur={() => setGroupFocused(false)}
                placeholder="VIP Room, Main Hall… (default: General)"
                placeholderTextColor="#2D4060"
                style={{ flex: 1, color: '#EDF2FF', marginLeft: 12, fontSize: 15 }}
                autoCapitalize="words"
                returnKeyType="done"
              />
            </View>

            {/* ── Platform selector ── */}
            <Text
              className="text-xs font-bold uppercase tracking-widest mb-3"
              style={{ color: '#3B5070' }}
            >
              Platform
            </Text>
            <View className="flex-row mb-7" style={{ gap: 10 }}>
              {platforms.map((p) => {
                const selected = selectedPlatform === p.key;
                return (
                  <Pressable
                    key={p.key}
                    onPress={() => setSelectedPlatform(p.key)}
                    className="flex-1 rounded-2xl py-4 items-center"
                    style={{
                      backgroundColor: selected ? p.color + '18' : INPUT_BG,
                      borderWidth: 1,
                      borderColor: selected ? p.color + '50' : INPUT_BORDER,
                    }}
                  >
                    <Ionicons
                      name={p.icon as any}
                      size={26}
                      color={selected ? p.color : '#3B5070'}
                    />
                    <Text
                      className="font-bold text-sm mt-2"
                      style={{ color: selected ? p.color : '#3B5070' }}
                    >
                      {p.label}
                    </Text>
                    <Text
                      className="text-[9px] mt-0.5 font-medium"
                      style={{ color: selected ? p.color + 'AA' : '#253045' }}
                    >
                      {p.desc}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* ── Preview card ── */}
            <View
              className="rounded-2xl overflow-hidden mb-8"
              style={{
                backgroundColor: '#111722',
                borderWidth: 1,
                borderColor: activePlatform.color + '28',
              }}
            >
              <View style={{ height: 2.5, backgroundColor: activePlatform.color }} />
              <View className="p-5">
                <Text
                  className="text-[10px] font-bold uppercase tracking-[2px] mb-4"
                  style={{ color: '#3B5070' }}
                >
                  Preview
                </Text>
                <View className="flex-row items-center">
                  <View
                    className="w-12 h-12 rounded-xl items-center justify-center mr-4"
                    style={{ backgroundColor: activePlatform.color + '18' }}
                  >
                    <Ionicons
                      name={activePlatform.icon as any}
                      size={22}
                      color={activePlatform.color}
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="font-bold text-base" style={{ color: '#EDF2FF' }} numberOfLines={1}>
                      {name.trim() || 'Station Name'}
                    </Text>
                    <Text
                      className="text-xs font-semibold mt-0.5"
                      style={{ color: activePlatform.color + 'BB' }}
                    >
                      {activePlatform.label} · {group.trim() || 'General'}
                    </Text>
                  </View>

                  <View
                    className="rounded-lg px-2 py-0.5"
                    style={{
                      backgroundColor: activePlatform.color + '18',
                      borderWidth: 1,
                      borderColor: activePlatform.color + '30',
                    }}
                  >
                    <Text
                      className="text-[10px] font-bold tracking-widest"
                      style={{ color: activePlatform.color }}
                    >
                      {activePlatform.label}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* ── Save ── */}
            <Pressable
              onPress={handleSave}
              disabled={saving}
              className="rounded-2xl items-center justify-center"
              style={{
                backgroundColor: '#3B82F6',
                height: 52,
                opacity: saving ? 0.6 : 1,
                shadowColor: '#3B82F6',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
                elevation: 6,
              }}
            >
              <Text className="text-white font-bold text-base">
                {saving ? 'Creating…' : 'Create Station'}
              </Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
