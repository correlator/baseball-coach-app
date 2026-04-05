import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Player } from '../models/types';

interface Props {
  player: Player;
  onPress?: () => void;
  compact?: boolean;
}

const INJURY_COLORS: Record<string, string> = {
  healthy: '#4CAF50',
  'day-to-day': '#FF9800',
  IL: '#F44336',
  out: '#F44336',
};

export default function PlayerCard({ player, onPress, compact = false }: Props) {
  return (
    <TouchableOpacity
      style={[styles.container, compact && styles.compact]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.leftSection}>
        <View style={styles.numberBadge}>
          <Text style={styles.numberText}>{player.jersey_number || '#'}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{player.name}</Text>
          <Text style={styles.details}>
            {player.primary_position}
            {player.secondary_position ? `/${player.secondary_position}` : ''}
            {' \u2022 '}{player.bats}/{player.throws}
          </Text>
        </View>
      </View>
      <View style={styles.rightSection}>
        <View style={[styles.injuryDot, { backgroundColor: INJURY_COLORS[player.injury_status] }]} />
        {player.injury_status !== 'healthy' && (
          <Text style={styles.injuryText}>{player.injury_status}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 12,
    marginHorizontal: 12,
    marginVertical: 4,
    borderRadius: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  compact: {
    padding: 8,
    marginHorizontal: 8,
    marginVertical: 2,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  numberBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  numberText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  details: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  injuryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  injuryText: {
    fontSize: 11,
    color: '#F44336',
    marginLeft: 4,
    fontWeight: '500',
  },
});
