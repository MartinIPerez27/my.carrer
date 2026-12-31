"""Récords reales, verificados en Wikipedia el 31/12/2026. Genera src/data/records.json."""
import json
from pathlib import Path

W = "https://en.wikipedia.org/wiki/"
F500 = W + "List_of_footballers_with_500_or_more_goals"
APPS = W + "List_of_men%27s_footballers_with_1,000_or_more_official_appearances"
WR = W + "List_of_world_association_football_records"
WC = W + "List_of_FIFA_World_Cup_top_goalscorers"

R = [
    ("goals", "Goles oficiales en la carrera", 992, "Cristiano Ronaldo", "23/12/2026", F500),
    ("assists", "Asistencias en la carrera", 428, "Lionel Messi (criterio Opta)", "23/12/2026", WR),
    ("matches", "Partidos oficiales", 1461, "Fábio", "13/12/2026", APPS),
    ("titles", "Títulos en la élite", 44, "Lionel Messi", "23/12/2026", WR),
    ("seasonGoals", "Goles en una temporada", 96, "Fred Roberts, Glentoran 1930-31", "23/12/2026", WR),
    ("clubGoals", "Goles para un mismo club", 672, "Lionel Messi, Barcelona", "23/12/2026", F500),
    ("clubMatches", "Partidos en un mismo club", 1197, "Rogério Ceni, São Paulo", "13/12/2026", APPS),
    ("cleanSheets", "Vallas invictas", 568, "Ray Clemence", "23/12/2026", WR),
    ("ballon", "Balones de Oro", 8, "Lionel Messi", "31/12/2026", W + "Ballon_d%27Or"),
    ("boot", "Botas de Oro", 6, "Lionel Messi", "31/12/2026", W + "European_Golden_Shoe"),
    ("caps", "Partidos en la Selección", 234, "Cristiano Ronaldo", "17/11/2026",
     W + "List_of_men%27s_footballers_with_100_or_more_international_caps"),
    ("natGoals", "Goles en la Selección", 146, "Cristiano Ronaldo", "17/11/2026",
     W + "List_of_men%27s_footballers_with_50_or_more_international_goals"),
    ("worldCupGoals", "Goles en Mundiales", 22, "Kylian Mbappé", "19/07/2026", WC),
    ("worldCupEdition", "Goles en un solo Mundial", 13, "Just Fontaine, 1958", "19/07/2026", WC),
    ("worldCups", "Mundiales ganados", 3, "Pelé", "31/12/2026", W + "List_of_FIFA_World_Cup_winning_players"),
    ("libertadores", "Copas Libertadores", 6, "Francisco Sá", "31/12/2026", W + "Francisco_S%C3%A1"),
]
out = Path(__file__).resolve().parent.parent / "src/data/records.json"
keys = ("id", "label", "value", "holder", "asOf", "source")
out.write_text(json.dumps([dict(zip(keys, r)) for r in R], ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(R), "récords")
