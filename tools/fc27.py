#!/usr/bin/env python3
"""Baja el catálogo masculino de EA FC 27 desde las páginas públicas de ratings.

Genera public/data/fc27.json:
  leagues: [[id, nombre]]
  clubs:   [[id, nombre, idLiga, urlEscudo]]
  players: [[nombre, media, puesto, añoNacimiento, país, idClub]]
"""
import json, re, sys, time, unicodedata, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = "https://www.ea.com/games/ea-sports-fc/ratings/leagues-ratings/"
OUT = Path(__file__).resolve().parent.parent / "public/data/fc27.json"

# EA se come los acentos en algunos nombres.
FIX = {"FC Jurez": "FC Juárez", "Club Len": "Club León", "Atltico de SL": "Atlético de San Luis", "Quertaro FC": "Querétaro FC"}

def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-") or "x"

def props(url):
    for intento in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            html = urllib.request.urlopen(req, timeout=60).read().decode()
            m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
            return json.loads(m.group(1))["props"]["pageProps"]
        except Exception:
            if intento == 3:
                raise
            time.sleep(2 ** intento)

def league(g):
    # El slug de algunas ligas no sale del nombre; el id alcanza si el slug coincide.
    for s in (slug(g["label"]), slug(g["label"].split(" McDonald")[0] + " mcdonald s")):
        try:
            base = f"{ROOT}{s}/{g['id']}"
            first = props(base)["ratingsEntries"]
            break
        except Exception:
            first = None
    if not first:
        # La página de algunas ligas (Ligue 1) da 404: se arma equipo por equipo.
        items = []
        for t in g.get("teams", []):
            url = f"{ROOT.replace('leagues-ratings', 'teams-ratings')}{slug(t['label'])}/{t['id']}"
            items += props(url)["ratingsEntries"]["items"]
        return g, items or None
    items, total, page = first["items"], first["totalItems"], 2
    while len(items) < total:
        more = props(f"{base}?page={page}")["ratingsEntries"]["items"]
        if not more:
            break
        items += more
        page += 1
    return g, items

def main():
    groups = props(ROOT + "liga-do-brasil/2267")["ratingsFilters"]["teamGroups"]
    men = [g for g in groups if g["gender"]["id"] == 0]
    leagues, clubs, players, failed = [], {}, {}, []
    with ThreadPoolExecutor(4) as pool:
        for g, items in pool.map(league, men):
            if items is None:
                failed.append(g["label"])
                continue
            lid = int(g["id"])
            leagues.append([lid, g["label"]])
            for p in items:
                t = p.get("team")
                if not t:
                    continue
                clubs[t["id"]] = [t["id"], FIX.get(t["label"], t["label"]), lid, t.get("imageUrl") or ""]
                name = p.get("commonName") or f"{p['firstName']} {p['lastName']}".strip()
                year = int(p["birthdate"].split()[0].split("/")[-1])
                players[p["id"]] = [name, p["overallRating"], p["position"]["shortLabel"], year,
                                    p["nationality"]["label"], t["id"]]
            print(g["label"], len(items), file=sys.stderr)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({
        "leagues": sorted(leagues),
        "clubs": sorted(clubs.values()),
        "players": sorted(players.values(), key=lambda x: (-x[1], x[0])),
    }, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"ligas {len(leagues)} clubes {len(clubs)} jugadores {len(players)} fallaron {failed}")

main()
