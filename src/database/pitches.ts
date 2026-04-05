import { getDatabase } from './db';
import { Pitch, PitchCall, PitchType, ZoneLocation } from '../models/types';

export async function createPitch(data: {
  at_bat_id: number;
  sequence_num: number;
  call: PitchCall;
  pitch_type?: PitchType | null;
  pitch_type_other?: string | null;
  pitch_speed?: number | null;
  zone_location?: ZoneLocation | null;
  bat_speed?: number | null;
}): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO pitches (at_bat_id, sequence_num, call, pitch_type, pitch_type_other, pitch_speed, zone_location, bat_speed)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.at_bat_id,
      data.sequence_num,
      data.call,
      data.pitch_type ?? null,
      data.pitch_type_other ?? null,
      data.pitch_speed ?? null,
      data.zone_location ?? null,
      data.bat_speed ?? null,
    ]
  );
  return result.lastInsertRowId;
}

export async function getPitchesForAtBat(atBatId: number): Promise<Pitch[]> {
  const db = await getDatabase();
  return db.getAllAsync<Pitch>(
    'SELECT * FROM pitches WHERE at_bat_id = ? ORDER BY sequence_num',
    [atBatId]
  );
}

export async function getPitchesForGame(gameId: number): Promise<Pitch[]> {
  const db = await getDatabase();
  return db.getAllAsync<Pitch>(
    `SELECT p.* FROM pitches p
     JOIN at_bats ab ON p.at_bat_id = ab.id
     WHERE ab.game_id = ?
     ORDER BY p.created_at`,
    [gameId]
  );
}

export async function getPitchesByPitcher(pitcherId: number): Promise<Pitch[]> {
  const db = await getDatabase();
  return db.getAllAsync<Pitch>(
    `SELECT p.* FROM pitches p
     JOIN at_bats ab ON p.at_bat_id = ab.id
     WHERE ab.pitcher_id = ?
     ORDER BY p.created_at`,
    [pitcherId]
  );
}

export async function getPitchCountForPitcher(pitcherId: number, gameId: number): Promise<number> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM pitches p
     JOIN at_bats ab ON p.at_bat_id = ab.id
     WHERE ab.pitcher_id = ? AND ab.game_id = ?`,
    [pitcherId, gameId]
  );
  return result?.count ?? 0;
}

export async function deletePitch(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM pitches WHERE id = ?', [id]);
}
