import { describe, expect, it } from 'vitest';
import nbaData from '../src/data/nba.json';
import { buy, choose, newCareer, type Game } from '../src/engine/career';
import { buildNbaWorld } from '../src/engine/nba';
import type { Career, EventDef } from '../src/types';

const game: Game = { world: buildNbaWorld(nbaData), events: nbaData.events as unknown as EventDef[] };
const start = (seed: number) => newCareer(game, { sport: 'nba', name: 'T', surname: 'U', nation: 'Argentina', number: 1, position: 'SG', rhythm: 'intensa', archetype: 'goleador' }, seed);

describe('tienda, resultados y cruces', () => {
  it('no se compra sin plata y el personal se paga por temporada', () => {
    let c: Career = start(1);
    expect(buy(c, 'fisio')).toBe(c);
    c.attrs.money = 10_000_000;
    c = buy(buy(c, 'fisio'), 'casa');
    expect(c.shop).toEqual({ staff: ['fisio'], owned: ['casa'] });
    expect(c.attrs.money).toBe(8_500_000);
    expect(buy(c, 'casa')).toBe(c);
    expect(buy(c, 'fisio').shop!.staff).toEqual([]);
  });

  it('las decisiones con riesgo dicen cómo salieron y cada temporada trae nota, valor y cruces', () => {
    const outcomes = new Set<string>();
    let finals = 0, cups = 0;
    for (let seed = 1; seed <= 60; seed++) {
      let c = start(seed);
      while (!c.retired) {
        c = choose(game, c, 0);
        if (c.last?.outcome) outcomes.add(c.last.outcome);
      }
      for (const s of c.history) {
        expect(s.rating! >= 4.5 && s.rating! <= 9.8).toBe(true);
        expect(s.value!).toBeGreaterThan(0);
        expect(s.run![0]!.stage).toBe('Copa NBA · Grupo');
        for (const r of s.run!) expect(r.won).toBe(r.mine > (r.stage === 'Copa NBA · Grupo' ? 2 : r.theirs));
        if (s.run!.some((r) => r.stage === 'Finales NBA')) finals++;
        if (s.titles.includes('Copa NBA')) cups++;
      }
    }
    expect([...outcomes].sort()).toEqual(['bien', 'mal']);
    expect(finals).toBeGreaterThan(0);
    expect(cups).toBeGreaterThan(0);
  });
});
