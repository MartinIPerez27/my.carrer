import { broken } from '../engine/records';
import { useEffect, useRef, useState } from 'react';
import type { Game } from '../engine/career';
import { ambition, clubsNow } from '../engine/clubs';
import { leagueNow, tier } from '../engine/franchises';
import { spotOf } from '../engine/styles';
import { leagueOf } from '../engine/world';
import type { Career, Season } from '../types';
import { AttrBar, Button, Crest } from './bits';
import { num } from './labels';
import { Outcome } from './Outcome';
import { SeasonCard } from './SeasonCard';
import { Shop } from './Shop';
import { CareerPanel, CareerTotals } from './Stats';
import { Trophy } from './Trophy';

const KIND = {
  football: { cantera: 'Inferiores', evento: 'Mitad de temporada', invierno: 'Mercado de mitad de año', verano: 'Mercado de pases' },
  nba: { cantera: 'Draft', evento: 'Mitad de temporada', invierno: 'Cierre del mercado', verano: 'Receso' },
};

export function CareerScreen({ game, career: c, onChoose, onBuy }: { game: Game; career: Career; onChoose: (i: number) => void; onBuy: (id: string) => void }) {
  const { world } = game;
  const club = (id: number) => world.clubs.find((k) => k.id === id);
  const mine = club(c.clubId);
  const nba = c.player.sport === 'nba';
  // Primero se muestra qué pasó; recién después la decisión que sigue.
  const key = `${c.rng}:${c.history.length}:${c.pending?.id}`;
  const [seen, setSeen] = useState(key);
  const changed = seen !== key && c.last !== null;
  const played = c.history.slice(c.last?.seasons ?? c.history.length);
  // Solo se frena en una pantalla aparte cuando hubo temporada que contar; si no, va arriba de la decisión.
  const showResult = changed && played.length > 0;
  const league = mine && world.leagues.find((l) => l.id === leagueOf(c, mine));
  const d = c.pending!;
  const unit = nba ? 'US$' : '€';
  const [panel, setPanel] = useState<'carrera' | 'tienda'>();
  // Un festejo por cada cosa ganada, de a una.
  const trophies = showResult ? played.flatMap((s) => [...s.titles, ...s.awards].map((name) => ({ name, s }))) : [];
  const [shown, setShown] = useState({ key, n: 0 });
  const n = shown.key === key ? shown.n : 0;
  const trophy = trophies[n];

  return (
    <div>
      <header className="ficha mx-3 mt-3 flex items-center gap-3 rounded-3xl p-4">
        <Crest club={mine} size={52} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl leading-tight">{c.player.name} {c.player.surname}</h1>
          <p className="truncate text-sm">{mine ? `${mine.name}${c.ownerId !== null ? ' (a préstamo)' : ''}` : 'Sin club todavía'}</p>
          <p className="text-xs text-claro/70">{c.age} años · {spotOf(c.player)?.id ?? c.player.position}{mine && ` · ${league?.name} · ${nba ? tier(leagueNow(c, world).clubs.find((k) => k.id === mine.id)!.strength) : ambition(c, clubsNow(c, world), clubsNow(c, world).clubs.find((k) => k.id === mine.id)!)}`}</p>
        </div>
        <b className="text-4xl font-black text-claro/40">{c.player.number}</b>
      </header>
      <div className="px-3 py-2"><AttrBar attrs={c.attrs} delta={changed ? c.last!.delta : undefined} unit={nba ? 'US$' : '€'} /></div>
      <Trajectory game={game} history={c.history} />
      {trophy && <Trophy key={n} name={trophy.name} league={trophy.s.leagueName} age={trophy.s.age} onClose={() => setShown({ key, n: n + 1 })} />}
      <div className="space-y-2 px-3 pt-2">
        {!showResult && c.history.length > 0 && <CareerTotals career={c} />}
        <div className="flex gap-2">
          {([['carrera', 'Mi carrera'], ['tienda', 'Tienda']] as const).map(([id, label]) => (
            <button key={id} type="button" aria-expanded={panel === id} onClick={() => setPanel(panel === id ? undefined : id)}
              className={`min-h-11 flex-1 rounded-full text-sm font-extrabold ${panel === id ? 'bg-lima text-fondo' : 'bg-panel'}`}>{panel === id ? 'Volver' : label}</button>
          ))}
        </div>
      </div>

      {panel ? (
        <section className="entra mt-3 px-3 pb-3">{panel === 'tienda' ? <Shop career={c} onBuy={onBuy} /> : <CareerPanel career={c} game={game} />}</section>
      ) : showResult ? (
        <section className="entra mt-3 space-y-3 px-3">
          <Outcome last={c.last!} unit={unit} />
          {played.map((x) => <SeasonCard key={x.year} career={c} season={x} previous={c.history[c.history.indexOf(x) - 1]} name={club(x.clubId)?.name}
            records={broken(c, x, world, game.records ?? [])} />)}
          <Button onClick={() => setSeen(key)}>Seguir</Button>
        </section>
      ) : (
        <section key={key} className="entra mt-3 space-y-2 px-3 pb-3">
          {changed && <Outcome last={c.last!} unit={unit} />}
          <div className="rounded-3xl bg-panel p-4">
            <p className="text-sm font-semibold text-lima">{KIND[nba ? 'nba' : 'football'][d.kind]}</p>
            <h2 className="text-2xl leading-tight">{d.title}</h2>
            <p className="mt-1 leading-snug text-claro/80">{d.text}</p>
          </div>
          {d.options.map((o, i) => (
            <button key={i} type="button" onClick={() => { setSeen(key); onChoose(i); }}
              className="flex min-h-16 w-full items-center gap-3 rounded-2xl bg-claro px-4 py-3 text-left text-fondo transition-transform active:scale-[.98]">
              {o.effect.clubId !== undefined && <Crest club={club(o.effect.clubId)} size={36} />}
              <span>
                <span className="block text-lg font-extrabold leading-tight">{o.label}</span>
                <span className="block text-sm text-[#525a7a]">{o.hint}</span>
              </span>
            </button>
          ))}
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
        <li key={s.year} className="flex w-16 shrink-0 flex-col items-center rounded-2xl bg-panel py-2">
          <Crest club={game.world.clubs.find((k) => k.id === s.clubId)} size={30} />
          <b className="text-base font-extrabold leading-tight">{s.age}</b>
          <span className="text-[10px]">{s.rating !== undefined ? num(s.rating) : `${s.matches} PJ`}{s.titles.length ? ' ★' : ''}</span>
        </li>
      ))}
    </ol>
  );
}
