import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Player } from '../models/types';

interface Props {
  position: number; // 1-9
  player: Player | null;
  onPress?: () => void;
  isActive?: boolean;
}

export default function LineupSlot({ position, player, onPress, isActive = false }: Props) {
  return (
    <TouchableOpacity
      style={[styles.container, isActive && styles.active]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.positionBadge}>
        <Text style={styles.positionText}>{position}</Text>
      </View>
      {player ? (
        <View style={styles.playerInfo}>
          <Text style={styles.playerName}>{player.name}</Text>
          <Text style={styles.playerPosition}>{player.primary_position}</Text>
        </View>
      ) : (
        <Text style={styles.emptyText}>Tap to assign</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginHorizontal: 12,
    marginVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  active: {
    borderColor: '#2196F3',
    backgroundColor: '#E3F2FD',
  },
  positionBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  positionText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '700',
  },
  playerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  playerName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  playerPosition: {
    fontSize: 13,
    color: '#888',
    fontWeight: '500',
  },
  emptyText: {
    fontSize: 14,
    color: '#bbb',
    fontStyle: 'italic',
  },
});
