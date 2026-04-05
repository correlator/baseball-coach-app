import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES_SQL, INDEXES_SQL } from './schema';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('baseball_coach.db');
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync(CREATE_TABLES_SQL);
  await db.execAsync(INDEXES_SQL);
  return db;
}

export async function resetDatabase(): Promise<void> {
  const database = await getDatabase();
  await database.execAsync(`
    DROP TABLE IF EXISTS pitches;
    DROP TABLE IF EXISTS at_bats;
    DROP TABLE IF EXISTS game_state;
    DROP TABLE IF EXISTS video_measurements;
    DROP TABLE IF EXISTS games;
    DROP TABLE IF EXISTS players;
  `);
  await database.execAsync(CREATE_TABLES_SQL);
  await database.execAsync(INDEXES_SQL);
}
