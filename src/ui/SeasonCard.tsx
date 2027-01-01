import type { RecordDef } from '../engine/records';
import type { Career, Season } from '../types';
import { money } from './bits';
import { mainStats, num } from './labels';
import { Grid } from './Stats';

const ordinal = (n: number) => `${n}º`;

/** Cómo te fue: primero la nota, después tus números, el equipo, y al final las noticias. */
export function SeasonCard({ career: c, season: s, previous, name, records }: { career: Career; season: Season; previous: Season | undefined; name: string | undefined; records: RecordDef[] }) {
  const nba = c.player.sport === 'nba';
  const unit = nba ? 'US$' : '€';
  const diff = previous?.value !== undefined && s.value !== undefined ? s.value - previous.value : 0;
  const won = [...s.titles, ...s.awards];
  return (
    <article className="space-y-3 rounded-3xl bg-panel p-4">
      <header className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-xl leading-tight">Temporada a los {s.age}</h3>
          <p className="text-sm text-suave">{name} · {s.role}</p>
        </div>
        {s.rating !== undefined && (
          <p className={`rounded-2xl px-3 py-1 text-center text-fondo ${s.rating >= 7.5 ? 'bg-lima' : s.rating >= 6.5 ? 'bg-amber-300' : 'bg-rose-400'}`}>
            <b className="block text-3xl font-black leading-none">{num(s.rating)}</b><span className="text-[11px]">Valoración</span>
          </p>
        )}
      </header>

      <Grid cells={mainStats(c, [s])} columns={nba || c.player.position === 'GK' ? 3 : 4} />

      {s.value !== undefined && (
        <p className="flex justify-between rounded-2xl bg-fondo px-3 py-2 text-sm"><span>Valor de mercado</span>
          <span><b>{money(s.value, unit)}</b>{diff !== 0 && <b className={diff > 0 ? 'text-lima' : 'text-rose-400'}> {diff > 0 ? '▲' : '▼'} {money(Math.abs(diff), unit)}</b>}</span></p>
      )}

      <section>
        <h4 className="text-sm font-extrabold text-suave">Tu equipo</h4>
        <p className="text-sm">{ordinal(s.leaguePosition)} en {nba ? 'la conferencia' : s.leagueName ?? 'la liga'}
          {s.wins !== undefined && ` · ${s.wins}-${82 - s.wins} · racha de ${s.streak}`}{s.move && <b className="text-amber-300"> · {s.move === 'ascenso' ? '¡Ascendieron!' : 'Descendieron'}</b>}</p>
        {s.run && (
          <ul className="mt-1 space-y-1">
            {s.run.map((r) => (
              <li key={r.stage} className="flex items-center gap-2 rounded-xl bg-fondo px-3 py-1.5 text-sm">
                <span className="min-w-0 flex-1"><b className="block leading-tight">{r.stage}</b>{r.rival && <span className="block truncate text-xs text-suave">vs {r.rival}</span>}</span>
                <b className={r.won ? 'text-lima' : 'text-rose-400'}>{r.mine}-{r.theirs}</b>
              </li>
            ))}
            {!s.run.some((r) => !r.stage.startsWith('Copa')) && <li className="px-1 text-sm text-suave">No entraron a los playoffs.</li>}
          </ul>
        )}
      </section>

      {won.length > 0 && <p className="text-sm font-extrabold text-lima">Ganaste: {won.join(', ')}</p>}
      {records.map((r) => <p key={r.id} className="rounded-xl bg-amber-300 px-3 py-1 text-sm font-semibold text-fondo">¡Récord batido! {r.label}. Era de {r.holder}.</p>)}
      {s.notes?.map((n) => <p key={n} className="text-sm text-amber-300">{n}</p>)}
      {!!s.news?.length && (
        <section>
          <h4 className="text-sm font-extrabold text-suave">Noticias</h4>
          {s.news.map((n) => <p key={n} className="mt-1 border-l-4 border-white/20 pl-2 text-sm text-suave">{n}</p>)}
        </section>
      )}
      {s.steals !== undefined && s.stats && <p className="text-xs text-suave">Tiro: {num(s.stats.fg!)}% de campo y {num(s.stats.tp!)}% de triples. Dobles-dobles: {s.stats.dd}.</p>}
    </article>
  );
}
