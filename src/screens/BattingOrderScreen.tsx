import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useApp } from '../context/AppContext';
import { useGame } from '../context/GameContext';
import { generateBattingOrder } from '../utils/battingOrder';
import { Player, Team, ThrowsHand } from '../models/types';
import LineupSlot from '../components/LineupSlot';

export default function BattingOrderScreen({ navigation, route }: any) {
  const { players, selectedTeam } = useApp();
  const { dispatch } = useGame();
  const team: Team = route.params?.team || selectedTeam;
  const opponentHand: ThrowsHand | undefined = route.params?.opponentHand;

  const [lineup, setLineup] = useState<(Player | null)[]>(Array(9).fill(null));
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const teamPlayers = players.filter(p => p.team === team && p.injury_status !== 'out' && p.injury_status !== 'IL');

  const autoGenerate = async () => {
    setLoading(true);
    try {
      const order = await generateBattingOrder(teamPlayers, opponentHand);
      const padded = [...order, ...Array(9).fill(null)].slice(0, 9);
      setLineup(padded);
    } catch {
      Alert.alert('Error', 'Failed to generate lineup');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (teamPlayers.length > 0) {
      autoGenerate();
    }
  }, [team]);

  const assignPlayer = (player: Player) => {
    if (selectedSlot === null) return;

    // Remove player from current slot if they're already in lineup
    const newLineup = lineup.map(p => (p?.id === player.id ? null : p));
    newLineup[selectedSlot] = player;
    setLineup(newLineup);
    setSelectedSlot(null);
  };

  const swapSlots = (a: number, b: number) => {
    const newLineup = [...lineup];
    [newLineup[a], newLineup[b]] = [newLineup[b], newLineup[a]];
    setLineup(newLineup);
  };

  const confirmLineup = () => {
    const ids = lineup.filter(Boolean).map(p => p!.id);
    if (ids.length === 0) {
      Alert.alert('Error', 'Add at least one batter to the lineup');
      return;
    }
    dispatch({ type: 'SET_LINEUP_US', payload: ids });
    Alert.alert('Lineup Set', `${ids.length} batters in lineup`);
    navigation.goBack();
  };

  const availablePlayers = teamPlayers.filter(
    p => !lineup.some(lp => lp?.id === p.id)
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Batting Order</Text>
      <Text style={styles.subtitle}>
        {team} {opponentHand ? `vs ${opponentHand}HP` : ''}
      </Text>

      {/* Lineup slots */}
      {lineup.map((player, i) => (
        <TouchableOpacity
          key={i}
          onPress={() => setSelectedSlot(selectedSlot === i ? null : i)}
        >
          <LineupSlot
            position={i + 1}
            player={player}
            isActive={selectedSlot === i}
          />
        </TouchableOpacity>
      ))}

      {/* Available players when slot selected */}
      {selectedSlot !== null && (
        <View style={styles.availableSection}>
          <Text style={styles.sectionTitle}>Available Players</Text>
          {availablePlayers.map(player => (
            <TouchableOpacity
              key={player.id}
              style={styles.availablePlayer}
              onPress={() => assignPlayer(player)}
            >
              <Text style={styles.availableName}>{player.name}</Text>
              <Text style={styles.availablePos}>
                {player.primary_position} | {player.bats}/{player.throws}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Action buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#FF9800' }]}
          onPress={autoGenerate}
          disabled={loading}
        >
          <Text style={styles.actionBtnText}>
            {loading ? 'Generating...' : 'Auto-Generate'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#4CAF50' }]}
          onPress={confirmLineup}
        >
          <Text style={styles.actionBtnText}>Confirm Lineup</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: '700', color: '#1a1a2e', marginHorizontal: 16, marginTop: 12 },
  subtitle: { fontSize: 14, color: '#888', marginHorizontal: 16, marginBottom: 12 },
  sectionTitle: {
    fontSize: 14, fontWeight: '700', color: '#555', marginHorizontal: 16,
    marginTop: 12, marginBottom: 6,
  },
  availableSection: {
    backgroundColor: '#fff', margin: 12, borderRadius: 10, padding: 8,
  },
  availablePlayer: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 10, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  availableName: { fontSize: 15, fontWeight: '600', color: '#333' },
  availablePos: { fontSize: 13, color: '#888' },
  actions: { padding: 12, gap: 8 },
  actionBtn: {
    padding: 14, borderRadius: 12, alignItems: 'center',
  },
  actionBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
