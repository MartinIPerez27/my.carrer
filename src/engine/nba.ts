import type { Career, Club, Decision, NbaPosition, Option, PlayerInput, Role, Season, SeriesResult, World } from '../types';
import { clamp, int, rand } from './rng';
import { leagueNow, offseason, tier } from './franchises';
import { effective } from './season';
import { marketValue, nbaStats, series } from './stats';
import { styleOf } from './styles';
import { clubById } from './world';

export const EAST = 9001;
export const WEST = 9002;

export interface NbaData { clubs: (string | number)[][] }

export function buildNbaWorld(data: NbaData): World {
  return {
    leagues: [{ id: EAST, name: 'Conferencia Este', country: 'NBA', tier: 1 }, { id: WEST, name: 'Conferencia Oeste', country: 'NBA', tier: 1 }],
    clubs: data.clubs.map(([id, name, conf, strength]) => ({ id: +id!, name: String(name), leagueId: conf === 1 ? EAST : WEST, strength: +strength!, crest: '' })),
  };
}

export function newCareer(player: PlayerInput, seed: number): Career {
  const c: Career = {
    version: 1, rng: seed | 0, player, potential: 0, year: 2027, age: 19,
    attrs: { ovr: 0, fitness: 90, confidence: 55, reputation: 15, money: 0 },
    clubId: 0, ownerId: null, moved: {}, seen: {}, history: [], pending: null, last: null, retired: false,
  };
  c.potential = 74 + int(c, 0, 13) + (rand(c) < 0.18 ? int(c, 4, 10) : 0);
  c.attrs.ovr = int(c, 62, 70);
  c.pending = {
    id: 'predraft', kind: 'cantera', title: 'Antes del Draft',
    text: 'Faltan seis semanas. Las franquicias quieren verte.',
    options: [
      { label: 'Hacer todos los entrenamientos', hint: 'Podés subir en el Draft o lesionarte', effect: { chance: { p: 0.7, good: { ovr: 3, confidence: 5 }, bad: { fitness: -14, confidence: -6 } } } },
      { label: 'Entrenar solo con la lotería', hint: 'Te hacés desear. Puede salir mal', effect: { chance: { p: 0.55, good: { reputation: 10, confidence: 8 }, bad: { reputation: -5, confidence: -8 } } } },
      { label: 'Que hablen tus videos', hint: 'Llegás entero', effect: { fitness: 8 } },
    ],
  };
  return c;
}

const contractFor = (ovr: number) => Math.round(clamp(1_200_000 * Math.pow(1.17, ovr - 68), 1_200_000, 60_000_000) / 100_000) * 100_000;

/** El equipo y el pick salen de cómo llegás: los de lotería caen en franquicias flojas. */
export function draft(c: Career, base: World): void {
  const world = leagueNow(c, base);
  const score = c.attrs.ovr + (c.potential - 80) * 0.5 + c.attrs.reputation * 0.08 + rand(c) * 7;
  const pick = score >= 76 ? int(c, 1, 14) : score >= 70 ? int(c, 15, 30) : score >= 64 ? int(c, 31, 60) : 0;
  const sorted = [...world.clubs].sort((a, b) => a.strength - b.strength);
  const pool = pick >= 1 && pick <= 14 ? sorted.slice(0, 14) : sorted;
  c.clubId = pool[int(c, 0, pool.length - 1)]!.id;
  c.contract = pick >= 1 && pick <= 30 ? { years: 4, salary: contractFor(78 - pick / 3) } : { years: pick ? 2 : 1, salary: 1_200_000 };
  c.attrs.confidence = clamp(c.attrs.confidence + (pick >= 1 && pick <= 14 ? 8 : pick ? 0 : -8), 0, 100);
  const name = clubById(world, c.clubId).name;
  if (c.last) c.last.choice = pick ? `Pick ${pick} del Draft: ${name}` : `Sin drafteo: firmás con ${name}`;
}

export function roleAt(c: Career, club: Club): Role {
  const gap = effective(c) - club.strength;
  if (gap >= 6) return 'Estrella';
  if (gap >= -2) return 'Titular';
  if (gap >= -12) return 'Rotación';
  return 'Promesa';
}

