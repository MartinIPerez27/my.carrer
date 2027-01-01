export type Attr = 'ovr' | 'fitness' | 'confidence' | 'reputation' | 'money';
export type Attrs = Record<Attr, number>;
export type FootballPosition = 'GK' | 'DEF' | 'MID' | 'FWD';
export type NbaPosition = 'PG' | 'SG' | 'SF' | 'PF' | 'C';
export type Position = FootballPosition | NbaPosition;
export type Sport = 'football' | 'nba';
export type Role = 'Promesa' | 'Rotación' | 'Titular' | 'Estrella';
export type Rhythm = 'intensa' | 'normal' | 'expres';

export interface League { id: number; name: string; country: string; tier: number }
export interface Club { id: number; name: string; leagueId: number; strength: number; crest: string }
export interface World { leagues: League[]; clubs: Club[] }

/** Todo lo que puede provocar una opción. Es dato puro para que la partida se pueda guardar. */
export interface Effect extends Partial<Attrs> {
  clubId?: number;
  loan?: boolean;
  retire?: boolean;
  /** Azar: con probabilidad p pasa `good`, si no `bad`. */
  chance?: { p: number; good: Effect; bad: Effect };
}

export interface Option { label: string; hint: string; effect: Effect }
export interface Decision {
  id: string;
  kind: 'cantera' | 'evento' | 'invierno' | 'verano';
  title: string;
  text: string;
  options: Option[];
}

export interface EventDef {
  id: string;
  title: string;
  text: string;
  minAge?: number;
  maxAge?: number;
  roles?: Role[];
  positions?: Position[];
  /** Rango [mín, máx] que tiene que cumplir un atributo para que aparezca. */
  when?: Partial<Record<Attr, [number, number]>>;
  options: Option[];
}

export interface SeriesResult { stage: string; rival: string; mine: number; theirs: number; won: boolean }

export interface Season {
  year: number;
  age: number;
  clubId: number;
  leagueId: number;
  /** Nombre de la liga de esa temporada (opcional: las partidas viejas no lo tienen). */
  leagueName?: string;
  role: Role;
  matches: number;
  /** Goles en fútbol; puntos en la NBA. */
  goals: number;
  rebounds?: number;
  /** NBA: totales del jugador y campaña del equipo. Las partidas viejas no los tienen. */
  steals?: number;
  blocks?: number;
  wins?: number;
  streak?: number;
  news?: string[];
  /** Nota de la temporada (1 a 10) y valor de mercado al terminarla. */
  rating?: number;
  value?: number;
  /** Estadísticas propias de cada deporte: ver ui/labels.ts. */
  stats?: Record<string, number>;
  /** NBA: Copa y playoffs, cruce por cruce. */
  run?: SeriesResult[];
  /** Por qué la temporada salió como salió. */
  notes?: string[];
  assists: number;
  cleanSheets: number;
  leaguePosition: number;
  ovr: number;
  titles: string[];
  awards: string[];
  move?: 'ascenso' | 'descenso';
  /** Selección. Opcionales porque las partidas viejas no los tienen. */
  caps?: number;
  natGoals?: number;
  worldCupGoals?: number;
}

/** Id de un estilo de engine/styles.ts. */
export type Archetype = string;

export interface PlayerInput {
  /** Las partidas viejas no lo tienen: eran de fútbol. */
  sport?: Sport;
  name: string;
  surname: string;
  nation: string;
  number: number;
  position: Position;
  archetype: Archetype;
  /** Lugar exacto en la cancha; las partidas viejas no lo tienen. */
  spot?: string;
  rhythm: Rhythm;
}

export interface Career {
  version: 1;
  rng: number;
  player: PlayerInput;
  potential: number;
  /** Fútbol: cuánto subió o bajó cada club en esta partida respecto de su nivel inicial. */
  power?: Record<number, number>;
  /** NBA: nivel de cada franquicia en esta partida y lo que todavía le falta crecer por sus Drafts. */
  franchises?: Record<number, { level: number; growth: number[] }>;
  /** Contrato NBA: temporadas que quedan y sueldo anual. */
  contract?: { years: number; salary: number };
  year: number;
  age: number;
  attrs: Attrs;
  clubId: number;
  /** Club dueño del pase cuando está a préstamo. */
  ownerId: number | null;
  /** Liga actual de cada club que cambió de categoría. */
  moved: Record<number, number>;
  /** Último año en que salió cada evento. */
  seen: Record<string, number>;
  history: Season[];
  pending: Decision | null;
  /** Lo que provocó la última elección, sin mezclar con la temporada. */
  last: { title: string; choice: string; delta: Attrs; seasons: number; outcome?: 'bien' | 'mal' } | null;
  /** Tienda: gente que te acompaña (se paga por temporada) y cosas que compraste. */
  shop?: { staff: string[]; owned: string[] };
  retired: boolean;
}
