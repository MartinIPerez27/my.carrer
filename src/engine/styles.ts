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
    { id: 'reflejos', name: 'Reflejos felinos', desc: 'Atajadas de tapa de diario', cleanSheets: 1.1, reputation: 2 },
    { id: 'libero', name: 'Arquero líbero', desc: 'Jugás lejos del arco', cleanSheets: 1.12, confidence: 2, fitness: -1 },
    { id: 'penales', name: 'Atajapenales', desc: 'Héroe en las definiciones', cleanSheets: 1.05, reputation: 1, confidence: 3 },
    { id: 'carrilero', name: 'Carrilero', desc: 'Subís y bajás sin parar', assists: 1.6, goals: 1.2, fitness: -1 },
    { id: 'muro', name: 'Muro', desc: 'Sano y seguro atrás', fitness: 3, confidence: 2, cleanSheets: 1.1 },
    { id: 'lanzador', name: 'Lanzador', desc: 'Pases de cuarenta metros', assists: 1.35, goals: 0.8 },
    { id: 'pulmon', name: 'Pulmón', desc: 'No te cansás nunca', fitness: 4, goals: 0.8 },
    { id: 'pegada', name: 'Pegada', desc: 'Tiros libres y de afuera', goals: 1.25, assists: 1.1, reputation: 1, confidence: -1 },
    { id: 'definidor', name: 'Definidor', desc: 'La primera que tenés, adentro', goals: 1.35, assists: 0.65 },
    { id: 'contragolpe', name: 'Velocista', desc: 'Mortal de contra, frágil', goals: 1.2, assists: 1.1, fitness: -2 },
    { id: 'segundo', name: 'Segunda punta', desc: 'Goles y pases parejos', goals: 1.12, assists: 1.15 },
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
    { id: 'media', name: 'Media distancia', desc: 'El tiro que ya nadie defiende', goals: 1.1, confidence: 3 },
    { id: 'atleta', name: 'Volador', desc: 'Volcadas y tapas, más golpes', goals: 1.06, rebounds: 1.1, blocks: 1.3, reputation: 3, fitness: -2 },
    { id: 'pasador', name: 'Mago del pase', desc: 'Asistencias sin mirar', goals: 0.88, assists: 1.45, reputation: 2 },
    { id: 'ladron', name: 'Ladrón', desc: 'Manos rápidas, robos', goals: 0.94, steals: 1.9, dpoy: true },
    { id: 'clutch', name: 'Sangre fría', desc: 'Aparecés en el final', goals: 1.07, confidence: 4, reputation: 2 },
    { id: 'hierro', name: 'Hombre de hierro', desc: 'Jugás todo, sin lujos', fitness: 5, goals: 0.93 },
  ),
};

const BY_POSITION: Record<Position, string[]> = {
  GK: ['atajador', 'reflejos', 'libero', 'penales', 'incombustible', 'lider'],
  DEF: ['todoterreno', 'muro', 'salida', 'carrilero', 'aereo', 'lider'],
  MID: ['creador', 'lanzador', 'llegador', 'pegada', 'todoterreno', 'pulmon', 'lider', 'gambeteador'],
  FWD: ['goleador', 'definidor', 'gambeteador', 'contragolpe', 'segundo', 'creador', 'tanque', 'pegada'],
  PG: ['creador', 'pasador', 'goleador', 'tirador', 'penetrador', 'ladron', 'clutch', 'todoterreno', 'completo', 'hierro'],
  SG: ['goleador', 'tirador', 'media', 'penetrador', 'atleta', 'clutch', 'ladron', 'creador', 'todoterreno', 'completo'],
  SF: ['goleador', 'tirador', 'media', 'penetrador', 'atleta', 'clutch', 'todoterreno', 'completo', 'hierro', 'pasador'],
  PF: ['goleador', 'tirador', 'media', 'atleta', 'reboteador', 'protector', 'completo', 'hierro'],
  C: ['goleador', 'reboteador', 'protector', 'tirador', 'atleta', 'pasador', 'completo', 'hierro'],
};

export const stylesFor = (sport: Sport, position: Position) => BY_POSITION[position].map((id) => STYLES[sport][id]!);

export const styleOf = (p: PlayerInput): Style => STYLES[p.sport ?? 'football'][p.archetype] ?? { id: '', name: '', desc: '' };

export const spotOf = (p: PlayerInput) => SPOTS[p.sport ?? 'football'].find((s) => s.id === p.spot);
