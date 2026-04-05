import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, Alert,
} from 'react-native';
import { useGame } from '../context/GameContext';
import { createPitch } from '../database/pitches';
import { completeAtBat } from '../database/atbats';
import {
  PitchCall, PitchType, ZoneLocation, AtBatResult, HitLocation, Pitch,
} from '../models/types';
import BigButton from '../components/BigButton';
import PitchZoneGrid from '../components/PitchZoneGrid';
import FieldZoneGrid from '../components/FieldZoneGrid';

const PITCH_TYPES: { label: string; value: PitchType }[] = [
  { label: '4-Seam', value: '4-seam' },
  { label: '2-Seam', value: '2-seam' },
  { label: 'Curve', value: 'curveball' },
  { label: 'Slider', value: 'slider' },
  { label: 'Change', value: 'changeup' },
  { label: 'Cutter', value: 'cutter' },
  { label: 'Knuckle', value: 'knuckleball' },
  { label: 'Other', value: 'other' },
];

const HIT_RESULTS: { label: string; value: AtBatResult; isHit: boolean }[] = [
  { label: 'Single', value: 'single', isHit: true },
  { label: 'Double', value: 'double', isHit: true },
  { label: 'Triple', value: 'triple', isHit: true },
  { label: 'Home Run', value: 'home_run', isHit: true },
  { label: 'Out', value: 'out', isHit: false },
  { label: 'FC', value: 'fielders_choice', isHit: false },
  { label: 'Sac Fly', value: 'sac_fly', isHit: false },
  { label: 'Sac Bunt', value: 'sac_bunt', isHit: false },
  { label: 'Error', value: 'error', isHit: false },
  { label: 'DP', value: 'double_play', isHit: false },
];

