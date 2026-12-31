import { broken, type RecordDef } from '../engine/records';
import { useEffect, useRef, useState } from 'react';
import type { Game } from '../engine/career';
import { ambition, clubsNow } from '../engine/clubs';
import { leagueNow, tier } from '../engine/franchises';
import { leagueOf } from '../engine/world';
import type { Career, Season } from '../types';
import { AttrBar, Button, Crest, useClubColor } from './bits';

const KIND = {
  football: { cantera: 'Inferiores', evento: 'Mitad de temporada', invierno: 'Mercado de mitad de año', verano: 'Mercado de pases' },
  nba: { cantera: 'Draft', evento: 'Mitad de temporada', invierno: 'Cierre del mercado', verano: 'Receso' },
};

export function CareerScreen({ game, career: c, onChoose }: { game: Game; career: Career; onChoose: (i: number) => void }) {
  const { world } = game;
  const club = (id: number) => world.clubs.find((k) => k.id === id);
  const mine = club(c.clubId);
  const nba = c.player.sport === 'nba';
  useClubColor(c.clubId);
  // Primero se muestra qué pasó; recién después la decisión que sigue.
  const key = `${c.rng}:${c.history.length}:${c.pending?.id}`;
  const [seen, setSeen] = useState(key);
  const changed = seen !== key && c.last !== null;
  const played = c.history.slice(c.last?.seasons ?? c.history.length);
  // Solo se frena en una pantalla aparte cuando hubo temporada que contar; si no, va arriba de la decisión.
  const showResult = changed && played.length > 0;
  const league = mine && world.leagues.find((l) => l.id === leagueOf(c, mine));
  const d = c.pending!;

  return (
    <div>
      <div className="flex items-stretch font-marcador text-2xl font-extrabold">
        <div className="flex items-center gap-2 bg-white px-3 py-2 text-fondo"><Crest club={mine} size={30} />{c.player.number}</div>
        <div className="flex min-w-0 flex-1 items-center bg-(--club) px-3 text-(--sobre-club)"><span className="truncate">{c.player.surname.toUpperCase()}</span></div>
        <div className="flex items-center bg-[#1b2a36] px-3">{c.age} años</div>
      </div>
      <AttrBar attrs={c.attrs} delta={changed ? c.last!.delta : undefined} unit={nba ? 'US$' : '€'} />
      <p className="px-3 py-2 text-sm text-suave">{mine ? `${mine.name}${c.ownerId !== null ? ' (a préstamo)' : ''} · ${league?.name} · ${nba ? tier(leagueNow(c, world).clubs.find((k) => k.id === mine.id)!.strength) : ambition(c, clubsNow(c, world), clubsNow(c, world).clubs.find((k) => k.id === mine.id)!)}` : 'Sin club todavía'}</p>
      <Trajectory game={game} history={c.history} />

      {showResult ? (
        <section className="entra mt-3 space-y-3 px-3">
          <h2 className="border-l-8 border-(--club) bg-white px-3 py-2 font-marcador text-3xl font-black leading-none text-fondo">{c.last!.choice}</h2>
          {played.map((s) => <SeasonLine key={s.year} s={s} gk={c.player.position === 'GK'} name={club(s.clubId)?.name}
            records={broken(c, s, world, game.records ?? [])} />)}
          <Button onClick={() => setSeen(key)}>Seguir</Button>
        </section>
      ) : (
        <section key={key} className="entra mt-3 px-3 pb-3">
          {changed && <p className="mb-3 bg-panel p-2 text-sm">Elegiste: <b>{c.last!.choice}</b></p>}
          <p className="text-sm font-semibold text-(--club)">{KIND[nba ? 'nba' : 'football'][d.kind]}</p>
          <h2 className="border-l-8 border-(--club) bg-white px-3 py-2 font-marcador text-3xl font-black leading-none text-fondo">{d.title}</h2>
          <p className="bg-black/40 p-3 leading-snug">{d.text}</p>
          <div className="mt-2 space-y-2">
            {d.options.map((o, i) => (
              <button key={i} type="button" onClick={() => { setSeen(key); onChoose(i); }}
                className="flex w-full items-center gap-3 border-l-4 border-(--club) bg-panel p-3 text-left transition-transform active:scale-[.98]">
                {o.effect.clubId !== undefined && <Crest club={club(o.effect.clubId)} />}
                <span>
                  <span className="block font-marcador text-xl font-extrabold leading-tight">{o.label}</span>
                  <span className="block text-sm text-suave">{o.hint}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Trajectory({ game, history }: { game: Game; history: Season[] }) {
  const strip = useRef<HTMLOListElement>(null);
  useEffect(() => { strip.current?.scrollTo(strip.current.scrollWidth, 0); }, [history.length]);
  if (!history.length) return null;
  return (
    <ol ref={strip} aria-label="Tu trayectoria" className="flex gap-2 overflow-x-auto px-3 py-1">
      {history.map((s) => (
        <li key={s.year} className="flex w-16 shrink-0 flex-col items-center rounded-md border-2 border-white bg-linear-to-br from-slate-100 to-slate-300 py-1 text-slate-900">
          <Crest club={game.world.clubs.find((k) => k.id === s.clubId)} size={30} />
          <b className="font-marcador text-base leading-tight">{s.age}</b>
          <span className="text-[10px]">{s.titles.length ? '★'.repeat(Math.min(3, s.titles.length)) : `${s.matches} PJ`}</span>
        </li>
      ))}
    </ol>
  );
}

const per = (total: number, games: number) => (total / Math.max(1, games)).toFixed(1).replace('.', ',');

function SeasonLine({ s, gk, name, records }: { s: Season; gk: boolean; name: string | undefined; records: RecordDef[] }) {
  return (
    <article className="bg-panel p-3">
      <h3 className="font-marcador text-xl font-extrabold">Temporada a los {s.age}: {name}</h3>
      <p className="text-sm">{s.matches} partidos, {s.rebounds !== undefined ? `${per(s.goals, s.matches)} puntos, ${per(s.rebounds, s.matches)} rebotes y ${per(s.assists, s.matches)} asistencias por partido` : gk ? `${s.cleanSheets} vallas invictas` : `${s.goals} goles y ${s.assists} asistencias`}. {s.role}. Puesto {s.leaguePosition} en {s.rebounds !== undefined ? 'la conferencia' : 'la liga'}.</p>
      {s.wins !== undefined && <p className="text-sm">Vos: {per(s.steals!, s.matches)} robos y {per(s.blocks!, s.matches)} tapones por partido. El equipo: {s.wins}-{82 - s.wins}, con una racha de {s.streak} triunfos.</p>}
      {s.news?.map((n) => <p key={n} className="mt-1 border-l-4 border-(--club) pl-2 text-sm text-suave">{n}</p>)}
      {records.map((r) => <p key={r.id} className="bg-amber-300 px-2 py-1 text-sm font-semibold text-fondo">¡Récord batido! {r.label}. Era de {r.holder}.</p>)}
      {s.move && <p className="text-sm font-bold text-amber-300">{s.move === 'ascenso' ? 'Ascendiste' : 'Descendiste'}</p>}
      {[...s.titles, ...s.awards].length > 0 && <p className="text-sm font-bold text-emerald-300">Ganaste: {[...s.titles, ...s.awards].join(', ')}</p>}
    </article>
  );
}