const GAMES: Record<Role, number> = { Promesa: 40, Rotación: 64, Titular: 70, Estrella: 72 };
const MINUTES: Record<Role, number> = { Promesa: 12, Rotación: 22, Titular: 31, Estrella: 35 };
// Por 36 minutos para un jugador promedio: [factor de puntos, asistencias, rebotes, robos, tapones].
const SHAPE: Record<NbaPosition, [number, number, number, number, number]> = {
  PG: [0.97, 6.5, 3.8, 1.5, 0.3], SG: [1.05, 3.8, 4, 1.3, 0.4], SF: [1, 3.2, 5.6, 1.2, 0.7], PF: [0.96, 2.6, 8, 0.9, 1.1], C: [0.92, 2.2, 10, 0.8, 1.7],
};

export function playSeason(c: Career, base: World): Season {
  const world = leagueNow(c, base);
  const club = clubById(world, c.clubId);
  const role = roleAt(c, club);
  const eff = effective(c);
  const style = styleOf(c.player);
  const [pf, apg36, rpg36, spg36, bpg36] = SHAPE[c.player.position as NbaPosition];

  const injured = rand(c) < clamp((85 - c.attrs.fitness) / 130 + (c.age > 31 ? 0.08 : 0.03), 0.03, 0.6);
  const matches = Math.min(82, Math.round(GAMES[role] * (injured ? 0.3 + rand(c) * 0.45 : 0.9 + rand(c) * 0.2)));
  const q = clamp((eff - 55) / 25, 0.25, 1.55);
  const noise = () => 0.88 + rand(c) * 0.24;
  const per = MINUTES[role] / 36;
  const ppg = per * 16 * pf * q * noise() * (style.goals ?? 1);
  const apg = per * apg36 * Math.sqrt(q) * noise() * (style.assists ?? 1);
  const rpg = per * rpg36 * Math.sqrt(q) * noise() * (style.rebounds ?? 1);

  const defense = per * Math.sqrt(q);
  const spg = defense * spg36 * noise() * (style.steals ?? 1);
  const bpg = defense * bpg36 * noise() * (style.blocks ?? 1);

  const boost = role === 'Estrella' ? clamp((eff - club.strength) / 2.5, 0, 6) : 0;
  const score = (k: Club) => k.strength + (k.id === club.id ? boost : 0) + (rand(c) - 0.5) * 8;
  const conf = (id: number) => world.clubs.filter((k) => k.leagueId === id).map((k) => [k, score(k)] as const).sort((a, b) => b[1] - a[1]);
  const mine = conf(club.leagueId);
  // La campaña sale del mismo puntaje que ordena la tabla; la racha, de repartir esas victorias en 82 partidos.
  const wins = Math.round(82 / (1 + Math.exp(-(mine.find(([k]) => k.id === club.id)![1] - 79) / 7.5)));
  let streak = 0;
  for (let game = 0, left = wins, run = 0; game < 82; game++) {
    if (rand(c) < left / (82 - game)) { left--; streak = Math.max(streak, ++run); } else run = 0;
  }
  const rank = mine.findIndex(([k]) => k.id === club.id) + 1;

  const titles: string[] = [];
  const awards: string[] = [];
  const other = conf(club.leagueId === EAST ? WEST : EAST);
  const power = club.strength + boost;
  const run: SeriesResult[] = [];
  const play = (stage: string, rival: Club, to: number) => {
    const r = series(c, stage, rival.name, power - rival.strength, to);
    run.push(r);
    return r.won;
  };
  const someone = (list: (readonly [Club, number])[], top: number) => {
    const pool = list.slice(0, top).map(([k]) => k).filter((k) => k.id !== club.id);
    return pool[int(c, 0, pool.length - 1)]!;
  };

  // Copa NBA: grupo de cuatro partidos y, si ganás tres, cuartos, semifinal y final a partido único.
  let groupWins = 0;
  for (let i = 0; i < 4; i++) if (rand(c) < 1 / (1 + Math.exp(-(power - 79) / 8))) groupWins++;
  run.push({ stage: 'Copa NBA · Grupo', rival: '', mine: groupWins, theirs: 4 - groupWins, won: groupWins >= 3 });
  if (groupWins >= 3 && play('Copa NBA · Cuartos', someone(mine, 6), 1) && play('Copa NBA · Semifinal', someone(mine, 4), 1)
    && play('Copa NBA · Final', someone(other, 4), 1)) titles.push('Copa NBA');

  // Play-in para los puestos 7 a 10: 7 y 8 tienen dos chances; 9 y 10 tienen que ganar dos.
  let inside = rank <= 6;
  if (rank === 7 || rank === 8) inside = play('Play-in', mine[rank === 7 ? 7 : 6]![0], 1) || play('Play-in · Segunda chance', mine[8]![0], 1);
  else if (rank === 9 || rank === 10) inside = play('Play-in', mine[rank === 9 ? 9 : 8]![0], 1) && play('Play-in · Segundo partido', mine[7]![0], 1);

  let champion: Club | undefined;
  if (inside) {
    const seed = Math.min(rank, 8);
    const rounds: [string, Club][] = [
      ['Primera ronda', mine[Math.min(7, 8 - seed)]![0]],
      ['Semifinal de conferencia', someone(mine, 4)],
      ['Final de conferencia', someone(mine, 2)],
      ['Finales NBA', someone(other, 2)],
    ];
    let won = 0;
    while (won < 4 && play(rounds[won]![0], rounds[won]![1], 4)) won++;
    if (won >= 3) titles.push('Campeón de Conferencia');
    if (won === 4) titles.push('Anillo');
    else if (won === 3) champion = rounds[3]![1];
  }
  champion ??= titles.includes('Anillo') ? undefined : someone(rand(c) < 0.5 ? mine : other, 3);

  const first = c.history.length === 0;
  const roll = (p: number) => rand(c) < clamp(p, 0, 0.9);
  if (first && ppg >= 8 && roll((ppg - 7) * 0.07)) awards.push('Novato del Año');
  if (eff >= 83 && matches >= 40 && roll((eff - 82) * 0.14)) awards.push('All-Star');
  if (eff >= 88 && matches >= 60 && roll((eff - 87) * 0.12)) awards.push('All-NBA');
  if (eff >= 93 && matches >= 65 && rank <= 4 && roll((eff - 92) * 0.04)) awards.push('MVP');
  if (titles.includes('Anillo') && role === 'Estrella' && roll(0.6)) awards.push('MVP de las Finales');
  if (titles.includes('Copa NBA') && role === 'Estrella' && roll(0.6)) awards.push('MVP de la Copa');
  if (style.dpoy && eff >= 86 && matches >= 60 && roll((eff - 85) * 0.04)) awards.push('Defensor del Año');
  if (role === 'Rotación' && ppg >= 13 && roll(0.15)) awards.push('Sexto Hombre del Año');
  if (ppg >= 29 && matches >= 60 && roll(0.6)) awards.push('Máximo anotador');

  // Juegos Olímpicos: 2028 y cada cuatro años.
  let caps = 0, natGoals = 0;
  const usa = c.player.nation === 'United States';
  if ((c.year - 2028) % 4 === 0 && eff >= (usa ? 86 : 72)) {
    caps = 6;
    natGoals = Math.round(6 * ppg * (usa ? 0.45 : 0.75));
    if (roll(usa ? 0.8 : 0.03)) titles.push('Oro Olímpico');
  }

  const a = c.attrs;
  const step = c.age <= 22 ? int(c, 2, 5) : c.age <= 26 ? int(c, 1, 3) : c.age <= 30 ? int(c, -1, 1) : -int(c, 1, 3);
  const grown = step > 0 ? Math.round(step * clamp((matches * MINUTES[role]) / 1800, 0.4, 1.2)) : step;
  a.ovr = clamp(a.ovr + (grown > 0 ? Math.min(grown, Math.max(0, c.potential - a.ovr)) : grown), 30, 99);
  a.fitness = clamp(a.fitness + 14 + (style.fitness ?? 0) - Math.round((matches * MINUTES[role]) / 190) - Math.max(0, c.age - 30) - (injured ? 8 : 0), 0, 100);
  a.confidence = clamp(Math.round(a.confidence * 0.7 + 18 + (ppg - 11) * 0.5 + Math.min(2, titles.length) * 5 + (style.confidence ?? 0)), 0, 100);
  a.reputation = clamp(a.reputation + Math.round((ppg - 10) * 0.25 + titles.length * 3 + awards.length * 3 + (style.reputation ?? 0) - (c.age > 33 ? 3 : 0)), 0, 100);
  a.money += (c.contract?.salary ?? 1_200_000) + Math.round(a.reputation ** 2 * 800);
  if (c.contract) c.contract.years--;

  const news = offseason(c, world, [...mine, ...other].sort((a, b) => a[1] - b[1]).map(([k]) => k));

  const { rating, stats } = nbaStats(c, { matches, minutes: MINUTES[role], ppg, apg, rpg, spg, bpg, titles: titles.length, shooter: c.player.archetype === 'tirador' });
  const notes = injured ? [`Te lesionaste por llegar con poco físico: jugaste ${matches} de 82.`] : [];
  if (role === 'Promesa') notes.push('Pocos minutos: tu nivel está por debajo del plantel.');
  if (champion) news.unshift(`Campeón de la NBA: ${champion.name}.`);

  return { news, notes, run, rating, stats, value: marketValue(a.ovr, c.age, true), year: c.year, age: c.age, clubId: club.id, leagueId: club.leagueId, leagueName: world.leagues.find((l) => l.id === club.leagueId)!.name,
    role, matches, goals: Math.round(ppg * matches), assists: Math.round(apg * matches), rebounds: Math.round(rpg * matches),
    steals: Math.round(spg * matches), blocks: Math.round(bpg * matches), wins, streak, cleanSheets: 0,
    leaguePosition: rank, ovr: a.ovr, titles, awards, caps, natGoals };
}