export default function PitchEntryScreen({ navigation, route }: any) {
  const { gameId, atBatId, batterName, isOurBatter } = route.params;
  const { state, dispatch, persistState } = useGame();

  const [selectedZone, setSelectedZone] = useState<ZoneLocation | null>(null);
  const [selectedPitchType, setSelectedPitchType] = useState<PitchType | null>(null);
  const [pitchSpeed, setPitchSpeed] = useState('');
  const [batSpeed, setBatSpeed] = useState('');
  const [pitchTypeOther, setPitchTypeOther] = useState('');

  // In-play state
  const [showInPlayPanel, setShowInPlayPanel] = useState(false);
  const [hitLocation, setHitLocation] = useState<HitLocation | null>(null);
  const [hitDistance, setHitDistance] = useState('');
  const [exitVelocity, setExitVelocity] = useState('');
  const [rbi, setRbi] = useState('0');

  const pitchNum = state.currentAtBatPitches.length + 1;

  const recordPitch = async (call: PitchCall) => {
    const pitchData: Pitch = {
      id: 0,
      at_bat_id: atBatId,
      sequence_num: pitchNum,
      call,
      pitch_type: selectedPitchType,
      pitch_type_other: selectedPitchType === 'other' ? pitchTypeOther : null,
      pitch_speed: pitchSpeed ? parseFloat(pitchSpeed) : null,
      zone_location: selectedZone,
      bat_speed: batSpeed ? parseFloat(batSpeed) : null,
      created_at: new Date().toISOString(),
    };

    await createPitch({
      at_bat_id: atBatId,
      sequence_num: pitchNum,
      call,
      pitch_type: selectedPitchType,
      pitch_type_other: selectedPitchType === 'other' ? pitchTypeOther : null,
      pitch_speed: pitchSpeed ? parseFloat(pitchSpeed) : null,
      zone_location: selectedZone,
      bat_speed: batSpeed ? parseFloat(batSpeed) : null,
    });

    dispatch({ type: 'RECORD_PITCH', payload: { call, pitch: pitchData } });

    // Reset optional fields
    setSelectedZone(null);
    setSelectedPitchType(null);
    setPitchSpeed('');
    setBatSpeed('');

    // Check for walk (4 balls)
    if (call === 'ball' && state.balls >= 3) {
      await finishAtBat('walk', false, false);
      return;
    }

    // Check for strikeout
    if ((call === 'strike_looking' || call === 'strike_swinging') && state.strikes >= 2) {
      const result = call === 'strike_looking' ? 'strikeout_looking' : 'strikeout_swinging';
      await finishAtBat(result, false, false);
      return;
    }

    // HBP ends at-bat
    if (call === 'hbp') {
      await finishAtBat('hbp', false, false);
      return;
    }

    // In play - show hit result panel
    if (call === 'in_play') {
      setShowInPlayPanel(true);
    }

    await persistState();
  };

  const finishAtBat = async (result: AtBatResult, isHit: boolean, isError: boolean) => {
    await completeAtBat(atBatId, {
      result,
      hit_type: isHit ? result : undefined,
      hit_location: hitLocation || undefined,
      hit_distance: hitDistance ? parseFloat(hitDistance) : undefined,
      exit_velocity: exitVelocity ? parseFloat(exitVelocity) : undefined,
      rbi: parseInt(rbi) || 0,
    });

    dispatch({
      type: 'COMPLETE_AT_BAT',
      payload: { result, rbi: parseInt(rbi) || 0, isHit, isError },
    });

    await persistState();
    navigation.goBack();
  };

  const handleHitResult = async (result: AtBatResult, isHit: boolean) => {
    const isError = result === 'error';
    await finishAtBat(result, isHit, isError);
  };

  const handleUndo = async () => {
    dispatch({ type: 'UNDO_LAST_PITCH' });
  };

  if (showInPlayPanel) {
    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Ball In Play - {batterName}</Text>

        <Text style={styles.sectionTitle}>Hit Result</Text>
        <View style={styles.buttonGrid}>
          {HIT_RESULTS.map(hr => (
            <BigButton
              key={hr.value}
              title={hr.label}
              color={hr.isHit ? '#4CAF50' : '#F44336'}
              size="medium"
              style={{ width: '30%' }}
              onPress={() => handleHitResult(hr.value, hr.isHit)}
            />
          ))}
        </View>

        <Text style={styles.sectionTitle}>Hit Location</Text>
        <FieldZoneGrid
          selectedLocation={hitLocation}
          onSelectLocation={setHitLocation}
        />

        <Text style={styles.sectionTitle}>Hit Distance (ft)</Text>
        <TextInput
          style={styles.input}
          value={hitDistance}
          onChangeText={setHitDistance}
          placeholder="e.g. 320"
          keyboardType="number-pad"
        />

        <Text style={styles.sectionTitle}>Exit Velocity (mph)</Text>
        <TextInput
          style={styles.input}
          value={exitVelocity}
          onChangeText={setExitVelocity}
          placeholder="e.g. 95"
          keyboardType="decimal-pad"
        />

        <Text style={styles.sectionTitle}>RBI</Text>
        <View style={styles.rbiRow}>
          {['0', '1', '2', '3', '4'].map(r => (
            <BigButton
              key={r}
              title={r}
              color={rbi === r ? '#1a1a2e' : '#e0e0e0'}
              textColor={rbi === r ? '#fff' : '#333'}
              size="small"
              style={{ width: 48 }}
              onPress={() => setRbi(r)}
            />
          ))}
        </View>

        <BigButton
          title="Cancel (Back to Pitch)"
          color="#999"
          size="medium"
          style={{ marginTop: 12, marginHorizontal: 12 }}
          onPress={() => setShowInPlayPanel(false)}
        />

        <View style={{ height: 40 }} />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{batterName}</Text>
        <Text style={styles.countText}>
          Pitch #{pitchNum} | Count: {state.balls}-{state.strikes} | Outs: {state.outs}
        </Text>
      </View>

      {/* Pitch call buttons - BIG for fast tapping */}
      <Text style={styles.sectionTitle}>Pitch Call</Text>
      <View style={styles.callButtons}>
        <BigButton title="Ball" color="#2196F3" onPress={() => recordPitch('ball')} style={{ flex: 1 }} />
        <BigButton title="Strike (L)" color="#F44336" onPress={() => recordPitch('strike_looking')} style={{ flex: 1 }} />
      </View>
      <View style={styles.callButtons}>
        <BigButton title="Strike (S)" color="#FF5722" onPress={() => recordPitch('strike_swinging')} style={{ flex: 1 }} />
        <BigButton title="Foul" color="#9C27B0" onPress={() => recordPitch('foul')} style={{ flex: 1 }} />
      </View>
      <View style={styles.callButtons}>
        <BigButton title="In Play" color="#4CAF50" onPress={() => recordPitch('in_play')} style={{ flex: 1 }} />
        <BigButton title="HBP" color="#E91E63" onPress={() => recordPitch('hbp')} style={{ flex: 1 }} />
      </View>

      {/* Undo button */}
      {state.currentAtBatPitches.length > 0 && (
        <BigButton
          title="Undo Last Pitch"
          color="#757575"
          size="small"
          style={{ marginHorizontal: 12, marginTop: 4 }}
          onPress={handleUndo}
        />
      )}

      {/* Pitch zone (optional) */}
      <Text style={styles.sectionTitle}>Pitch Location (optional)</Text>
      <PitchZoneGrid
        selectedZone={selectedZone}
        onSelectZone={setSelectedZone}
        pitches={state.currentAtBatPitches}
      />

      {/* Pitch type (optional) */}
      <Text style={styles.sectionTitle}>Pitch Type (optional)</Text>
      <View style={styles.pitchTypeRow}>
        {PITCH_TYPES.map(pt => (
          <BigButton
            key={pt.value}
            title={pt.label}
            color={selectedPitchType === pt.value ? '#1a1a2e' : '#e0e0e0'}
            textColor={selectedPitchType === pt.value ? '#fff' : '#333'}
            size="small"
            style={{ paddingHorizontal: 10 }}
            onPress={() => setSelectedPitchType(prev => prev === pt.value ? null : pt.value)}
          />
        ))}
      </View>
      {selectedPitchType === 'other' && (
        <TextInput
          style={[styles.input, { marginHorizontal: 12 }]}
          value={pitchTypeOther}
          onChangeText={setPitchTypeOther}
          placeholder="Describe pitch type"
        />
      )}

      {/* Speed inputs (optional) */}
      <View style={styles.speedRow}>
        <View style={styles.speedInput}>
          <Text style={styles.speedLabel}>Pitch Speed</Text>
          <TextInput
            style={styles.input}
            value={pitchSpeed}
            onChangeText={setPitchSpeed}
            placeholder="mph"
            keyboardType="decimal-pad"
          />
        </View>
        <View style={styles.speedInput}>
          <Text style={styles.speedLabel}>Bat Speed</Text>
          <TextInput
            style={styles.input}
            value={batSpeed}
            onChangeText={setBatSpeed}
            placeholder="mph"
            keyboardType="decimal-pad"
          />
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { padding: 12, backgroundColor: '#1a1a2e' },
  title: { fontSize: 22, fontWeight: '700', color: '#fff' },
  countText: { fontSize: 15, color: '#ccc', marginTop: 4 },
  sectionTitle: {
    fontSize: 13, fontWeight: '700', color: '#666', marginHorizontal: 12,
    marginTop: 12, marginBottom: 4, textTransform: 'uppercase',
  },
  callButtons: { flexDirection: 'row', marginHorizontal: 8 },
  pitchTypeRow: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 8 },
  input: {
    backgroundColor: '#fff', borderRadius: 10, padding: 12, fontSize: 16,
    borderWidth: 1, borderColor: '#ddd',
  },
  speedRow: { flexDirection: 'row', marginHorizontal: 12, gap: 8, marginTop: 8 },
  speedInput: { flex: 1 },
  speedLabel: { fontSize: 12, color: '#666', marginBottom: 4 },
  buttonGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 8, justifyContent: 'center' },
  rbiRow: { flexDirection: 'row', marginHorizontal: 12, gap: 4 },
});
