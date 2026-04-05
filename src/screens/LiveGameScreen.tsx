import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, FlatList } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useGame } from '../context/GameContext';
import { useApp } from '../context/AppContext';
import { getGameById, updateGameStatus, updateGameScore } from '../database/games';
import { loadGameState } from '../database/stats';
import { createAtBat } from '../database/atbats';
import { getPlayerById } from '../database/players';
import { getBattingStats } from '../database/stats';
import { Game, Player, BattingStats } from '../models/types';
import Scoreboard from '../components/Scoreboard';
import PitchZoneGrid from '../components/PitchZoneGrid';

export default function LiveGameScreen({ navigation, route }: any) {
  const { gameId } = route.params;
  const { state, dispatch, persistState } = useGame();
  const { players, refreshGames } = useApp();
  const [game, setGame] = useState<Game | null>(null);
  const [currentBatter, setCurrentBatter] = useState<Player | null>(null);
  const [batterStats, setBatterStats] = useState<BattingStats | null>(null);
  const [showLineupSetup, setShowLineupSetup] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadGame();
    }, [gameId])
  );

  useEffect(() => {
    loadCurrentBatter();
  }, [state.currentBatterIndexUs, state.currentBatterIndexThem, state.half, state.battingOrderUs]);

  useEffect(() => {
    // Auto-switch half inning when 3 outs
    if (state.outs >= 3) {
      dispatch({ type: 'NEXT_HALF_INNING' });
    }
  }, [state.outs]);

  const loadGame = async () => {
    const g = await getGameById(gameId);
    setGame(g);

    // Try to restore saved state
    if (state.gameId !== gameId) {
      const savedState = await loadGameState(gameId);
      if (savedState) {
        try {
          dispatch({ type: 'RESTORE_STATE', payload: JSON.parse(savedState) });
        } catch {}
      } else {
        dispatch({ type: 'INIT_GAME', payload: { gameId } });
      }
    }

    // Check if lineup needs setup
    if (state.battingOrderUs.length === 0) {
      setShowLineupSetup(true);
    }
  };

  const loadCurrentBatter = async () => {
    const isOurBatting = state.half === 'bottom';
    if (isOurBatting && state.battingOrderUs.length > 0) {
      const batterId = state.battingOrderUs[state.currentBatterIndexUs];
      if (batterId) {
        const p = await getPlayerById(batterId);
        setCurrentBatter(p);
        if (p) {
          const stats = await getBattingStats(p.id);
          setBatterStats(stats);
        }
      }
    } else {
      setCurrentBatter(null);
      setBatterStats(null);
    }
  };

  const startAtBat = async () => {
    const isOurBatting = state.half === 'bottom';
    let batterId: number;

    if (isOurBatting && state.battingOrderUs.length > 0) {
      batterId = state.battingOrderUs[state.currentBatterIndexUs];
    } else {
      // For opponent batters, use a placeholder
      batterId = 0;
    }

    if (batterId <= 0 && isOurBatting) {
      Alert.alert('Setup Required', 'Set up your batting order first.');
      return;
    }

    const runnersStr = [
      state.runners.first ? '1' : '',
      state.runners.second ? '2' : '',
      state.runners.third ? '3' : '',
    ].filter(Boolean).join(',');

    // Determine high leverage: runners in scoring position with < 2 outs in 7th+
    const isHighLev = state.inning >= 7 &&
      (state.runners.second != null || state.runners.third != null) &&
      state.outs < 2;

    if (isOurBatting && batterId > 0) {
      const atBatId = await createAtBat({
        game_id: gameId,
        inning: state.inning,
        half: state.half,
        batter_id: batterId,
        pitcher_id: null,
        outs_before: state.outs,
        runners_on: runnersStr,
        is_high_leverage: isHighLev,
      });

      dispatch({ type: 'SET_AT_BAT_ID', payload: atBatId });

      navigation.navigate('PitchEntry', {
        gameId,
        atBatId,
        batterName: currentBatter?.name || 'Batter',
        isOurBatter: true,
      });
    } else {
      // Opponent at bat - still track pitches for our pitcher
      const atBatId = await createAtBat({
        game_id: gameId,
        inning: state.inning,
        half: state.half,
        batter_id: batterId || 1, // placeholder
        pitcher_id: state.currentPitcherId,
        outs_before: state.outs,
        runners_on: runnersStr,
        is_high_leverage: isHighLev,
      });

      dispatch({ type: 'SET_AT_BAT_ID', payload: atBatId });

      const batterLabel = state.battingOrderThem[state.currentBatterIndexThem] || `Batter #${state.currentBatterIndexThem + 1}`;
      navigation.navigate('PitchEntry', {
        gameId,
        atBatId,
        batterName: batterLabel,
        isOurBatter: false,
      });
    }
  };

  const setLineup = () => {
    const teamPlayers = players.filter(p => p.team === game?.team);
    if (teamPlayers.length === 0) {
      Alert.alert('No Players', 'Add players to your roster first.');
      return;
    }
    // Simple lineup: use first 9 players
    const lineup = teamPlayers.slice(0, 9).map(p => p.id);
    dispatch({ type: 'SET_LINEUP_US', payload: lineup });
    setShowLineupSetup(false);
    persistState();
  };

  const setPitcher = () => {
    const pitchers = players.filter(
      p => p.team === game?.team && (p.primary_position === 'P' || p.secondary_position === 'P')
    );
    if (pitchers.length === 0) {
      Alert.alert('No Pitchers', 'No players with pitcher position found.');
      return;
    }
    // Use first available pitcher
    Alert.alert('Select Pitcher', 'Choose your pitcher:', [
      ...pitchers.map(p => ({
        text: `${p.name} (#${p.jersey_number || '?'})`,
        onPress: () => {
          dispatch({ type: 'SET_PITCHER', payload: p.id });
          persistState();
        },
      })),
      { text: 'Cancel', style: 'cancel' as const },
    ]);
  };

  const endGame = async () => {
    Alert.alert('End Game', 'Are you sure you want to end this game?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'End Game',
        onPress: async () => {
          await updateGameStatus(gameId, 'complete');
          await updateGameScore(gameId, state.scoreUs, state.scoreThem);
          await refreshGames();
          navigation.goBack();
        },
      },
    ]);
  };

  if (!game) return <View style={styles.container}><Text>Loading...</Text></View>;

  return (
    <ScrollView style={styles.container}>
      <Scoreboard
        state={state}
        opponent={game.opponent}
        teamName={game.team}
      />

      {/* Pitch count */}
      {state.currentPitcherId && (
        <View style={styles.pitchCountRow}>
          <Text style={styles.pitchCountLabel}>Pitch Count:</Text>
          <Text style={styles.pitchCountValue}>
            {state.pitchCountByPitcher[state.currentPitcherId] || 0}
          </Text>
        </View>
      )}

      {/* Current at-bat zone chart */}
      {state.currentAtBatPitches.length > 0 && (
        <View style={styles.zoneSection}>
          <Text style={styles.sectionTitle}>Current At-Bat</Text>
          <PitchZoneGrid pitches={state.currentAtBatPitches} readOnly />
        </View>
      )}

      {/* Current batter stats */}
      {currentBatter && batterStats && (
        <View style={styles.batterInfo}>
          <Text style={styles.batterName}>
            Now Batting: {currentBatter.name} ({currentBatter.primary_position})
          </Text>
          <Text style={styles.batterLine}>
            AVG: {batterStats.avg.toFixed(3)} | OBP: {batterStats.obp.toFixed(3)} | OPS: {batterStats.ops.toFixed(3)}
          </Text>
        </View>
      )}

      {/* Action buttons */}
      <View style={styles.actions}>
        {showLineupSetup ? (
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#FF9800' }]} onPress={setLineup}>
            <Text style={styles.actionBtnText}>Quick Set Lineup</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#4CAF50' }]} onPress={startAtBat}>
            <Text style={styles.actionBtnText}>
              {state.half === 'top' ? 'Record Opponent At-Bat' : 'Next Batter'}
            </Text>
          </TouchableOpacity>
        )}

        <View style={styles.actionRow}>
          <TouchableOpacity style={[styles.smallBtn, { backgroundColor: '#2196F3' }]} onPress={setPitcher}>
            <Text style={styles.smallBtnText}>Set Pitcher</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.smallBtn, { backgroundColor: '#9C27B0' }]}
            onPress={() => dispatch({ type: 'NEXT_HALF_INNING' })}
          >
            <Text style={styles.smallBtnText}>Next Half</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.smallBtn, { backgroundColor: '#F44336' }]} onPress={endGame}>
            <Text style={styles.smallBtnText}>End Game</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  pitchCountRow: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    paddingVertical: 6,
  },
  pitchCountLabel: { fontSize: 14, color: '#666', marginRight: 6 },
  pitchCountValue: { fontSize: 20, fontWeight: '700', color: '#1a1a2e' },
  zoneSection: { alignItems: 'center', marginVertical: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 4 },
  batterInfo: {
    backgroundColor: '#fff', margin: 8, padding: 12, borderRadius: 10,
    borderLeftWidth: 4, borderLeftColor: '#2196F3',
  },
  batterName: { fontSize: 15, fontWeight: '700', color: '#333' },
  batterLine: { fontSize: 13, color: '#666', marginTop: 4 },
  actions: { padding: 12 },
  actionBtn: {
    padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 8,
  },
  actionBtnText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  actionRow: { flexDirection: 'row', gap: 8 },
  smallBtn: {
    flex: 1, padding: 10, borderRadius: 8, alignItems: 'center',
  },
  smallBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
});
