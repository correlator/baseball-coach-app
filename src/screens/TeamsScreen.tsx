import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Player, Team } from '../models/types';
import { deletePlayer, promotePlayer } from '../database/players';
import PlayerCard from '../components/PlayerCard';

export default function TeamsScreen({ navigation }: any) {
  const { players, selectedTeam, setSelectedTeam, refreshPlayers } = useApp();
  const [teamFilter, setTeamFilter] = useState<Team>(selectedTeam);

  useFocusEffect(
    useCallback(() => {
      refreshPlayers();
    }, [refreshPlayers])
  );

  const teamPlayers = players.filter(p => p.team === teamFilter);
  const teams: Team[] = ['Varsity', 'JV', 'Frosh'];

  const handleLongPress = (player: Player) => {
    const otherTeams = teams.filter(t => t !== player.team);
    Alert.alert(
      player.name,
      'Choose an action:',
      [
        ...otherTeams.map(t => ({
          text: `Move to ${t}`,
          onPress: async () => {
            await promotePlayer(player.id, t);
            await refreshPlayers();
          },
        })),
        {
          text: 'Delete',
          style: 'destructive' as const,
          onPress: () => {
            Alert.alert('Confirm Delete', `Delete ${player.name}? Stats will be lost.`, [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                  await deletePlayer(player.id);
                  await refreshPlayers();
                },
              },
            ]);
          },
        },
        { text: 'Cancel', style: 'cancel' as const },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Team tabs */}
      <View style={styles.teamTabs}>
        {teams.map(team => (
          <TouchableOpacity
            key={team}
            style={[styles.tab, teamFilter === team && styles.tabActive]}
            onPress={() => setTeamFilter(team)}
          >
            <Text style={[styles.tabText, teamFilter === team && styles.tabTextActive]}>
              {team} ({players.filter(p => p.team === team).length})
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={teamPlayers}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            onLongPress={() => handleLongPress(item)}
          >
            <PlayerCard
              player={item}
              onPress={() => navigation.navigate('PlayerDetail', { playerId: item.id })}
            />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No players on {teamFilter}. Add some!</Text>
        }
        contentContainerStyle={{ paddingBottom: 80 }}
      />

      {/* Add player FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('PlayerForm', { team: teamFilter })}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  teamTabs: {
    flexDirection: 'row',
    margin: 12,
    backgroundColor: '#e0e0e0',
    borderRadius: 10,
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: '#1a1a2e',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  tabTextActive: {
    color: '#fff',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    padding: 40,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2196F3',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: {
    fontSize: 28,
    color: '#fff',
    fontWeight: '300',
    marginTop: -2,
  },
});
