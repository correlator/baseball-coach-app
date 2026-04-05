import { getDatabase } from './db';
import { Game, GameStatus, Team, HomeAway, DayNight, ThrowsHand } from '../models/types';

export async function getAllGames(): Promise<Game[]> {
  const db = await getDatabase();
  return db.getAllAsync<Game>('SELECT * FROM games ORDER BY date DESC');
}

export async function getGamesByTeam(team: Team): Promise<Game[]> {
  const db = await getDatabase();
  return db.getAllAsync<Game>('SELECT * FROM games WHERE team = ? ORDER BY date DESC', [team]);
}

export async function getGameById(id: number): Promise<Game | null> {
  const db = await getDatabase();
  return db.getFirstAsync<Game>('SELECT * FROM games WHERE id = ?', [id]);
}

export async function createGame(data: {
  date: string;
  opponent: string;
  team: Team;
  location?: HomeAway;
  day_night?: DayNight;
  park_name?: string;
  weather?: string;
  opponent_starter_hand?: ThrowsHand;
}): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO games (date, opponent, team, location, day_night, park_name, weather, opponent_starter_hand, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'setup')`,
    [
      data.date,
      data.opponent,
      data.team,
      data.location ?? 'home',
      data.day_night ?? 'day',
      data.park_name ?? null,
      data.weather ?? null,
      data.opponent_starter_hand ?? null,
    ]
  );
  return result.lastInsertRowId;
}

export async function updateGameStatus(id: number, status: GameStatus): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE games SET status = ? WHERE id = ?', [status, id]);
}

export async function updateGameScore(
  id: number,
  scoreUs: number,
  scoreThem: number
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE games SET final_score_us = ?, final_score_them = ? WHERE id = ?',
    [scoreUs, scoreThem, id]
  );
}

export async function deleteGame(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM pitches WHERE at_bat_id IN (SELECT id FROM at_bats WHERE game_id = ?)', [id]);
  await db.runAsync('DELETE FROM at_bats WHERE game_id = ?', [id]);
  await db.runAsync('DELETE FROM game_state WHERE game_id = ?', [id]);
  await db.runAsync('DELETE FROM games WHERE id = ?', [id]);
}
