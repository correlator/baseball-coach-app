import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { getBattingStats, getPitchingStats } from '../database/stats';
import { Player, BattingStats, PitchingStats } from '../models/types';
import StatTable from '../components/StatTable';

type StatView = 'batting' | 'pitching' | 'advanced';

export default function StatsScreen({ navigation }: any) {
  const { players, selectedTeam } = useApp();
  const [view, setView] = useState<StatView>('batting');
  const [battingData, setBattingData] = useState<{ player: Player; stats: BattingStats }[]>([]);
  const [pitchingData, setPitchingData] = useState<{ player: Player; stats: PitchingStats }[]>([]);
  const [sortBy, setSortBy] = useState<string>('ops');

  const teamPlayers = players.filter(p => p.team === selectedTeam);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [selectedTeam, players])
  );

  const loadStats = async () => {
    const batResults: { player: Player; stats: BattingStats }[] = [];
    const pitchResults: { player: Player; stats: PitchingStats }[] = [];

    for (const player of teamPlayers) {
      const bat = await getBattingStats(player.id);
      if (bat.plate_appearances > 0) {
        batResults.push({ player, stats: bat });
      }

      if (player.primary_position === 'P' || player.secondary_position === 'P') {
        const pitch = await getPitchingStats(player.id);
        if (pitch.games > 0) {
          pitchResults.push({ player, stats: pitch });
        }
      }
    }

    // Sort batting by OPS descending
    batResults.sort((a, b) => b.stats.ops - a.stats.ops);
    pitchResults.sort((a, b) => a.stats.era - b.stats.era);

    setBattingData(batResults);
    setPitchingData(pitchResults);
  };

  const sortBatting = (key: string) => {
    setSortBy(key);
    const sorted = [...battingData].sort((a, b) => {
      const av = (a.stats as any)[key] ?? 0;
      const bv = (b.stats as any)[key] ?? 0;
      return bv - av;
    });
    setBattingData(sorted);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{selectedTeam} Stats</Text>

      {/* View tabs */}
      <View style={styles.tabs}>
        {(['batting', 'pitching', 'advanced'] as StatView[]).map(v => (
          <TouchableOpacity
            key={v}
            style={[styles.tab, view === v && styles.tabActive]}
            onPress={() => setView(v)}
          >
            <Text style={[styles.tabText, view === v && styles.tabTextActive]}>
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {view === 'batting' && (
        <>
          {/* Sort buttons */}
          <View style={styles.sortRow}>
            <Text style={styles.sortLabel}>Sort by:</Text>
            {['ops', 'avg', 'home_runs', 'rbi', 'hits'].map(s => (
              <TouchableOpacity
                key={s}
                style={[styles.sortChip, sortBy === s && styles.sortChipActive]}
                onPress={() => sortBatting(s)}
              >
                <Text style={[styles.sortChipText, sortBy === s && styles.sortChipTextActive]}>
                  {s === 'home_runs' ? 'HR' : s.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <StatTable
            title="Team Batting"
            headers={['Player', 'G', 'PA', 'H', 'HR', 'RBI', 'AVG', 'OBP', 'SLG', 'OPS']}
            rows={battingData.map(d => [
              d.player.name,
              d.stats.games, d.stats.plate_appearances, d.stats.hits,
              d.stats.home_runs, d.stats.rbi,
              d.stats.avg.toFixed(3), d.stats.obp.toFixed(3),
              d.stats.slg.toFixed(3), d.stats.ops.toFixed(3),
            ])}
          />
        </>
      )}

      {view === 'advanced' && (
        <StatTable
          title="Advanced Batting"
          headers={['Player', 'BABIP', 'ISO', 'K%', 'BB%', 'wRC+', 'WAR', 'AvgDist']}
          rows={battingData.map(d => [
            d.player.name,
            d.stats.babip.toFixed(3), d.stats.iso.toFixed(3),
            (d.stats.k_pct * 100).toFixed(1) + '%',
            (d.stats.bb_pct * 100).toFixed(1) + '%',
            d.stats.wrc_plus, d.stats.war.toFixed(1),
            d.stats.avg_hit_distance ?? '-',
          ])}
        />
      )}

      {view === 'pitching' && (
        <StatTable
          title="Team Pitching"
          headers={['Player', 'G', 'IP', 'ERA', 'WHIP', 'K', 'BB', 'K/9', 'FIP']}
          rows={pitchingData.map(d => [
            d.player.name,
            d.stats.games, d.stats.innings_pitched.toFixed(1),
            d.stats.era.toFixed(2), d.stats.whip.toFixed(2),
            d.stats.strikeouts, d.stats.walks_allowed,
            d.stats.k_per_9.toFixed(2), d.stats.fip.toFixed(2),
          ])}
        />
      )}

      {battingData.length === 0 && pitchingData.length === 0 && (
        <Text style={styles.emptyText}>No game data yet. Play some games!</Text>
      )}

      {/* Player list for detail view */}
      {battingData.length > 0 && (
        <View style={styles.playerList}>
          <Text style={styles.sectionTitle}>Tap for details</Text>
          {battingData.map(d => (
            <TouchableOpacity
              key={d.player.id}
              style={styles.playerRow}
              onPress={() => navigation.navigate('PlayerStats', { playerId: d.player.id })}
            >
              <Text style={styles.playerName}>{d.player.name}</Text>
              <Text style={styles.arrow}>{'\u203A'}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: '700', color: '#1a1a2e', margin: 16, marginBottom: 8 },
  tabs: {
    flexDirection: 'row', marginHorizontal: 12, backgroundColor: '#e0e0e0',
    borderRadius: 10, padding: 3, marginBottom: 12,
  },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#1a1a2e' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#666' },
  tabTextActive: { color: '#fff' },
  sortRow: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 12,
    marginBottom: 8, flexWrap: 'wrap', gap: 4,
  },
  sortLabel: { fontSize: 12, color: '#888', marginRight: 4 },
  sortChip: {
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
    backgroundColor: '#e0e0e0',
  },
  sortChipActive: { backgroundColor: '#1a1a2e' },
  sortChipText: { fontSize: 11, color: '#666', fontWeight: '500' },
  sortChipTextActive: { color: '#fff' },
  emptyText: { textAlign: 'center', color: '#999', padding: 40 },
  sectionTitle: {
    fontSize: 14, fontWeight: '600', color: '#555', margin: 16, marginBottom: 8,
  },
  playerList: { marginTop: 8 },
  playerRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#fff', marginHorizontal: 12, marginVertical: 2, padding: 14,
    borderRadius: 8,
  },
  playerName: { fontSize: 15, fontWeight: '600', color: '#333' },
  arrow: { fontSize: 20, color: '#ccc' },
});
