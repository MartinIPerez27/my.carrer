import type { Career } from '../types';
import { summarize } from './summary';
import type { World } from '../types';

export interface RecordDef { id: string; label: string; value: number; holder: string; asOf: string; source: string }

/** Tu marca en cada récord que el juego puede medir. */
export function marks(c: Career, world: World): Record<string, number> {
  const r = summarize(c, world);
  const h = c.history;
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
