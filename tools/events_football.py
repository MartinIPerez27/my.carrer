"""Fuente de los eventos de fútbol: genera src/data/football.json."""
import json
from pathlib import Path

def fx(o=0, f=0, c=0, r=0, m=0):
    return {k: v for k, v in dict(ovr=o, fitness=f, confidence=c, reputation=r, money=m).items() if v}
def risk(p, good, bad):
    return {"chance": {"p": p, "good": good, "bad": bad}}

E = []
def ev(id, title, text, *opts, **cond):
    E.append({"id": id, "title": title, "text": text, **cond,
              "options": [{"label": l, "hint": h, "effect": e} for l, h, e in opts]})

# Entrenamiento y físico
ev("doble-turno", "Doble turno", "El preparador te propone entrenar a la mañana y a la tarde todo el mes.",
   ("Meter los dos turnos", "Sube el nivel. Riesgo alto de lesión", risk(0.6, fx(o=3, f=-6), fx(o=1, f=-18, c=-5))),
   ("Seguir como siempre", "Sin sorpresas", fx(f=3)))
ev("gimnasio", "Pretemporada de gimnasio", "Podés ganar potencia o cuidar las rodillas.",
   ("Ganar potencia", "Sube el nivel, castiga el físico", fx(o=2, f=-8)),
   ("Prevención", "Menos lesiones", fx(f=10)))
ev("preparador", "Preparador privado", "Un preparador que trabaja con figuras te ofrece un plan a medida. No es barato.",
   ("Contratarlo (€150 mil)", "Cuida el físico y suma nivel", fx(o=2, f=12, m=-150000)),
   ("Ahorrarte la plata", "Todo sigue igual", {}), when={"money": [150000, 10**10]})
ev("molestia", "Molestia en el posterior", "Sentís un tirón dos días antes de un partido clave.",
   ("Jugar igual", "Podés ser héroe o romperte", risk(0.55, fx(c=10, r=6, f=-4), fx(f=-22, c=-8))),
   ("Avisar al médico", "Te perdés el partido, cuidás el cuerpo", fx(f=4, c=-4)))
ev("kinesio", "Sesiones extra", "El kinesiólogo te ofrece trabajar los lunes libres.",
   ("Ir todos los lunes", "Mejora el físico, menos vida social", fx(f=10, c=-3)),
   ("Descansar la cabeza", "Mejora el ánimo", fx(c=6, f=-3)), minAge=24)
ev("pelota-parada", "Pelota parada", "Te ofrecen quedarte a patear después de cada práctica.",
   ("Quedarte", "Sube el nivel, algo de desgaste", fx(o=1, f=-4, r=2)),
   ("Irte a horario", "Llegás fresco", fx(f=4)))
ev("noche", "Cumpleaños de un compañero", "Es jueves, el domingo hay partido y van todos.",
   ("Ir hasta tarde", "Vestuario contento. Riesgo de escándalo", risk(0.65, fx(c=8, f=-4), fx(r=-10, c=-6, f=-6))),
   ("Pasar un rato", "Término medio", fx(c=2)),
   ("Quedarte en casa", "Cuidás el físico", fx(f=5, c=-3)), minAge=18)
# DT y vestuario
ev("banco", "Al banco", "El DT te saca del equipo y no te da explicaciones.",
   ("Pedir una charla", "Puede salir bien o empeorar", risk(0.65, fx(c=10), fx(c=-10))),
   ("Romperla entrenando", "Sube el nivel, desgasta", fx(o=1, f=-6, c=-3)),
   ("Filtrar tu bronca", "Ruido en la prensa", fx(r=3, c=-6)))
ev("pelea-dt", "Cruce con el DT", "Te reta delante del plantel por una marca perdida.",
   ("Contestarle", "El grupo mira. Riesgo alto", risk(0.35, fx(c=10, r=4), fx(c=-14, r=-3))),
   ("Bancar y hablar después", "Mejora tu vínculo con el DT", fx(c=4)))
ev("dt-nuevo", "Cambio de técnico", "Llega un DT que quiere juveniles intensos y veteranos ordenados.",
   ("Adaptarte a lo que pida", "Perdés algo de tu juego, ganás minutos", fx(c=7, f=-4)),
   ("Jugar a tu manera", "Todo o nada", risk(0.45, fx(o=2, c=6), fx(c=-10))))
ev("posicion", "Cambio de puesto", "El DT te quiere en otra posición para cubrir una baja.",
   ("Aceptar", "Ganás minutos, cuesta adaptarte", risk(0.6, fx(o=2, c=5), fx(o=-1, c=-4))),
   ("Negarte", "Menos minutos", fx(c=-7)))
ev("capitan", "La cinta", "El capitán se fue y el DT te mira a vos.",
   ("Agarrar la cinta", "Sube reputación, más presión", risk(0.7, fx(r=8, c=8), fx(r=3, c=-10))),
   ("Que la lleve otro", "Menos presión", fx(c=3)), minAge=24, roles=["Titular", "Estrella"])
ev("juvenil", "El pibe nuevo", "Sube un juvenil que juega en tu puesto y te pide consejos.",
   ("Apadrinarlo", "El vestuario lo valora", fx(c=5, r=4)),
   ("Competirle en serio", "Te exige más", fx(o=1, f=-5)), minAge=28)
ev("premios-plantel", "Premios atrasados", "El club debe plata y el plantel quiere frenar una práctica.",
   ("Ponerte al frente", "Los compañeros te siguen, la dirigencia no olvida", fx(c=6, r=4, m=-20000)),
   ("Quedarte al margen", "Nadie se enoja mucho", fx(c=-4)), minAge=23)
