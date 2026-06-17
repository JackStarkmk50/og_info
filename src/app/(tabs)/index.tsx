import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import SlotCard from '@/components/slot-card';

type Slot = {
  id: string;
  name: string;
  group?: string;
  platform: 'ps4' | 'ps5' | 'pc';
  gameCount: number;
};

export default function SlotsHome() {
  const router = useRouter();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'slots'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Slot[];
        setSlots(data);
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.log('Firestore listener error:', error.message);
        setLoading(false);
        setRefreshing(false);
      }
    );
    return unsubscribe;
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const getGroupedSlots = () => {
    const grouped: { [key: string]: Slot[] } = {};
    slots.forEach((slot) => {
      const gName = slot.group?.trim() || 'General';
      if (!grouped[gName]) grouped[gName] = [];
      grouped[gName].push(slot);
    });
    return grouped;
  };

  const totalGames = slots.reduce((sum, s) => sum + (s.gameCount || 0), 0);
  const consoleCount = slots.filter((s) => s.platform === 'ps5' || s.platform === 'ps4').length;
  const pcCount = slots.filter((s) => s.platform === 'pc').length;

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: '#080C14' }}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  const groupedSlots = getGroupedSlots();
  const groupNames = Object.keys(groupedSlots).sort((a, b) => {
    if (a === 'General') return 1;
    if (b === 'General') return -1;
    return a.localeCompare(b);
  });

  return (
    <View className="flex-1" style={{ backgroundColor: '#080C14' }}>
      <SafeAreaView className="flex-1" edges={['top']}>

        {/* ── Dashboard Header ── */}
        <View className="px-5 pt-5 pb-4">
          <View className="flex-row items-start justify-between">
            <View className="flex-1 pr-4">
              <Text
                className="text-xs font-semibold uppercase tracking-[3px] mb-1"
                style={{ color: '#3B5070' }}
              >
                Gaming Cafe
              </Text>
              <Text className="text-3xl font-bold tracking-tight" style={{ color: '#EDF2FF' }}>
                Stations
              </Text>
            </View>

            {/* Total count callout */}
            <View
              className="items-center justify-center rounded-2xl px-4 py-2.5"
              style={{
                backgroundColor: '#111722',
                borderWidth: 1,
                borderColor: '#1E2A3A',
                minWidth: 64,
              }}
            >
              <Text className="font-bold text-2xl leading-tight" style={{ color: '#EDF2FF' }}>
                {slots.length}
              </Text>
              <Text
                className="text-[10px] font-semibold uppercase tracking-wider mt-0.5"
                style={{ color: '#3B5070' }}
              >
                Slots
              </Text>
            </View>
          </View>
        </View>

        {/* ── Metrics Bar ── */}
        {slots.length > 0 && (
          <View className="px-5 mb-5">
            <View
              className="flex-row rounded-2xl overflow-hidden"
              style={{ backgroundColor: '#111722', borderWidth: 1, borderColor: '#1E2A3A' }}
            >
              <View
                className="flex-1 items-center py-3"
                style={{ borderRightWidth: 1, borderRightColor: '#1E2A3A' }}
              >
                <Text className="font-bold text-xl leading-tight" style={{ color: '#3B82F6' }}>
                  {consoleCount}
                </Text>
                <View className="flex-row items-center mt-0.5">
                  <Ionicons name="game-controller" size={10} color="#3B5070" />
                  <Text
                    className="text-[10px] font-semibold uppercase tracking-wide ml-1"
                    style={{ color: '#3B5070' }}
                  >
                    Console
                  </Text>
                </View>
              </View>

              <View
                className="flex-1 items-center py-3"
                style={{ borderRightWidth: 1, borderRightColor: '#1E2A3A' }}
              >
                <Text className="font-bold text-xl leading-tight" style={{ color: '#10B981' }}>
                  {pcCount}
                </Text>
                <View className="flex-row items-center mt-0.5">
                  <Ionicons name="desktop-outline" size={10} color="#3B5070" />
                  <Text
                    className="text-[10px] font-semibold uppercase tracking-wide ml-1"
                    style={{ color: '#3B5070' }}
                  >
                    PC
                  </Text>
                </View>
              </View>

              <View className="flex-1 items-center py-3">
                <Text className="font-bold text-xl leading-tight" style={{ color: '#8B8FA8' }}>
                  {totalGames}
                </Text>
                <View className="flex-row items-center mt-0.5">
                  <Ionicons name="disc-outline" size={10} color="#3B5070" />
                  <Text
                    className="text-[10px] font-semibold uppercase tracking-wide ml-1"
                    style={{ color: '#3B5070' }}
                  >
                    Games
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* ── Slot Grid ── */}
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#3B82F6"
              colors={['#3B82F6']}
            />
          }
        >
          {slots.length === 0 ? (
            <View className="flex-1 items-center justify-center py-24">
              <View
                className="w-20 h-20 rounded-full items-center justify-center mb-5"
                style={{ backgroundColor: '#111722', borderWidth: 1, borderColor: '#1E2A3A' }}
              >
                <Ionicons name="game-controller-outline" size={34} color="#253045" />
              </View>
              <Text className="font-bold text-lg mb-2" style={{ color: '#EDF2FF' }}>
                No Stations Yet
              </Text>
              <Text className="text-slate-500 text-sm text-center px-10">
                Tap the + button below to add your first gaming station
              </Text>
            </View>
          ) : (
            groupNames.map((groupName) => (
              <View key={groupName} className="mb-7">
                {/* Section divider header */}
                <View className="flex-row items-center mb-4">
                  <View className="flex-1 h-px" style={{ backgroundColor: '#1A2335' }} />
                  <View className="flex-row items-center mx-3">
                    <Ionicons name="location" size={11} color="#2D4060" />
                    <Text
                      className="font-bold text-[10px] uppercase ml-1.5"
                      style={{ color: '#2D4060', letterSpacing: 2 }}
                    >
                      {groupName}
                    </Text>
                    <View
                      className="ml-2 rounded-full px-1.5 py-0.5"
                      style={{ backgroundColor: '#1A2335' }}
                    >
                      <Text className="text-[9px] font-bold" style={{ color: '#3B5070' }}>
                        {groupedSlots[groupName].length}
                      </Text>
                    </View>
                  </View>
                  <View className="flex-1 h-px" style={{ backgroundColor: '#1A2335' }} />
                </View>

                {/* 2-col grid */}
                <View className="flex-row flex-wrap justify-between">
                  {groupedSlots[groupName].map((slot) => (
                    <SlotCard
                      key={slot.id}
                      name={slot.name}
                      platform={slot.platform}
                      gameCount={slot.gameCount || 0}
                      onPress={() => router.push(`/slot/${slot.id}`)}
                    />
                  ))}
                  {groupedSlots[groupName].length % 2 !== 0 && (
                    <View className="w-[48%]" />
                  )}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
