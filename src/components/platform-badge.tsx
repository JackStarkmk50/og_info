import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  platform: 'ps4' | 'ps5' | 'pc';
  size?: 'sm' | 'md';
};

const platformConfig = {
  ps4: { label: 'PS4', color: '#3B82F6', icon: 'game-controller-outline' as const },
  ps5: { label: 'PS5', color: '#8B5CF6', icon: 'game-controller' as const },
  pc: { label: 'PC', color: '#10B981', icon: 'desktop-outline' as const },
};

export default function PlatformBadge({ platform, size = 'sm' }: Props) {
  const config = platformConfig[platform] || platformConfig.ps5;
  const isSmall = size === 'sm';

  return (
    <View
      className={`rounded-lg flex-row items-center ${isSmall ? 'px-2 py-1' : 'px-3 py-1.5'}`}
      style={{ backgroundColor: config.color + '20' }}
    >
      <Ionicons name={config.icon} size={isSmall ? 11 : 13} color={config.color} />
      <Text
        style={{ color: config.color }}
        className={`font-bold tracking-wide ${isSmall ? 'text-[10px] ml-1' : 'text-xs ml-1.5'}`}
      >
        {config.label}
      </Text>
    </View>
  );
}
