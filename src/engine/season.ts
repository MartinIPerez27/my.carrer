import type { Career, Club, FootballPosition, Role, Season, World } from '../types';
import { clubsNow, evolve } from './clubs';
import { footballStats, marketValue } from './stats';
import { spotOf, styleOf } from './styles';
import { clamp, int, rand } from './rng';
import { clubCups, ELITE, nationalYear } from './tournaments';
import { clubById, leagueOf, playLeagues } from './world';

/** Nivel con el que realmente rinde: calidad, cabeza y piernas. */
export const effective = (c: Career) => c.attrs.ovr + (c.attrs.confidence - 50) * 0.1 + (c.attrs.fitness - 75) * 0.08;

export function roleAt(c: Career, club: Club): Role {
  const gap = effective(c) - club.strength;
  if (gap >= 4) return 'Estrella';
  if (gap >= -3) return 'Titular';
  if (gap >= -10) return 'Rotación';
  return 'Promesa';
}

export const salary = (ovr: number) => Math.round(20_000 * Math.pow(1.17, clamp(ovr, 40, 99) - 50));

const MAJOR = ['Champions League', 'Copa Libertadores', 'Mundial', 'Copa América', 'Eurocopa'];

const BASE_MATCHES: Record<Role, number> = { Promesa: 9, Rotación: 22, Titular: 34, Estrella: 40 };
const GOALS: Record<FootballPosition, number> = { GK: 0, DEF: 0.06, MID: 0.17, FWD: 0.28 };
const ASSISTS: Record<FootballPosition, number> = { GK: 0, DEF: 0.07, MID: 0.24, FWD: 0.16 };

export function playSeason(c: Career, base: World): Season {
  const world = clubsNow(c, base);
  const before = { ...c.moved };
  const club = clubById(world, c.clubId);
  const leagueId = leagueOf(c, club);
  const league = world.leagues.find((l) => l.id === leagueId)!;
  const role = roleAt(c, club);
  const eff = effective(c);

  const injured = rand(c) < clamp((85 - c.attrs.fitness) / 140 + (c.age > 31 ? 0.06 : 0.02), 0.02, 0.6);
  const matches = Math.round(BASE_MATCHES[role] * (injured ? 0.3 + rand(c) * 0.4 : 0.85 + rand(c) * 0.25));
  const form = clamp(1 + (eff - league_level(world, c, leagueId)) / 30, 0.4, 1.6) * (0.75 + rand(c) * 0.5);
  // La liga floja ayuda, pero la calidad propia manda: si no, cualquiera mete 500 goles.
  const class_ = clamp((eff - 45) / 35, 0.3, 1.4);
  const style = styleOf(c.player);
  const spot = spotOf(c.player);
  const goals = Math.round(matches * GOALS[c.player.position as FootballPosition] * form * class_ * (style.goals ?? 1) * (spot?.goals ?? 1));
  const assists = Math.round(matches * ASSISTS[c.player.position as FootballPosition] * form * class_ * (style.assists ?? 1) * (spot?.assists ?? 1));
  const cleanSheets = c.player.position === 'GK' ? Math.round(matches * clamp(0.3 * form * (style.cleanSheets ?? 1), 0, 0.65)) : 0;

  const boost = role === 'Estrella' ? clamp((eff - club.strength) / 3, 0, 4) : 0;
  const table = playLeagues(c, world, boost).get(leagueId)!;
  const leaguePosition = table.findIndex((k) => k.id === club.id) + 1;
  const titles: string[] = [];
  const awards: string[] = [];
  // Una liga incompleta (hoy Brasil, con un solo club) no reparte título ni cupo a copas.
  const complete = table.length >= 8;
  if (complete && leaguePosition === 1) titles.push(league.name);

  titles.push(...clubCups(c, world, club, league, leaguePosition, table.length, boost));
  const nat = nationalYear(c, eff, matches ? goals / matches : 0);
  titles.push(...nat.titles);

  const elite = league.tier === 1 && ELITE.includes(league.country);
  const major = titles.filter((x) => MAJOR.includes(x)).length + (complete && leaguePosition === 1 ? 1 : 0);
  if (elite && eff >= 91 && matches >= 30 && major && rand(c) < clamp((eff - 90) * 0.03 + major * 0.03, 0, 0.3)) awards.push('Balón de Oro');
  if (elite && goals >= 30 && rand(c) < 0.6) awards.push('Bota de Oro');
  if (c.age <= 21 && eff >= 80 && matches >= 25 && rand(c) < 0.25) awards.push('Mejor jugador joven');

  const after = c.moved[club.id] ?? club.leagueId;
  const move = after === leagueId ? undefined
    : world.leagues.find((l) => l.id === after)!.tier < league.tier ? 'ascenso' : 'descenso';

  // Consecuencias sobre el jugador.
  const a = c.attrs;
  const minutes = clamp(matches / 30, 0.2, 1.2);
  const step = c.age <= 20 ? int(c, 3, 6) : c.age <= 23 ? int(c, 2, 4) : c.age <= 26 ? int(c, 0, 3)
    : c.age <= 30 ? int(c, -1, 1) : -int(c, 1, 3);
  const grown = step > 0 ? Math.round(step * minutes) : step;
  a.ovr = clamp(a.ovr + (grown > 0 ? Math.min(grown, Math.max(0, c.potential - a.ovr)) : grown), 30, 99);
  a.fitness = clamp(a.fitness + 10 + (style.fitness ?? 0) - Math.round(matches / 5) - Math.max(0, c.age - 30) - (injured ? 8 : 0), 0, 100);
  a.confidence = clamp(Math.round(a.confidence * 0.7 + 18 + (form - 1) * 12 + Math.min(3, titles.length) * 4 + (style.confidence ?? 0)), 0, 100);
  const stage = league.tier === 1 ? (club.strength - 68) * 0.35 : -2;
  a.reputation = clamp(a.reputation + Math.round(clamp(stage * minutes, -3, 6) + Math.min(3, titles.length) * 3 + awards.length * 8 + (style.reputation ?? 0) - (c.age > 33 ? 3 : 0)), 0, 100);
  a.money += salary(a.ovr) + Math.round(a.reputation ** 2 * 120);

  const { rating, stats } = footballStats(c, { matches, goals, assists, cleanSheets, eff, level: club.strength, titles: titles.length });
  const notes = injured ? [`Te lesionaste por llegar con poco físico: jugaste ${matches} partidos.`] : [];
  if (role === 'Promesa') notes.push('Jugaste poco: tu nivel está por debajo del plantel.');
  const champion = table[0]!;
  const news = evolve(c, base, before);
  if (complete && champion.id !== club.id) news.unshift(`Campeón de ${league.name}: ${champion.name}.`);

  return { news, notes, rating, stats, value: marketValue(a.ovr, c.age, false), year: c.year, age: c.age, clubId: club.id, leagueId, leagueName: league.name, role, matches, goals, assists, cleanSheets,
    leaguePosition, ovr: a.ovr, titles, awards, move, caps: nat.caps, natGoals: nat.goals, worldCupGoals: nat.worldCupGoals };
}

function league_level(world: World, c: Career, leagueId: number): number {
  let sum = 0, n = 0;
  for (const k of world.clubs) if (leagueOf(c, k) === leagueId) { sum += k.strength; n++; }
  return sum / n;
}
