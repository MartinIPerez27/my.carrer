import type { Career } from '../types';
import { summarize } from './summary';
import type { World } from '../types';

export interface RecordDef { id: string; label: string; value: number; holder: string; asOf: string; source: string }

/** Tu marca en cada récord que el juego puede medir. */
export function marks(c: Career, world: World): Record<string, number> {
  const r = summarize(c, world);
  const h = c.history;
  if (c.player.sport === 'nba') return nbaMarks(c, r.titles, r.awards);
  const sum = (f: (s: Career['history'][number]) => number) => h.reduce((n, s) => n + f(s), 0);
  const caps = sum((s) => s.caps ?? 0);
  const natGoals = sum((s) => s.natGoals ?? 0);
  const oneClub = (k: 'goals' | 'matches') => {
    const m = new Map<number, number>();
    for (const s of h) m.set(s.clubId, (m.get(s.clubId) ?? 0) + s[k]);
    return Math.max(0, ...m.values());
  };
  const titled = (name: string) => r.titles.filter((t) => t === name).length;
  return {
    goals: r.totals.goals + natGoals,
    assists: r.totals.assists,
    matches: r.totals.matches + caps,
    titles: r.titles.length,
    ballon: r.awards.filter((a) => a === 'Balón de Oro').length,
    boot: r.awards.filter((a) => a === 'Bota de Oro').length,
    seasonGoals: Math.max(0, ...h.map((s) => s.goals)),
    caps,
    natGoals,
    worldCupGoals: sum((s) => s.worldCupGoals ?? 0),
    worldCupEdition: Math.max(0, ...h.map((s) => s.worldCupGoals ?? 0)),
    worldCups: titled('Mundial'),
    champions: titled('Champions League'),
    libertadores: titled('Copa Libertadores'),
    clubGoals: oneClub('goals'),
    clubMatches: oneClub('matches'),
    cleanSheets: c.player.position === 'GK' ? r.totals.cleanSheets : 0,
  };
}

function nbaMarks(c: Career, titles: string[], awards: string[]): Record<string, number> {
  const h = c.history;
  const sum = (f: (s: Career['history'][number]) => number) => h.reduce((n, s) => n + f(s), 0);
  const best = (f: (s: Career['history'][number]) => number) => Math.max(0, ...h.map(f));
  // Los promedios solo cuentan con 58 partidos o más, como el mínimo de la liga.
  const avg = (f: (s: Career['history'][number]) => number, k = 10) => Math.round(best((s) => (s.matches >= 58 ? f(s) / s.matches : 0)) * k) / k;
  const got = (list: string[], name: string) => list.filter((x) => x === name).length;
  return {
    points: sum((s) => s.goals),
    rebounds: sum((s) => s.rebounds ?? 0),
    assists: sum((s) => s.assists),
    matches: sum((s) => s.matches),
    ppg: avg((s) => s.goals),
    rpg: avg((s) => s.rebounds ?? 0),
    apg: avg((s) => s.assists),
    spg: avg((s) => s.steals ?? 0, 100),
    bpg: avg((s) => s.blocks ?? 0, 100),
    wins: best((s) => s.wins ?? 0),
    streak: best((s) => s.streak ?? 0),
    seasonPoints: best((s) => s.goals),
    rings: got(titles, 'Anillo'),
    mvp: got(awards, 'MVP'),
    finalsMvp: got(awards, 'MVP de las Finales'),
    allStar: got(awards, 'All-Star'),
    dpoy: got(awards, 'Defensor del Año'),
    olympicGold: got(titles, 'Oro Olímpico'),
    olympicPoints: sum((s) => s.natGoals ?? 0),
  };
}

/** Récords que se pueden batir en una sola temporada. */
const SINGLE_SEASON = ['seasonGoals', 'ppg', 'rpg', 'apg', 'spg', 'bpg', 'seasonPoints', 'wins', 'streak'];

export function broken(c: Career, season: Career['history'][number], world: World, records: RecordDef[]): RecordDef[] {
  const m = marks({ ...c, history: [season] }, world);
  return records.filter((r) => SINGLE_SEASON.includes(r.id) && m[r.id]! > r.value);
}
