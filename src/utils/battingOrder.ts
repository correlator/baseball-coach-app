import { Player, BattingStats, ThrowsHand } from '../models/types';
import { getBattingStats } from '../database/stats';

interface PlayerScore {
  player: Player;
  stats: BattingStats;
  score: number;
}

export async function generateBattingOrder(
  players: Player[],
  opponentStarterHand?: ThrowsHand | null
): Promise<Player[]> {
  if (players.length === 0) return [];
  if (players.length <= 9) {
    // If 9 or fewer, we use them all
  }

  // Get stats for each player, with optional split vs pitcher hand
  const scoredPlayers: PlayerScore[] = [];

  for (const player of players) {
    if (player.injury_status === 'out' || player.injury_status === 'IL') continue;

    const overallStats = await getBattingStats(player.id);
    let splitStats: BattingStats | null = null;
    if (opponentStarterHand) {
      splitStats = await getBattingStats(player.id, { vsPitcherHand: opponentStarterHand });
    }

    // Blend overall and split stats (70% overall, 30% split if available)
    const stats = splitStats && splitStats.plate_appearances > 5
      ? blendStats(overallStats, splitStats, 0.7, 0.3)
      : overallStats;

    scoredPlayers.push({ player, stats, score: 0 });
  }

  if (scoredPlayers.length === 0) return players.slice(0, 9);

  const order: PlayerScore[] = [];
  const available = [...scoredPlayers];

  // #1: Best OBP + speed leadoff
  const leadoffScored = available.map(p => ({
    ...p,
    score: p.stats.obp * 0.6 + normalizeSpeed(p.player.sprint_speed) * 0.4,
  }));
  const leadoff = pickBest(leadoffScored);
  order.push(leadoff);
  removeFrom(available, leadoff);

  // #2: Best contact + OBP (low K%, high OBP)
  if (available.length > 0) {
    const twoScored = available.map(p => ({
      ...p,
      score: p.stats.obp * 0.5 + (1 - p.stats.k_pct) * 0.3 + p.stats.avg * 0.2,
    }));
    const two = pickBest(twoScored);
    order.push(two);
    removeFrom(available, two);
  }

  // #3: Best overall (highest OPS)
  if (available.length > 0) {
    const threeScored = available.map(p => ({
      ...p,
      score: p.stats.ops,
    }));
    const three = pickBest(threeScored);
    order.push(three);
    removeFrom(available, three);
  }

  // #4: Best power (SLG + ISO)
  if (available.length > 0) {
    const fourScored = available.map(p => ({
      ...p,
      score: p.stats.slg * 0.6 + p.stats.iso * 0.4,
    }));
    const four = pickBest(fourScored);
    order.push(four);
    removeFrom(available, four);
  }

  // #5-#8: Descending OPS
  while (order.length < 8 && available.length > 0) {
    const scored = available.map(p => ({
      ...p,
      score: p.stats.ops,
    }));
    const best = pickBest(scored);
    order.push(best);
    removeFrom(available, best);
  }

  // #9: Speed option (second leadoff) or weakest hitter
  if (available.length > 0) {
    const nineScored = available.map(p => ({
      ...p,
      score: p.stats.obp * 0.4 + normalizeSpeed(p.player.sprint_speed) * 0.3 + p.stats.avg * 0.3,
    }));
    const nine = pickBest(nineScored);
    order.push(nine);
    removeFrom(available, nine);
  }

  return order.map(o => o.player);
}

function pickBest(scored: PlayerScore[]): PlayerScore {
  return scored.reduce((best, curr) => curr.score > best.score ? curr : best, scored[0]);
}

function removeFrom(arr: PlayerScore[], item: PlayerScore): void {
  const idx = arr.findIndex(p => p.player.id === item.player.id);
  if (idx >= 0) arr.splice(idx, 1);
}

function normalizeSpeed(speed: number | null): number {
  if (!speed) return 0.3; // Default middle-ish
  // Sprint speed range roughly 23-31 ft/s
  return Math.max(0, Math.min(1, (speed - 23) / 8));
}

function blendStats(a: BattingStats, b: BattingStats, wA: number, wB: number): BattingStats {
  return {
    ...a,
    avg: a.avg * wA + b.avg * wB,
    obp: a.obp * wA + b.obp * wB,
    slg: a.slg * wA + b.slg * wB,
    ops: a.ops * wA + b.ops * wB,
    iso: a.iso * wA + b.iso * wB,
    k_pct: a.k_pct * wA + b.k_pct * wB,
    bb_pct: a.bb_pct * wA + b.bb_pct * wB,
  };
}
