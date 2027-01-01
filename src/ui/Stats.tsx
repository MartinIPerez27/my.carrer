import type { Game } from '../engine/career';
import type { Career } from '../types';
import { Crest, money } from './bits';
import { avgRating, extraStats, mainStats, num, per, type Cell } from './labels';
import { Records } from './Records';

export function Grid({ cells, columns = 3 }: { cells: Cell[]; columns?: 3 | 4 }) {
  return (
    <dl className={`grid gap-1.5 text-center ${columns === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
      {cells.map(([label, value]) => (
        <div key={label} className="flex flex-col-reverse rounded-2xl bg-fondo py-2">
          <dt className="text-[11px] text-suave">{label}</dt>
          <dd className="text-xl font-extrabold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const value = (c: Career) => {
  const [before, last] = [c.history.at(-2)?.value, c.history.at(-1)?.value];
  return { last, diff: before !== undefined && last !== undefined ? last - before : 0 };
};

/** Lo que llevás hecho, siempre a la vista. */
export function CareerTotals({ career: c }: { career: Career }) {
  const h = c.history;
  const unit = c.player.sport === 'nba' ? 'US$' : '€';
  const v = value(c);
  const titles = h.reduce((n, s) => n + s.titles.length, 0);
  return (
    <section aria-label="Tu carrera" className="space-y-2 rounded-3xl bg-panel p-3">
      <h2 className="text-base">Tu carrera{c.player.sport === 'nba' ? <span className="font-normal text-suave"> · por partido</span> : ''}</h2>
      <Grid cells={mainStats(c, h)} columns={c.player.sport === 'nba' ? 3 : 4} />
      <p className="flex justify-between gap-2 px-1 text-sm">
        <span>Valoración <b className="text-lima">{avgRating(h)}</b></span>
        <span>Títulos <b className="text-lima">{titles}</b></span>
        <span>Valor <b className="text-lima">{v.last !== undefined ? money(v.last, unit) : '-'}</b>{v.diff !== 0 && <span className={v.diff > 0 ? 'text-lima' : 'text-rose-400'}> {v.diff > 0 ? '▲' : '▼'}</span>}</span>
      </p>
    </section>
  );
}

/** Carrera completa: detalle, temporada por temporada y récords. */
export function CareerPanel({ career: c, game }: { career: Career; game: Game }) {
  const nba = c.player.sport === 'nba';
  const gk = c.player.position === 'GK';
  const unit = nba ? 'US$' : '€';
  return (
    <div className="space-y-3">
      <section className="space-y-2 rounded-3xl bg-panel p-3">
        <h2 className="text-base">Más números</h2>
        <Grid cells={extraStats(c, c.history)} columns={4} />
      </section>
      {c.history.length > 0 && (
        <section className="rounded-3xl bg-panel p-3">
          <h2 className="mb-2 text-base">Temporada por temporada</h2>
          <table className="w-full text-center text-sm">
            <thead className="text-[11px] text-suave"><tr><th className="text-left">Edad</th><th>Nota</th><th>PJ</th><th>{nba ? 'Pts' : gk ? 'En 0' : 'Gol'}</th><th>{nba ? 'Reb' : gk ? 'Ataj' : 'Asi'}</th>{nba && <th>Asi</th>}<th className="text-right">Valor</th></tr></thead>
            <tbody>
              {[...c.history].reverse().map((s) => (
                <tr key={s.year} className="border-t border-white/10">
                  <td className="flex items-center gap-2 py-1.5"><Crest club={game.world.clubs.find((k) => k.id === s.clubId)} size={26} />{s.age}</td>
                  <td className="font-extrabold text-lima">{s.rating !== undefined ? num(s.rating) : '-'}</td>
                  <td>{s.matches}</td>
                  <td>{nba ? per(s.goals, s.matches) : gk ? s.cleanSheets : s.goals}</td>
                  <td>{nba ? per(s.rebounds ?? 0, s.matches) : gk ? s.stats?.saves ?? '-' : s.assists}</td>
                  {nba && <td>{per(s.assists, s.matches)}</td>}
                  <td className="text-right">{s.value !== undefined ? money(s.value, unit).replace(' mil', 'k') : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      <Records careers={[c]} game={game} title="Récords: cuánto te falta" />
    </div>
  );
}
