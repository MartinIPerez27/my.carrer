import type { Career, Club, Decision, Effect, EventDef, Option, PlayerInput, World } from '../types';
import { clamp, int, rand } from './rng';
import { ambition, clubsNow } from './clubs';
import * as nba from './nba';
import { items } from './shop';
import type { RecordDef } from './records';
import { playSeason, roleAt, salary } from './season';
import { clubById, leagueOf } from './world';

export interface Game { world: World; events: EventDef[]; records?: RecordDef[] }

const EVERY = { intensa: 1, normal: 2, expres: 3 } as const;
const START_YEAR = 2027;

export function newCareer(game: Game, player: PlayerInput, seed: number): Career {
  if (player.sport === 'nba') return nba.newCareer(player, seed);
  const c: Career = {
    version: 1, rng: seed | 0, player, potential: 0, year: START_YEAR, age: 16,
    attrs: { ovr: 0, fitness: 90, confidence: 55, reputation: 5, money: 0 },
    clubId: 0, ownerId: null, moved: {}, seen: {}, history: [], pending: null, last: null, retired: false,
  };
  c.potential = 68 + int(c, 0, 13) + (rand(c) < 0.15 ? int(c, 4, 11) : 0);
  c.attrs.ovr = int(c, 52, 60);
  // Las inferiores pueden ser de cualquier categoría de tu país.
  const country = NATION_LEAGUE[player.nation] ?? 'Argentina';
  const home = game.world.leagues.filter((l) => l.country === country && l.tier <= 2).map((l) => l.id);
  const clubs = pick(c, game.world.clubs.filter((k) => home.includes(k.leagueId)), 3);
  c.pending = {
    id: 'cantera', kind: 'cantera', title: 'Oferta de cantera',
    text: 'Tres clubes te quieren en sus inferiores. ¿Dónde arrancás?',
    options: clubs.map((k) => offer(c, game.world, k, 'Fichar por')),
  };
  return c;
}

const NATION_LEAGUE: Record<string, string> = {
  Argentina: 'Argentina', Brazil: 'Brasil', Mexico: 'México', Spain: 'España', England: 'Inglaterra',
  Italy: 'Italia', Germany: 'Alemania', France: 'Francia', Portugal: 'Portugal',
};

/** Aplica la opción elegida y avanza hasta la próxima decisión o el retiro. No modifica `prev`. */
export function choose(game: Game, prev: Career, index: number): Career {
  const c = structuredClone(prev);
  const d = c.pending;
  const option = d?.options[index];
  if (!d || !option) throw new Error('No hay una decisión con esa opción');
  c.pending = null;
  const outcome = apply(c, option.effect);
  const delta = { ...c.attrs };
  for (const k of Object.keys(delta) as (keyof typeof delta)[]) delta[k] -= prev.attrs[k];
  c.last = { title: d.title, choice: option.label, delta, seasons: prev.history.length, outcome };
  if (c.retired) { delete c.power; return c; }

  if (d.kind === 'cantera') {
    if (isNba(c)) nba.draft(c, game.world);
    return openSeason(game, c);
  }
  if (d.kind === 'evento') {
    c.pending = isNba(c) ? nba.deadline(c, game.world) : winterMarket(game, c);
    return c.pending ? c : closeSeason(game, c);
  }
  if (d.kind === 'invierno') return closeSeason(game, c);
  return openSeason(game, c);
}

const isNba = (c: Career) => c.player.sport === 'nba';
const market = (game: Game, c: Career) => (isNba(c) ? nba.summer(c, game.world) : summerMarket(game, c));

