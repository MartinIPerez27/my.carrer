import type { ReactNode } from 'react';
/** Festejo al ganar algo. Los dibujos son propios, uno por tipo de premio. */
type Kind = 'copa' | 'liga' | 'anillo' | 'balon' | 'bota' | 'medalla' | 'estrella';

export function kindOf(name: string, league: string | undefined): Kind {
  if (name === 'Anillo') return 'anillo';
  if (name === 'Balón de Oro') return 'balon';
  if (name === 'Bota de Oro') return 'bota';
  if (/Olímpic/.test(name)) return 'medalla';
  if (name === league || name === 'Campeón de Conferencia') return 'liga';
  if (/MVP|Novato|All-|Defensor|Sexto|anotador|Mejor/.test(name)) return 'estrella';
  return 'copa';
}

const ART: Record<Kind, ReactNode> = {
  copa: <><path d="M30 14h40v22a20 20 0 0 1-40 0Z" /><path d="M30 20H16a16 16 0 0 0 18 20M70 20h14a16 16 0 0 1-18 20" fill="none" strokeWidth="6" stroke="url(#oro)" /><path d="M45 55h10v17H45Z" /><path d="M30 72h40v12H30Z" /></>,
  liga: <><circle cx="50" cy="42" r="32" /><circle cx="50" cy="42" r="22" fill="none" stroke="#7a5200" strokeWidth="2" /><path d="m50 26 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z" fill="#7a5200" /><path d="M38 76h24l6 12H32Z" /></>,
  anillo: <><circle cx="50" cy="62" r="24" fill="none" stroke="url(#oro)" strokeWidth="10" /><path d="M30 34 40 18h20l10 16-20 16Z" /><path d="M40 18 50 50 60 18M30 34h40" fill="none" stroke="#7a5200" strokeWidth="1.5" /></>,
  balon: <><circle cx="50" cy="40" r="28" /><path d="m50 28 11 8-4 13H43l-4-13ZM50 28V12M61 36l15-5M57 49l9 13M43 49l-9 13M39 36l-15-5" fill="#7a5200" stroke="#7a5200" strokeWidth="2" /><path d="M42 68h16l8 20H34Z" /></>,
  bota: <><path d="M20 30h24l6 20 30 10v14H20Z" /><path d="M26 74v8M40 74v8M56 74v8M72 74v8" stroke="url(#oro)" strokeWidth="6" /></>,
  medalla: <><path d="M30 8h14l10 30H40ZM56 8h14L60 38H46Z" fill="#4f7cff" /><circle cx="50" cy="62" r="26" /><circle cx="50" cy="62" r="17" fill="none" stroke="#7a5200" strokeWidth="2" /></>,
  estrella: <><path d="m50 8 11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3Z" /><path d="M36 82h28v8H36Z" /></>,
};

export function Trophy({ name, league, age, onClose }: { name: string; league: string | undefined; age: number; onClose: () => void }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={`Ganaste ${name}`} className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-4 overflow-hidden bg-fondo/95 p-6 text-center">
      {Array.from({ length: 36 }, (_, i) => (
        <i key={i} aria-hidden className="papel" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 12) * 0.15}s`, background: ['#c6ff3d', '#ffd029', '#4f7cff', '#ff5d8f', '#f2f4ff'][i % 5] }} />
      ))}
      <svg viewBox="0 0 100 100" className="trofeo size-56" aria-hidden="true">
        <defs><linearGradient id="oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3b0" /><stop offset="0.5" stopColor="#ffc93c" /><stop offset="1" stopColor="#c98a00" /></linearGradient></defs>
        <g fill="url(#oro)">{ART[kindOf(name, league)]}</g>
      </svg>
      <p className="text-suave">A los {age} años ganaste</p>
      <h2 className="text-4xl leading-tight">{name}</h2>
      <button type="button" autoFocus onClick={onClose} className="mt-4 min-h-12 w-full max-w-xs rounded-full bg-lima text-lg font-black text-fondo">Seguir</button>
    </div>
  );
}