/** Sin decisión de por medio, un contrato vencido se renueva solo. */
export function autoRenew(c: Career): void {
  if (!c.contract || c.contract.years <= 0) c.contract = { years: 2, salary: contractFor(c.attrs.ovr) };
}

function others(c: Career, world: World, n: number): Club[] {
  // Con más nivel te buscan los candidatos; con menos, los que están armando.
  const target = c.attrs.ovr - 3;
  const pool = [...world.clubs].filter((k) => k.id !== c.clubId).sort((a, b) => Math.abs(a.strength - target) - Math.abs(b.strength - target)).slice(0, 10);
  const out: Club[] = [];
  while (out.length < n && pool.length) out.push(...pool.splice(int(c, 0, pool.length - 1), 1));
  return out;
}

function move(c: Career, club: Club, verb: string, hint: string): Option {
  return { label: `${verb} ${club.name}`, hint: `${tier(club.strength)}. ${hint}. Rol: ${roleAt(c, club)}`, effect: { clubId: club.id, confidence: roleAt(c, club) === 'Promesa' ? -5 : 3 } };
}

export function deadline(c: Career, base: World): Decision | null {
  const world = leagueNow(c, base);
  if (rand(c) > 0.45) return null;
  const [a, b] = others(c, world, 2);
  return {
    id: 'invierno', kind: 'invierno', title: 'Cierre del mercado',
    text: 'Quedan 48 horas para los traspasos y tu nombre circula.',
    options: [
      move(c, a!, 'Pedir el traspaso a', 'Cambio de aire'),
      move(c, b!, 'Aceptar ir a', 'El gerente ya lo habló'),
      { label: `Quedarte en ${clubById(world, c.clubId).name}`, hint: 'La ciudad lo valora', effect: { confidence: 3, reputation: 1 } },
    ],
  };
}

