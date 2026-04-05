import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { resetDatabase } from '../database/db';
import { useApp } from '../context/AppContext';
import BigButton from '../components/BigButton';

export default function SettingsScreen() {
  const { refreshAll } = useApp();

  const handleReset = () => {
    Alert.alert(
      'Reset All Data',
      'This will permanently delete ALL players, games, and stats. This cannot be undone!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Everything',
          style: 'destructive',
          onPress: async () => {
            await resetDatabase();
            await refreshAll();
            Alert.alert('Done', 'All data has been reset.');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.infoText}>Baseball Coach App v1.0.0</Text>
        <Text style={styles.infoText}>Free and open source. No ads, no subscriptions.</Text>
        <Text style={styles.infoText}>All data stored locally on your device.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Features</Text>
        <View style={styles.featureList}>
          <Text style={styles.feature}>Team & player management (JV, Frosh, Varsity)</Text>
          <Text style={styles.feature}>Live pitch-by-pitch game scoring</Text>
          <Text style={styles.feature}>Complete batting & pitching stats with all splits</Text>
          <Text style={styles.feature}>Advanced stats: WAR, wRC+, BABIP, FIP, etc.</Text>
          <Text style={styles.feature}>Hit distance tracking & spray charts</Text>
          <Text style={styles.feature}>Video radar gun (frame-by-frame speed calc)</Text>
          <Text style={styles.feature}>Auto batting order recommendations</Text>
          <Text style={styles.feature}>CSV export & Google Drive backup</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tips</Text>
        <Text style={styles.tipText}>
          {'\u2022'} During live games, use the big buttons for quick pitch entry{'\n'}
          {'\u2022'} Pitch zone and type are optional - speed up entry by skipping them{'\n'}
          {'\u2022'} Long-press a player to promote/demote between teams{'\n'}
          {'\u2022'} Stats automatically update after each completed at-bat{'\n'}
          {'\u2022'} Export to CSV regularly for backup
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: '#F44336' }]}>Danger Zone</Text>
        <BigButton
          title="Reset All Data"
          color="#F44336"
          size="medium"
          onPress={handleReset}
          style={{ marginHorizontal: 0 }}
        />
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  title: { fontSize: 24, fontWeight: '700', color: '#1a1a2e', marginBottom: 16 },
  section: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12,
    elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08, shadowRadius: 2,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 8 },
  infoText: { fontSize: 14, color: '#666', lineHeight: 22 },
  featureList: { gap: 4 },
  feature: { fontSize: 13, color: '#555', lineHeight: 20, paddingLeft: 8 },
  tipText: { fontSize: 13, color: '#555', lineHeight: 22 },
});
