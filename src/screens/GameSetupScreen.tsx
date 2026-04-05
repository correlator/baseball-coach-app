import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { useGame } from '../context/GameContext';
import { createGame, updateGameStatus } from '../database/games';
import { Team, HomeAway, DayNight, ThrowsHand } from '../models/types';

export default function GameSetupScreen({ navigation }: any) {
  const { selectedTeam, refreshGames } = useApp();
  const { dispatch } = useGame();

  const [opponent, setOpponent] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [team, setTeam] = useState<Team>(selectedTeam);
  const [location, setLocation] = useState<HomeAway>('home');
  const [dayNight, setDayNight] = useState<DayNight>('day');
  const [starterHand, setStarterHand] = useState<ThrowsHand | ''>('');
  const [parkName, setParkName] = useState('');
  const [weather, setWeather] = useState('');

  const handleStartGame = async () => {
    if (!opponent.trim()) {
      Alert.alert('Error', 'Opponent name is required');
      return;
    }

    try {
      const gameId = await createGame({
        date,
        opponent: opponent.trim(),
        team,
        location,
        day_night: dayNight,
        park_name: parkName || undefined,
        weather: weather || undefined,
        opponent_starter_hand: starterHand || undefined,
      });

      await updateGameStatus(gameId, 'live');
      await refreshGames();

      dispatch({
        type: 'INIT_GAME',
        payload: {
          gameId,
          inning: 1,
          half: 'top',
          outs: 0,
          balls: 0,
          strikes: 0,
          runners: { first: null, second: null, third: null },
          scoreUs: 0,
          scoreThem: 0,
          hitsUs: 0,
          hitsThem: 0,
          errorsUs: 0,
          errorsThem: 0,
          battingOrderUs: [],
          battingOrderThem: [],
          currentBatterIndexUs: 0,
          currentBatterIndexThem: 0,
          currentPitcherId: null,
          pitchCountByPitcher: {},
          currentAtBatId: null,
          currentAtBatPitches: [],
          inningScores: { us: [], them: [] },
        },
      });

      navigation.replace('LiveGame', { gameId });
    } catch (err) {
      Alert.alert('Error', 'Failed to create game');
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>New Game</Text>

      <Text style={styles.label}>Opponent *</Text>
      <TextInput style={styles.input} value={opponent} onChangeText={setOpponent} placeholder="e.g. Lincoln High" />

      <Text style={styles.label}>Date</Text>
      <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />

      <Text style={styles.label}>Team</Text>
      <View style={styles.optionRow}>
        {(['Varsity', 'JV', 'Frosh'] as Team[]).map(t => (
          <TouchableOpacity key={t} style={[styles.option, team === t && styles.optionActive]} onPress={() => setTeam(t)}>
            <Text style={[styles.optionText, team === t && styles.optionTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Location</Text>
      <View style={styles.optionRow}>
        {(['home', 'away'] as HomeAway[]).map(l => (
          <TouchableOpacity key={l} style={[styles.option, location === l && styles.optionActive]} onPress={() => setLocation(l)}>
            <Text style={[styles.optionText, location === l && styles.optionTextActive]}>{l.charAt(0).toUpperCase() + l.slice(1)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Day/Night</Text>
      <View style={styles.optionRow}>
        {(['day', 'night'] as DayNight[]).map(d => (
          <TouchableOpacity key={d} style={[styles.option, dayNight === d && styles.optionActive]} onPress={() => setDayNight(d)}>
            <Text style={[styles.optionText, dayNight === d && styles.optionTextActive]}>{d.charAt(0).toUpperCase() + d.slice(1)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Opponent Starter Hand</Text>
      <View style={styles.optionRow}>
        <TouchableOpacity style={[styles.option, !starterHand && styles.optionActive]} onPress={() => setStarterHand('')}>
          <Text style={[styles.optionText, !starterHand && styles.optionTextActive]}>Unknown</Text>
        </TouchableOpacity>
        {(['L', 'R'] as ThrowsHand[]).map(h => (
          <TouchableOpacity key={h} style={[styles.option, starterHand === h && styles.optionActive]} onPress={() => setStarterHand(h)}>
            <Text style={[styles.optionText, starterHand === h && styles.optionTextActive]}>{h === 'L' ? 'Left' : 'Right'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Park Name (optional)</Text>
      <TextInput style={styles.input} value={parkName} onChangeText={setParkName} placeholder="e.g. Memorial Field" />

      <Text style={styles.label}>Weather (optional)</Text>
      <TextInput style={styles.input} value={weather} onChangeText={setWeather} placeholder="e.g. Sunny, 72F" />

      <TouchableOpacity style={styles.startButton} onPress={handleStartGame}>
        <Text style={styles.startButtonText}>Start Game</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.lineupButton}
        onPress={() => navigation.navigate('BattingOrder', { team, opponentHand: starterHand || undefined })}
      >
        <Text style={styles.lineupButtonText}>Generate Lineup First</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  title: { fontSize: 24, fontWeight: '700', color: '#1a1a2e', marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#555', marginTop: 12, marginBottom: 6 },
  input: {
    backgroundColor: '#fff', borderRadius: 10, padding: 12, fontSize: 16,
    borderWidth: 1, borderColor: '#ddd',
  },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  option: {
    paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8,
    backgroundColor: '#e8e8e8', borderWidth: 1, borderColor: '#ddd',
  },
  optionActive: { backgroundColor: '#1a1a2e', borderColor: '#1a1a2e' },
  optionText: { fontSize: 13, color: '#555', fontWeight: '500' },
  optionTextActive: { color: '#fff' },
  startButton: {
    backgroundColor: '#4CAF50', borderRadius: 12, padding: 16,
    alignItems: 'center', marginTop: 24,
  },
  startButtonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  lineupButton: {
    backgroundColor: '#FF9800', borderRadius: 12, padding: 14,
    alignItems: 'center', marginTop: 12,
  },
  lineupButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
