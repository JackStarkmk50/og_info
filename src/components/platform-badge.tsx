import React from 'react';
import { View, Text } from 'react-native';

type Props = {
  platform: 'ps4' | 'ps5' | 'pc';
  size?: 'sm' | 'md';
};

const platformConfig = {
  ps4: { label: 'PS4', color: '#3B82F6' },
  ps5: { label: 'PS5', color: '#8B5CF6' },
  pc: { label: 'PC', color: '#10B981' },
};

export default function PlatformBadge({ platform, size = 'sm' }: Props) {
  const config = platformConfig[platform] || platformConfig.ps5;
  const isSmall = size === 'sm';

  return (
    <View
      className={`rounded-md items-center justify-center ${isSmall ? 'px-2 py-0.5' : 'px-3 py-1'}`}
      style={{ backgroundColor: config.color + '25' }}
    >
      <Text
        style={{ color: config.color }}
        className={`font-bold ${isSmall ? 'text-xs' : 'text-sm'}`}
      >
        {config.label}
      </Text>
    </View>
  );
}
