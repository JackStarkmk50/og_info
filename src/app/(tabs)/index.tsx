import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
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
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Slot[];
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

  // Group slots by group name
  const getGroupedSlots = () => {
    const grouped: { [key: string]: Slot[] } = {};
    slots.forEach((slot) => {
      const gName = slot.group?.trim() || 'General';
      if (!grouped[gName]) {
        grouped[gName] = [];
      }
      grouped[gName].push(slot);
    });
    return grouped;
  };

  const renderEmpty = () => (
    <View className="flex-1 items-center justify-center py-20">
      <Text className="text-5xl mb-4">🎮</Text>
      <Text className="text-white font-bold text-lg mb-2">No Stations Yet</Text>
      <Text className="text-slate-400 text-sm text-center px-8">
        Tap the + button below to add your first gaming station
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 bg-[#0F1117] items-center justify-center">
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  const groupedSlots = getGroupedSlots();
  const groupNames = Object.keys(groupedSlots).sort((a, b) => {
    if (a === 'General') return 1; // General group at bottom
    if (b === 'General') return -1;
    return a.localeCompare(b);
  });

  return (
    <View className="flex-1 bg-[#0F1117]">
      <SafeAreaView className="flex-1" edges={['top']}>
        {/* Header */}
        <View className="px-5 pt-4 pb-3">
          <Text className="text-slate-400 text-xs font-semibold uppercase tracking-[2px]">
            Gaming Cafe
          </Text>
          <Text className="text-white text-2xl font-bold tracking-tight mt-1">
            Your Stations
          </Text>
        </View>

        {/* Stats Bar */}
        <View className="flex-row px-5 mb-4">
          <View className="bg-[#1A1D27] border border-[#2A2D37] rounded-xl px-4 py-2 mr-2 flex-row items-center">
            <Text className="text-blue-400 font-bold text-sm mr-1">
              {slots.filter((s) => s.platform === 'ps5' || s.platform === 'ps4').length}
            </Text>
            <Text className="text-slate-400 text-xs">Console</Text>
          </View>
          <View className="bg-[#1A1D27] border border-[#2A2D37] rounded-xl px-4 py-2 mr-2 flex-row items-center">
            <Text className="text-emerald-400 font-bold text-sm mr-1">
              {slots.filter((s) => s.platform === 'pc').length}
            </Text>
            <Text className="text-slate-400 text-xs">PC</Text>
          </View>
          <View className="bg-[#1A1D27] border border-[#2A2D37] rounded-xl px-4 py-2 flex-row items-center">
            <Text className="text-white font-bold text-sm mr-1">{slots.length}</Text>
            <Text className="text-slate-400 text-xs">Total</Text>
          </View>
        </View>

        {/* Mapped Grid Layout in ScrollView */}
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
            renderEmpty()
          ) : (
            groupNames.map((groupName) => (
              <View key={groupName} className="mb-6">
                {/* Section Header */}
                <Text className="text-slate-400 font-bold text-sm uppercase tracking-wider mb-3">
                  📍 {groupName}
                </Text>
                
                {/* 2-Column wrap container */}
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
                  {/* Invisible spacer if odd number of items to align last item to the left */}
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
