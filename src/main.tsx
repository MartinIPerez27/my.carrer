import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import extra from './data/extra.json';
import football from './data/football.json';
import nba from './data/nba.json';
import footballRecords from './data/records.json';
import { buildNbaWorld } from './engine/nba';
import { buildWorld, type Catalog } from './engine/world';
import './index.css';
import type { EventDef } from './types';
import { App } from './ui/App';

const root = createRoot(document.getElementById('root')!);

fetch(`${import.meta.env.BASE_URL}data/fc27.json`)
  .then((r) => r.json() as Promise<Catalog>)
  .then((catalog) => {
    const games = {
      football: { world: buildWorld(catalog, extra), events: football.events as unknown as EventDef[], records: footballRecords },
      nba: { world: buildNbaWorld(nba), events: nba.events as unknown as EventDef[], records: nba.records },
    };
    root.render(<StrictMode><App games={games} /></StrictMode>);
  })
  .catch(() => root.render(<p className="p-6">No pude cargar los datos. Revisá la conexión y recargá.</p>));
