import { useEffect, useState, type ReactNode } from 'react';
import type { Attrs, Club } from '../types';

export const money = (n: number, unit = '€') => {
  const a = Math.abs(n), s = n < 0 ? '-' : '';
  return a >= 1e6 ? `${s}${unit}${(a / 1e6).toFixed(a >= 1e8 ? 0 : 1).replace('.', ',')}M` : `${s}${unit}${Math.round(a / 1000)} mil`;
};

export function Crest({ club, size = 44 }: { club: Club | undefined; size?: number }) {
  const [failed, setFailed] = useState<number>();
  if (!club) return <span aria-hidden style={{ width: size, height: size }} />;
  // Algunos clubes no tienen escudo disponible: van sus iniciales.
  if (failed === club.id) {
    return (
      <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-slate-600 font-extrabold text-white"
        style={{ width: size, height: size, fontSize: size * 0.4 }}>
        {club.name.split(' ').map((w) => w[0]).join('').slice(0, 3)}
      </span>
    );
  }
  return (
    <img src={`${import.meta.env.BASE_URL}crests/${club.id}.png`} alt="" width={size} height={size} onError={() => setFailed(club.id)}
      className="shrink-0 object-contain" style={{ width: size, height: size }} />
  );
}

const LABELS: [keyof Attrs, string][] = [['ovr', 'Nivel'], ['fitness', 'Físico'], ['confidence', 'Confianza'], ['reputation', 'Fama'], ['money', 'Plata']];

export function AttrBar({ attrs, delta, unit }: { attrs: Attrs; delta?: Attrs; unit?: string }) {
  return (
    <dl className="grid grid-cols-5 gap-1.5 text-center">
      {LABELS.map(([k, label]) => {
        const d = delta?.[k] ?? 0;
        return (
          <div key={k} className="flex min-w-0 flex-col rounded-2xl bg-panel pt-2">
            <dd className={`font-extrabold leading-7 ${k === 'money' ? 'text-[15px] tracking-tight' : 'text-xl'}`}>{k === 'money' ? money(attrs[k], unit).replace(' mil', 'k') : attrs[k]}</dd>
            <dt className="order-last pb-1 text-[11px] text-suave">{label}</dt>
            <span key={`${attrs[k]}`} className={`sube h-4 text-xs font-semibold ${d > 0 ? 'text-lima' : 'text-rose-400'}`}>
              {d !== 0 && (d > 0 ? '+' : '') + (k === 'money' ? money(d, unit).replace(' mil', 'k') : d)}
            </span>
          </div>
        );
      })}
    </dl>
  );
}

export function Button({ children, onClick, kind = 'main', disabled }: { children: ReactNode; onClick: () => void; kind?: 'main' | 'ghost'; disabled?: boolean }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick}
      className={`min-h-12 w-full rounded-full px-4 py-3 text-lg font-black transition-transform active:scale-[.98] disabled:opacity-40 ${kind === 'main' ? 'bg-lima text-fondo' : 'bg-panel'}`}>
      {children}
    </button>
  );
}

export function useToast() {
  const [text, setText] = useState('');
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(() => setText(''), 3000);
    return () => clearTimeout(t);
  }, [text]);
  const view = <p role="status" className={text ? 'entra fixed inset-x-4 bottom-20 z-10 rounded-2xl bg-claro p-3 text-center font-semibold text-fondo' : 'sr-only'}>{text}</p>;
  return [view, setText] as const;
}