export function summer(c: Career, base: World): Decision {
  const world = leagueNow(c, base);
  const here = clubById(world, c.clubId);
  const expired = !c.contract || c.contract.years <= 0;
  const pay = contractFor(c.attrs.ovr);
  const offers = others(c, world, 2);
  const money = (n: number) => `US$${(n / 1e6).toFixed(1).replace('.', ',')}M por año`;
  let options: Option[];
  if (expired) {
    // Quedarse paga un poco más; irse suele acercarte a lo que buscás.
    const kind = c.attrs.ovr >= 88 ? 'contrato máximo' : c.attrs.ovr >= 76 ? 'extensión' : 'contrato corto';
    c.contract = { years: c.attrs.ovr >= 76 ? 4 : 1, salary: pay };
    options = [
      { label: `Firmar ${kind} con ${here.name}`, hint: money(pay * 1.1), effect: { money: Math.round(pay * 0.1), confidence: 3 } },
      ...offers.map((k) => move(c, k, 'Agencia libre:', money(pay))),
    ];
  } else {
    options = [
      { label: `Seguir en ${here.name}`, hint: `Te quedan ${c.contract!.years} temporadas`, effect: { confidence: 2 } },
      move(c, offers[0]!, 'Pedir un trade a', 'La hinchada no lo va a olvidar'),
    ];
  }
  if (c.age >= 34) options.push({ label: 'Retirarte', hint: 'Cerrás la carrera', effect: { retire: true } });
  return { id: 'verano', kind: 'verano', title: expired ? 'Agencia libre' : 'Receso', text: expired ? 'Se te terminó el contrato. ¿Dónde firmás?' : 'Terminó la temporada. ¿Qué hacés?', options };
}
