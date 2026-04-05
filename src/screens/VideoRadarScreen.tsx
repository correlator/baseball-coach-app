import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { updatePlayer } from '../database/players';
import { calculateSpeed, calculateBatSpeed, calculateSprintSpeed, FPS_PRESETS, DISTANCE_PRESETS } from '../utils/videoAnalysis';
import BigButton from '../components/BigButton';

type MeasurementType = 'pitch_speed' | 'bat_speed' | 'sprint_speed' | 'home_to_first';

export default function VideoRadarScreen({ navigation }: any) {
  const { players, selectedTeam, refreshPlayers } = useApp();

  const [measureType, setMeasureType] = useState<MeasurementType>('pitch_speed');
  const [frameA, setFrameA] = useState('');
  const [frameB, setFrameB] = useState('');
  const [fps, setFps] = useState('60');
  const [distance, setDistance] = useState('60.5');
  const [selectedPlayerId, setSelectedPlayerId] = useState<number | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [manualSpeed, setManualSpeed] = useState('');

  const teamPlayers = players.filter(p => p.team === selectedTeam);

  const handleCalculate = () => {
    const fA = parseInt(frameA);
    const fB = parseInt(frameB);
    const fpsVal = parseInt(fps);
    const dist = parseFloat(distance);

    if (isNaN(fA) || isNaN(fB) || isNaN(fpsVal) || isNaN(dist)) {
      Alert.alert('Error', 'Fill in all fields with valid numbers');
      return;
    }

    if (measureType === 'pitch_speed') {
      const r = calculateSpeed(fA, fB, dist, fpsVal);
      setResult(`Pitch Speed: ${r.speedMph} mph\nTime: ${r.timeSeconds}s over ${r.distanceFeet} ft\nFrames: ${r.frameCount} @ ${fpsVal} fps`);
    } else if (measureType === 'bat_speed') {
      const speed = calculateBatSpeed(dist, fA, fB, fpsVal);
      setResult(`Bat Speed: ${speed} mph`);
    } else if (measureType === 'sprint_speed' || measureType === 'home_to_first') {
      const r = calculateSprintSpeed(fA, fB, dist, fpsVal);
      setResult(`Speed: ${r.speedMph} mph (${r.speedFtPerSec} ft/s)\nTime: ${r.timeSeconds}s`);
    }
  };

  const handleManualEntry = () => {
    const speed = parseFloat(manualSpeed);
    if (isNaN(speed)) {
      Alert.alert('Error', 'Enter a valid speed');
      return;
    }
    setResult(`Manual Entry: ${speed} mph`);
  };

  const saveToPlayer = async () => {
    if (!selectedPlayerId || !result) return;

    try {
      if (measureType === 'sprint_speed') {
        // Extract ft/s from result
        const match = result.match(/([\d.]+) ft\/s/);
        if (match) {
          await updatePlayer(selectedPlayerId, { sprint_speed: parseFloat(match[1]) });
        }
      } else if (measureType === 'home_to_first') {
        const match = result.match(/Time: ([\d.]+)s/);
        if (match) {
          await updatePlayer(selectedPlayerId, { home_to_first: parseFloat(match[1]) });
        }
      }
      await refreshPlayers();
      Alert.alert('Saved', 'Measurement saved to player profile');
    } catch {
      Alert.alert('Error', 'Failed to save');
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Video Radar Gun</Text>
      <Text style={styles.subtitle}>
        Record video, then enter frame numbers to calculate speed
      </Text>

      {/* Measurement type */}
      <Text style={styles.label}>Measurement Type</Text>
      <View style={styles.optionRow}>
        {[
          { key: 'pitch_speed', label: 'Pitch Speed' },
          { key: 'bat_speed', label: 'Bat Speed' },
          { key: 'sprint_speed', label: 'Sprint Speed' },
          { key: 'home_to_first', label: 'Home to 1st' },
        ].map(opt => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.option, measureType === opt.key && styles.optionActive]}
            onPress={() => {
              setMeasureType(opt.key as MeasurementType);
              setResult(null);
              // Set default distance
              if (opt.key === 'pitch_speed') setDistance('60.5');
              else if (opt.key === 'home_to_first') setDistance('90');
              else if (opt.key === 'sprint_speed') setDistance('180');
              else setDistance('3'); // bat arc length estimate
            }}
          >
            <Text style={[styles.optionText, measureType === opt.key && styles.optionTextActive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Frame inputs */}
      <Text style={styles.sectionTitle}>From Video Frames</Text>

      <Text style={styles.label}>Start Frame #</Text>
      <TextInput style={styles.input} value={frameA} onChangeText={setFrameA} keyboardType="number-pad" placeholder="e.g. 120" />

      <Text style={styles.label}>End Frame #</Text>
      <TextInput style={styles.input} value={frameB} onChangeText={setFrameB} keyboardType="number-pad" placeholder="e.g. 130" />

      <Text style={styles.label}>Video FPS</Text>
      <View style={styles.presetRow}>
        {FPS_PRESETS.map(p => (
          <TouchableOpacity
            key={p.value}
            style={[styles.preset, fps === p.value.toString() && styles.presetActive]}
            onPress={() => setFps(p.value.toString())}
          >
            <Text style={[styles.presetText, fps === p.value.toString() && styles.presetTextActive]}>
              {p.value}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Distance (feet)</Text>
      <TextInput style={styles.input} value={distance} onChangeText={setDistance} keyboardType="decimal-pad" placeholder="e.g. 60.5" />
      <View style={styles.presetRow}>
        {DISTANCE_PRESETS.map(p => (
          <TouchableOpacity
            key={p.label}
            style={[styles.preset, distance === p.value.toString() && styles.presetActive]}
            onPress={() => setDistance(p.value.toString())}
          >
            <Text style={[styles.presetText, distance === p.value.toString() && styles.presetTextActive]} numberOfLines={1}>
              {p.value}ft
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <BigButton title="Calculate Speed" color="#4CAF50" onPress={handleCalculate} style={{ marginHorizontal: 0, marginTop: 12 }} />

      {/* Manual override */}
      <Text style={styles.sectionTitle}>Or Manual Entry</Text>
      <View style={styles.manualRow}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          value={manualSpeed}
          onChangeText={setManualSpeed}
          keyboardType="decimal-pad"
          placeholder="Speed in mph"
        />
        <BigButton title="Set" color="#2196F3" size="medium" onPress={handleManualEntry} />
      </View>

      {/* Result display */}
      {result && (
        <View style={styles.resultBox}>
          <Text style={styles.resultText}>{result}</Text>
        </View>
      )}

      {/* Save to player */}
      {result && (measureType === 'sprint_speed' || measureType === 'home_to_first') && (
        <View style={styles.saveSection}>
          <Text style={styles.label}>Save to Player</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.playerChips}>
              {teamPlayers.map(p => (
                <TouchableOpacity
                  key={p.id}
                  style={[styles.playerChip, selectedPlayerId === p.id && styles.playerChipActive]}
                  onPress={() => setSelectedPlayerId(p.id)}
                >
                  <Text style={[styles.playerChipText, selectedPlayerId === p.id && styles.playerChipTextActive]}>
                    {p.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          {selectedPlayerId && (
            <BigButton title="Save to Player" color="#FF9800" size="medium" onPress={saveToPlayer} style={{ marginTop: 8 }} />
          )}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  title: { fontSize: 24, fontWeight: '700', color: '#1a1a2e' },
  subtitle: { fontSize: 13, color: '#888', marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#555', marginTop: 10, marginBottom: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginTop: 20, marginBottom: 8 },
  input: {
    backgroundColor: '#fff', borderRadius: 10, padding: 12, fontSize: 16,
    borderWidth: 1, borderColor: '#ddd',
  },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  option: {
    paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8,
    backgroundColor: '#e8e8e8', borderWidth: 1, borderColor: '#ddd',
  },
  optionActive: { backgroundColor: '#1a1a2e', borderColor: '#1a1a2e' },
  optionText: { fontSize: 12, color: '#555', fontWeight: '500' },
  optionTextActive: { color: '#fff' },
  presetRow: { flexDirection: 'row', gap: 6, marginTop: 6 },
  preset: {
    paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16,
    backgroundColor: '#e0e0e0',
  },
  presetActive: { backgroundColor: '#1a1a2e' },
  presetText: { fontSize: 12, color: '#666' },
  presetTextActive: { color: '#fff' },
  manualRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  resultBox: {
    backgroundColor: '#E8F5E9', borderRadius: 12, padding: 16, marginTop: 16,
    borderWidth: 1, borderColor: '#4CAF50',
  },
  resultText: { fontSize: 16, color: '#2E7D32', fontWeight: '600', lineHeight: 24 },
  saveSection: { marginTop: 16 },
  playerChips: { flexDirection: 'row', gap: 6, paddingVertical: 4 },
  playerChip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
    backgroundColor: '#e0e0e0',
  },
  playerChipActive: { backgroundColor: '#FF9800' },
  playerChipText: { fontSize: 13, color: '#666' },
  playerChipTextActive: { color: '#fff', fontWeight: '600' },
});
