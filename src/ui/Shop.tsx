import { items } from '../engine/shop';
import type { Career } from '../types';
import { money } from './bits';

export function Shop({ career: c, onBuy }: { career: Career; onBuy: (id: string) => void }) {
  const nba = c.player.sport === 'nba';
  const unit = nba ? 'US$' : '€';
  const list = items(c.player.sport ?? 'football');
  return (
    <div className="space-y-3">
      <p className="px-1 text-sm">Tenés <b className="text-lima">{money(c.attrs.money, unit)}</b></p>
      {(['staff', 'compra'] as const).map((kind) => (
        <section key={kind} className="space-y-2">
          <h2 className="text-lg">{kind === 'staff' ? 'Tu equipo personal' : 'Darte un gusto'}</h2>
          {kind === 'staff' && <p className="text-sm text-suave">Se paga al terminar cada temporada. Podés echarlos cuando quieras.</p>}
          {list.filter((x) => x.kind === kind).map((x) => {
            const has = (kind === 'staff' ? c.shop?.staff : c.shop?.owned)?.includes(x.id) ?? false;
            const poor = !has && c.attrs.money < x.price;
            return (
              <div key={x.id} className="flex items-center gap-3 rounded-2xl bg-panel p-3">
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold leading-tight">{x.name}</p>
                  <p className="text-xs text-suave">{x.desc}</p>
                  <p className="text-xs">{money(x.price, unit)}{kind === 'staff' ? ' por temporada' : ''}</p>
                </div>
                <button type="button" disabled={poor || (has && kind === 'compra')} onClick={() => onBuy(x.id)}
                  className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-extrabold disabled:opacity-40 ${has ? 'border-2 border-lima text-lima' : 'bg-lima text-fondo'}`}>
                  {has ? (kind === 'staff' ? 'Echar' : 'Tuyo') : kind === 'staff' ? 'Contratar' : 'Comprar'}
                </button>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
