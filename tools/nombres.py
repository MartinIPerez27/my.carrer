"""Nombres reales para los clubes que EA trae sin licencia o abreviados. Se aplica sobre fc27.json."""
import json
from pathlib import Path

NOMBRES = {
    "Milano FC": "AC Milan", "Lombardia FC": "Inter de Milán", "Bergamo Calcio": "Atalanta",
    "Nott'm Forest": "Nottingham Forest", "Man Utd": "Manchester United", "Spurs": "Tottenham Hotspur",
    "Newcastle Utd": "Newcastle United", "OL": "Olympique de Lyon", "OM": "Olympique de Marsella",
    "Paris SG": "Paris Saint-Germain", "M'gladbach": "Borussia Mönchengladbach", "Leverkusen": "Bayer Leverkusen",
    "Frankfurt": "Eintracht Frankfurt",
}
f = Path(__file__).resolve().parent.parent / "public/data/fc27.json"
d = json.loads(f.read_text(encoding="utf-8"))
for c in d["clubs"]:
    c[1] = NOMBRES.get(c[1], c[1])
f.write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("nombres aplicados")
