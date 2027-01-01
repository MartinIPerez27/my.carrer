import type { Attrs, Career } from '../types';
import { money } from './bits';

const NAMES: Record<keyof Attrs, string> = { ovr: 'Nivel', fitness: 'Físico', confidence: 'Confianza', reputation: 'Fama', money: 'Plata' };

/** Qué pasó con lo que elegiste. */
export function Outcome({ last, unit }: { last: NonNullable<Career['last']>; unit: string }) {
  const changes = (Object.keys(NAMES) as (keyof Attrs)[]).filter((k) => last.delta[k]);
  const good = last.outcome === 'bien';
  return (
    <div className={`rounded-3xl p-4 ${last.outcome ? (good ? 'bg-lima text-fondo' : 'bg-rose-400 text-fondo') : 'border border-white/15'}`}>
      {last.outcome && <p className="text-2xl font-black leading-tight">{good ? '¡Te salió bien!' : 'Te salió mal'}</p>}
      <p className="text-sm">Elegiste: <b>{last.choice}</b></p>
      <p className="mt-1 flex flex-wrap gap-1">
        {changes.map((k) => (
          <span key={k} className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${last.delta[k] > 0 ? 'bg-fondo text-lima' : 'bg-fondo text-rose-300'}`}>
            {NAMES[k]} {last.delta[k] > 0 ? '+' : ''}{k === 'money' ? money(last.delta[k], unit) : last.delta[k]}
          </span>
        ))}
        {!changes.length && <span className="text-xs opacity-75">Sin cambios en tus números.</span>}
      </p>
    </div>
  );
}
