import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  title: string;
  coverUrl?: string;
  onDelete?: () => void;
};

export default function GameItem({ title, coverUrl, onDelete }: Props) {
  return (
    <View className="w-[31%] mb-4">
      {/* Cover Image Container */}
      <View className="relative rounded-xl overflow-hidden aspect-[2/3] w-full" style={{ backgroundColor: '#111722', borderWidth: 1, borderColor: '#1E2A3A' }}>
        {coverUrl ? (
          <Image
            source={{ uri: coverUrl }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
          />
        ) : (
          <View className="w-full h-full items-center justify-center px-2">
            <Ionicons name="disc-outline" size={24} color="#4A4D5A" />
            <Text className="text-slate-500 text-[9px] text-center font-semibold mt-1" numberOfLines={2}>
              {title}
            </Text>
          </View>
        )}

        {/* Delete Overlay */}
        {onDelete && (
          <Pressable
            onPress={onDelete}
            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 items-center justify-center active:bg-red-600"
            hitSlop={8}
          >
            <Ionicons name="close" size={14} color="#fff" />
          </Pressable>
        )}
      </View>

      {/* Game Title */}
      <Text className="text-white text-[11px] font-semibold mt-1.5 px-0.5" numberOfLines={2}>
        {title}
      </Text>
    </View>
  );
}
