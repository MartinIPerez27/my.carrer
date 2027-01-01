import { Play, Settings, Shirt, Trophy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { buy, choose, newCareer } from '../engine/career';
import { summarize } from '../engine/summary';
import { backup, loadHall, loadSave, loadSound, restore, write, type Games } from '../storage';
import type { Career } from '../types';
import { Button, useToast } from './bits';
import { CareerScreen } from './Career';
import { Create } from './Create';
import { Records } from './Records';
import { Summary } from './Summary';

type Tab = 'nueva' | 'carrera' | 'salon' | 'ajustes';
const TABS = [['nueva', 'Nueva', Shirt], ['carrera', 'Carrera', Play], ['salon', 'Salón', Trophy], ['ajustes', 'Ajustes', Settings]] as const;

/** Silbato corto con Web Audio. */
function beep() {
  const ctx = new AudioContext();
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.frequency.value = 880;
  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.12);
  osc.onended = () => void ctx.close();
}

export function App({ games }: { games: Games }) {
  const [career, setCareer] = useState<Career | null>(() => loadSave(games));
  const [hall, setHall] = useState<Career[]>(() => loadHall(games));
  const [sound, setSound] = useState(loadSound);
  const [tab, setTab] = useState<Tab>(career ? 'carrera' : 'nueva');
  const [open, setOpen] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [toast, say] = useToast();
  const gameOf = (c: Career) => games[c.player.sport ?? 'football'];
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => { window.scrollTo(0, 0); }, [tab, open]);

  const keep = (c: Career) => {
    setCareer(c);
    if (!write('save', c)) say('No pude guardar la partida en este navegador');
  };
  const saved = !!career && hall.some((h) => JSON.stringify(h) === JSON.stringify(career));
  const toHall = () => {
    const next = [career!, ...hall];
    if (write('hall', next)) setHall(next);
    else say('No pude guardar: no hay espacio');
  };

  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([backup(games)], { type: 'application/json' }));
    a.download = 'gambeta-respaldo.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const upload = async (f: File | undefined) => {
    if (!f) return;
    if (!restore(await f.text(), games)) return say('Ese archivo no es un respaldo válido');
    setCareer(loadSave(games));
    setHall(loadHall(games));
    say('Respaldo restaurado');
  };

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-24 pt-[env(safe-area-inset-top)]">
      <main>
        {tab === 'nueva' && (
          <>
            {career && !career.retired && (
              <p className="m-4 mb-0 rounded-2xl bg-amber-300 p-3 text-sm font-semibold text-fondo">Tenés una carrera en curso. Si arrancás otra, se borra.</p>
            )}
            <Create onStart={(p) => {
              keep(newCareer(games[p.sport ?? 'football'], p, crypto.getRandomValues(new Int32Array(1))[0]!));
              setTab('carrera');
            }} />
          </>
        )}

        {tab === 'carrera' && (!career ? (
          <div className="space-y-3 p-4"><p>No tenés ninguna carrera empezada.</p><Button onClick={() => setTab('nueva')}>Crear jugador</Button></div>
        ) : career.retired ? (
          <Summary career={career} game={gameOf(career)} saved={saved} onSave={toHall} />
        ) : (
          <CareerScreen game={gameOf(career)} career={career} onChoose={(i) => { if (sound) beep(); keep(choose(gameOf(career), career, i)); }} onBuy={(id) => keep(buy(career, id))} />
        ))}

        {tab === 'salon' && (open !== null && hall[open] ? (
          <>
            <div className="p-3 pb-0"><Button kind="ghost" onClick={() => setOpen(null)}>Volver al Salón</Button></div>
            <Summary career={hall[open]} game={gameOf(hall[open])} saved />
          </>
        ) : (
          <div className="space-y-2 p-4">
            <h1 className="text-3xl">Salón de la Fama</h1>
            {!hall.length && <p className="text-suave">Todavía no hay nadie. Terminá una carrera y guardala.</p>}
            {hall.map((h, i) => {
              const r = summarize(h, gameOf(h).world);
              return (
                <button key={i} type="button" onClick={() => setOpen(i)} className="block w-full rounded-2xl bg-panel p-4 text-left">
                  <span className="block text-xl font-extrabold">{h.player.name} {h.player.surname}</span>
                  <span className="text-sm text-suave">{r.legacy} · nivel {r.peak} · {r.titles.length} títulos</span>
                </button>
              );
            })}
            {(['football', 'nba'] as const).map((sport) => (
              <Records key={sport} game={games[sport]} title={sport === 'nba' ? 'Récords NBA' : 'Récords de fútbol'}
                careers={(career ? [career, ...hall] : hall).filter((c) => (c.player.sport ?? 'football') === sport)} />
            ))}
          </div>
        ))}

        {tab === 'ajustes' && (
          <div className="space-y-3 p-4">
            <h1 className="text-3xl">Ajustes</h1>
            <label className="flex min-h-12 items-center justify-between rounded-2xl bg-panel px-4">
              Sonido
              <input type="checkbox" className="size-6 accent-lima" checked={sound} onChange={(e) => { setSound(e.target.checked); write('sound', e.target.checked); }} />
            </label>
            <Button onClick={download}>Exportar respaldo</Button>
            <Button kind="ghost" onClick={() => setConfirm(true)}>Importar respaldo</Button>
            {confirm && (
              <div className="rounded-3xl bg-amber-300 p-3 text-fondo">
                <p className="mb-2 text-sm font-semibold">Importar reemplaza tu partida y el Salón actuales.</p>
                <Button onClick={() => { setConfirm(false); file.current?.click(); }}>Elegir archivo</Button>
              </div>
            )}
            <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ''; }} />
          </div>
        )}
      </main>
      {toast}
      <nav className="fixed inset-x-0 bottom-0 mx-auto grid max-w-md grid-cols-4 border-t border-white/10 bg-fondo pb-[env(safe-area-inset-bottom)]">
        {TABS.map(([id, label, Icon]) => (
          <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => { setTab(id); setOpen(null); setConfirm(false); }}
            className={`flex min-h-14 flex-col items-center justify-center gap-1 text-xs ${tab === id ? 'text-lima' : 'text-suave'}`}>
            <Icon size={22} aria-hidden />{label}
          </button>
        ))}
      </nav>
    </div>
  );
}
