import { getDatabase } from './db';
import { AtBat, AtBatResult, HalfInning, HitLocation } from '../models/types';

export async function createAtBat(data: {
  game_id: number;
  inning: number;
  half: HalfInning;
  batter_id: number;
  pitcher_id?: number | null;
  outs_before: number;
  runners_on: string;
  is_high_leverage: boolean;
}): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO at_bats (game_id, inning, half, batter_id, pitcher_id, outs_before, runners_on, is_high_leverage)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.game_id,
      data.inning,
      data.half,
      data.batter_id,
      data.pitcher_id ?? null,
      data.outs_before,
      data.runners_on,
      data.is_high_leverage ? 1 : 0,
    ]
  );
  return result.lastInsertRowId;
}

export async function completeAtBat(
  id: number,
  data: {
    result: AtBatResult;
    hit_type?: string;
    hit_location?: HitLocation;
    hit_distance?: number;
    exit_velocity?: number;
    rbi?: number;
  }
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE at_bats SET result = ?, hit_type = ?, hit_location = ?, hit_distance = ?, exit_velocity = ?, rbi = ?
     WHERE id = ?`,
    [
      data.result,
      data.hit_type ?? null,
      data.hit_location ?? null,
      data.hit_distance ?? null,
      data.exit_velocity ?? null,
      data.rbi ?? 0,
      id,
    ]
  );
}

export async function getAtBatsForGame(gameId: number): Promise<AtBat[]> {
  const db = await getDatabase();
  return db.getAllAsync<AtBat>(
    'SELECT * FROM at_bats WHERE game_id = ? ORDER BY inning, half, created_at',
    [gameId]
  );
}

export async function getAtBatsForPlayer(playerId: number): Promise<AtBat[]> {
  const db = await getDatabase();
  return db.getAllAsync<AtBat>(
    'SELECT * FROM at_bats WHERE batter_id = ? ORDER BY created_at',
    [playerId]
  );
}

export async function getAtBatsForPitcher(pitcherId: number): Promise<AtBat[]> {
  const db = await getDatabase();
  return db.getAllAsync<AtBat>(
    'SELECT * FROM at_bats WHERE pitcher_id = ? AND result IS NOT NULL ORDER BY created_at',
    [pitcherId]
  );
}

export async function deleteAtBat(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM pitches WHERE at_bat_id = ?', [id]);
  await db.runAsync('DELETE FROM at_bats WHERE id = ?', [id]);
}
