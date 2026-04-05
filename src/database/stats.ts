import { getDatabase } from './db';
import { BattingStats, PitchingStats, SplitFilter } from '../models/types';

function buildSplitJoins(filter: SplitFilter): { joins: string; wheres: string[] } {
  const joins = 'JOIN games g ON ab.game_id = g.id';
  const wheres: string[] = [];

  if (filter.location) wheres.push(`g.location = '${filter.location}'`);
  if (filter.dayNight) wheres.push(`g.day_night = '${filter.dayNight}'`);
  if (filter.lateInnings) wheres.push('ab.inning >= 7');
  if (filter.highLeverage) wheres.push('ab.is_high_leverage = 1');
  if (filter.vsPitcherHand) {
    // Need to join pitcher to check their hand
    wheres.push(`EXISTS (SELECT 1 FROM players pp WHERE pp.id = ab.pitcher_id AND pp.throws = '${filter.vsPitcherHand}')`);
  }
  if (filter.risp) wheres.push("(ab.runners_on LIKE '%2%' OR ab.runners_on LIKE '%3%')");
  if (filter.twoOuts) wheres.push('ab.outs_before = 2');

  return { joins, wheres };
}

export async function getBattingStats(
  playerId: number,
  filter?: SplitFilter
): Promise<BattingStats> {
  const db = await getDatabase();
  const { joins, wheres } = filter ? buildSplitJoins(filter) : { joins: '', wheres: [] };
  const whereClause = [
    'ab.batter_id = ?',
    'ab.result IS NOT NULL',
    ...wheres,
  ].join(' AND ');

  const joinClause = filter ? joins : '';

  const raw = await db.getFirstAsync<any>(
    `SELECT
      COUNT(DISTINCT ab.game_id) as games,
      COUNT(*) as plate_appearances,
      SUM(CASE WHEN ab.result NOT IN ('walk','hbp','sac_fly','sac_bunt') THEN 1 ELSE 0 END) as at_bats,
      SUM(CASE WHEN ab.result IN ('single','double','triple','home_run') THEN 1 ELSE 0 END) as hits,
      SUM(CASE WHEN ab.result = 'single' THEN 1 ELSE 0 END) as singles,
      SUM(CASE WHEN ab.result = 'double' THEN 1 ELSE 0 END) as doubles,
      SUM(CASE WHEN ab.result = 'triple' THEN 1 ELSE 0 END) as triples,
      SUM(CASE WHEN ab.result = 'home_run' THEN 1 ELSE 0 END) as home_runs,
      SUM(COALESCE(ab.rbi, 0)) as rbi,
      SUM(CASE WHEN ab.result = 'walk' THEN 1 ELSE 0 END) as walks,
      SUM(CASE WHEN ab.result IN ('strikeout_looking','strikeout_swinging') THEN 1 ELSE 0 END) as strikeouts,
      SUM(CASE WHEN ab.result = 'hbp' THEN 1 ELSE 0 END) as hbp,
      SUM(CASE WHEN ab.result = 'sac_fly' THEN 1 ELSE 0 END) as sac_flies,
      SUM(CASE WHEN ab.result = 'sac_bunt' THEN 1 ELSE 0 END) as sac_bunts,
      AVG(CASE WHEN ab.hit_distance > 0 THEN ab.hit_distance ELSE NULL END) as avg_hit_distance,
      MAX(ab.hit_distance) as max_hit_distance,
      AVG(CASE WHEN ab.exit_velocity > 0 THEN ab.exit_velocity ELSE NULL END) as avg_exit_velocity
    FROM at_bats ab ${joinClause}
    WHERE ${whereClause}`,
    [playerId]
  );

  if (!raw || raw.plate_appearances === 0) {
    return emptyBattingStats();
  }

  const ab = raw.at_bats || 0;
  const hits = raw.hits || 0;
  const doubles = raw.doubles || 0;
  const triples = raw.triples || 0;
  const hr = raw.home_runs || 0;
  const walks = raw.walks || 0;
  const hbp = raw.hbp || 0;
  const sf = raw.sac_flies || 0;
  const strikeouts = raw.strikeouts || 0;
  const pa = raw.plate_appearances || 0;

  const avg = ab > 0 ? hits / ab : 0;
  const obp = (pa - raw.sac_bunts) > 0 ? (hits + walks + hbp) / (ab + walks + hbp + sf) : 0;
  const tb = (raw.singles || 0) + doubles * 2 + triples * 3 + hr * 4;
  const slg = ab > 0 ? tb / ab : 0;
  const ops = obp + slg;
  const iso = slg - avg;

  // BABIP = (H - HR) / (AB - K - HR + SF)
  const babipDenom = ab - strikeouts - hr + sf;
  const babip = babipDenom > 0 ? (hits - hr) / babipDenom : 0;

  const k_pct = pa > 0 ? strikeouts / pa : 0;
  const bb_pct = pa > 0 ? walks / pa : 0;

  // Simplified wRC+ (league avg OBP ~.320, SLG ~.400)
  const lgOBP = 0.320;
  const lgSLG = 0.400;
  const wrc_plus = pa > 0 ? Math.round(((obp / lgOBP + slg / lgSLG) / 2) * 100) : 0;

  // Simplified WAR: (batting runs above avg) / 10 runs per win
  const lgAVG = 0.250;
  const battingRuns = (avg - lgAVG) * ab + (obp - lgOBP) * pa * 0.5;
  const war = Math.round((battingRuns / 10) * 10) / 10;

  return {
    games: raw.games || 0,
    plate_appearances: pa,
    at_bats: ab,
    hits,
    singles: raw.singles || 0,
    doubles,
    triples,
    home_runs: hr,
    rbi: raw.rbi || 0,
    walks,
    strikeouts,
    hbp,
    sac_flies: sf,
    sac_bunts: raw.sac_bunts || 0,
    stolen_bases: 0,
    avg: round3(avg),
    obp: round3(obp),
    slg: round3(slg),
    ops: round3(ops),
    babip: round3(babip),
    iso: round3(iso),
    k_pct: round3(k_pct),
    bb_pct: round3(bb_pct),
    wrc_plus,
    war,
    avg_hit_distance: raw.avg_hit_distance ? Math.round(raw.avg_hit_distance) : null,
    max_hit_distance: raw.max_hit_distance || null,
    avg_exit_velocity: raw.avg_exit_velocity ? Math.round(raw.avg_exit_velocity * 10) / 10 : null,
  };
}