function apply(c: Career, e: Effect): 'bien' | 'mal' | undefined {
  const a = c.attrs;
  if (e.ovr) {
    a.ovr = clamp(a.ovr + e.ovr, 30, 99);
    // Lo que entrenás también corre tu techo: por eso decidir bien se nota en la carrera entera.
    c.potential = clamp(c.potential + e.ovr, 40, 97);
  }
  if (e.fitness) a.fitness = clamp(a.fitness + e.fitness, 0, 100);
  if (e.confidence) a.confidence = clamp(a.confidence + e.confidence, 0, 100);
  if (e.reputation) a.reputation = clamp(a.reputation + e.reputation, 0, 100);
  if (e.money) a.money = Math.max(0, a.money + e.money);
  if (e.clubId !== undefined) {
    c.ownerId = e.loan ? (c.ownerId ?? c.clubId) : null;
    c.clubId = e.clubId;
  }
  if (e.retire) c.retired = true;
  if (!e.chance) return;
  const ok = rand(c) < e.chance.p;
  apply(c, ok ? e.chance.good : e.chance.bad);
  return ok ? 'bien' : 'mal';
}

/** Compra algo o, si es personal, lo contrata o lo despide. No modifica `prev`. */
export function buy(prev: Career, id: string): Career {
  const item = items(prev.player.sport ?? 'football').find((x) => x.id === id);
  if (!item) return prev;
  const c = structuredClone(prev);
  const shop = (c.shop ??= { staff: [], owned: [] });
  if (item.kind === 'staff') {
    if (shop.staff.includes(id)) shop.staff = shop.staff.filter((x) => x !== id);
    else if (c.attrs.money >= item.price) shop.staff.push(id);
    else return prev;
  } else {
    if (shop.owned.includes(id) || c.attrs.money < item.price) return prev;
    shop.owned.push(id);
    c.attrs.money -= item.price;
    if (item.effect) apply(c, item.effect);
  }
  return c;
}

/** Al final de la temporada se paga al personal y cobran los negocios. */
function payday(c: Career): void {
  const season = c.history.at(-1)!;
  for (const item of items(c.player.sport ?? 'football')) {
    if (item.income && c.shop?.owned.includes(item.id)) c.attrs.money += item.income;
    if (!c.shop?.staff.includes(item.id)) continue;
    if (c.attrs.money >= item.price) {
      c.attrs.money -= item.price;
      if (item.effect) apply(c, item.effect);
    } else {
      c.shop.staff = c.shop.staff.filter((x) => x !== item.id);
      (season.notes ??= []).push(`No te alcanzó la plata: se fue tu ${item.name.toLowerCase()}.`);
    }
  }
}

/** Arranca una temporada. En las que no toca decidir, se juega sola. */
function openSeason(game: Game, c: Career): Career {
  while (!c.retired) {
    if (c.history.length % EVERY[c.player.rhythm] === 0) {
      c.pending = eventDecision(game, c);
      if (c.pending) return c;
    }
    advance(game, c);
    if (mustRetire(c)) c.retired = true;
    else if (c.history.length % EVERY[c.player.rhythm] === 0) {
      c.pending = market(game, c);
      return c;
    } else if (isNba(c)) {
      nba.autoRenew(c);
    } else if (c.ownerId !== null) {
      c.clubId = c.ownerId;
      c.ownerId = null;
    }
  }
  return c;
}

function closeSeason(game: Game, c: Career): Career {
  advance(game, c);
  if (mustRetire(c)) c.retired = true;
  else c.pending = market(game, c);
  return c;
}

function advance(game: Game, c: Career): void {
  c.history.push(isNba(c) ? nba.playSeason(c, game.world) : playSeason(c, game.world));
  payday(c);
  c.year++;
  c.age++;
  if (mustRetire(c)) delete c.power; // ya no hace falta y ocupa lugar en el guardado
}

const mustRetire = (c: Career) => c.age >= 41 || (c.age >= 33 && c.attrs.ovr < (isNba(c) ? 66 : 58)) || (c.age >= 32 && c.attrs.fitness < 15);

