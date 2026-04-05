import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getPlayerById } from '../database/players';
import { getBattingStats, getPitchingStats } from '../database/stats';
import { getAtBatsForPlayer } from '../database/atbats';
import { Player, BattingStats, PitchingStats, SplitFilter, AtBat } from '../models/types';
import StatTable from '../components/StatTable';
import SprayChart from '../components/SprayChart';

type SplitKey = 'overall' | 'home' | 'away' | 'day' | 'night' | 'late' | 'leverage' | 'vsL' | 'vsR' | 'risp' | '2out';

const SPLITS: { key: SplitKey; label: string; filter?: SplitFilter }[] = [
  { key: 'overall', label: 'Overall' },
  { key: 'home', label: 'Home', filter: { location: 'home' } },
  { key: 'away', label: 'Away', filter: { location: 'away' } },
  { key: 'day', label: 'Day', filter: { dayNight: 'day' } },
  { key: 'night', label: 'Night', filter: { dayNight: 'night' } },
  { key: 'late', label: '7th+', filter: { lateInnings: true } },
  { key: 'leverage', label: 'High Lev', filter: { highLeverage: true } },
  { key: 'vsL', label: 'vs LHP', filter: { vsPitcherHand: 'L' } },
  { key: 'vsR', label: 'vs RHP', filter: { vsPitcherHand: 'R' } },
  { key: 'risp', label: 'RISP', filter: { risp: true } },
  { key: '2out', label: '2 Outs', filter: { twoOuts: true } },
];

