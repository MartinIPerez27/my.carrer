import type { Career, Club, World } from '../types';
import { clamp, int, rand } from './rng';
import { leagueOf } from './world';

/** El fútbol de esta carrera: cada club suma o resta nivel con los años. */
export function clubsNow(c: Career, world: World): World {
  const p = c.power;
  return p ? { ...world, clubs: world.clubs.map((k) => (p[k.id] ? { ...k, strength: k.strength + p[k.id]! } : k)) } : world;
}

/** Dónde apunta un club dentro de su categoría actual. */
export function ambition(c: Career, world: World, club: Club): string {
  const league = leagueOf(c, club);
  const table = world.clubs.filter((k) => leagueOf(c, k) === league).sort((a, b) => b.strength - a.strength);
  const share = table.findIndex((k) => k.id === club.id) / table.length;
  return share < 0.15 ? 'Pelea el título' : share < 0.4 ? 'Pelea arriba' : share < 0.75 ? 'Mitad de tabla' : 'Pelea abajo';
}

/**
 * Fin de temporada: inversiones, crisis y camadas. Todo se va diluyendo, así nadie queda arriba para siempre.
 * `before` son las categorías antes de jugar, para premiar el ascenso. Devuelve las noticias de tu entorno.
 */
export function evolve(c: Career, base: World, before: Record<number, number>): string[] {
  const power = (c.power ??= {});
  const league = base.clubs.find((k) => k.id === c.clubId)!;
  const myLeague = leagueOf(c, league);
  const own: string[] = [];
  const near: string[] = [];
  for (const k of base.clubs) {
    let d = (power[k.id] ?? 0) * 0.88 + (rand(c) - 0.5) * 1.6;
    const big = k.strength + d >= 79;
    const roll = rand(c);
    let news: string | null = null;
    if (roll < 0.012) { d += int(c, 4, 8); news = `Un grupo inversor llega a ${k.name}: se viene un proyecto grande.`; }
    else if (roll < (big ? 0.04 : 0.022)) { d -= int(c, 4, 7); news = `Crisis en ${k.name}: tiene que vender a sus figuras.`; }
    else if (roll < 0.07 && roll >= 0.04) { d += 3; news = `${k.name} sacó una camada de juveniles que promete.`; }
    // Subir de categoría trae plata; bajar obliga a desarmar.
    const was = before[k.id] ?? k.leagueId, is = leagueOf(c, k);
    if (was !== is) d += base.leagues.find((l) => l.id === is)!.tier < base.leagues.find((l) => l.id === was)!.tier ? 1.5 : -1.5;
    d = Math.round(clamp(d, -10, Math.min(12, Math.max(0, 88 - k.strength))) * 10) / 10;
    if (d) power[k.id] = d;
    else delete power[k.id];
    if (news) {
      if (k.id === c.clubId) own.push(news);
      else if (is === myLeague) near.push(news);
    }
  }
  return [...own, ...near].slice(0, 3);
}
