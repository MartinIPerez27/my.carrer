# Gambeta

Carrera de futbolista o de jugador de la NBA por decisiones, hasta el retiro. Funciona sin conexión.

## Correrlo en tu compu

Necesitás Node 22.

```bash
npm install
npm run dev
```

`npm test` simula cientos de carreras y revisa el balance. `npm run build` genera `dist/`.

## Publicarlo en GitHub Pages

1. En el repo: **Settings → General → Default branch**, elegí `main`.
2. **Settings → Pages → Source**: **GitHub Actions**.
3. **Actions → Publicar en GitHub Pages → Run workflow**. Después se publica solo con cada cambio en `main`.

Si el repo cambia de nombre, el workflow ajusta la ruta solo. Para otro hosting, usá `BASE_PATH=/ npm run build`.

## Datos

Los clubes, jugadores y escudos salen de las páginas de ratings de EA SPORTS FC 27. Las ligas que EA no trae (Brasileirão, Série B, Primera Nacional y Liga de Expansión MX, temporada 2026) usan la lista y los escudos de ESPN, con el nivel de cada club estimado en `tools/extra.py`. Las marcas son de sus dueños; este es un proyecto personal, sin relación con EA ni con los clubes.

Las franquicias, eventos y récords de la NBA están en `tools/nba.py`, y los logos vienen de DINASTIA-NBA. El nivel inicial de cada franquicia es una estimación; después cambia con el Draft, la edad del plantel y el mercado.

La Copa MX está incluida aunque en la realidad no se juega desde la edición 2019-20.

Los récords salen de Wikipedia, verificados el 31/12/2026 (`tools/records.py`, con la fuente de cada uno).

```bash
npm run datos                # vuelve a bajar el catálogo y regenera los eventos
python3 tools/escudos.py     # escudos (necesita Pillow)
```

La fuente Big Shoulders Display usa licencia OFL (`public/fonts/OFL-BigShoulders.txt`).
