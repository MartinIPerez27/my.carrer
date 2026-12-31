import type { PlayerInput, Position, Sport } from '../types';

export interface Style {
  id: string;
  name: string;
  desc: string;
  /** Multiplicadores de producción; 1 si no dice nada. */
  goals?: number; assists?: number; rebounds?: number; steals?: number; blocks?: number; cleanSheets?: number;
  /** Puntos que suma (o resta) al final de cada temporada. */
  fitness?: number; confidence?: number; reputation?: number;
  dpoy?: boolean;
}

export interface Spot { id: string; name: string; position: Position; x: number; y: number; goals?: number; assists?: number }

/** Lugares en la cancha, en porcentaje: el arco propio o el fondo quedan abajo. */
export const SPOTS: Record<Sport, Spot[]> = {
  football: [
    { id: 'EI', name: 'Extremo izquierdo', position: 'FWD', x: 17, y: 20, goals: 0.85, assists: 1.25 },
    { id: 'DC', name: 'Centrodelantero', position: 'FWD', x: 50, y: 11, goals: 1.1, assists: 0.85 },
    { id: 'ED', name: 'Extremo derecho', position: 'FWD', x: 83, y: 20, goals: 0.85, assists: 1.25 },
    { id: 'MCO', name: 'Enganche', position: 'MID', x: 50, y: 33, goals: 1.4, assists: 1.2 },
    { id: 'MC', name: 'Volante central', position: 'MID', x: 27, y: 46 },
    { id: 'MCD', name: 'Volante de marca', position: 'MID', x: 62, y: 53, goals: 0.6, assists: 0.8 },
    { id: 'LI', name: 'Lateral izquierdo', position: 'DEF', x: 15, y: 67, goals: 0.8, assists: 1.8 },
    { id: 'DFC', name: 'Zaguero', position: 'DEF', x: 50, y: 72, assists: 0.7 },
    { id: 'LD', name: 'Lateral derecho', position: 'DEF', x: 85, y: 67, goals: 0.8, assists: 1.8 },
    { id: 'POR', name: 'Arquero', position: 'GK', x: 50, y: 89 },
  ],
  nba: [
    { id: 'PG', name: 'Base', position: 'PG', x: 50, y: 17 },
    { id: 'SG', name: 'Escolta', position: 'SG', x: 81, y: 39 },
    { id: 'SF', name: 'Alero', position: 'SF', x: 18, y: 45 },
    { id: 'PF', name: 'Ala pívot', position: 'PF', x: 74, y: 72 },
    { id: 'C', name: 'Pívot', position: 'C', x: 40, y: 79 },
  ],
};

const list = (...s: Style[]) => Object.fromEntries(s.map((x) => [x.id, x]));

export const STYLES: Record<Sport, Record<string, Style>> = {
  football: list(
    { id: 'atajador', name: 'Atajador', desc: 'Más arcos en cero', cleanSheets: 1.25 },
    { id: 'incombustible', name: 'Incombustible', desc: 'Te cansás y lesionás menos', fitness: 3 },
    { id: 'lider', name: 'Caudillo', desc: 'Cabeza fría y vestuario', confidence: 4, reputation: 1 },
    { id: 'salida', name: 'Salida limpia', desc: 'Más asistencias desde atrás', assists: 1.8 },
    { id: 'aereo', name: 'Cabeceador', desc: 'Goles de pelota parada', goals: 2.2 },
    { id: 'goleador', name: 'Goleador', desc: 'Más goles', goals: 1.25 },
    { id: 'creador', name: 'Creador', desc: 'Más asistencias', assists: 1.25 },
    { id: 'todoterreno', name: 'Todoterreno', desc: 'Aguantás más partidos', fitness: 2 },
    { id: 'llegador', name: 'Llegador', desc: 'Muchos goles, más desgaste', goals: 1.5, fitness: -1 },
    { id: 'gambeteador', name: 'Gambeteador', desc: 'La gente te ama, te pegan', assists: 1.25, reputation: 2, fitness: -2 },
    { id: 'tanque', name: 'Tanque', desc: 'Fuerte y sano, asiste poco', goals: 1.1, assists: 0.7, fitness: 3 },
  ),
  nba: list(
    { id: 'goleador', name: 'Anotador', desc: 'Más puntos', goals: 1.15 },
    { id: 'tirador', name: 'Tirador', desc: 'Triples y piernas sanas', goals: 1.08, assists: 0.9, fitness: 2 },
    { id: 'penetrador', name: 'Penetrador', desc: 'Espectáculo con golpes', goals: 1.12, assists: 1.1, reputation: 2, fitness: -2 },
    { id: 'creador', name: 'Organizador', desc: 'Más asistencias', assists: 1.3 },
    { id: 'todoterreno', name: 'Defensor', desc: 'Robos, tapones y rebotes', rebounds: 1.15, steals: 1.5, blocks: 1.5, dpoy: true },
    { id: 'completo', name: 'Todoterreno', desc: 'Un poco de todo', assists: 1.12, rebounds: 1.15, steals: 1.15, blocks: 1.15 },
    { id: 'reboteador', name: 'Reboteador', desc: 'La pintura es tuya', goals: 0.9, rebounds: 1.35 },
    { id: 'protector', name: 'Protector del aro', desc: 'Tapones; anotás menos', goals: 0.88, rebounds: 1.1, blocks: 2, dpoy: true },
  ),
};

const BY_POSITION: Record<Position, string[]> = {
  GK: ['atajador', 'incombustible', 'lider'],
  DEF: ['todoterreno', 'salida', 'aereo', 'lider'],
  MID: ['creador', 'llegador', 'todoterreno', 'lider'],
  FWD: ['goleador', 'gambeteador', 'creador', 'tanque'],
  PG: ['creador', 'goleador', 'tirador', 'penetrador', 'todoterreno', 'completo'],
  SG: ['goleador', 'tirador', 'penetrador', 'creador', 'todoterreno', 'completo'],
  SF: ['goleador', 'tirador', 'penetrador', 'todoterreno', 'completo'],
  PF: ['goleador', 'tirador', 'reboteador', 'protector', 'completo'],
  C: ['goleador', 'reboteador', 'protector', 'tirador', 'completo'],
};

export const stylesFor = (sport: Sport, position: Position) => BY_POSITION[position].map((id) => STYLES[sport][id]!);

export const styleOf = (p: PlayerInput): Style => STYLES[p.sport ?? 'football'][p.archetype] ?? { id: '', name: '', desc: '' };

export const spotOf = (p: PlayerInput) => SPOTS[p.sport ?? 'football'].find((s) => s.id === p.spot);
