import type { Career, Season } from '../types';

export const num = (n: number, decimals = 1) => n.toFixed(decimals).replace('.', ',');
export const per = (total: number, games: number) => num(total / Math.max(1, games));

const sum = (h: Season[], f: (s: Season) => number) => h.reduce((n, s) => n + f(s), 0);
const stat = (h: Season[], key: string) => sum(h, (s) => s.stats?.[key] ?? 0);
/** Promedio de un porcentaje o de los minutos, pesado por partidos. */
const weighted = (h: Season[], key: string) => {
  const with_ = h.filter((s) => s.stats?.[key] !== undefined);
  const games = sum(with_, (s) => s.matches);
  return games ? num(sum(with_, (s) => s.stats![key]! * s.matches) / games) : '-';
};

export type Cell = [label: string, value: string | number];

/** Los números grandes: los que se ven siempre. Sirve para una temporada o para toda la carrera. */
export function mainStats(c: Career, h: Season[]): Cell[] {
  const pj = sum(h, (s) => s.matches);
  if (c.player.sport === 'nba') {
    return [['Puntos', per(sum(h, (s) => s.goals), pj)], ['Rebotes', per(sum(h, (s) => s.rebounds ?? 0), pj)], ['Asist.', per(sum(h, (s) => s.assists), pj)],
      ['Robos', per(sum(h, (s) => s.steals ?? 0), pj)], ['Tapones', per(sum(h, (s) => s.blocks ?? 0), pj)], ['Partidos', pj]];
  }
  if (c.player.position === 'GK') {
    return [['Partidos', pj], ['Vallas en 0', sum(h, (s) => s.cleanSheets)], ['Atajadas', stat(h, 'saves')], ['Goles recib.', stat(h, 'conceded')]];
  }
  return [['Partidos', pj], ['Goles', sum(h, (s) => s.goals)], ['Asist.', sum(h, (s) => s.assists)], ['Figura', stat(h, 'motm')]];
}

/** El detalle, para quien quiere mirar más. */
export function extraStats(c: Career, h: Season[]): Cell[] {
  if (c.player.sport === 'nba') {
    return [['Minutos', weighted(h, 'min')], ['% de campo', weighted(h, 'fg')], ['% de triples', weighted(h, 'tp')], ['% de libres', weighted(h, 'ft')],
      ['Dobles-dobles', stat(h, 'dd')], ['Triples-dobles', stat(h, 'td')], ['Puntos totales', sum(h, (s) => s.goals)], ['Selección', sum(h, (s) => s.natGoals ?? 0)]];
  }
  const common: Cell[] = [['Amarillas', stat(h, 'yellow')], ['Rojas', stat(h, 'red')], ['Con la selección', sum(h, (s) => s.caps ?? 0)], ['Goles de selección', sum(h, (s) => s.natGoals ?? 0)]];
  return c.player.position === 'GK' ? [['Figura', stat(h, 'motm')], ...common]
    : [['Remates', stat(h, 'shots')], ['Chances creadas', stat(h, 'chances')], ['Quites', stat(h, 'tackles')], ...common];
}

export const avgRating = (h: Season[]) => {
  const with_ = h.filter((s) => s.rating !== undefined);
  return with_.length ? num(sum(with_, (s) => s.rating!) / with_.length) : '-';
};