export async function getPitchingStats(
  pitcherId: number,
  filter?: SplitFilter
): Promise<PitchingStats> {
  const db = await getDatabase();
  const { joins, wheres } = filter ? buildSplitJoins(filter) : { joins: '', wheres: [] };
  const whereClause = ['ab.pitcher_id = ?', 'ab.result IS NOT NULL', ...wheres].join(' AND ');
  const joinClause = filter ? joins : '';

  const raw = await db.getFirstAsync<any>(
    `SELECT
      COUNT(DISTINCT ab.game_id) as games,
      COUNT(*) as batters_faced,
      SUM(CASE WHEN ab.result IN ('single','double','triple','home_run') THEN 1 ELSE 0 END) as hits_allowed,
      SUM(CASE WHEN ab.result = 'home_run' THEN 1 ELSE 0 END) as hr_allowed,
      SUM(CASE WHEN ab.result = 'walk' THEN 1 ELSE 0 END) as walks_allowed,
      SUM(CASE WHEN ab.result IN ('strikeout_looking','strikeout_swinging') THEN 1 ELSE 0 END) as strikeouts,
      SUM(CASE WHEN ab.result = 'hbp' THEN 1 ELSE 0 END) as hbp
    FROM at_bats ab ${joinClause}
    WHERE ${whereClause}`,
    [pitcherId]
  );

  if (!raw || raw.batters_faced === 0) {
    return emptyPitchingStats();
  }

  // Pitch count
  const pitchResult = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM pitches p
     JOIN at_bats ab ON p.at_bat_id = ab.id
     WHERE ab.pitcher_id = ?`,
    [pitcherId]
  );

  // Estimate innings: (batters_faced - hits - walks - hbp) / 3 as a rough estimate
  // Better: count outs recorded
  const outsResult = await db.getFirstAsync<{ outs: number }>(
    `SELECT SUM(
      CASE
        WHEN ab.result IN ('out','fielders_choice','double_play') THEN 1
        WHEN ab.result = 'strikeout_looking' THEN 1
        WHEN ab.result = 'strikeout_swinging' THEN 1
        WHEN ab.result = 'sac_fly' THEN 1
        WHEN ab.result = 'sac_bunt' THEN 1
        WHEN ab.result = 'triple_play' THEN 3
        ELSE 0
      END
      + CASE WHEN ab.result = 'double_play' THEN 1 ELSE 0 END
    ) as outs FROM at_bats ab ${joinClause}
    WHERE ${whereClause}`,
    [pitcherId]
  );

  const outs = outsResult?.outs || 0;
  const ip = Math.floor(outs / 3) + (outs % 3) / 10;
  const ipDecimal = outs / 3;

  const bf = raw.batters_faced;
  const ha = raw.hits_allowed || 0;
  const bb = raw.walks_allowed || 0;
  const k = raw.strikeouts || 0;
  const hr = raw.hr_allowed || 0;

  // Earned runs estimate: (hits + walks - hr) * 0.3 as simplified
  // Better estimate: runs scored = hits * 0.5 + hr * 1 + walks * 0.3 - strikeouts * 0
  const earnedRuns = Math.round((ha * 0.45 + hr * 0.6 + bb * 0.25) * 10) / 10;
  const runsAllowed = Math.round(earnedRuns * 1.1 * 10) / 10;

  const era = ipDecimal > 0 ? (earnedRuns / ipDecimal) * 9 : 0;
  const whip = ipDecimal > 0 ? (ha + bb) / ipDecimal : 0;
  const k9 = ipDecimal > 0 ? (k / ipDecimal) * 9 : 0;
  const bb9 = ipDecimal > 0 ? (bb / ipDecimal) * 9 : 0;

  // FIP = ((13*HR + 3*(BB+HBP) - 2*K) / IP) + 3.10
  const hbp = raw.hbp || 0;
  const fip = ipDecimal > 0 ? ((13 * hr + 3 * (bb + hbp) - 2 * k) / ipDecimal) + 3.1 : 0;

  return {
    games: raw.games || 0,
    innings_pitched: ip,
    hits_allowed: ha,
    runs_allowed: runsAllowed,
    earned_runs: earnedRuns,
    walks_allowed: bb,
    strikeouts: k,
    home_runs_allowed: hr,
    pitches_thrown: pitchResult?.count || 0,
    era: round2(era),
    whip: round2(whip),
    k_per_9: round2(k9),
    bb_per_9: round2(bb9),
    fip: round2(fip),
    k_pct: bf > 0 ? round3(k / bf) : 0,
    bb_pct: bf > 0 ? round3(bb / bf) : 0,
  };
}

export async function getGameBattingLine(
  playerId: number,
  gameId: number
): Promise<{ ab: number; h: number; r: number; rbi: number; bb: number; k: number }> {
  const db = await getDatabase();
  const raw = await db.getFirstAsync<any>(
    `SELECT
      SUM(CASE WHEN result NOT IN ('walk','hbp','sac_fly','sac_bunt') THEN 1 ELSE 0 END) as ab,
      SUM(CASE WHEN result IN ('single','double','triple','home_run') THEN 1 ELSE 0 END) as h,
      SUM(COALESCE(rbi, 0)) as rbi,
      SUM(CASE WHEN result = 'walk' THEN 1 ELSE 0 END) as bb,
      SUM(CASE WHEN result IN ('strikeout_looking','strikeout_swinging') THEN 1 ELSE 0 END) as k
    FROM at_bats WHERE batter_id = ? AND game_id = ? AND result IS NOT NULL`,
    [playerId, gameId]
  );
  return {
    ab: raw?.ab || 0,
    h: raw?.h || 0,
    r: 0,
    rbi: raw?.rbi || 0,
    bb: raw?.bb || 0,
    k: raw?.k || 0,
  };
}

// ── Game state persistence ──

export async function saveGameState(gameId: number, stateJson: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT OR REPLACE INTO game_state (game_id, state_json, updated_at)
     VALUES (?, ?, datetime('now'))`,
    [gameId, stateJson]
  );
}

