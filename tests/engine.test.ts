import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import extra from '../src/data/extra.json';
import football from '../src/data/football.json';
import records from '../src/data/records.json';
import { marks } from '../src/engine/records';
import { choose, newCareer, type Game } from '../src/engine/career';
import { rand } from '../src/engine/rng';
import { buildWorld, type Catalog } from '../src/engine/world';
import type { Career, EventDef, Option, Position, Rhythm } from '../src/types';

const catalog = JSON.parse(readFileSync('public/data/fc27.json', 'utf8')) as Catalog;
const game: Game = { world: buildWorld(catalog, extra), events: football.events as unknown as EventDef[] };

type Strategy = (c: Career, dice: { rng: number }) => number;
const random: Strategy = (c, d) => Math.floor(rand(d) * c.pending!.options.length);

function play(seed: number, strategy = random, rhythm: Rhythm = 'intensa', position: Position = 'FWD') {
  const dice = { rng: seed * 7919 };
  let c = newCareer(game, { name: 'Test', surname: 'Uno', nation: 'Argentina', number: 10, position, rhythm, archetype: 'goleador' }, seed);
  let steps = 0;
  while (!c.retired) {
    if (!c.pending) throw new Error('Carrera trabada sin decisión');
    if (++steps > 100) throw new Error('Bucle infinito');
    c = choose(game, c, strategy(c, dice));
  }
  return { c, steps };
}

/** Elige lo que más suma a la vista, sin conocer el azar. */
const value = (o: Option) => {
  const e = o.effect;
  const x = e.chance ? e.chance.good : e;
  const y = e.chance ? e.chance.bad : e;
  const p = e.chance?.p ?? 1;
  const v = (f: typeof x) => (f.ovr ?? 0) * 9 + (f.fitness ?? 0) * 0.5 + (f.confidence ?? 0) * 0.6 + (f.reputation ?? 0) * 0.4;
  return p * v(x) + (1 - p) * v(y) + (e.retire ? -100 : 0);
};
/** En el mercado va al club más fuerte donde tenga minutos. */
const market = (o: Option) => {
  const k = game.world.clubs.find((x) => x.id === o.effect.clubId);
  if (!k) return 0;
  return k.strength - (o.hint.includes('Promesa') ? 20 : o.hint.includes('Rotación') ? 14 : 0);
};
const smart: Strategy = (c) => {
  const v = c.pending!.options.map(c.pending!.kind === 'evento' ? value : market);
  return v.indexOf(Math.max(...v));
};

