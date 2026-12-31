#!/usr/bin/env python3
"""Baja los escudos de los clubes a public/crests/{id}.png (96 px) para jugar sin conexión."""
import io, json, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "public"
OUT = ROOT / "crests"
OUT.mkdir(exist_ok=True)

def bajar(club):
    cid, name, _, url = club
    dest = OUT / f"{cid}.png"
    if dest.exists() or not url:
        return None
    try:
        data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read()
        img = Image.open(io.BytesIO(data)).convert("RGBA")
        img.thumbnail((96, 96))
        img.quantize(128).save(dest, optimize=True)
    except Exception:
        return name

with ThreadPoolExecutor(8) as pool:
    fallaron = [x for x in pool.map(bajar, json.loads((ROOT / "data/fc27.json").read_text())["clubs"]) if x]
print("escudos", len(list(OUT.glob("*.png"))), "fallaron", fallaron)
