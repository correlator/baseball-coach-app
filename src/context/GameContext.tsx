import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { LiveGameState, PitchCall, AtBatResult, HalfInning, Pitch } from '../models/types';
import { saveGameState } from '../database/stats';

const initialState: LiveGameState = {
  gameId: 0,
  inning: 1,
  half: 'top',
  outs: 0,
  balls: 0,
  strikes: 0,
  runners: { first: null, second: null, third: null },
  scoreUs: 0,
  scoreThem: 0,
  hitsUs: 0,
  hitsThem: 0,
  errorsUs: 0,
  errorsThem: 0,
  battingOrderUs: [],
  battingOrderThem: [],
  currentBatterIndexUs: 0,
  currentBatterIndexThem: 0,
  currentPitcherId: null,
  pitchCountByPitcher: {},
  currentAtBatId: null,
  currentAtBatPitches: [],
  inningScores: { us: [], them: [] },
};

type GameAction =
  | { type: 'INIT_GAME'; payload: Partial<LiveGameState> }
  | { type: 'RESTORE_STATE'; payload: LiveGameState }
  | { type: 'RECORD_PITCH'; payload: { call: PitchCall; pitch: Pitch } }
  | { type: 'COMPLETE_AT_BAT'; payload: { result: AtBatResult; rbi?: number; isHit?: boolean; isError?: boolean } }
  | { type: 'SET_AT_BAT_ID'; payload: number }
  | { type: 'ADVANCE_RUNNERS'; payload: { first: number | null; second: number | null; third: number | null; runsScored: number } }
  | { type: 'SET_PITCHER'; payload: number }
  | { type: 'NEXT_HALF_INNING' }
  | { type: 'ADD_ERROR'; payload: 'us' | 'them' }
  | { type: 'SET_LINEUP_US'; payload: number[] }
  | { type: 'SET_LINEUP_THEM'; payload: string[] }
  | { type: 'UNDO_LAST_PITCH' };

