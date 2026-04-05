import React from 'react';
import { View } from 'react-native';
// Re-export PlayerDetailScreen as PlayerStatsScreen for navigation clarity
import PlayerDetailScreen from './PlayerDetailScreen';

export default function PlayerStatsScreen(props: any) {
  return <PlayerDetailScreen {...props} />;
}