export default function PlayerDetailScreen({ navigation, route }: any) {
  const { playerId } = route.params;
  const [player, setPlayer] = useState<Player | null>(null);
  const [batting, setBatting] = useState<BattingStats | null>(null);
  const [pitching, setPitching] = useState<PitchingStats | null>(null);
  const [atBats, setAtBats] = useState<AtBat[]>([]);
  const [selectedSplit, setSelectedSplit] = useState<SplitKey>('overall');
  const [splitStats, setSplitStats] = useState<BattingStats | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [playerId])
  );

  useEffect(() => {
    loadSplit();
  }, [selectedSplit, playerId]);

  const loadData = async () => {
    const p = await getPlayerById(playerId);
    setPlayer(p);
    if (p) {
      const [bat, pitch, abs] = await Promise.all([
        getBattingStats(p.id),
        getPitchingStats(p.id),
        getAtBatsForPlayer(p.id),
      ]);
      setBatting(bat);
      setPitching(pitch);
      setAtBats(abs);
      setSplitStats(bat);
    }
  };

  const loadSplit = async () => {
    const split = SPLITS.find(s => s.key === selectedSplit);
    const stats = await getBattingStats(playerId, split?.filter);
    setSplitStats(stats);
  };

  if (!player) return <View style={styles.container}><Text>Loading...</Text></View>;

  return (
    <ScrollView style={styles.container}>
      {/* Player header */}
      <View style={styles.header}>
        <View style={styles.numberBadge}>
          <Text style={styles.numberText}>{player.jersey_number || '#'}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.playerName}>{player.name}</Text>
          <Text style={styles.playerDetails}>
            {player.team} {'\u2022'} {player.primary_position}
            {player.secondary_position ? `/${player.secondary_position}` : ''}
            {' \u2022 '}{player.bats}/{player.throws}
          </Text>
          {player.sprint_speed && (
            <Text style={styles.speedText}>Sprint: {player.sprint_speed} ft/s</Text>
          )}
          {player.home_to_first && (
            <Text style={styles.speedText}>Home-1st: {player.home_to_first}s</Text>
          )}
        </View>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.navigate('PlayerForm', { playerId: player.id })}
        >
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
      </View>

      {/* Batting stats */}
      {batting && batting.plate_appearances > 0 && (
        <StatTable
          title="Batting"
          headers={['', 'G', 'PA', 'AB', 'H', 'HR', 'RBI', 'AVG', 'OBP', 'SLG', 'OPS']}
          rows={[[
            player.name,
            batting.games, batting.plate_appearances, batting.at_bats,
            batting.hits, batting.home_runs, batting.rbi,
            batting.avg.toFixed(3), batting.obp.toFixed(3),
            batting.slg.toFixed(3), batting.ops.toFixed(3),
          ]]}
        />
      )}

      {/* Advanced batting */}
      {batting && batting.plate_appearances > 0 && (
        <StatTable
          title="Advanced"
          headers={['', 'BABIP', 'ISO', 'K%', 'BB%', 'wRC+', 'WAR', 'AvgDist', 'MaxDist']}
          rows={[[
            player.name,
            batting.babip.toFixed(3), batting.iso.toFixed(3),
            (batting.k_pct * 100).toFixed(1) + '%', (batting.bb_pct * 100).toFixed(1) + '%',
            batting.wrc_plus, batting.war.toFixed(1),
            batting.avg_hit_distance ?? '-', batting.max_hit_distance ?? '-',
          ]]}
        />
      )}

      {/* Split selector */}
      <Text style={styles.sectionTitle}>Splits</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.splitScroll}>
        <View style={styles.splitRow}>
          {SPLITS.map(s => (
            <TouchableOpacity
              key={s.key}
              style={[styles.splitChip, selectedSplit === s.key && styles.splitChipActive]}
              onPress={() => setSelectedSplit(s.key)}
            >
              <Text style={[styles.splitChipText, selectedSplit === s.key && styles.splitChipTextActive]}>
                {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {splitStats && splitStats.plate_appearances > 0 && (
        <StatTable
          title={`Split: ${SPLITS.find(s => s.key === selectedSplit)?.label}`}
          headers={['PA', 'AVG', 'OBP', 'SLG', 'OPS', 'K%', 'BB%']}
          rows={[[
            splitStats.plate_appearances,
            splitStats.avg.toFixed(3), splitStats.obp.toFixed(3),
            splitStats.slg.toFixed(3), splitStats.ops.toFixed(3),
            (splitStats.k_pct * 100).toFixed(1) + '%',
            (splitStats.bb_pct * 100).toFixed(1) + '%',
          ]]}
        />
      )}

      {/* Pitching stats */}
      {pitching && pitching.games > 0 && (
        <StatTable
          title="Pitching"
          headers={['', 'G', 'IP', 'ERA', 'WHIP', 'K', 'BB', 'K/9', 'FIP']}
          rows={[[
            player.name,
            pitching.games, pitching.innings_pitched.toFixed(1),
            pitching.era.toFixed(2), pitching.whip.toFixed(2),
            pitching.strikeouts, pitching.walks_allowed,
            pitching.k_per_9.toFixed(2), pitching.fip.toFixed(2),
          ]]}
        />
      )}

      {/* Spray chart */}
      {atBats.length > 0 && (
        <View style={styles.chartSection}>
          <Text style={styles.sectionTitle}>Spray Chart</Text>
          <SprayChart atBats={atBats} width={280} height={200} />
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a2e',
    padding: 16, paddingTop: 12,
  },
  numberBadge: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFD700',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  numberText: { fontSize: 20, fontWeight: '800', color: '#1a1a2e' },
  headerInfo: { flex: 1 },
  playerName: { fontSize: 20, fontWeight: '700', color: '#fff' },
  playerDetails: { fontSize: 13, color: '#ccc', marginTop: 2 },
  speedText: { fontSize: 12, color: '#aaa', marginTop: 1 },
  editButton: {
    paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#2196F3',
    borderRadius: 8,
  },
  editButtonText: { color: '#fff', fontWeight: '600' },
  sectionTitle: {
    fontSize: 16, fontWeight: '700', color: '#333', marginHorizontal: 16,
    marginTop: 16, marginBottom: 8,
  },
  splitScroll: { marginHorizontal: 12 },
  splitRow: { flexDirection: 'row', gap: 6, paddingHorizontal: 4 },
  splitChip: {
    paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#e0e0e0',
    borderRadius: 16,
  },
  splitChipActive: { backgroundColor: '#1a1a2e' },
  splitChipText: { fontSize: 12, color: '#666', fontWeight: '500' },
  splitChipTextActive: { color: '#fff' },
  chartSection: { alignItems: 'center', marginTop: 8 },
});
