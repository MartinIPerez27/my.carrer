import type { Career, Club, World } from '../types';
import { rand } from './rng';

export interface Catalog {
  leagues: [number, string][];
  clubs: [number, string, number, string][];
  players: [string, number, string, number, string, number][];
}

export interface Extra {
  /** [id, nombre, país, categoría] */
  leagues: (string | number)[][];
  /** [id, nombre, idLiga, nivel estimado] */
  clubs: (string | number)[][];
}

/** Cuántos suben y bajan por país. */
const SWAPS: Record<string, number> = { Brasil: 4, Argentina: 2, 'México': 1 };

/** id de liga EA → [país, categoría]. Las que no figuran no se usan (femeninas y sueltas). */
export const LEAGUES: Record<number, [string, number]> = {
  353: ['Argentina', 1], 2267: ['Brasil', 1], 341: ['México', 1], 39: ['Estados Unidos', 1], 350: ['Arabia Saudita', 1],
  13: ['Inglaterra', 1], 14: ['Inglaterra', 2], 60: ['Inglaterra', 3], 61: ['Inglaterra', 4],
  53: ['España', 1], 54: ['España', 2], 31: ['Italia', 1], 32: ['Italia', 2],
  19: ['Alemania', 1], 20: ['Alemania', 2], 2076: ['Alemania', 3], 16: ['Francia', 1], 17: ['Francia', 2],
  308: ['Portugal', 1], 10: ['Países Bajos', 1], 4: ['Bélgica', 1], 50: ['Escocia', 1], 68: ['Turquía', 1],
};

export function buildWorld(cat: Catalog, extra: Extra): World {
  const squads = new Map<number, number[]>();
  for (const p of cat.players) {
    const list = squads.get(p[5]);
    if (list) list.push(p[1]);
    else squads.set(p[5], [p[1]]);
  }
  const clubs: Club[] = [];
  for (const [id, name, leagueId, crest] of cat.clubs) {
    const best = (squads.get(id) ?? []).sort((a, b) => b - a).slice(0, 14);
    if (!LEAGUES[leagueId] || best.length < 11) continue;
    clubs.push({ id, name, leagueId, crest, strength: best.reduce((a, b) => a + b, 0) / best.length });
  }
  for (const [id, name, leagueId, strength] of extra.clubs) {
    clubs.push({ id: +id!, name: String(name), leagueId: +leagueId!, strength: +strength!, crest: '' });
  }
  const added = new Map(extra.leagues.map(([id, name, country, tier]) => [+id!, { id: +id!, name: String(name), country: String(country), tier: +tier! }]));
  const leagues = [
    ...cat.leagues
      .filter(([id]) => !added.has(id) && clubs.some((c) => c.leagueId === id))
      .map(([id, name]) => ({ id, name, country: LEAGUES[id]![0], tier: LEAGUES[id]![1] })),
    ...added.values(),
  ];
  return { leagues, clubs };
}

export const leagueOf = (c: Career, club: Club) => c.moved[club.id] ?? club.leagueId;

export function clubById(world: World, id: number): Club {
  const club = world.clubs.find((c) => c.id === id);
  if (!club) throw new Error(`Club desconocido: ${id}`);
  return club;
}

/** Juega todas las ligas, aplica ascensos y descensos y devuelve la tabla de cada una. */
export function playLeagues(c: Career, world: World, boost: number): Map<number, Club[]> {
  const tables = new Map<number, Club[]>();
  for (const league of world.leagues) {
    const scored = world.clubs
      .filter((k) => leagueOf(c, k) === league.id)
      .map((k) => [k, k.strength + (k.id === c.clubId ? boost : 0) + (rand(c) - 0.5) * 9] as const)
      .sort((a, b) => b[1] - a[1]);
    tables.set(league.id, scored.map((x) => x[0]));
  }
  for (const upper of world.leagues) {
    const lower = world.leagues.find((l) => l.country === upper.country && l.tier === upper.tier + 1);
    if (!lower) continue;
    const down = tables.get(upper.id)!;
    const up = tables.get(lower.id)!;
    const n = Math.min(SWAPS[upper.country] ?? 3, down.length, up.length);
    for (const k of down.slice(-n)) c.moved[k.id] = lower.id;
    for (const k of up.slice(0, n)) c.moved[k.id] = upper.id;
  }
  return tables;
}
