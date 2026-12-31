import { count, shareText, summarize } from '../engine/summary';
import type { Game } from '../engine/career';
import type { Career } from '../types';
import { Button, Crest, money, useToast } from './bits';
import { Records } from './Records';

export function Summary({ career: c, game, saved, onSave }: { career: Career; game: Game; saved: boolean; onSave?: () => void }) {
  const { world } = game;
  const nba = c.player.sport === 'nba';
  const r = summarize(c, world);
  const [toast, say] = useToast();
  const list = (l: string[]) => (l.length ? count(l).map(([n, k]) => (k > 1 ? `${n} ×${k}` : n)).join(', ') : 'Ninguno');
  const copy = () => navigator.clipboard.writeText(shareText(c, world)).then(() => say('Resumen copiado'), () => say('No pude copiar'));
  const t = r.totals;
  const gk = c.player.position === 'GK';
  return (
    <div className="entra space-y-3 p-3">
      <header className="border-l-8 border-(--club) bg-white px-3 py-2 text-fondo">
        <h1 className="font-marcador text-4xl font-black leading-none">{c.player.name} {c.player.surname}</h1>
        <p className="font-marcador text-2xl font-bold">{r.legacy}</p>
      </header>
      <dl className="grid grid-cols-4 bg-panel py-3 text-center">
        {[['Nivel máx.', r.peak], ['Partidos', t.matches], gk ? ['Invictas', t.cleanSheets] : [nba ? 'Puntos' : 'Goles', t.goals], ['Plata', money(c.attrs.money, nba ? 'US$' : '€')]].map(([k, v]) => (
          <div key={k} className="flex flex-col-reverse"><dt className="text-[11px] text-suave">{k}</dt><dd className="font-marcador text-2xl font-extrabold">{v}</dd></div>
        ))}
      </dl>
      <ul className="space-y-1">
        {r.stints.map((s, i) => (
          <li key={i} className="flex items-center gap-3 bg-panel p-2">
            <Crest club={world.clubs.find((k) => k.id === s.clubId)} size={36} />
            <span className="flex-1"><b>{r.club(s.clubId)}</b><span className="block text-sm text-suave">De los {s.from} a los {s.to}</span></span>
            <span className="text-right text-sm">{s.matches} PJ<br />{gk ? '' : `${s.goals} ${nba ? 'pts' : 'goles'}`}</span>
          </li>
        ))}
      </ul>
      <p className="bg-panel p-3 text-sm"><b>Títulos:</b> {list(r.titles)}<br /><b>Premios:</b> {list(r.awards)}
        {r.best && <><br /><b>Mejor temporada:</b> a los {r.best.age} en {r.club(r.best.clubId)}</>}</p>
      <Records careers={[c]} game={game} />
      <Button onClick={copy}>Copiar resumen</Button>
      {onSave && <Button kind="ghost" disabled={saved} onClick={onSave}>{saved ? 'Guardada en el Salón' : 'Guardar en el Salón de la Fama'}</Button>}
      {toast}
    </div>
  );
}
