import type { Career, Club, World } from '../types';
import { clamp, int, rand } from './rng';

const MEAN = 79;
// Chances de cada uno de los 14 de la lotería, del peor al menos malo (las de la NBA real).
const LOTTERY = [14, 14, 14, 12.5, 10.5, 9, 7.5, 6, 4.5, 3, 2, 1.5, 1, 0.5];

/** El mundo de esta carrera: los niveles cambian partida por partida. */
export function leagueNow(c: Career, world: World): World {
  const f = c.franchises;
  return f ? { ...world, clubs: world.clubs.map((k) => ({ ...k, strength: f[k.id]?.level ?? k.strength })) } : world;
}

export const tier = (level: number) => level >= 84 ? 'Candidato al título' : level >= 80 ? 'Equipo de playoffs' : level >= 76 ? 'En la pelea' : 'En reconstrucción';

/** Orden del Draft: lotería por los primeros cuatro puestos y después, del peor al mejor. */
function draftOrder(c: Career, worstFirst: Club[]): Club[] {
  const pool = worstFirst.slice(0, LOTTERY.length).map((club, i) => ({ club, w: LOTTERY[i]! }));
  const top: Club[] = [];
  while (top.length < 4) {
    let roll = rand(c) * pool.reduce((n, x) => n + x.w, 0);
    const i = pool.findIndex((x) => (roll -= x.w) < 0);
    top.push(pool.splice(i < 0 ? 0 : i, 1)[0]!.club);
  }
  return [...top, ...worstFirst.filter((k) => !top.includes(k))];
}

/** Qué ven los ojeadores según el puesto, y cuánto termina sumando: puede salir mejor o peor. */
function prospect(c: Career, pick: number): { scout: string; gain: number } {
  const [star, good] = pick === 1 ? [0.55, 0.35] : pick <= 4 ? [0.3, 0.4] : pick <= 14 ? [0.1, 0.3] : [0.02, 0.12];
  const roll = rand(c);
  if (roll < star) return { scout: 'una futura figura', gain: int(c, 5, 12) };
  if (roll < star + good) return { scout: 'un titular para años', gain: int(c, 2, 7) };
  return { scout: 'una apuesta a largo plazo', gain: int(c, 0, 2) };
}

/** Fin de temporada: Draft, envejecimiento y movimientos. Devuelve las noticias que te tocan. */
export function offseason(c: Career, world: World, worstFirst: Club[]): string[] {
  const f = (c.franchises ??= Object.fromEntries(world.clubs.map((k) => [k.id, { level: k.strength, growth: [] as number[] }])));
  const before = Object.fromEntries(world.clubs.map((k) => [k.id, f[k.id]!.level]));
  const news: string[] = [];

  draftOrder(c, worstFirst).forEach((club, i) => {
    const { scout, gain } = prospect(c, i + 1);
    const growth = f[club.id]!.growth;
    [0.3, 0.4, 0.3].forEach((share, year) => { growth[year] = (growth[year] ?? 0) + gain * share; });
    if (club.id === c.clubId) news.unshift(`Draft: ${club.name} eligió en el puesto ${i + 1}. Los ojeadores ven ${scout}.`);
    else if (i === 0) news.push(`Draft: ${club.name} se llevó el pick 1.`);
  });

  for (const k of world.clubs) {
    const team = f[k.id]!;
    let level = team.level + (MEAN - team.level) * 0.09 + (rand(c) - 0.5) * 3 + (team.growth.shift() ?? 0);
    if (team.level >= 83 && rand(c) < 0.15) {
      level -= int(c, 3, 5);
      if (k.id === c.clubId) news.unshift(`El núcleo de ${k.name} envejece y se desarma.`);
    } else if (rand(c) < 0.07) {
      level += int(c, 3, 5);
      news.push(`Bombazo en el mercado: ${k.name} sumó una estrella.`);
    }
    team.level = level;
  }
  // La liga se mantiene pareja en promedio: si unos suben, otros bajan.
  const drift = world.clubs.reduce((n, k) => n + f[k.id]!.level, 0) / world.clubs.length - MEAN;
  for (const k of world.clubs) f[k.id]!.level = Math.round(clamp(f[k.id]!.level - drift, 70, 90) * 10) / 10;

  const mine = world.clubs.find((k) => k.id === c.clubId)!;
  if (tier(before[mine.id]!) !== tier(f[mine.id]!.level)) news.unshift(`${mine.name} ahora está: ${tier(f[mine.id]!.level).toLowerCase()}.`);
  const rising = world.clubs.find((k) => k.id !== c.clubId && before[k.id]! < 80 && f[k.id]!.level >= 82);
  if (rising) news.push(`Ojo con ${rising.name}: pegó el salto.`);
  return news.slice(0, 4);
}
