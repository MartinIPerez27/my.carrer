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
      <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-slate-600 font-marcador font-extrabold text-white"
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

/** Color dominante y saturado del escudo, para teñir el marcador con los colores del club. */
export function useClubColor(clubId: number) {
  useEffect(() => {
    if (!clubId) return;
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 24;
      const g = cv.getContext('2d');
      if (!g) return;
      g.drawImage(img, 0, 0, 24, 24);
      const d = g.getImageData(0, 0, 24, 24).data;
      const tally = new Map<string, { n: number; rgb: number[] }>();
      for (let i = 0; i < d.length; i += 4) {
        const rgb = [d[i]!, d[i + 1]!, d[i + 2]!];
        const max = Math.max(...rgb), min = Math.min(...rgb);
        if (d[i + 3]! < 200 || max - min < 70 || max < 90) continue;
        const key = rgb.map((v) => v >> 6).join();
        const e = tally.get(key) ?? { n: 0, rgb };
        e.n++;
        tally.set(key, e);
      }
      const rgb = [...tally.values()].sort((a, b) => b.n - a.n)[0]?.rgb ?? [200, 210, 220];
      const light = 0.299 * rgb[0]! + 0.587 * rgb[1]! + 0.114 * rgb[2]!;
      document.documentElement.style.setProperty('--club', `rgb(${rgb})`);
      document.documentElement.style.setProperty('--sobre-club', light > 140 ? '#08131c' : '#ffffff');
    };
    img.src = `${import.meta.env.BASE_URL}crests/${clubId}.png`;
  }, [clubId]);
}

const LABELS: [keyof Attrs, string][] = [['ovr', 'Nivel'], ['fitness', 'Físico'], ['confidence', 'Confianza'], ['reputation', 'Reputación'], ['money', 'Plata']];

export function AttrBar({ attrs, delta, unit }: { attrs: Attrs; delta?: Attrs; unit?: string }) {
  return (
    <dl className="grid grid-cols-5 bg-[#131f29] py-2 text-center">
      {LABELS.map(([k, label]) => {
        const d = delta?.[k] ?? 0;
        return (
          <div key={k} className="flex flex-col">
            <dd className="font-marcador text-2xl font-extrabold leading-none">{k === 'money' ? money(attrs[k], unit).replace(' mil', 'k') : attrs[k]}</dd>
            <dt className="order-last text-[11px] text-suave">{label}</dt>
            <span key={`${attrs[k]}`} className={`sube h-4 text-xs font-bold ${d > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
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
      className={`min-h-12 w-full px-4 py-3 font-marcador text-xl font-extrabold transition-transform active:scale-[.98] disabled:opacity-40 ${kind === 'main' ? 'bg-(--club) text-(--sobre-club)' : 'bg-panel'}`}>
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
  const view = <p role="status" className={text ? 'entra fixed inset-x-4 bottom-20 z-10 bg-white p-3 text-center font-semibold text-fondo' : 'sr-only'}>{text}</p>;
  return [view, setText] as const;
}
