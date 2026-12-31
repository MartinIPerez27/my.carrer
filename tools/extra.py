#!/usr/bin/env python3
"""Clubes que EA FC 27 no trae: lista y escudos reales de ESPN (temporada 2026).

El nivel de cada club (strength) es una ESTIMACIÓN propia, en la escala de las medias de EA.
Genera src/data/extra.json y agrega los escudos a public/crests/.
"""
import io, json, urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BASE_ID = 1_000_000  # para no chocar con los ids de EA

# liga ESPN: (id propio o de EA, nombre, país, categoría, nivel por defecto)
LIGAS = {
    "bra.1": (2267, "Brasileirão", "Brasil", 1, 70),
    "bra.2": (900002, "Série B", "Brasil", 2, 63),
    "arg.2": (900003, "Primera Nacional", "Argentina", 2, 59),
    "mex.2": (900004, "Liga de Expansión MX", "México", 2, 59),
}
NIVEL = {
    # Brasileirão
    "Flamengo": 79, "Palmeiras": 79, "Cruzeiro": 76, "Botafogo": 74, "Atlético-MG": 74, "São Paulo": 73,
    "Fluminense": 73, "Corinthians": 73, "Internacional": 73, "Grêmio": 73, "Santos": 72, "Vasco da Gama": 72,
    "Red Bull Bragantino": 72, "Athletico-PR": 71, "Mirassol": 70, "Vitória": 68, "Coritiba": 68,
    "Chapecoense": 67, "Remo": 66,
    # Série B
    "Fortaleza": 69, "Ceará": 68, "Sport": 68, "Juventude": 67, "Goiás": 65, "Novorizontino": 65,
    "Atlético Goianiense": 64, "Criciúma": 65, "Cuiabá": 65,
    # Primera Nacional
    "Godoy Cruz Antonio Tomba": 65, "San Martín (San Juan)": 63, "Colón (Santa Fe)": 63, "San Martín (Tucumán)": 63,
    "Deportivo Morón": 61, "Ferro Carril Oeste": 61, "Deportivo Madryn": 61, "Gimnasia y Esgrima (Jujuy)": 61,
    "Quilmes": 60, "Atlanta": 60,
    # Expansión
    "Club Atlético Morelia": 63, "Leones Negros": 62, "Tapatío": 61, "Mineros de Zacatecas": 61, "Cancún FC": 61,
}

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read()

def main():
    fc = json.loads((ROOT / "public/data/fc27.json").read_text())
    ya = {(c[2], c[1]) for c in fc["clubs"]}
    ligas, clubes = [], []
    for code, (lid, nombre, pais, cat, base) in LIGAS.items():
        data = json.loads(get(f"https://site.api.espn.com/apis/site/v2/sports/soccer/{code}/teams?limit=100"))
        teams = [t["team"] for t in data["sports"][0]["leagues"][0]["teams"]]
        ligas.append([lid, nombre, pais, cat])
        for t in teams:
            if (lid, t["displayName"]) in ya:  # Bahia ya viene de EA, con jugadores
                continue
            cid = BASE_ID + int(t["id"])
            clubes.append([cid, t["displayName"], lid, NIVEL.get(t["displayName"], base)])
            dest = ROOT / f"public/crests/{cid}.png"
            if not dest.exists():
                logo = t.get("logos", [{}])[0].get("href")
                if not logo:
                    print("sin escudo:", t["displayName"])
                    continue
                img = Image.open(io.BytesIO(get(logo))).convert("RGBA")
                img.thumbnail((96, 96))
                img.quantize(128).save(dest, optimize=True)
        print(nombre, len(teams))
    sin_usar = set(NIVEL) - {c[1] for c in clubes}
    if sin_usar:
        print("niveles sin club (¿cambió el nombre?):", sin_usar)
    (ROOT / "src/data/extra.json").write_text(
        json.dumps({"leagues": ligas, "clubs": clubes}, ensure_ascii=False, separators=(",", ":")) + "\n")

main()