describe('motor de fútbol', () => {
  it('200 carreras terminan sin NaN ni valores fuera de rango', () => {
    const positions: Position[] = ['GK', 'DEF', 'MID', 'FWD'];
    const rhythms: Rhythm[] = ['intensa', 'normal', 'expres'];
    for (let seed = 1; seed <= 200; seed++) {
      const { c } = play(seed, random, rhythms[seed % 3], positions[seed % 4]);
      for (const k of ['ovr', 'fitness', 'confidence', 'reputation'] as const) {
        expect(c.attrs[k]).toBeGreaterThanOrEqual(0);
        expect(c.attrs[k]).toBeLessThanOrEqual(100);
      }
      expect(Number.isFinite(c.attrs.money)).toBe(true);
      expect(c.age).toBeLessThanOrEqual(41);
      for (const s of c.history) {
        for (const n of [s.matches, s.goals, s.assists, s.cleanSheets, s.leaguePosition, s.ovr]) {
          expect(Number.isFinite(n) && n >= 0).toBe(true);
        }
        expect(s.matches).toBeLessThanOrEqual(60);
      }
    }
  }, 120_000);

  it('la misma semilla y las mismas decisiones dan la misma carrera', () => {
    expect(play(42).c).toEqual(play(42).c);
  });

  it('cada ritmo pide menos decisiones que el anterior', () => {
    const avg = (r: Rhythm) => Array.from({ length: 30 }, (_, i) => play(i + 1, random, r).steps).reduce((a, b) => a + b) / 30;
    expect(avg('intensa')).toBeGreaterThan(avg('normal'));
    expect(avg('normal')).toBeGreaterThan(avg('expres'));
  }, 60_000);

  it('los premios son raros y decidir bien rinde más que al azar', () => {
    const stats = (s: Strategy) => {
      let ballon = 0, titles = 0, peak = 0, goals = 0, seasons = 0;
      const N = 200;
      for (let i = 1; i <= N; i++) {
        const { c } = play(i, s);
        if (c.history.some((x) => x.awards.includes('Balón de Oro'))) ballon++;
        titles += c.history.reduce((n, x) => n + x.titles.length, 0);
        peak += Math.max(...c.history.map((x) => x.ovr));
        goals += c.history.reduce((n, x) => n + x.goals, 0);
        seasons += c.history.length;
      }
      return { ballon: ballon / N, titles: titles / N, peak: peak / N, goals: goals / N, seasons: seasons / N };
    };
    const a = stats(random), b = stats(smart);
    console.table({ azar: a, decidiendo: b });
    // Un delantero promedio no puede amenazar el récord de la historia (unos 900 goles).
    expect(a.goals).toBeLessThan(330);
    expect(b.goals).toBeLessThan(450);
    expect(a.ballon).toBeLessThan(0.08);
    expect(b.ballon).toBeLessThan(0.25);
    expect(b.peak).toBeGreaterThan(a.peak + 1);
  }, 120_000);

  it('cada liga mantiene su tamaño y hay ascensos en Argentina, Brasil y México', () => {
    const size = (c: Career | null, id: number) => game.world.clubs.filter((k) => (c?.moved[k.id] ?? k.leagueId) === id).length;
    const { c } = play(5);
    for (const l of game.world.leagues) expect(size(c, l.id), l.name).toBe(size(null, l.id));
    for (const pais of ['Argentina', 'Brasil', 'México']) {
      const primera = game.world.leagues.find((l) => l.country === pais && l.tier === 1)!;
      expect(size(null, primera.id)).toBeGreaterThanOrEqual(18);
      const subieron = [1, 2, 3, 4, 5].some((seed) => {
        const otra = play(seed).c;
        return game.world.clubs.some((k) => k.leagueId !== primera.id && otra.moved[k.id] === primera.id);
      });
      expect(subieron, pais).toBe(true);
    }
    expect(new Set(game.world.clubs.map((k) => k.id)).size).toBe(game.world.clubs.length);
  });

  it('los eventos están bien armados y ninguno queda fuera de juego', () => {
    expect(game.events.length).toBeGreaterThanOrEqual(80);
    expect(new Set(game.events.map((e) => e.id)).size).toBe(game.events.length);
    for (const e of game.events) {
      expect(e.options.length, e.id).toBeGreaterThanOrEqual(2);
      expect(e.options.length, e.id).toBeLessThanOrEqual(3);
      // Si una opción dice que cuesta plata, el evento solo aparece si la tenés.
      if (e.options.some((o) => o.label.includes('€'))) expect(e.when?.money, e.id).toBeDefined();
    }
    const seen = new Set<string>();
    const positions: Position[] = ['GK', 'DEF', 'MID', 'FWD'];
    for (let seed = 1; seed <= 400; seed++) for (const id of Object.keys(play(seed, seed % 2 ? smart : random, 'intensa', positions[seed % 4]).c.seen)) seen.add(id);
    expect(game.events.filter((e) => !seen.has(e.id)).map((e) => e.id)).toEqual([]);
  }, 120_000);

  it('se ganan las supercopas y el Mundial de Clubes', () => {
    const won = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) for (const s of play(seed, smart).c.history) for (const t of s.titles) won.add(t);
    for (const t of ['Supercopa de España', 'Community Shield', 'Supercopa de Europa', 'Recopa Sudamericana', 'Mundial de Clubes']) expect([...won]).toContain(t);
  }, 60_000);

  it('cada récord se puede comparar con la carrera', () => {
    const m = marks(play(3).c, game.world);
    for (const r of records) expect(Number.isFinite(m[r.id]), r.id).toBe(true);
  });

  it('hay ascensos y descensos', () => {
    const { c } = play(5);
    expect(Object.keys(c.moved).length).toBeGreaterThan(0);
  });
});
