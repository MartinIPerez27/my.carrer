import type { Career, World } from './types';

const SAVE = 'gambeta.save.v1';
const HALL = 'gambeta.hall.v1';
const SOUND = 'gambeta.sound';

function read(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; }
}
export function write(key: 'save' | 'hall' | 'sound', value: unknown): boolean {
  try {
    const k = key === 'save' ? SAVE : key === 'hall' ? HALL : SOUND;
    if (value === null) localStorage.removeItem(k);
    else localStorage.setItem(k, JSON.stringify(value));
    return true;
  } catch { return false; }
}

/** El respaldo lo puede haber editado cualquiera: solo se acepta lo que el juego puede dibujar. */
export function isCareer(x: unknown, world: World): x is Career {
  const c = x as Career;
  const club = (id: unknown) => world.clubs.some((k) => k.id === id);
  const nums = (...v: unknown[]) => v.every((n) => Number.isFinite(n));
  return !!c && c.version === 1 && typeof c.player?.surname === 'string' && typeof c.player.name === 'string'
    && !!c.attrs && nums(c.rng, c.age, c.year, c.potential, c.attrs.ovr, c.attrs.fitness, c.attrs.confidence, c.attrs.reputation, c.attrs.money)
    && club(c.clubId) && !!c.moved && !!c.seen && Array.isArray(c.history)
    && c.history.every((s) => club(s.clubId) && Array.isArray(s.titles) && Array.isArray(s.awards))
    && (c.retired || Array.isArray(c.pending?.options));
}

export const loadSave = (world: World) => { const x = read(SAVE); return isCareer(x, world) ? x : null; };
export const loadHall = (world: World) => { const x = read(HALL); return Array.isArray(x) ? x.filter((c) => isCareer(c, world)) : []; };
export const loadSound = () => read(SOUND) === true;

export const backup = (world: World) => JSON.stringify({ app: 'gambeta', save: loadSave(world), hall: loadHall(world) });

export function restore(text: string, world: World): boolean {
  let data: { app?: string; save?: unknown; hall?: unknown };
  try { data = JSON.parse(text); } catch { return false; }
  if (data?.app !== 'gambeta' || !Array.isArray(data.hall)) return false;
  if (data.save !== null && !isCareer(data.save, world)) return false;
  return write('hall', data.hall.filter((c) => isCareer(c, world))) && write('save', data.save);
}
