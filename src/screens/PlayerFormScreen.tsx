import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { createPlayer, updatePlayer, getPlayerById } from '../database/players';
import { useApp } from '../context/AppContext';
import { Team, Position, BatsHand, ThrowsHand, InjuryStatus } from '../models/types';

const POSITIONS: Position[] = ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF', 'DH', 'UTIL'];
const BATS_OPTIONS: BatsHand[] = ['L', 'R', 'S'];
const THROWS_OPTIONS: ThrowsHand[] = ['L', 'R'];
const INJURY_OPTIONS: InjuryStatus[] = ['healthy', 'day-to-day', 'IL', 'out'];

export default function PlayerFormScreen({ navigation, route }: any) {
  const { refreshPlayers } = useApp();
  const playerId = route.params?.playerId;
  const defaultTeam = route.params?.team || 'Varsity';

  const [name, setName] = useState('');
  const [team, setTeam] = useState<Team>(defaultTeam);
  const [primaryPos, setPrimaryPos] = useState<Position>('P');
  const [secondaryPos, setSecondaryPos] = useState<Position | ''>('');
  const [bats, setBats] = useState<BatsHand>('R');
  const [throws_, setThrows] = useState<ThrowsHand>('R');
  const [injury, setInjury] = useState<InjuryStatus>('healthy');
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [sprintSpeed, setSprintSpeed] = useState('');
  const [homeToFirst, setHomeToFirst] = useState('');

  useEffect(() => {
    if (playerId) {
      (async () => {
        const p = await getPlayerById(playerId);
        if (p) {
          setName(p.name);
          setTeam(p.team);
          setPrimaryPos(p.primary_position);
          setSecondaryPos(p.secondary_position || '');
          setBats(p.bats);
          setThrows(p.throws);
          setInjury(p.injury_status);
          setJerseyNumber(p.jersey_number || '');
          setSprintSpeed(p.sprint_speed?.toString() || '');
          setHomeToFirst(p.home_to_first?.toString() || '');
        }
      })();
    }
  }, [playerId]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Player name is required');
      return;
    }

    try {
      const data = {
        name: name.trim(),
        team,
        primary_position: primaryPos,
        secondary_position: secondaryPos || null,
        bats,
        throws: throws_,
        injury_status: injury,
        jersey_number: jerseyNumber || null,
        sprint_speed: sprintSpeed ? parseFloat(sprintSpeed) : null,
        home_to_first: homeToFirst ? parseFloat(homeToFirst) : null,
      };

      if (playerId) {
        await updatePlayer(playerId, data);
      } else {
        await createPlayer(data);
      }

      await refreshPlayers();
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', 'Failed to save player');
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{playerId ? 'Edit Player' : 'Add Player'}</Text>

      <Text style={styles.label}>Name *</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Player name" />

      <Text style={styles.label}>Jersey Number</Text>
      <TextInput style={styles.input} value={jerseyNumber} onChangeText={setJerseyNumber} placeholder="#" keyboardType="number-pad" />

      <Text style={styles.label}>Team</Text>
      <View style={styles.optionRow}>
        {(['Varsity', 'JV', 'Frosh'] as Team[]).map(t => (
          <TouchableOpacity key={t} style={[styles.option, team === t && styles.optionActive]} onPress={() => setTeam(t)}>
            <Text style={[styles.optionText, team === t && styles.optionTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Primary Position</Text>
      <View style={styles.optionRow}>
        {POSITIONS.map(p => (
          <TouchableOpacity key={p} style={[styles.option, primaryPos === p && styles.optionActive]} onPress={() => setPrimaryPos(p)}>
            <Text style={[styles.optionText, primaryPos === p && styles.optionTextActive]}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Secondary Position (optional)</Text>
      <View style={styles.optionRow}>
        <TouchableOpacity style={[styles.option, !secondaryPos && styles.optionActive]} onPress={() => setSecondaryPos('')}>
          <Text style={[styles.optionText, !secondaryPos && styles.optionTextActive]}>None</Text>
        </TouchableOpacity>
        {POSITIONS.filter(p => p !== primaryPos).map(p => (
          <TouchableOpacity key={p} style={[styles.option, secondaryPos === p && styles.optionActive]} onPress={() => setSecondaryPos(p)}>
            <Text style={[styles.optionText, secondaryPos === p && styles.optionTextActive]}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Bats</Text>
      <View style={styles.optionRow}>
        {BATS_OPTIONS.map(b => (
          <TouchableOpacity key={b} style={[styles.option, bats === b && styles.optionActive]} onPress={() => setBats(b)}>
            <Text style={[styles.optionText, bats === b && styles.optionTextActive]}>{b === 'S' ? 'Switch' : b}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Throws</Text>
      <View style={styles.optionRow}>
        {THROWS_OPTIONS.map(t => (
          <TouchableOpacity key={t} style={[styles.option, throws_ === t && styles.optionActive]} onPress={() => setThrows(t)}>
            <Text style={[styles.optionText, throws_ === t && styles.optionTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Injury Status</Text>
      <View style={styles.optionRow}>
        {INJURY_OPTIONS.map(i => (
          <TouchableOpacity key={i} style={[styles.option, injury === i && styles.optionActive]} onPress={() => setInjury(i)}>
            <Text style={[styles.optionText, injury === i && styles.optionTextActive]}>{i}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Sprint Speed (ft/s)</Text>
      <TextInput style={styles.input} value={sprintSpeed} onChangeText={setSprintSpeed} placeholder="e.g. 27.5" keyboardType="decimal-pad" />

      <Text style={styles.label}>Home to First (seconds)</Text>
      <TextInput style={styles.input} value={homeToFirst} onChangeText={setHomeToFirst} placeholder="e.g. 4.2" keyboardType="decimal-pad" />

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>{playerId ? 'Update Player' : 'Add Player'}</Text>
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
  saveButton: {
    backgroundColor: '#2196F3', borderRadius: 12, padding: 16,
    alignItems: 'center', marginTop: 24,
  },
  saveButtonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
