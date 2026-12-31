import type { Spot } from '../engine/styles';
import type { Sport } from '../types';

/** Cancha para elegir el puesto tocando el lugar. */
export function Court({ sport, spots, value, set }: { sport: Sport; spots: Spot[]; value: string; set: (s: Spot) => void }) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm text-suave">Puesto: <b className="text-claro">{spots.find((s) => s.id === value)?.name}</b></legend>
      <div className="relative mx-auto max-w-sm overflow-hidden rounded-3xl" style={{ aspectRatio: sport === 'nba' ? '50 / 47' : '68 / 84' }}>
        {sport === 'nba' ? <Basket /> : <Pitch />}
        {spots.map((s) => (
          <button key={s.id} type="button" aria-label={s.name} aria-pressed={s.id === value} onClick={() => set(s)}
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            className={`absolute flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-sm font-extrabold transition-transform active:scale-90 ${s.id === value ? 'scale-125 border-lima bg-lima text-fondo' : 'border-white/30 bg-fondo text-claro'}`}>{s.id}</button>
        ))}
      </div>
    </fieldset>
  );
}

const line = { fill: 'none', stroke: '#ffffff45', strokeWidth: 0.5 };

const Fondo = ({ id, from, to }: { id: string; from: string; to: string }) => (
  <radialGradient id={id} cx="50%" cy="0%" r="110%"><stop offset="0" stopColor={from} /><stop offset="1" stopColor={to} /></radialGradient>
);

const Pitch = () => (
  <svg viewBox="0 0 68 84" className="absolute inset-0 size-full" aria-hidden="true">
    <defs><Fondo id="cesped" from="#1f8a5b" to="#0c3b33" /></defs>
    <rect width="68" height="84" fill="url(#cesped)" />
    <g {...line}>
      <rect x="3" y="3" width="62" height="78" rx="1" />
      <path d="M3 42H65" /><circle cx="34" cy="42" r="9" />
      <rect x="15" y="67" width="38" height="14" /><rect x="25" y="76" width="18" height="5" />
      <rect x="15" y="3" width="38" height="14" /><rect x="25" y="3" width="18" height="5" />
    </g>
  </svg>
);

const Basket = () => (
  <svg viewBox="0 0 50 47" className="absolute inset-0 size-full" aria-hidden="true">
    <defs><Fondo id="parquet" from="#b9722f" to="#4a2a1b" /></defs>
    <rect width="50" height="47" fill="url(#parquet)" />
    <g {...line}>
      <rect x="2" y="2" width="46" height="43" rx="1" />
      <path d="M5 45V33a21 21 0 0 1 40 0v12" />
      <rect x="17" y="27" width="16" height="18" /><circle cx="25" cy="27" r="6" />
      <circle cx="25" cy="41" r="1" /><path d="M22 42.5h6" />
      <path d="M19 2a6 6 0 0 0 12 0" />
    </g>
  </svg>
);
