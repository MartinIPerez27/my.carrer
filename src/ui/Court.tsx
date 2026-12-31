import type { Spot } from '../engine/styles';
import type { Sport } from '../types';

/** Cancha para elegir el puesto tocando el lugar. */
export function Court({ sport, spots, value, set }: { sport: Sport; spots: Spot[]; value: string; set: (s: Spot) => void }) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm text-suave">Puesto: <b className="text-white">{spots.find((s) => s.id === value)?.name}</b></legend>
      <div className="relative mx-auto max-w-sm overflow-hidden" style={{ aspectRatio: sport === 'nba' ? '50 / 47' : '68 / 84' }}>
        {sport === 'nba' ? <Basket /> : <Pitch />}
        {spots.map((s) => (
          <button key={s.id} type="button" aria-label={s.name} aria-pressed={s.id === value} onClick={() => set(s)}
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            className={`absolute flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white font-marcador text-lg font-extrabold transition-transform active:scale-90 ${s.id === value ? 'scale-110 bg-white text-fondo' : 'bg-black/55 text-white'}`}>{s.id}</button>
        ))}
      </div>
    </fieldset>
  );
}

const line = { fill: 'none', stroke: '#ffffffb0', strokeWidth: 0.5 };

const Pitch = () => (
  <svg viewBox="0 0 68 84" className="absolute inset-0 size-full" aria-hidden="true">
    <rect width="68" height="84" fill="#1d6b3a" />
    {[0, 2, 4, 6].map((i) => <rect key={i} y={i * 12} width="68" height="12" fill="#217843" />)}
    <g {...line}>
      <rect x="2" y="2" width="64" height="80" />
      <path d="M2 30H66" /><circle cx="34" cy="30" r="8" />
      <rect x="14" y="66" width="40" height="16" /><rect x="25" y="76" width="18" height="6" />
      <path d="M26 66a9 9 0 0 1 16 0" />
      <rect x="14" y="2" width="40" height="10" />
    </g>
  </svg>
);

const Basket = () => (
  <svg viewBox="0 0 50 47" className="absolute inset-0 size-full" aria-hidden="true">
    <rect width="50" height="47" fill="#a8682f" />
    {[1, 3, 5, 7, 9].map((i) => <rect key={i} x={i * 5} width="5" height="47" fill="#b0713a" />)}
    <g {...line}>
      <rect x="1" y="1" width="48" height="45" />
      <path d="M4 46V33a22 22 0 0 1 42 0v13" />
      <rect x="17" y="27" width="16" height="19" /><circle cx="25" cy="27" r="6" />
      <circle cx="25" cy="41.5" r="1" /><path d="M22 43h6" />
      <path d="M19 1a6 6 0 0 0 12 0" />
    </g>
  </svg>
);
