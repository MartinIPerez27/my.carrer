import type { Career, World } from '../types';

export interface Stint { clubId: number; from: number; to: number; matches: number; goals: number; assists: number }

export function summarize(c: Career, world: World) {
  const stints: Stint[] = [];
  for (const s of c.history) {
    const last = stints.at(-1);
    if (last?.clubId === s.clubId) {
      last.to = s.age; last.matches += s.matches; last.goals += s.goals; last.assists += s.assists;
    } else stints.push({ clubId: s.clubId, from: s.age, to: s.age, matches: s.matches, goals: s.goals, assists: s.assists });
  }
  const sum = (k: 'matches' | 'goals' | 'assists' | 'cleanSheets') => c.history.reduce((n, s) => n + s[k], 0);
  const titles = c.history.flatMap((s) => s.titles);
  const awards = c.history.flatMap((s) => s.awards);
  const peak = Math.max(0, ...c.history.map((s) => s.ovr));
  const best = [...c.history].sort((a, b) => score(b) - score(a))[0] ?? null;
  const longest = Math.max(0, ...stints.map((s) => s.to - s.from + 1));
  const legacy = awards.includes('Balón de Oro') || (peak >= 90 && titles.length >= 10) ? 'Leyenda mundial'
    : longest >= 10 ? 'Ídolo de club'
    : peak >= 84 ? 'Figura internacional'
    : c.potential - peak >= 8 ? 'Promesa truncada'
    : new Set(stints.map((s) => s.clubId)).size >= 7 ? 'Trotamundos'
    : titles.length >= 3 ? 'Ganador silencioso' : 'Jugador de culto';
  const club = (id: number) => world.clubs.find((k) => k.id === id)?.name ?? '?';
  const totals = { matches: sum('matches'), goals: sum('goals'), assists: sum('assists'), cleanSheets: sum('cleanSheets') };
  return { stints, titles, awards, peak, best, legacy, totals, club };
}

const score = (s: Career['history'][number]) => s.goals + s.assists + s.cleanSheets + s.titles.length * 12 + s.awards.length * 30 + s.ovr / 4;

export const count = (list: string[]) =>
  [...list.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>())];

export function shareText(c: Career, world: World): string {
  const r = summarize(c, world);
  const list = (l: string[]) => count(l).map(([n, k]) => (k > 1 ? `${n} x${k}` : n)).join(', ') || 'ninguno';
  return [
    `GAMBETA: ${c.player.name} ${c.player.surname} (${r.legacy})`,
    `Nivel máximo ${r.peak} · ${r.totals.matches} PJ · ${r.totals.goals} goles · ${r.totals.assists} asistencias`,
    ...r.stints.map((s) => `  ${s.from}-${s.to} años: ${r.club(s.clubId)} (${s.matches} PJ, ${s.goals} G)`),
    `Títulos: ${list(r.titles)}`,
    `Premios: ${list(r.awards)}`,
  ].join('\n');
}
