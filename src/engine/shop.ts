import type { Effect, Sport } from '../types';

export interface Item {
  id: string;
  name: string;
  desc: string;
  /** `staff` se paga todas las temporadas; `compra`, una sola vez. */
  kind: 'staff' | 'compra';
  price: number;
  effect?: Effect;
  /** Plata que devuelve cada temporada. */
  income?: number;
}

const BASE: Item[] = [
  { id: 'fisio', name: 'Fisioterapeuta propio', desc: '+7 de físico por temporada', kind: 'staff', price: 80_000, effect: { fitness: 7 } },
  { id: 'chef', name: 'Cocinero y nutricionista', desc: '+4 de físico y +1 de confianza', kind: 'staff', price: 40_000, effect: { fitness: 4, confidence: 1 } },
  { id: 'psico', name: 'Psicólogo deportivo', desc: '+6 de confianza por temporada', kind: 'staff', price: 60_000, effect: { confidence: 6 } },
  { id: 'entrenador', name: 'Entrenador personal', desc: '+1 de nivel por temporada', kind: 'staff', price: 300_000, effect: { ovr: 1 } },
  { id: 'agencia', name: 'Agencia de imagen', desc: '+4 de fama por temporada', kind: 'staff', price: 150_000, effect: { reputation: 4 } },
  { id: 'casa', name: 'Casa para tu familia', desc: '+12 de confianza', kind: 'compra', price: 500_000, effect: { confidence: 12 } },
  { id: 'auto', name: 'Auto deportivo', desc: '+4 de fama y +3 de confianza', kind: 'compra', price: 300_000, effect: { reputation: 4, confidence: 3 } },
  { id: 'negocio', name: 'Restaurante', desc: 'Te devuelve plata cada temporada', kind: 'compra', price: 1_500_000, income: 220_000 },
  { id: 'fundacion', name: 'Fundación en tu barrio', desc: '+12 de fama y +6 de confianza', kind: 'compra', price: 3_000_000, effect: { reputation: 12, confidence: 6 } },
  { id: 'predio', name: 'Predio para chicos', desc: '+10 de fama. Queda con tu nombre', kind: 'compra', price: 10_000_000, effect: { reputation: 10 } },
  { id: 'club', name: 'Comprar el club de tu ciudad', desc: 'El sueño máximo. +20 de fama', kind: 'compra', price: 80_000_000, effect: { reputation: 20, confidence: 10 } },
];

/** En la NBA se cobra mucho más, así que todo sale más caro. */
export const items = (sport: Sport): Item[] =>
  sport === 'nba' ? BASE.map((x) => ({ ...x, price: x.price * 3, income: x.income && x.income * 3 })) : BASE;