function eventDecision({ events }: Game, c: Career): Decision | null {
  const role = c.history.at(-1)?.role ?? 'Promesa';
  const fits = events.filter((e) =>
    c.age >= (e.minAge ?? 0) && c.age <= (e.maxAge ?? 99) &&
    (!e.roles || e.roles.includes(role)) &&
    (!e.positions || e.positions.includes(c.player.position)) &&
    Object.entries(e.when ?? {}).every(([k, [lo, hi]]) => {
      const v = c.attrs[k as keyof Career['attrs']];
      return v >= lo && v <= hi;
    }));
  // Primero los que nunca salieron; si no queda ninguno, los más viejos (nunca el de la temporada pasada).
  const rested = fits.filter((e) => c.year - (c.seen[e.id] ?? -99) >= 4);
  const fresh = rested.filter((e) => !(e.id in c.seen));
  const pool = fresh.length ? fresh : rested;
  if (!pool.length) return null;
  const e = pool[int(c, 0, pool.length - 1)]!;
  c.seen[e.id] = c.year;
  return { id: e.id, kind: 'evento', title: e.title, text: e.text, options: e.options };
}

function pick<T>(c: Career, list: T[], n: number): T[] {
  const rest = [...list];
  const out: T[] = [];
  while (out.length < n && rest.length) out.push(...rest.splice(int(c, 0, rest.length - 1), 1));
  return out;
}

/** Clubes que hoy te querrían: nivel parecido al tuyo, más alto cuanta más reputación. */
function suitors(game: Game, c: Career, n: number): Club[] {
  const world = clubsNow(c, game.world);
  const target = c.attrs.ovr + (c.age <= 21 ? 3 : 0) + (c.attrs.reputation - 40) / 15;
  const near = world.clubs.filter((k) => k.id !== c.clubId && k.id !== c.ownerId && Math.abs(k.strength - target) <= 4);
  const pool = near.length >= n ? near
    : [...world.clubs].sort((a, b) => Math.abs(a.strength - target) - Math.abs(b.strength - target)).slice(0, 20);
  return pick(c, pool, n);
}

function offer(c: Career, world: World, club: Club, verb: string, loan = false): Option {
  const league = world.leagues.find((l) => l.id === leagueOf(c, club))!;
  const role = roleAt(c, club);
  return {
    label: `${verb} ${club.name}`,
    hint: `${league.name} (${league.country}). ${ambition(c, world, club)}. Rol: ${role}`,
    effect: { clubId: club.id, loan, confidence: role === 'Promesa' ? -5 : role === 'Rotación' ? 0 : 4 },
  };
}

function winterMarket(game: Game, c: Career): Decision | null {
  if (rand(c) > 0.55) return null;
  const world = clubsNow(c, game.world);
  const loan = c.age <= 23 && c.ownerId === null && roleAt(c, clubById(world, c.clubId)) !== 'Estrella';
  const clubs = suitors(game, c, 2);
  return {
    id: 'invierno', kind: 'invierno', title: 'Mercado de mitad de año',
    text: loan ? 'Aparecieron clubes para llevarte a préstamo.' : 'Tu representante tiene llamados antes de que cierre el libro de pases.',
    options: [
      ...clubs.map((k) => offer(c, world, k, loan ? 'Préstamo a' : 'Irte a', loan)),
      { label: `Seguir en ${clubById(world, c.clubId).name}`, hint: 'El grupo lo valora', effect: { confidence: 3 } },
    ],
  };
}

function summerMarket(game: Game, c: Career): Decision {
  const world = clubsNow(c, game.world);
  const home = c.ownerId ?? c.clubId;
  const clubs = suitors(game, c, 2).filter((k) => k.id !== home);
  const options = clubs.map((k) => offer(c, world, k, 'Fichar por'));
  const stay = offer(c, world, clubById(world, home), c.ownerId === null ? 'Renovar con' : 'Volver a');
  stay.effect.money = Math.round(salary(c.attrs.ovr) * 0.2);
  options.push(stay);
  if (c.age >= 34) options.push({ label: 'Retirarte', hint: 'Cerrás la carrera', effect: { retire: true } });
  return { id: 'verano', kind: 'verano', title: 'Mercado de pases', text: 'Terminó la temporada. ¿Dónde jugás la que viene?', options };
}
