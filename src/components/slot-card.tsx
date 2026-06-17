import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  name: string;
  platform: 'ps4' | 'ps5' | 'pc';
  gameCount: number;
  onPress: () => void;
};

const platformConfig = {
  ps4: { label: 'PS4', icon: 'game-controller-outline' as const, color: '#3B82F6' },
  ps5: { label: 'PS5', icon: 'game-controller' as const, color: '#8B5CF6' },
  pc:  { label: 'PC',  icon: 'desktop-outline' as const,         color: '#10B981' },
};

export default function SlotCard({ name, platform, gameCount, onPress }: Props) {
  const cfg = platformConfig[platform] ?? platformConfig.ps5;

  return (
    <Pressable
      onPress={onPress}
      className="w-[48%] mb-4 rounded-2xl overflow-hidden active:scale-[0.97] active:opacity-90"
      style={{
        backgroundColor: '#111722',
        borderWidth: 1,
        borderColor: cfg.color + '28',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 5,
      }}
    >
      {/* Platform accent bar */}
      <View style={{ height: 2.5, backgroundColor: cfg.color }} />

      <View className="p-4" style={{ minHeight: 128 }}>
        {/* Header row */}
        <View className="flex-row justify-between items-start">
          <View
            className="w-10 h-10 rounded-xl items-center justify-center"
            style={{ backgroundColor: cfg.color + '18' }}
          >
            <Ionicons name={cfg.icon} size={20} color={cfg.color} />
          </View>

          <View
            className="rounded-lg px-2 py-0.5 items-center justify-center"
            style={{
              backgroundColor: cfg.color + '15',
              borderWidth: 1,
              borderColor: cfg.color + '30',
            }}
          >
            <Text
              className="font-bold text-[10px] tracking-widest"
              style={{ color: cfg.color }}
            >
              {cfg.label}
            </Text>
          </View>
        </View>

        {/* Info row */}
        <View className="mt-4">
          <Text
            className="font-bold text-sm tracking-tight"
            style={{ color: '#EDF2FF' }}
            numberOfLines={1}
          >
            {name}
          </Text>

          <View className="flex-row items-center mt-1.5">
            <View
              className="w-1.5 h-1.5 rounded-full mr-1.5"
              style={{ backgroundColor: gameCount > 0 ? cfg.color + 'CC' : '#2A3350' }}
            />
            <Text className="text-slate-500 text-[11px]">
              {gameCount} {gameCount === 1 ? 'game' : 'games'}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
