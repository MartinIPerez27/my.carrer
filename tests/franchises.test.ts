import { describe, expect, it } from 'vitest';
import data from '../src/data/nba.json';
import { leagueNow, offseason } from '../src/engine/franchises';
import { buildNbaWorld } from '../src/engine/nba';
import type { Career } from '../src/types';

const world = buildNbaWorld(data);

/** Veinte veranos seguidos; el orden de cada temporada sale del nivel de ese momento. */
function history(seed: number): number[][] {
  const c = { rng: seed, clubId: world.clubs[0]!.id } as Career;
  const years = [world.clubs.map((k) => k.strength)];
  for (let y = 0; y < 20; y++) {
    const now = leagueNow(c, world);
    offseason(c, now, [...now.clubs].sort((a, b) => a.strength - b.strength));
    years.push(leagueNow(c, world).clubs.map((k) => k.strength));
  }
  return years;
}

describe('la NBA cambia con los años', () => {
  const leagues = Array.from({ length: 100 }, (_, i) => history(i + 1));

  it('los niveles quedan en rango y la liga no se infla', () => {
    for (const years of leagues) for (const y of years.slice(1)) {
      expect(Math.min(...y)).toBeGreaterThanOrEqual(70);
      expect(Math.max(...y)).toBeLessThanOrEqual(90);
      expect(Math.abs(y.reduce((a, b) => a + b, 0) / y.length - 79)).toBeLessThan(1.5);
    }
  });

  it('equipos en reconstrucción llegan a candidatos y los candidatos caen', () => {
    let rose = 0, fell = 0, low = 0, high = 0;
    for (const years of leagues) for (let t = 0; t < 30; t++) for (let y = 1; y + 6 < years.length; y += 7) {
      const from = years[y]![t]!, after = years.slice(y + 1, y + 7).map((l) => l[t]!);
      if (from < 76) { low++; if (after.some((v) => v >= 84)) rose++; }
      if (from >= 84) { high++; if (after.some((v) => v < 80)) fell++; }
    }
    console.table({ rose: rose / low, fell: fell / high });
    expect(rose / low).toBeGreaterThan(0.15);
    expect(rose / low).toBeLessThan(0.7);
    expect(fell / high).toBeGreaterThan(0.3);
  });
});