# Prensa e hinchada
ev("clasico", "Semana de clásico", "Un periodista te pregunta por el rival de toda la vida.",
   ("Calentarlo", "La hinchada delira si ganás", risk(0.5, fx(r=10, c=10), fx(r=-6, c=-10))),
   ("Respuesta de manual", "Sin riesgo", fx(c=1)))
ev("murmullo", "Silbidos", "Venís flojo y la tribuna se impacienta.",
   ("Pedir la pelota igual", "Puede dar vuelta la historia", risk(0.55, fx(c=12, r=4), fx(c=-12))),
   ("Jugar simple", "Perfil bajo", fx(c=2, r=-2)), when={"confidence": [0, 55]})
ev("redes", "Un posteo viejo", "Reflotan algo que escribiste a los 15.",
   ("Pedir disculpas", "Se apaga rápido", fx(r=-2)),
   ("Ignorarlo", "Puede crecer o morir", risk(0.5, {}, fx(r=-9, c=-4))), minAge=19)
ev("entrevista", "Nota de tapa", "Una revista grande quiere una entrevista a fondo.",
   ("Contar todo", "Sube reputación, riesgo de quemarte", risk(0.7, fx(r=8), fx(r=-4, c=-6))),
   ("No dar notas", "Te concentrás", fx(c=3)), when={"reputation": [30, 100]})
ev("hincha", "Visita al hospital", "La hinchada organiza una visita el día libre.",
   ("Ir", "Aumenta reputación", fx(r=6, f=-2)),
   ("Mandar camisetas", "Cumplís", fx(r=2)))
# Plata
ev("botines", "Contrato de botines", "Dos marcas te quieren vestir.",
   ("La grande, con viajes", "Plata y reputación, menos descanso", fx(m=250000, r=6, f=-5)),
   ("La chica, sin obligaciones", "Plata tranquila", fx(m=80000)), when={"reputation": [20, 100]})
ev("apuestas", "Sponsor de apuestas", "Te pagan muy bien por ser la cara de una casa de apuestas.",
   ("Firmar", "Mucha plata, parte de la gente no lo perdona", fx(m=500000, r=-7)),
   ("Decir que no", "Te respetan", fx(r=4)), minAge=18, when={"reputation": [35, 100]})
ev("representante", "Cambio de representante", "Un agente pesado promete llevarte a Europa.",
   ("Firmar con él", "Más vidriera, se queda una tajada", fx(r=8, m=-50000)),
   ("Seguir con tu viejo", "Tranquilidad", fx(c=5)), maxAge=24)
ev("inversion", "Negocio de un amigo", "Te ofrece entrar en un local gastronómico.",
   ("Invertir €200 mil", "Puede rendir o perderse todo", risk(0.4, fx(m=500000), fx(m=-200000, c=-4))),
   ("Pasar", "La plata queda quieta", {}), minAge=22, when={"money": [200000, 10**10]})
ev("familia", "La casa de tus viejos", "Con lo que ganaste podés comprarles la casa.",
   ("Comprarla (€300 mil)", "La cabeza en paz", fx(c=14, m=-300000)),
   ("Más adelante", "Guardás la plata", fx(c=-2)), minAge=20, when={"money": [300000, 10**10]})
# Selección y veteranos
ev("sub20", "Llamado juvenil", "Te citan al Sub-20 en plena pelea del campeonato.",
   ("Ir", "Vidriera internacional, desgaste", fx(r=8, o=1, f=-8)),
   ("Quedarte en el club", "El DT lo agradece", fx(c=5)), maxAge=19)
ev("amistoso", "Gira con la Selección", "Amistosos al otro lado del mundo en la semana libre.",
   ("Viajar", "Reputación, cuesta al físico", fx(r=6, c=5, f=-9)),
   ("Bajarte por precaución", "No cae bien", fx(f=6, r=-4)), when={"ovr": [78, 99]})
ev("ultimo-tramo", "Las rodillas", "Te cuesta recuperar entre partido y partido.",
   ("Infiltrarte", "Seguís jugando. Riesgo alto", risk(0.45, fx(c=8, f=-6), fx(f=-25, o=-2))),
   ("Jugar uno de cada dos", "Alargás la carrera", fx(f=10, c=-5)), minAge=31)
ev("curso", "Curso de técnico", "Te anotás o no en el curso para dirigir.",
   ("Anotarte", "Leés mejor el juego", fx(o=1, c=3, f=-2)),
   ("Todavía soy jugador", "Foco en la cancha", fx(c=2)), minAge=32)
ev("figura-mundial", "Comparaciones", "La prensa dice que sos el nuevo crack mundial.",
   ("Creértela", "Puede potenciarte o marearte", risk(0.5, fx(c=12, r=6), fx(c=-8, o=-1))),
   ("Bajarle el precio", "Pies en la tierra", fx(c=3)), maxAge=23, when={"ovr": [75, 99]})
ev("escuelita", "Tu escuelita", "El club de tu barrio se cae a pedazos.",
   ("Ponerle plata (€100 mil)", "El barrio no lo olvida", fx(r=9, c=6, m=-100000)),
   ("Donar pelotas", "Gesto chico", fx(r=2)), minAge=23, when={"money": [100000, 10**10]})

out = Path(__file__).resolve().parent.parent / "src/data/football.json"
out.write_text(json.dumps({"events": E}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(E), "eventos")