export async function loadGameState(gameId: number): Promise<string | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ state_json: string }>(
    'SELECT state_json FROM game_state WHERE game_id = ?',
    [gameId]
  );
  return row?.state_json ?? null;
}

// ── Helpers ──

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function emptyBattingStats(): BattingStats {
  return {
    games: 0, plate_appearances: 0, at_bats: 0, hits: 0, singles: 0,
    doubles: 0, triples: 0, home_runs: 0, rbi: 0, walks: 0, strikeouts: 0,
    hbp: 0, sac_flies: 0, sac_bunts: 0, stolen_bases: 0,
    avg: 0, obp: 0, slg: 0, ops: 0, babip: 0, iso: 0,
    k_pct: 0, bb_pct: 0, wrc_plus: 0, war: 0,
    avg_hit_distance: null, max_hit_distance: null, avg_exit_velocity: null,
  };
}

function emptyPitchingStats(): PitchingStats {
  return {
    games: 0, innings_pitched: 0, hits_allowed: 0, runs_allowed: 0,
    earned_runs: 0, walks_allowed: 0, strikeouts: 0, home_runs_allowed: 0,
    pitches_thrown: 0, era: 0, whip: 0, k_per_9: 0, bb_per_9: 0, fip: 0,
    k_pct: 0, bb_pct: 0,
  };
}
