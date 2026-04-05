import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { getDatabase } from '../database/db';
import { getBattingStats, getPitchingStats } from '../database/stats';
import { getAllPlayers } from '../database/players';
import { BattingStats, PitchingStats, Player } from '../models/types';

export async function exportPlayerStatsCSV(): Promise<string> {
  const players = await getAllPlayers();
  const rows: string[] = [];

  // Header
  rows.push([
    'Name', 'Team', 'Position', 'Bats', 'Throws',
    'G', 'PA', 'AB', 'H', '1B', '2B', '3B', 'HR', 'RBI', 'BB', 'K',
    'AVG', 'OBP', 'SLG', 'OPS', 'BABIP', 'ISO', 'K%', 'BB%', 'wRC+', 'WAR',
    'Avg Distance', 'Max Distance', 'Avg Exit Velo',
  ].join(','));

  for (const player of players) {
    const stats = await getBattingStats(player.id);
    rows.push([
      escCSV(player.name), player.team, player.primary_position, player.bats, player.throws,
      stats.games, stats.plate_appearances, stats.at_bats, stats.hits,
      stats.singles, stats.doubles, stats.triples, stats.home_runs,
      stats.rbi, stats.walks, stats.strikeouts,
      stats.avg.toFixed(3), stats.obp.toFixed(3), stats.slg.toFixed(3), stats.ops.toFixed(3),
      stats.babip.toFixed(3), stats.iso.toFixed(3),
      (stats.k_pct * 100).toFixed(1) + '%', (stats.bb_pct * 100).toFixed(1) + '%',
      stats.wrc_plus, stats.war.toFixed(1),
      stats.avg_hit_distance ?? '', stats.max_hit_distance ?? '', stats.avg_exit_velocity ?? '',
    ].join(','));
  }

  return rows.join('\n');
}

export async function exportPitchingStatsCSV(): Promise<string> {
  const players = await getAllPlayers();
  const rows: string[] = [];

  rows.push([
    'Name', 'Team', 'Throws',
    'G', 'IP', 'H', 'R', 'ER', 'BB', 'K', 'HR',
    'Pitches', 'ERA', 'WHIP', 'K/9', 'BB/9', 'FIP', 'K%', 'BB%',
  ].join(','));

  for (const player of players) {
    if (player.primary_position !== 'P' && player.secondary_position !== 'P') continue;
    const stats = await getPitchingStats(player.id);
    if (stats.games === 0) continue;

    rows.push([
      escCSV(player.name), player.team, player.throws,
      stats.games, stats.innings_pitched.toFixed(1),
      stats.hits_allowed, stats.runs_allowed.toFixed(0), stats.earned_runs.toFixed(0),
      stats.walks_allowed, stats.strikeouts, stats.home_runs_allowed,
      stats.pitches_thrown, stats.era.toFixed(2), stats.whip.toFixed(2),
      stats.k_per_9.toFixed(2), stats.bb_per_9.toFixed(2), stats.fip.toFixed(2),
      (stats.k_pct * 100).toFixed(1) + '%', (stats.bb_pct * 100).toFixed(1) + '%',
    ].join(','));
  }

  return rows.join('\n');
}

export async function exportGameLogCSV(gameId: number): Promise<string> {
  const db = await getDatabase();
  const pitches = await db.getAllAsync<any>(
    `SELECT p.*, ab.inning, ab.half, ab.batter_id, ab.pitcher_id, ab.result,
            ab.hit_type, ab.hit_location, ab.hit_distance, ab.exit_velocity,
            pl.name as batter_name
     FROM pitches p
     JOIN at_bats ab ON p.at_bat_id = ab.id
     JOIN players pl ON ab.batter_id = pl.id
     WHERE ab.game_id = ?
     ORDER BY p.created_at`,
    [gameId]
  );

  const rows: string[] = [];
  rows.push([
    'Inning', 'Half', 'Batter', 'Pitch#', 'Call', 'PitchType', 'Speed',
    'Zone', 'BatSpeed', 'Result', 'HitType', 'HitLocation', 'Distance', 'ExitVelo',
  ].join(','));

  for (const p of pitches) {
    rows.push([
      p.inning, p.half, escCSV(p.batter_name), p.sequence_num,
      p.call, p.pitch_type ?? '', p.pitch_speed ?? '',
      p.zone_location ?? '', p.bat_speed ?? '',
      p.result ?? '', p.hit_type ?? '', p.hit_location ?? '',
      p.hit_distance ?? '', p.exit_velocity ?? '',
    ].join(','));
  }

  return rows.join('\n');
}

export async function saveAndShareCSV(content: string, filename: string): Promise<void> {
  const file = new File(Paths.cache, filename);
  file.create();
  file.write(content);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'text/csv',
      UTI: 'public.comma-separated-values-text',
    });
  }
}

function escCSV(val: string): string {
  if (val.includes(',') || val.includes('"') || val.includes('\n')) {
    return '"' + val.replace(/"/g, '""') + '"';
  }
  return val;
}
