import type { Game } from '../engine/career';
import { marks } from '../engine/records';
import type { Career } from '../types';

/** Récords reales contra la mejor de tus carreras (o contra una sola). */
export function Records({ careers, game, title = 'Contra la historia' }: { careers: Career[]; game: Game; title?: string }) {
  const records = game.records ?? [];
  if (!records.length || !careers.length) return null;
  const all = careers.map((c) => ({ c, m: marks(c, game.world) }));
  return (
    <section aria-label="Récords históricos">
      <h2 className="mb-1 font-marcador text-2xl font-extrabold">{title}</h2>
      <ul className="space-y-1">
        {records.map((r) => {
          const best = [...all].sort((a, b) => b.m[r.id]! - a.m[r.id]!)[0];
          const mine = best?.m[r.id] ?? 0;
          const beat = mine > r.value;
          return (
            <li key={r.id} className={`p-2 ${beat ? 'bg-amber-300 text-fondo' : 'bg-panel'}`}>
              <p className="flex justify-between gap-2 text-sm font-semibold"><span>{r.label}</span><span className="shrink-0 font-marcador text-lg">{mine} / {r.value}</span></p>
              <div className="h-1.5 bg-black/30"><div className="h-full bg-(--club)" style={{ width: `${Math.min(100, (mine / r.value) * 100)}%` }} /></div>
              <p className="text-xs opacity-75">
                {beat ? '¡Récord batido! Antes: ' : ''}{r.holder} · <a className="underline" href={r.source} target="_blank" rel="noreferrer">{r.asOf.startsWith('según') ? r.asOf : `al ${r.asOf}`}</a>
                {careers.length > 1 && mine > 0 ? ` · Tu mejor: ${best!.c.player.surname}` : ''}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
