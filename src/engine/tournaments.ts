import type { Career, Club, League, World } from '../types';
import { clamp, int, rand } from './rng';
import { leagueOf } from './world';

const UEFA = ['España', 'Inglaterra', 'Italia', 'Alemania', 'Francia', 'Portugal', 'Países Bajos', 'Bélgica', 'Escocia', 'Turquía'];
const CONMEBOL = ['Argentina', 'Brasil'];
export const ELITE = UEFA.slice(0, 5);

const CUPS: Record<string, string> = {
  Argentina: 'Copa Argentina', Brasil: 'Copa do Brasil', Inglaterra: 'FA Cup', 'España': 'Copa del Rey',
  Italia: 'Coppa Italia', Alemania: 'DFB-Pokal', Francia: 'Coupe de France', Portugal: 'Taça de Portugal',
  'Países Bajos': 'KNVB Beker', 'Bélgica': 'Copa de Bélgica', Escocia: 'Scottish Cup', 'Turquía': 'Copa de Turquía',
  'Estados Unidos': 'US Open Cup', 'Arabia Saudita': 'King’s Cup', 'México': 'Copa MX',
};

const SUPERCUPS: Record<string, string> = {
  Argentina: 'Supercopa Argentina', Brasil: 'Supercopa do Brasil', Inglaterra: 'Community Shield',
  'España': 'Supercopa de España', Italia: 'Supercoppa Italiana', Alemania: 'Supercopa de Alemania',
  Francia: 'Trophée des Champions', Portugal: 'Supertaça', 'Países Bajos': 'Johan Cruyff Schaal',
  'Bélgica': 'Supercopa de Bélgica', 'Turquía': 'Supercopa de Turquía', 'Arabia Saudita': 'Supercopa de Arabia Saudita',
  'México': 'Campeón de Campeones',
};

/** Las supercopas las juega quien ganó algo la temporada anterior, siempre que siga en el club. */
function superCups(c: Career, league: League, clubId: number): string[] {
  const last = c.history.at(-1);
  if (!last || last.clubId !== clubId || league.tier !== 1) return [];
  const prev = last.titles;
  const domestic = CUPS[league.country];
  // El Campeón de Campeones mexicano es solo entre campeones de liga.
  const champion = prev.some((t) => (t === domestic && league.country !== 'México') || (t !== undefined && t === last.leagueName));
  const won: string[] = [];
  const name = SUPERCUPS[league.country];
  if (name && champion && rand(c) < 0.5) won.push(name);
  if (prev.includes('Champions League') || prev.includes('Europa League')) {
    if (rand(c) < (prev.includes('Champions League') ? 0.6 : 0.35)) won.push('Supercopa de Europa');
  }
  if (prev.includes('Copa Libertadores') || prev.includes('Copa Sudamericana')) {
    if (rand(c) < (prev.includes('Copa Libertadores') ? 0.6 : 0.4)) won.push('Recopa Sudamericana');
  }
  return won;
}

/** Copas que ganó tu club esta temporada: nacional, continental, Intercontinental y Mundial de Clubes. */
export function clubCups(c: Career, world: World, club: Club, league: League, position: number, size: number, boost: number): string[] {
  const won: string[] = superCups(c, league, club.id);
  const power = club.strength + boost;
  const chance = (base: number, ref: number, max: number) => rand(c) < clamp(base + (power - ref) * 0.03, 0.005, max);

  const domestic = CUPS[league.country];
  if (domestic && league.tier <= 2) {
    const tiers = world.leagues.filter((l) => l.country === league.country && l.tier === 1).map((l) => l.id);
    const best = Math.max(...world.clubs.filter((k) => tiers.includes(leagueOf(c, k))).map((k) => k.strength));
    if (chance(0.16, best, 0.3)) won.push(domestic);
  }
  // Las copas continentales piden terminar arriba en una primera división completa.
  if (league.tier !== 1 || size < 8) return won;
  let big: string | null = null;
  if (UEFA.includes(league.country)) {
    if (position <= 4) { if (chance(0.08, 82, 0.3)) won.push((big = 'Champions League')); }
    else if (position <= 6) { if (chance(0.1, 78, 0.3)) won.push('Europa League'); }
    else if (position === 7 && chance(0.1, 74, 0.25)) won.push('Conference League');
  } else if (CONMEBOL.includes(league.country)) {
    if (position <= 4) { if (chance(0.12, 75, 0.3)) won.push((big = 'Copa Libertadores')); }
    else if (position <= 10 && chance(0.09, 73, 0.2)) won.push('Copa Sudamericana');
  } else if ((league.country === 'México' || league.country === 'Estados Unidos') && position <= 4) {
    if (chance(0.15, 72, 0.3)) won.push((big = 'Concacaf Champions Cup'));
  } else if (league.country === 'Arabia Saudita' && position <= 3) {
    if (chance(0.15, 76, 0.3)) won.push((big = 'AFC Champions League Elite'));
  }
  const europe = big === 'Champions League';
  if (big && rand(c) < (europe ? 0.75 : 0.12)) won.push('Copa Intercontinental');
  if ((c.year - 2029) % 4 === 0 && (big || position === 1) && chance(0.04, 80, 0.3)) won.push('Mundial de Clubes');
  return won;
}

const POWERS = ['Argentina', 'Brazil', 'Spain', 'England', 'Italy', 'Germany', 'France', 'Portugal', 'Holland'];

export interface National { caps: number; goals: number; worldCupGoals: number; titles: string[] }

/** Selección mayor y olímpica. En las potencias cuesta más entrar y se gana más. */
export function nationalYear(c: Career, level: number, goalRate: number): National {
  const out: National = { caps: 0, goals: 0, worldCupGoals: 0, titles: [] };
  const nation = c.player.nation;
  const power = POWERS.includes(nation);

  if (c.age <= 23 && (c.year - 2028) % 4 === 0 && level >= (power ? 72 : 66) && rand(c) < (power ? 0.07 : 0.02)) {
    out.titles.push('Juegos Olímpicos');
  }
  if (level + c.attrs.reputation * 0.1 < (power ? 82 : 74)) return out;

  const worldCup = (c.year - 2030) % 4 === 0;
  const continental = (c.year - 2028) % 4 === 0;
  out.caps = int(c, 5, 11);
  if (worldCup) {
    const champion = rand(c) < (power ? 0.13 : 0.01);
    const games = champion ? 8 : int(c, 3, power ? 7 : 5);
    out.caps += games;
    out.worldCupGoals = Math.round(games * goalRate * (0.5 + rand(c)));
    if (champion) out.titles.push('Mundial');
  }
  if (continental) {
    out.caps += int(c, 3, 6);
    if (rand(c) < (power ? 0.22 : 0.04)) {
      const uefa = ['Spain', 'England', 'Italy', 'Germany', 'France', 'Portugal', 'Holland', 'Belgium', 'Scotland', 'Turkey'];
      out.titles.push(uefa.includes(nation) ? 'Eurocopa' : nation === 'Mexico' ? 'Copa Oro' : 'Copa América');
    }
  }
  out.goals = out.worldCupGoals + Math.round((out.caps - (worldCup ? 5 : 0)) * goalRate * 0.8 * (0.6 + rand(c) * 0.8));
  return out;
}
