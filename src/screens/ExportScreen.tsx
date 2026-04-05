import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useApp } from '../context/AppContext';
import {
  exportPlayerStatsCSV,
  exportPitchingStatsCSV,
  exportGameLogCSV,
  saveAndShareCSV,
} from '../utils/csvExport';
import {
  authenticateGoogle,
  backupDatabase,
  isAuthenticated,
} from '../utils/googleDrive';
import BigButton from '../components/BigButton';

export default function ExportScreen() {
  const { games } = useApp();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const handleExportBatting = async () => {
    setLoading(true);
    setStatus('Generating batting stats CSV...');
    try {
      const csv = await exportPlayerStatsCSV();
      await saveAndShareCSV(csv, 'batting_stats.csv');
      setStatus('Export ready!');
    } catch (err) {
      Alert.alert('Error', 'Failed to export batting stats');
      setStatus('');
    }
    setLoading(false);
  };

  const handleExportPitching = async () => {
    setLoading(true);
    setStatus('Generating pitching stats CSV...');
    try {
      const csv = await exportPitchingStatsCSV();
      await saveAndShareCSV(csv, 'pitching_stats.csv');
      setStatus('Export ready!');
    } catch (err) {
      Alert.alert('Error', 'Failed to export pitching stats');
      setStatus('');
    }
    setLoading(false);
  };

  const handleExportGameLog = async (gameId: number, opponent: string) => {
    setLoading(true);
    setStatus(`Exporting game vs ${opponent}...`);
    try {
      const csv = await exportGameLogCSV(gameId);
      await saveAndShareCSV(csv, `game_${gameId}_vs_${opponent.replace(/\s/g, '_')}.csv`);
      setStatus('Export ready!');
    } catch (err) {
      Alert.alert('Error', 'Failed to export game log');
      setStatus('');
    }
    setLoading(false);
  };

  const handleBackup = async () => {
    setLoading(true);
    setStatus('Connecting to Google Drive...');
    try {
      if (!isAuthenticated()) {
        const ok = await authenticateGoogle();
        if (!ok) {
          setStatus('Google authentication failed');
          setLoading(false);
          return;
        }
      }

      setStatus('Uploading backup...');
      const success = await backupDatabase();
      if (success) {
        setStatus('Backup uploaded to Google Drive!');
      } else {
        setStatus('Backup failed');
      }
    } catch {
      Alert.alert('Error', 'Backup failed');
      setStatus('');
    }
    setLoading(false);
  };

  const completedGames = games.filter(g => g.status === 'complete');

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Export & Backup</Text>

      {loading && (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color="#2196F3" />
          <Text style={styles.statusText}>{status}</Text>
        </View>
      )}
      {!loading && status ? <Text style={styles.statusText}>{status}</Text> : null}

      {/* CSV Exports */}
      <Text style={styles.sectionTitle}>Export to CSV</Text>

      <BigButton
        title="Export Batting Stats"
        color="#4CAF50"
        onPress={handleExportBatting}
        disabled={loading}
        style={{ marginHorizontal: 0 }}
      />

      <BigButton
        title="Export Pitching Stats"
        color="#2196F3"
        onPress={handleExportPitching}
        disabled={loading}
        style={{ marginHorizontal: 0 }}
      />

      {/* Game logs */}
      {completedGames.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Export Game Logs</Text>
          {completedGames.slice(0, 10).map(game => (
            <BigButton
              key={game.id}
              title={`vs ${game.opponent} (${game.date})`}
              color="#FF9800"
              size="medium"
              onPress={() => handleExportGameLog(game.id, game.opponent)}
              disabled={loading}
              style={{ marginHorizontal: 0 }}
            />
          ))}
        </>
      )}

      {/* Google Drive backup */}
      <Text style={styles.sectionTitle}>Google Drive Backup</Text>
      <Text style={styles.infoText}>
        Backup your entire database to Google Drive. Requires a Google account.
        To use this feature, replace YOUR_GOOGLE_CLIENT_ID in the source code with
        your own Google OAuth client ID.
      </Text>

      <BigButton
        title="Backup to Google Drive"
        color="#1a73e8"
        onPress={handleBackup}
        disabled={loading}
        style={{ marginHorizontal: 0 }}
      />

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  title: { fontSize: 24, fontWeight: '700', color: '#1a1a2e', marginBottom: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginTop: 24, marginBottom: 8 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 8 },
  statusText: { fontSize: 14, color: '#2196F3', fontWeight: '500', marginVertical: 4 },
  infoText: { fontSize: 13, color: '#888', lineHeight: 18, marginBottom: 8 },
});
