import { describe, expect, it } from 'vitest';
import data from '../src/data/nba.json';
import { choose, newCareer, type Game } from '../src/engine/career';
import { buildNbaWorld } from '../src/engine/nba';
import { marks } from '../src/engine/records';
import { rand } from '../src/engine/rng';
import type { Career, EventDef, NbaPosition, Rhythm } from '../src/types';

const game: Game = { world: buildNbaWorld(data), events: data.events as unknown as EventDef[] };

function play(seed: number, rhythm: Rhythm = 'intensa', position: NbaPosition = 'SG') {
  const dice = { rng: seed * 7919 };
  let c: Career = newCareer(game, { sport: 'nba', name: 'T', surname: 'U', nation: 'Argentina', number: 10, position, rhythm, archetype: (['goleador', 'creador', 'todoterreno'] as const)[seed % 3]! }, seed);
  let steps = 0;
  while (!c.retired) {
    if (!c.pending) throw new Error('Carrera trabada');
    if (++steps > 100) throw new Error('Bucle infinito');
    c = choose(game, c, Math.floor(rand(dice) * c.pending.options.length));
  }
  return c;
}

describe('motor NBA', () => {
  const careers = Array.from({ length: 300 }, (_, i) => play(i + 1, (['intensa', 'normal', 'expres'] as const)[i % 3], (['PG', 'SG', 'SF', 'PF', 'C'] as const)[i % 5]));

  it('300 carreras sin valores raros', () => {
    expect(game.world.clubs.length).toBe(30);
    for (const c of careers) {
      for (const k of ['ovr', 'fitness', 'confidence', 'reputation'] as const) expect(c.attrs[k] >= 0 && c.attrs[k] <= 100).toBe(true);
      expect(Number.isFinite(c.attrs.money)).toBe(true);
      for (const s of c.history) {
        for (const n of [s.matches, s.goals, s.assists, s.rebounds!, s.leaguePosition]) expect(Number.isFinite(n) && n >= 0).toBe(true);
        expect(s.matches).toBeLessThanOrEqual(82);
        expect(s.goals / Math.max(1, s.matches)).toBeLessThan(38);
      }
    }
  });

  it('anillos y MVP son difíciles', () => {
    const share = (f: (c: Career) => boolean) => careers.filter(f).length / careers.length;
    const mvp = share((c) => c.history.some((s) => s.awards.includes('MVP')));
    const rings = share((c) => c.history.some((s) => s.titles.includes('Anillo')));
    const points = careers.reduce((n, c) => n + c.history.reduce((m, s) => m + s.goals, 0), 0) / careers.length;
    console.table({ mvp, rings, points: Math.round(points) });
    expect(mvp).toBeLessThan(0.15);
    expect(rings).toBeLessThan(0.65);
    expect(rings).toBeGreaterThan(0.1);
    expect(points).toBeLessThan(22000);
  });

  it('cada récord se puede comparar', () => {
    const m = marks(careers[0]!, game.world);
    for (const r of data.records) expect(Number.isFinite(m[r.id]), r.id).toBe(true);
  });

  it('robos, tapones y campaña del equipo tienen sentido', () => {
    for (const s of careers.flatMap((c) => c.history)) {
      expect(s.wins! >= 0 && s.wins! <= 82 && s.streak! <= s.wins!).toBe(true);
      expect(s.steals! / Math.max(1, s.matches)).toBeLessThan(3.67);
      expect(s.blocks! / Math.max(1, s.matches)).toBeLessThan(5.56);
    }
    const all = careers.flatMap((c) => c.history);
    console.log('máximos', Math.max(...all.map((s) => s.wins!)), Math.max(...all.map((s) => s.streak!)), all.filter((s) => s.wins! > 73).length, all.length);
  });

  it('aparecen los premios y el oro olímpico', () => {
    const all = new Set(careers.flatMap((c) => c.history.flatMap((s) => [...s.titles, ...s.awards])));
    for (const x of ['All-Star', 'MVP', 'Anillo', 'Novato del Año', 'Oro Olímpico', 'MVP de las Finales']) expect([...all]).toContain(x);
  });
});
