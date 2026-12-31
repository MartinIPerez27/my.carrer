import { describe, expect, it } from 'vitest';
import { clubsNow, evolve } from '../src/engine/clubs';
import type { Career, World } from '../src/types';

const world: World = {
  leagues: [{ id: 1, name: 'Liga', country: 'X', tier: 1 }],
  clubs: Array.from({ length: 200 }, (_, i) => ({ id: i + 1, name: `C${i}`, leagueId: 1, strength: 60 + (i % 26), crest: '' })),
};

describe('el fútbol cambia con los años', () => {
  const c = { rng: 7, clubId: 1, moved: {} } as unknown as Career;
  const years = Array.from({ length: 25 }, () => { evolve(c, world, {}); return clubsNow(c, world).clubs.map((k) => k.strength); });

  it('hay clubes que crecen y otros que caen, sin inflarse', () => {
    const delta = years.flatMap((y) => y.map((v, i) => v - world.clubs[i]!.strength));
    console.table({ max: Math.max(...delta), min: Math.min(...delta), mean: delta.reduce((a, b) => a + b, 0) / delta.length });
    expect(Math.max(...delta)).toBeGreaterThan(5);
    expect(Math.min(...delta)).toBeLessThan(-5);
    expect(Math.abs(delta.reduce((a, b) => a + b, 0) / delta.length)).toBeLessThan(1);
    expect(Math.max(...years.flat())).toBeLessThanOrEqual(88);
  });
});
