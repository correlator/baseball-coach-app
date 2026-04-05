import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';

export default function HomeScreen({ navigation }: any) {
  const { players, games, selectedTeam, setSelectedTeam } = useApp();

  const teamPlayers = players.filter(p => p.team === selectedTeam);
  const teamGames = games.filter(g => g.team === selectedTeam);
  const liveGames = teamGames.filter(g => g.status === 'live');

  const teams = ['Varsity', 'JV', 'Frosh'] as const;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Baseball Coach</Text>

      {/* Team selector */}
      <View style={styles.teamTabs}>
        {teams.map(team => (
          <TouchableOpacity
            key={team}
            style={[styles.teamTab, selectedTeam === team && styles.teamTabActive]}
            onPress={() => setSelectedTeam(team)}
          >
            <Text style={[styles.teamTabText, selectedTeam === team && styles.teamTabTextActive]}>
              {team}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Quick stats */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{teamPlayers.length}</Text>
          <Text style={styles.statLabel}>Players</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{teamGames.length}</Text>
          <Text style={styles.statLabel}>Games</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>
            {teamGames.filter(g => g.status === 'complete' && (g.final_score_us ?? 0) > (g.final_score_them ?? 0)).length}
          </Text>
          <Text style={styles.statLabel}>Wins</Text>
        </View>
      </View>

      {/* Live game alert */}
      {liveGames.length > 0 && (
        <TouchableOpacity
          style={styles.liveGameBanner}
          onPress={() => navigation.navigate('LiveGame', { gameId: liveGames[0].id })}
        >
          <Text style={styles.liveDot}>{'\u{1F534}'}</Text>
          <Text style={styles.liveText}>
            LIVE: vs {liveGames[0].opponent}
          </Text>
          <Text style={styles.liveArrow}>{'\u203A'}</Text>
        </TouchableOpacity>
      )}

      {/* Quick actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsGrid}>
        <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Teams')}>
          <Text style={styles.actionIcon}>{'\u{1F465}'}</Text>
          <Text style={styles.actionText}>Roster</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('GameSetup')}>
          <Text style={styles.actionIcon}>{'\u26BE'}</Text>
          <Text style={styles.actionText}>New Game</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('BattingOrder')}>
          <Text style={styles.actionIcon}>{'\u{1F4CB}'}</Text>
          <Text style={styles.actionText}>Lineup</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Stats')}>
          <Text style={styles.actionIcon}>{'\u{1F4CA}'}</Text>
          <Text style={styles.actionText}>Stats</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('VideoRadar')}>
          <Text style={styles.actionIcon}>{'\u{1F3A5}'}</Text>
          <Text style={styles.actionText}>Video Radar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Export')}>
          <Text style={styles.actionIcon}>{'\u{1F4E4}'}</Text>
          <Text style={styles.actionText}>Export</Text>
        </TouchableOpacity>
      </View>

      {/* Recent games */}
      <Text style={styles.sectionTitle}>Recent Games</Text>
      {teamGames.slice(0, 5).map(game => (
        <TouchableOpacity
          key={game.id}
          style={styles.gameRow}
          onPress={() => {
            if (game.status === 'live') {
              navigation.navigate('LiveGame', { gameId: game.id });
            }
          }}
        >
          <View>
            <Text style={styles.gameOpponent}>vs {game.opponent}</Text>
            <Text style={styles.gameDate}>{game.date} {'\u2022'} {game.location}</Text>
          </View>
          <View style={styles.gameScore}>
            {game.status === 'complete' ? (
              <Text style={[
                styles.gameScoreText,
                (game.final_score_us ?? 0) > (game.final_score_them ?? 0) ? styles.win : styles.loss,
              ]}>
                {game.final_score_us}-{game.final_score_them}
              </Text>
            ) : (
              <Text style={styles.gameStatus}>{game.status}</Text>
            )}
          </View>
        </TouchableOpacity>
      ))}

      {teamGames.length === 0 && (
        <Text style={styles.emptyText}>No games yet. Start a new game!</Text>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1a1a2e',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  teamTabs: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#e0e0e0',
    borderRadius: 10,
    padding: 3,
  },
  teamTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  teamTabActive: {
    backgroundColor: '#1a1a2e',
  },
  teamTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  teamTabTextActive: {
    color: '#fff',
  },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1a1a2e',
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  liveGameBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F44336',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    borderRadius: 12,
  },
  liveDot: {
    fontSize: 12,
    marginRight: 8,
  },
  liveText: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  liveArrow: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '300',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginHorizontal: 16,
    marginBottom: 10,
    marginTop: 8,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 12,
    marginBottom: 16,
  },
  actionCard: {
    width: '30%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    margin: '1.5%',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  actionIcon: {
    fontSize: 28,
    marginBottom: 6,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  gameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 3,
    padding: 14,
    borderRadius: 10,
  },
  gameOpponent: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  gameDate: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  gameScore: {},
  gameScoreText: {
    fontSize: 18,
    fontWeight: '700',
  },
  win: {
    color: '#4CAF50',
  },
  loss: {
    color: '#F44336',
  },
  gameStatus: {
    fontSize: 12,
    color: '#FF9800',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    padding: 20,
  },
});
