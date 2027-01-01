import type { Career, SeriesResult } from '../types';
import { clamp, int, rand } from './rng';

const round1 = (n: number) => Math.round(n * 10) / 10;
const per = (c: Career, matches: number, rate: number) => Math.round(matches * rate * (0.8 + rand(c) * 0.4));

/** Cuánto vale hoy en el mercado: sube con el nivel y cae con la edad. */
export function marketValue(ovr: number, age: number, nba: boolean): number {
  const young = age <= 21 ? 1.3 : age <= 27 ? 1 : age <= 30 ? 0.75 : age <= 33 ? 0.45 : 0.2;
  const base = nba ? clamp(1_200_000 * Math.pow(1.17, ovr - 68), 900_000, 70_000_000) : 400_000 * Math.pow(1.19, ovr - 55);
  const value = base * young;
  return Math.round(value / 100_000) * 100_000;
}

export function footballStats(c: Career, x: { matches: number; goals: number; assists: number; cleanSheets: number; eff: number; level: number; titles: number }) {
  const pos = c.player.position;
  const m = Math.max(1, x.matches);
  const expected = pos === 'FWD' ? 0.4 : pos === 'MID' ? 0.25 : pos === 'DEF' ? 0.1 : 0;
  const output = pos === 'GK' ? (x.cleanSheets / m - 0.28) * 3 : ((x.goals + x.assists * 0.8) / m - expected) * 2;
  const rating = round1(clamp(6.5 + (x.eff - x.level) / 22 + output + Math.min(2, x.titles) * 0.15 + (rand(c) - 0.5) * 0.5, 5, 9.7));
  const motm = Math.round(x.matches * clamp((rating - 6.3) / 9, 0, 0.35));
  const stats: Record<string, number> = pos === 'GK'
    ? { saves: per(c, x.matches, 2.9), conceded: per(c, x.matches, clamp(1.4 - (x.eff - x.level) / 40, 0.5, 2.1)), motm }
    : {
      shots: Math.max(x.goals, per(c, x.matches, pos === 'FWD' ? 2.6 : pos === 'MID' ? 1.4 : 0.4)),
      chances: Math.max(x.assists, per(c, x.matches, pos === 'MID' ? 1.8 : pos === 'FWD' ? 1.1 : 0.6)),
      tackles: per(c, x.matches, pos === 'DEF' ? 2.6 : pos === 'MID' ? 1.9 : 0.5),
      motm,
    };
  stats.yellow = per(c, x.matches, pos === 'DEF' ? 0.2 : pos === 'MID' ? 0.17 : 0.07);
  stats.red = rand(c) < (pos === 'DEF' ? 0.25 : 0.1) ? 1 : 0;
  return { rating, stats };
}

export function nbaStats(c: Career, x: { matches: number; minutes: number; ppg: number; apg: number; rpg: number; spg: number; bpg: number; titles: number; shooter: boolean }) {
  const big = c.player.position === 'C' || c.player.position === 'PF';
  const rating = round1(clamp(6.4 + (x.ppg + 1.4 * x.apg + 1.1 * x.rpg + 2 * (x.spg + x.bpg) - 24) / 14 + Math.min(2, x.titles) * 0.2 + (rand(c) - 0.5) * 0.4, 4.5, 9.8));
  const skill = (c.attrs.ovr - 75) * 0.25;
  const doubles = [x.ppg, x.apg, x.rpg].sort((a, b) => b - a);
  const chance = (v: number) => clamp((v - 7) / 6, 0, 0.9);
  const stats: Record<string, number> = {
    min: round1(x.minutes * (0.95 + rand(c) * 0.1)),
    fg: round1(clamp((big ? 52 : 44) + skill + rand(c) * 4 - 2, 35, 68)),
    tp: round1(clamp((x.shooter ? 39 : big ? 30 : 35) + skill * 0.6 + rand(c) * 4 - 2, 18, 47)),
    ft: round1(clamp((big ? 70 : 81) + skill + rand(c) * 6 - 3, 55, 95)),
    dd: Math.round(x.matches * chance(doubles[0]!) * chance(doubles[1]!)),
    td: Math.round(x.matches * chance(doubles[0]!) * chance(doubles[1]!) * chance(doubles[2]!) * 0.6),
  };
  return { rating, stats };
}

/** Serie al mejor de `to * 2 - 1`. Devuelve el marcador desde tu lado. */
export function series(c: Career, stage: string, rival: string, edge: number, to: number): SeriesResult {
  const p = 1 / (1 + Math.exp(-edge / 8));
  let mine = 0, theirs = 0;
  while (mine < to && theirs < to) {
    if (rand(c) < p) mine++;
    else theirs++;
  }
  // En un partido suelto se muestra el resultado en puntos.
  if (to === 1) {
    const low = int(c, 98, 118), high = low + int(c, 1, 14);
    return { stage, rival, mine: mine ? high : low, theirs: mine ? low : high, won: mine === 1 };
  }
  return { stage, rival, mine, theirs, won: mine === to };
}
