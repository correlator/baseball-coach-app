import { getDatabase } from './db';
import { Player, Team, Position, BatsHand, ThrowsHand, InjuryStatus } from '../models/types';

export async function getAllPlayers(): Promise<Player[]> {
  const db = await getDatabase();
  return db.getAllAsync<Player>('SELECT * FROM players ORDER BY name');
}

export async function getPlayersByTeam(team: Team): Promise<Player[]> {
  const db = await getDatabase();
  return db.getAllAsync<Player>('SELECT * FROM players WHERE team = ? ORDER BY name', [team]);
}

export async function getPlayerById(id: number): Promise<Player | null> {
  const db = await getDatabase();
  return db.getFirstAsync<Player>('SELECT * FROM players WHERE id = ?', [id]);
}

export async function createPlayer(data: {
  name: string;
  team: Team;
  primary_position: Position;
  secondary_position?: Position | null;
  bats: BatsHand;
  throws: ThrowsHand;
  injury_status?: InjuryStatus;
  sprint_speed?: number | null;
  home_to_first?: number | null;
  jersey_number?: string | null;
}): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO players (name, team, primary_position, secondary_position, bats, throws, injury_status, sprint_speed, home_to_first, jersey_number)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.name,
      data.team,
      data.primary_position,
      data.secondary_position ?? null,
      data.bats,
      data.throws,
      data.injury_status ?? 'healthy',
      data.sprint_speed ?? null,
      data.home_to_first ?? null,
      data.jersey_number ?? null,
    ]
  );
  return result.lastInsertRowId;
}

export async function updatePlayer(
  id: number,
  data: Partial<Omit<Player, 'id' | 'created_at'>>
): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }

  if (fields.length === 0) return;
  values.push(id);
  await db.runAsync(`UPDATE players SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deletePlayer(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM pitches WHERE at_bat_id IN (SELECT id FROM at_bats WHERE batter_id = ?)', [id]);
  await db.runAsync('DELETE FROM at_bats WHERE batter_id = ?', [id]);
  await db.runAsync('DELETE FROM players WHERE id = ?', [id]);
}

export async function promotePlayer(id: number, newTeam: Team): Promise<void> {
  await updatePlayer(id, { team: newTeam });
}
