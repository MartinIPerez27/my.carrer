import { describe, expect, it } from 'vitest';
import nbaData from '../src/data/nba.json';
import { choose, newCareer, type Game } from '../src/engine/career';
import { buildNbaWorld } from '../src/engine/nba';
import { SPOTS, stylesFor } from '../src/engine/styles';
import type { Career, EventDef } from '../src/types';

const game: Game = { world: buildNbaWorld(nbaData), events: nbaData.events as unknown as EventDef[] };

describe('puestos y estilos', () => {
  it('cada lugar de la cancha tiene estilos para elegir', () => {
    for (const sport of ['football', 'nba'] as const) for (const s of SPOTS[sport]) {
      const list = stylesFor(sport, s.position);
      expect(list.length, s.id).toBeGreaterThanOrEqual(3);
      expect(list.every(Boolean), s.id).toBe(true);
    }
  });

  it('en la NBA el estilo se nota en los números', () => {
    const total = (archetype: string, key: 'goals' | 'rebounds' | 'blocks') => {
      let sum = 0;
      for (let seed = 1; seed <= 20; seed++) {
        let c: Career = newCareer(game, { sport: 'nba', name: 'T', surname: 'U', nation: 'Argentina', number: 1, position: 'C', spot: 'C', rhythm: 'expres', archetype }, seed);
        while (!c.retired) c = choose(game, c, 0);
        for (const s of c.history) sum += s[key]! / Math.max(1, s.matches);
      }
      return sum;
    };
    expect(total('reboteador', 'rebounds')).toBeGreaterThan(total('goleador', 'rebounds') * 1.15);
    expect(total('protector', 'blocks')).toBeGreaterThan(total('goleador', 'blocks') * 1.4);
  });
});
