/** Azar con semilla (mulberry32): el estado vive en la partida, así recargar no cambia el resultado. */
export function rand(s: { rng: number }): number {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const int = (s: { rng: number }, min: number, max: number) => min + Math.floor(rand(s) * (max - min + 1));
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
