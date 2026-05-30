import React from 'react';
import { View, Text, Pressable } from 'react-native';

type Props = {
  name: string;
  platform: 'ps4' | 'ps5' | 'pc';
  gameCount: number;
  onPress: () => void;
};

const platformConfig = {
  ps4: { label: 'PS4', emoji: '🎮', color: '#3B82F6' },
  ps5: { label: 'PS5', emoji: '🕹️', color: '#8B5CF6' },
  pc: { label: 'PC', emoji: '🖥️', color: '#10B981' },
};

export default function SlotCard({ name, platform, gameCount, onPress }: Props) {
  const config = platformConfig[platform] || platformConfig.ps5;

  return (
    <Pressable
      onPress={onPress}
      className="bg-[#1A1D27] border border-[#2A2D37] rounded-2xl p-4 w-[48%] mb-4 active:scale-[0.96] active:opacity-90 flex-col justify-between h-32"
    >
      {/* Top Section: Icon and Platform Badge */}
      <View className="flex-row justify-between items-center w-full">
        <View
          className="w-10 h-10 rounded-xl items-center justify-center"
          style={{ backgroundColor: config.color + '18' }}
        >
          <Text className="text-xl">{config.emoji}</Text>
        </View>
        <View
          className="px-2 py-0.5 rounded-md"
          style={{ backgroundColor: config.color + '25' }}
        >
          <Text style={{ color: config.color }} className="text-[10px] font-bold">
            {config.label}
          </Text>
        </View>
      </View>

      {/* Bottom Section: Name & Count */}
      <View className="w-full">
        <Text className="text-white font-bold text-sm" numberOfLines={1}>
          {name}
        </Text>
        <Text className="text-slate-400 text-[11px] mt-0.5">
          {gameCount} {gameCount === 1 ? 'game' : 'games'}
        </Text>
      </View>
    </Pressable>
  );
}
