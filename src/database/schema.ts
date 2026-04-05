export const CREATE_TABLES_SQL = `
CREATE TABLE IF NOT EXISTS players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  team TEXT NOT NULL CHECK(team IN ('JV', 'Frosh', 'Varsity')),
  primary_position TEXT NOT NULL,
  secondary_position TEXT,
  bats TEXT NOT NULL CHECK(bats IN ('L', 'R', 'S')),
  throws TEXT NOT NULL CHECK(throws IN ('L', 'R')),
  injury_status TEXT NOT NULL DEFAULT 'healthy',
  sprint_speed REAL,
  home_to_first REAL,
  jersey_number TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS games (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  opponent TEXT NOT NULL,
  team TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT 'home',
  day_night TEXT NOT NULL DEFAULT 'day',
  park_name TEXT,
  weather TEXT,
  opponent_starter_hand TEXT,
  final_score_us INTEGER,
  final_score_them INTEGER,
  status TEXT NOT NULL DEFAULT 'setup',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS at_bats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  game_id INTEGER NOT NULL REFERENCES games(id),
  inning INTEGER NOT NULL,
  half TEXT NOT NULL CHECK(half IN ('top', 'bottom')),
  batter_id INTEGER NOT NULL REFERENCES players(id),
  pitcher_id INTEGER REFERENCES players(id),
  result TEXT,
  hit_type TEXT,
  hit_location TEXT,
  hit_distance REAL,
  exit_velocity REAL,
  outs_before INTEGER NOT NULL DEFAULT 0,
  runners_on TEXT NOT NULL DEFAULT '',
  is_high_leverage INTEGER NOT NULL DEFAULT 0,
  rbi INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS pitches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at_bat_id INTEGER NOT NULL REFERENCES at_bats(id),
  sequence_num INTEGER NOT NULL,
  call TEXT NOT NULL,
  pitch_type TEXT,
  pitch_type_other TEXT,
  pitch_speed REAL,
  zone_location TEXT,
  bat_speed REAL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS game_state (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  game_id INTEGER NOT NULL REFERENCES games(id) UNIQUE,
  state_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS video_measurements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id INTEGER NOT NULL REFERENCES players(id),
  measurement_type TEXT NOT NULL,
  value_mph REAL NOT NULL,
  distance_ft REAL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`;

export const INDEXES_SQL = `
CREATE INDEX IF NOT EXISTS idx_at_bats_game ON at_bats(game_id);
CREATE INDEX IF NOT EXISTS idx_at_bats_batter ON at_bats(batter_id);
CREATE INDEX IF NOT EXISTS idx_at_bats_pitcher ON at_bats(pitcher_id);
CREATE INDEX IF NOT EXISTS idx_pitches_at_bat ON pitches(at_bat_id);
CREATE INDEX IF NOT EXISTS idx_players_team ON players(team);
CREATE INDEX IF NOT EXISTS idx_games_team ON games(team);
CREATE INDEX IF NOT EXISTS idx_games_status ON games(status);
`;