function gameReducer(state: LiveGameState, action: GameAction): LiveGameState {
  switch (action.type) {
    case 'INIT_GAME':
      return { ...initialState, ...action.payload };

    case 'RESTORE_STATE':
      return action.payload;

    case 'RECORD_PITCH': {
      const { call, pitch } = action.payload;
      let { balls, strikes, outs } = state;
      const pitcherId = state.currentPitcherId;
      const newPitchCount = { ...state.pitchCountByPitcher };
      if (pitcherId) {
        newPitchCount[pitcherId] = (newPitchCount[pitcherId] || 0) + 1;
      }

      const newPitches = [...state.currentAtBatPitches, pitch];

      if (call === 'ball') {
        balls++;
      } else if (call === 'strike_looking' || call === 'strike_swinging') {
        if (strikes < 2) strikes++;
      } else if (call === 'foul') {
        if (strikes < 2) strikes++;
        // foul with 2 strikes stays at 2
      }
      // hbp and in_play handled by COMPLETE_AT_BAT

      return {
        ...state,
        balls,
        strikes,
        pitchCountByPitcher: newPitchCount,
        currentAtBatPitches: newPitches,
      };
    }

    case 'COMPLETE_AT_BAT': {
      const { result, rbi = 0, isHit = false, isError = false } = action.payload;
      const isOurBatting = state.half === 'bottom'; // bottom = we bat (home)
      let { outs, scoreUs, scoreThem, hitsUs, hitsThem, errorsUs, errorsThem } = state;
      let currentBatterIndexUs = state.currentBatterIndexUs;
      let currentBatterIndexThem = state.currentBatterIndexThem;

      // Update score
      if (isOurBatting) {
        scoreUs += rbi;
        if (isHit) hitsUs++;
        if (isError) errorsThem++;
        currentBatterIndexUs = (currentBatterIndexUs + 1) % Math.max(state.battingOrderUs.length, 1);
      } else {
        scoreThem += rbi;
        if (isHit) hitsThem++;
        if (isError) errorsUs++;
        currentBatterIndexThem = (currentBatterIndexThem + 1) % Math.max(state.battingOrderThem.length, 1);
      }

      // Count outs
      const outResults: AtBatResult[] = ['out', 'strikeout_looking', 'strikeout_swinging', 'fielders_choice', 'sac_fly', 'sac_bunt'];
      if (outResults.includes(result)) outs++;
      if (result === 'double_play') outs += 2;
      if (result === 'triple_play') outs += 3;

      // Update inning scores
      const inningScores = { ...state.inningScores };
      const inningIdx = state.inning - 1;
      if (isOurBatting) {
        while (inningScores.us.length <= inningIdx) inningScores.us.push(0);
        inningScores.us[inningIdx] += rbi;
      } else {
        while (inningScores.them.length <= inningIdx) inningScores.them.push(0);
        inningScores.them[inningIdx] += rbi;
      }

      return {
        ...state,
        outs: Math.min(outs, 3),
        balls: 0,
        strikes: 0,
        scoreUs,
        scoreThem,
        hitsUs,
        hitsThem,
        errorsUs,
        errorsThem,
        currentBatterIndexUs,
        currentBatterIndexThem,
        currentAtBatId: null,
        currentAtBatPitches: [],
        inningScores,
      };
    }

    case 'SET_AT_BAT_ID':
      return { ...state, currentAtBatId: action.payload, currentAtBatPitches: [], balls: 0, strikes: 0 };

    case 'ADVANCE_RUNNERS':
      return {
        ...state,
        runners: {
          first: action.payload.first,
          second: action.payload.second,
          third: action.payload.third,
        },
      };

    case 'SET_PITCHER':
      return { ...state, currentPitcherId: action.payload };

    case 'NEXT_HALF_INNING': {
      const nextHalf: HalfInning = state.half === 'top' ? 'bottom' : 'top';
      const nextInning = nextHalf === 'top' ? state.inning + 1 : state.inning;
      return {
        ...state,
        inning: nextInning,
        half: nextHalf,
        outs: 0,
        balls: 0,
        strikes: 0,
        runners: { first: null, second: null, third: null },
        currentAtBatId: null,
        currentAtBatPitches: [],
      };
    }

    case 'ADD_ERROR':
      return action.payload === 'us'
        ? { ...state, errorsUs: state.errorsUs + 1 }
        : { ...state, errorsThem: state.errorsThem + 1 };

    case 'SET_LINEUP_US':
      return { ...state, battingOrderUs: action.payload, currentBatterIndexUs: 0 };

    case 'SET_LINEUP_THEM':
      return { ...state, battingOrderThem: action.payload, currentBatterIndexThem: 0 };

    case 'UNDO_LAST_PITCH': {
      if (state.currentAtBatPitches.length === 0) return state;
      const pitches = [...state.currentAtBatPitches];
      const removed = pitches.pop()!;
      // Recalculate balls/strikes from remaining pitches
      let balls = 0, strikes = 0;
      for (const p of pitches) {
        if (p.call === 'ball') balls++;
        else if (p.call === 'strike_looking' || p.call === 'strike_swinging') {
          if (strikes < 2) strikes++;
        } else if (p.call === 'foul') {
          if (strikes < 2) strikes++;
        }
      }
      return { ...state, currentAtBatPitches: pitches, balls, strikes };
    }

    default:
      return state;
  }
}

interface GameContextType {
  state: LiveGameState;
  dispatch: React.Dispatch<GameAction>;
  persistState: () => Promise<void>;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const persistState = useCallback(async () => {
    if (state.gameId) {
      await saveGameState(state.gameId, JSON.stringify(state));
    }
  }, [state]);

  return (
    <GameContext.Provider value={{ state, dispatch, persistState }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextType {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be inside GameProvider');
  return ctx;
}
