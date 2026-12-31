import { useState, type ReactNode } from 'react';
import type { Archetype, PlayerInput, Position, Rhythm, Sport } from '../types';
import { Button } from './bits';

const NATIONS: [string, string][] = [['Argentina', 'Argentina'], ['Brazil', 'Brasil'], ['Uruguay', 'Uruguay'], ['Colombia', 'Colombia'], ['Chile', 'Chile'], ['Paraguay', 'Paraguay'], ['Peru', 'Perú'], ['Ecuador', 'Ecuador'], ['Mexico', 'México'], ['Spain', 'España'], ['England', 'Inglaterra'], ['Italy', 'Italia'], ['Germany', 'Alemania'], ['France', 'Francia'], ['Portugal', 'Portugal']];
const POSITIONS: [Position, string][] = [['GK', 'Arquero'], ['DEF', 'Defensor'], ['MID', 'Volante'], ['FWD', 'Delantero']];
const ARCHETYPES: [Archetype, string][] = [['goleador', 'Goleador'], ['creador', 'Creador'], ['todoterreno', 'Todoterreno']];
const NBA_POSITIONS: [Position, string][] = [['PG', 'Base'], ['SG', 'Escolta'], ['SF', 'Alero'], ['PF', 'A-Pívot'], ['C', 'Pívot']];
const NBA_ARCHETYPES: [Archetype, string][] = [['goleador', 'Anotador'], ['creador', 'Organizador'], ['todoterreno', 'Defensor']];
const SPORTS: [Sport, string][] = [['football', 'Fútbol'], ['nba', 'NBA']];
const RHYTHMS: [Rhythm, string][] = [['intensa', 'Intensa'], ['normal', 'Normal'], ['expres', 'Exprés']];
const HELP: Record<Rhythm, string> = { intensa: 'Decidís todas las temporadas.', normal: 'Decidís una temporada de cada dos.', expres: 'Decidís una temporada de cada tres.' };

const field = 'mt-1 w-full bg-panel p-3 text-base';

function Chips<T extends string>({ label, list, value, set }: { label: string; list: [T, string][]; value: T; set: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm text-suave">{label}</legend>
      <div className="flex gap-1">
        {list.map(([v, text]) => (
          <button key={v} type="button" aria-pressed={v === value} onClick={() => set(v)}
            className={`min-h-11 flex-1 px-1 font-marcador text-lg font-bold ${v === value ? 'bg-(--club) text-(--sobre-club)' : 'bg-panel'}`}>{text}</button>
        ))}
      </div>
    </fieldset>
  );
}

const Label = ({ text, children }: { text: string; children: ReactNode }) => <label className="block text-sm text-suave">{text}{children}</label>;

export function Create({ onStart }: { onStart: (p: PlayerInput) => void }) {
  const [p, setP] = useState<PlayerInput>({ sport: 'football', name: '', surname: '', nation: 'Argentina', number: 10, position: 'FWD', archetype: 'goleador', rhythm: 'intensa' });
  const set = <K extends keyof PlayerInput>(k: K, v: PlayerInput[K]) => setP((old) => ({ ...old, [k]: v }));
  const nba = p.sport === 'nba';
  const setSport = (sport: Sport) => setP((old) => ({ ...old, sport, position: sport === 'nba' ? 'SG' : 'FWD' }));
  return (
    <form className="entra space-y-4 p-4" onSubmit={(e) => e.preventDefault()}>
      <h1 className="font-marcador text-4xl font-black">Nueva carrera</h1>
      <Chips label="Deporte" list={SPORTS} value={p.sport!} set={setSport} />
      <div className="grid grid-cols-2 gap-2">
        <Label text="Nombre"><input className={field} maxLength={20} autoComplete="off" value={p.name} onChange={(e) => set('name', e.target.value)} /></Label>
        <Label text="Apellido"><input className={field} maxLength={20} autoComplete="off" value={p.surname} onChange={(e) => set('surname', e.target.value)} /></Label>
        <Label text="Nacionalidad">
          <select className={field} value={p.nation} onChange={(e) => set('nation', e.target.value)}>
            {(nba ? [...NATIONS, ['United States', 'Estados Unidos'] as [string, string]] : NATIONS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </Label>
        <Label text="Dorsal"><input className={field} type="number" inputMode="numeric" min={1} max={99} value={p.number || ''} onChange={(e) => set('number', Math.min(99, Math.max(0, Math.trunc(+e.target.value))))} /></Label>
      </div>
      <Chips label="Puesto" list={nba ? NBA_POSITIONS : POSITIONS} value={p.position} set={(v) => set('position', v)} />
      <Chips label="Estilo" list={nba ? NBA_ARCHETYPES : ARCHETYPES} value={p.archetype} set={(v) => set('archetype', v)} />
      <Chips label="Ritmo" list={RHYTHMS} value={p.rhythm} set={(v) => set('rhythm', v)} />
      <p className="text-sm text-suave">{HELP[p.rhythm]}</p>
      <Button disabled={!p.name.trim() || !p.surname.trim() || !p.number} onClick={() => onStart({ ...p, name: p.name.trim(), surname: p.surname.trim() })}>
        {nba ? 'Entrar al Draft' : 'Arrancar a los 16'}
      </Button>
    </form>
  );
}
