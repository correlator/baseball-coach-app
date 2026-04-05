import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Player, Game, Team } from '../models/types';
import { getAllPlayers, getPlayersByTeam } from '../database/players';
import { getAllGames, getGamesByTeam } from '../database/games';
import { getDatabase } from '../database/db';

interface AppState {
  players: Player[];
  games: Game[];
  selectedTeam: Team;
  loading: boolean;
}

interface AppContextType extends AppState {
  setSelectedTeam: (team: Team) => void;
  refreshPlayers: () => Promise<void>;
  refreshGames: () => Promise<void>;
  refreshAll: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    players: [],
    games: [],
    selectedTeam: 'Varsity',
    loading: true,
  });

  const refreshPlayers = useCallback(async () => {
    const players = await getAllPlayers();
    setState(prev => ({ ...prev, players }));
  }, []);

  const refreshGames = useCallback(async () => {
    const games = await getAllGames();
    setState(prev => ({ ...prev, games }));
  }, []);

  const refreshAll = useCallback(async () => {
    const [players, games] = await Promise.all([getAllPlayers(), getAllGames()]);
    setState(prev => ({ ...prev, players, games, loading: false }));
  }, []);

  const setSelectedTeam = useCallback((team: Team) => {
    setState(prev => ({ ...prev, selectedTeam: team }));
  }, []);

  useEffect(() => {
    (async () => {
      await getDatabase();
      await refreshAll();
    })();
  }, [refreshAll]);

  return (
    <AppContext.Provider value={{
      ...state,
      setSelectedTeam,
      refreshPlayers,
      refreshGames,
      refreshAll,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
