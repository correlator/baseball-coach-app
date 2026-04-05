// ── Enums ──

export type Team = 'JV' | 'Frosh' | 'Varsity';
export type BatsHand = 'L' | 'R' | 'S';
export type ThrowsHand = 'L' | 'R';
export type InjuryStatus = 'healthy' | 'day-to-day' | 'IL' | 'out';
export type GameStatus = 'setup' | 'live' | 'complete';
export type HalfInning = 'top' | 'bottom';
export type DayNight = 'day' | 'night';
export type HomeAway = 'home' | 'away';

export type PitchCall =
  | 'ball'
  | 'strike_looking'
  | 'strike_swinging'
  | 'foul'
  | 'hbp'
  | 'in_play';

export type PitchType =
  | '4-seam'
  | '2-seam'
  | 'curveball'
  | 'slider'
  | 'changeup'
  | 'cutter'
  | 'knuckleball'
  | 'other';

export type ZoneLocation =
  | 'high-inside'
  | 'high-middle'
  | 'high-outside'
  | 'mid-inside'
  | 'mid-middle'
  | 'mid-outside'
  | 'low-inside'
  | 'low-middle'
  | 'low-outside'
  | 'bounced'
  | 'above-zone';

export type AtBatResult =
  | 'single'
  | 'double'
  | 'triple'
  | 'home_run'
  | 'fielders_choice'
  | 'sac_fly'
  | 'sac_bunt'
  | 'error'
  | 'out'
  | 'strikeout_looking'
  | 'strikeout_swinging'
  | 'walk'
  | 'hbp'
  | 'double_play'
  | 'triple_play';

export type HitLocation =
  | 'left-line'
  | 'left-field'
  | 'left-center'
  | 'center'
  | 'right-center'
  | 'right-field'
  | 'right-line'
  | 'infield-left'
  | 'infield-center'
  | 'infield-right'
  | 'pitcher'
  | 'catcher';

export type Position =
  | 'P'
  | 'C'
  | '1B'
  | '2B'
  | '3B'
  | 'SS'
  | 'LF'
  | 'CF'
  | 'RF'
  | 'DH'
  | 'UTIL';

// ── Database Models ──

export interface Player {
  id: number;
  name: string;
  team: Team;
  primary_position: Position;
  secondary_position: Position | null;
  bats: BatsHand;
  throws: ThrowsHand;
  injury_status: InjuryStatus;
  sprint_speed: number | null;
  home_to_first: number | null;
  jersey_number: string | null;
  created_at: string;
}

export interface Game {
  id: number;
  date: string;
  opponent: string;
  team: Team;
  location: HomeAway;
  day_night: DayNight;
  park_name: string | null;
  weather: string | null;
  opponent_starter_hand: ThrowsHand | null;
  final_score_us: number | null;
  final_score_them: number | null;
  status: GameStatus;
  created_at: string;
}

export interface AtBat {
  id: number;
  game_id: number;
  inning: number;
  half: HalfInning;
  batter_id: number;
  pitcher_id: number | null;
  result: AtBatResult | null;
  hit_type: string | null;
  hit_location: HitLocation | null;
  hit_distance: number | null;
  exit_velocity: number | null;
  outs_before: number;
  runners_on: string; // JSON: e.g. "1,2" for runners on 1st and 2nd
  is_high_leverage: boolean;
  rbi: number;
  created_at: string;
}

export interface Pitch {
  id: number;
  at_bat_id: number;
  sequence_num: number;
  call: PitchCall;
  pitch_type: PitchType | null;
  pitch_type_other: string | null;
  pitch_speed: number | null;
  zone_location: ZoneLocation | null;
  bat_speed: number | null;
  created_at: string;
}

// ── Live Game State ──

export interface LiveGameState {
  gameId: number;
  inning: number;
  half: HalfInning;
  outs: number;
  balls: number;
  strikes: number;
  runners: { first: number | null; second: number | null; third: number | null };
  scoreUs: number;
  scoreThem: number;
  hitsUs: number;
  hitsThem: number;
  errorsUs: number;
  errorsThem: number;
  battingOrderUs: number[]; // player IDs
  battingOrderThem: string[]; // opponent names/numbers
  currentBatterIndexUs: number;
  currentBatterIndexThem: number;
  currentPitcherId: number | null;
  pitchCountByPitcher: Record<number, number>;
  currentAtBatId: number | null;
  currentAtBatPitches: Pitch[];
  inningScores: { us: number[]; them: number[] };
}

// ── Stat Types ──

export interface BattingStats {
  games: number;
  plate_appearances: number;
  at_bats: number;
  hits: number;
  singles: number;
  doubles: number;
  triples: number;
  home_runs: number;
  rbi: number;
  walks: number;
  strikeouts: number;
  hbp: number;
  sac_flies: number;
  sac_bunts: number;
  stolen_bases: number;
  avg: number;
  obp: number;
  slg: number;
  ops: number;
  babip: number;
  iso: number;
  k_pct: number;
  bb_pct: number;
  wrc_plus: number;
  war: number;
  avg_hit_distance: number | null;
  max_hit_distance: number | null;
  avg_exit_velocity: number | null;
}

export interface PitchingStats {
  games: number;
  innings_pitched: number;
  hits_allowed: number;
  runs_allowed: number;
  earned_runs: number;
  walks_allowed: number;
  strikeouts: number;
  home_runs_allowed: number;
  pitches_thrown: number;
  era: number;
  whip: number;
  k_per_9: number;
  bb_per_9: number;
  fip: number;
  k_pct: number;
  bb_pct: number;
}

export interface SplitFilter {
  location?: HomeAway;
  dayNight?: DayNight;
  lateInnings?: boolean; // 7+
  highLeverage?: boolean;
  vsPitcherHand?: ThrowsHand;
  risp?: boolean;
  twoOuts?: boolean;
}
