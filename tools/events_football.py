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

# Arqueros
ev("penales-estudio", "Los penales", "Se viene una definición y el video analista te ofrece horas extra.",
   ("Estudiar a cada pateador", "Puede hacerte héroe", risk(0.6, fx(c=10, r=7, f=-3), fx(c=-4, f=-3))),
   ("Confiar en el instinto", "Llegás liviano", risk(0.35, fx(c=8, r=5), fx(c=-3))), positions=["GK"])
ev("error-arquero", "El blooper", "Se te escurrió la pelota y el video está en todos lados.",
   ("Dar la cara", "La gente lo valora", fx(c=-3, r=3)),
   ("Borrar las redes", "Protegés la cabeza", fx(c=4, r=-3)), positions=["GK"])
ev("juego-pies", "Jugar con los pies", "El DT quiere que salgas jugando desde abajo.",
   ("Animarte", "Sube tu nivel. Un error se paga caro", risk(0.65, fx(o=2, r=3), fx(c=-12, r=-4))),
   ("Reventarla", "Sin riesgos, el DT tuerce la cara", fx(c=-4)), positions=["GK"])
# Defensores
ev("ultimo-hombre", "Último hombre", "El delantero se va solo y vos sos el único que queda.",
   ("Bajarlo", "Salvás el gol, te expulsan", fx(c=3, r=-2)),
   ("Arriesgar el cruce", "Gloria o gol", risk(0.5, fx(c=12, r=6), fx(c=-10))), positions=["DEF"])
ev("marca-figura", "Marca personal", "Te toca seguir al mejor del rival a todos lados.",
   ("Ir al choque", "Intimidás. Riesgo de lesión y amarillas", risk(0.55, fx(r=7, c=8, f=-4), fx(f=-14, c=-6))),
   ("Marcar en zona", "Prolijo y sin brillo", fx(c=2)), positions=["DEF"])
ev("linea-tres", "Línea de tres", "El DT cambia el sistema y te pide jugar de carrilero.",
   ("Aceptar el recorrido", "Sumás juego, gastás piernas", fx(o=2, f=-9)),
   ("Pedir quedarte de central", "Cómodo, con menos crédito", fx(f=4, c=-5)), positions=["DEF"])
# Volantes
ev("enganche", "La diez", "El enganche titular está lesionado y el DT duda.",
   ("Pedir la camiseta", "Todas las miradas en vos", risk(0.55, fx(o=2, r=8, c=8), fx(c=-12))),
   ("Esperar tu momento", "Sin presión", fx(c=1)), positions=["MID"])
ev("doble-cinco", "Trabajo sucio", "Te piden correr por los demás y olvidarte del arco rival.",
   ("Hacerlo sin chistar", "El DT te adora, el cuerpo sufre", fx(c=9, f=-8, r=-2)),
   ("Jugar tu juego", "Lucís más, se quejan", risk(0.5, fx(r=7), fx(c=-9))), positions=["MID"])
ev("media-distancia", "La pegada", "Venís probando de afuera en las prácticas.",
   ("Pegarle cada vez que puedas", "Goles lindos o enojo del nueve", risk(0.45, fx(o=2, r=6, c=6), fx(c=-7))),
   ("Buscar al compañero", "El vestuario lo nota", fx(c=4)), positions=["MID"])
# Delanteros
ev("sequia", "Sequía", "Llevás ocho partidos sin convertir.",
   ("Quedarte a definir solo", "Recuperás la puntería, cansa", fx(o=1, c=5, f=-5)),
   ("Hablar con un psicólogo", "La cabeza primero", fx(c=12)),
   ("Cambiar de botines y cábala", "Puede funcionar", risk(0.4, fx(c=14), fx(c=-4))), positions=["FWD"])
ev("penal-discutido", "¿Quién patea?", "Penal en el último minuto y el capitán también quiere.",
   ("Agarrar la pelota", "Héroe o villano", risk(0.7, fx(c=10, r=7), fx(c=-14, r=-6))),
   ("Dejárselo", "El grupo queda entero", fx(c=2)), positions=["FWD"])
ev("falso-nueve", "De espaldas al arco", "El DT quiere que bajes a armar juego.",
   ("Aprender el papel", "Más completo, menos goles por un rato", risk(0.65, fx(o=2, c=3), fx(c=-6))),
   ("Quedarte en el área", "Lo tuyo es el gol", fx(c=3, r=1)), positions=["FWD"])
# Promesas
ev("representa-familia", "Tu viejo opina", "Tu viejo quiere manejarte la carrera.",
   ("Darle el lugar", "Confianza en casa, menos contactos", fx(c=8, r=-3)),
   ("Ponerle límites", "Discusión fuerte, más profesional", fx(c=-6, r=5)), maxAge=21)
ev("colegio", "Las materias", "Te quedan materias para terminar el secundario.",
   ("Estudiar de noche", "Cansa, ordena la cabeza", fx(c=6, f=-5)),
   ("Dejarlo para después", "Todo al fútbol", fx(o=1, c=-3)), maxAge=18)
ev("pension", "La pensión", "Extrañás tu casa y en la pensión no dormís bien.",
   ("Aguantar", "Te curte", risk(0.6, fx(o=1, c=4), fx(c=-10, f=-5))),
   ("Volverte a vivir con tus viejos", "Descansás, viajás dos horas por día", fx(c=8, f=-6)), maxAge=18)
ev("primer-sueldo", "El primer sueldo grande", "Nunca habías visto tanta plata junta.",
   ("Comprar el auto", "Te ven agrandado", fx(c=6, r=-4, m=-40000)),
   ("Ayudar en casa", "Tranquilidad", fx(c=8, m=-20000)),
   ("Guardarla", "Nada cambia", {}), maxAge=22, when={"money": [40000, 10**10]})
ev("reserva", "Bajar a Reserva", "El DT sugiere que sumes minutos en Reserva.",
   ("Ir con ganas", "Jugás y crecés", fx(o=2, c=-3)),
   ("Tomarlo mal", "Te quedás cerca de Primera", risk(0.35, fx(c=8), fx(o=-1, c=-8))), maxAge=20, roles=["Promesa"])
ev("video-viral", "El caño viral", "Un caño tuyo en una práctica explota en redes.",
   ("Subirte a la ola", "Fama rápida, algún compañero se molesta", fx(r=9, c=-2)),
   ("Ni mencionarlo", "Humildad", fx(c=4)), maxAge=21)
# Rol
ev("suplente-eterno", "Siempre los últimos diez", "Entrás cuando ya está todo cocinado.",
   ("Pedir más minutos", "Puede caer bien o mal", risk(0.5, fx(c=10), fx(c=-8, r=-2))),
   ("Entrenar de más", "Mejorás, te exigís", fx(o=2, f=-9)), roles=["Rotación", "Promesa"])
ev("referente", "Sos el referente", "El club arma la campaña de socios con tu cara.",
   ("Poner el cuerpo", "Fama y compromisos", fx(r=8, f=-6)),
   ("Pedir algo corto", "Cuidás el descanso", fx(r=3, f=2)), roles=["Estrella"])
ev("marca-doble", "Te marcan entre dos", "Los rivales ya te estudiaron.",
   ("Reinventar tu juego", "Cuesta, pero te eleva", risk(0.55, fx(o=2, c=4), fx(c=-8))),
   ("Insistir con lo de siempre", "Lo conocido", fx(c=-3)), roles=["Estrella"])
ev("asado", "El asado del plantel", "Venimos mal y alguien tiene que juntar al grupo.",
   ("Organizarlo en tu casa", "Vestuario unido", fx(c=8, r=2, m=-5000)),
   ("Ir y nada más", "Cumplís", fx(c=2)), roles=["Titular", "Estrella"])
# Físico
ev("ligamento", "La rodilla hace ruido", "El estudio muestra un ligamento tocado.",
   ("Operarte ya", "Perdés ritmo, volvés entero", fx(f=15, o=-1, c=-6)),
   ("Tratamiento conservador", "Puede aguantar o romperse", risk(0.55, fx(c=4), fx(f=-28, o=-3, c=-10))),
   minAge=20, when={"fitness": [0, 60]})
ev("dieta", "Nutricionista", "Te proponen un plan de comidas estricto.",
   ("Cumplirlo a rajatabla", "Mejora el físico, amarga un poco", fx(f=11, c=-4)),
   ("Cumplirlo a medias", "Algo suma", fx(f=4)))
ev("sueno", "Dormir mal", "Te desvelás con la consola hasta las tres.",
   ("Cortar la pantalla", "Recuperás mejor", fx(f=8, c=-2)),
   ("Es mi momento de relax", "Ánimo arriba, piernas pesadas", fx(c=6, f=-8)), maxAge=29)
ev("altura", "Partido en la altura", "Toca jugar a 3.600 metros.",
   ("Correr como siempre", "Heroico o desastre", risk(0.4, fx(c=10, r=5, f=-6), fx(f=-14, c=-6))),
   ("Regular las energías", "Inteligente", fx(f=-3)))
ev("verano", "Las vacaciones", "Tenés tres semanas libres.",
   ("Playa y nada más", "La cabeza agradece", fx(c=9, f=-4)),
   ("Entrenar con un grupo privado", "Llegás volando", fx(o=1, f=6, m=-15000)),
   ("Jugar torneos con amigos", "Divertido y peligroso", risk(0.75, fx(c=10), fx(f=-20))), minAge=18, when={"money": [15000, 10**10]})
ev("fiebre", "Fiebre el día del partido", "Amaneciste con 38 y medio.",
   ("Jugar igual", "Épica posible", risk(0.45, fx(r=8, c=10, f=-5), fx(f=-10, c=-5))),
   ("Quedarte en cama", "Sensato", fx(f=3, c=-3)))
# DT, dirigencia, hinchada
ev("dt-te-pide", "Favor al DT", "El técnico está por caer y pide que el plantel lo banque.",
   ("Salir a bancarlo", "Lealtad. Si se va igual, quedás pegado", risk(0.5, fx(c=10, r=4), fx(c=-6, r=-4))),
   ("Guardar silencio", "Nadie te marca", fx(c=-2)), minAge=23)
ev("contrato-pendiente", "Renovación trabada", "La dirigencia estira la firma de tu mejora.",
   ("Presionar en público", "Cobrás más o te silban", risk(0.45, fx(m=200000, r=3), fx(c=-8, r=-7))),
   ("Esperar callado", "Te lo reconocen de a poco", fx(c=2, m=40000)), minAge=20)
ev("barra", "Apriete", "Un grupo de hinchas te espera a la salida y pide explicaciones.",
   ("Frenar a hablar", "Puede calmar o desbordar", risk(0.6, fx(r=5, c=4), fx(c=-14))),
   ("Irte por la otra puerta", "Evitás el problema", fx(c=-4, r=-3)), minAge=19)
ev("gol-exclub", "Contra tu ex", "Te toca enfrentar al club que te formó.",
   ("Si hay gol, gritarlo", "Sangre caliente", risk(0.5, fx(c=10, r=4), fx(r=-8, c=-4))),
   ("Prometer no gritarlo", "Quedás como un señor", fx(r=5)), minAge=22)
ev("arbitro", "El árbitro", "Te cobra todo en contra y ya no aguantás.",
   ("Decirle de todo", "Desahogo caro", risk(0.3, fx(c=8), fx(r=-6, c=-6))),
   ("Morderte la lengua", "Cabeza fría", fx(c=2)))
ev("idioma", "El idioma", "No entendés la mitad de las charlas técnicas.",
   ("Tomar clases", "Te integrás antes", fx(c=8, f=-2, m=-8000)),
   ("Arreglarte con señas", "Cuesta más", risk(0.4, fx(c=3), fx(c=-9))), when={"money": [8000, 10**10]}, maxAge=30)
# Fama
ev("tv", "Invitación a la tele", "El programa más visto te quiere un lunes a la noche.",
   ("Ir y divertirte", "Te conoce todo el país", risk(0.7, fx(r=10, c=4), fx(r=-6, c=-6))),
   ("Agradecer y no ir", "Perfil bajo", fx(c=2)), when={"reputation": [40, 100]})
ev("videojuego", "Tu cara en la tapa", "Una empresa de videojuegos te quiere en la portada.",
   ("Aceptar la gira", "Mucha plata, muchos vuelos", fx(m=700000, r=8, f=-8)),
   ("Solo la foto", "Menos plata, sin viajes", fx(m=200000, r=3)), when={"reputation": [70, 100]})
ev("indumentaria", "Tu propia marca", "Te proponen lanzar ropa con tu nombre.",
   ("Invertir €500 mil", "Negocio grande o papelón", risk(0.45, fx(m=1500000, r=5), fx(m=-500000, r=-4, c=-6))),
   ("No es lo tuyo", "Seguís jugando", {}), when={"money": [500000, 10**10], "reputation": [50, 100]})
ev("paparazzi", "Las fotos", "Te fotografiaron saliendo de un boliche a las seis.",
   ("Desmentir", "Puede zafar o empeorar", risk(0.4, {}, fx(r=-10, c=-6))),
   ("Reconocer el error", "Se apaga", fx(r=-3, c=2)), minAge=18, when={"reputation": [30, 100]})
ev("premio-mes", "Jugador del mes", "Te premiaron y la ceremonia cae el día libre.",
   ("Ir de gala", "Suma vidriera", fx(r=5, c=5, f=-3)),
   ("Que lo reciba un familiar", "Descansás", fx(f=4)), roles=["Estrella", "Titular"], when={"confidence": [60, 100]})
ev("lider-opina", "Una causa", "Te piden apoyar públicamente un reclamo social.",
   ("Poner la cara", "Te admiran unos y te critican otros", risk(0.65, fx(r=9, c=3), fx(r=-6))),
   ("Mantenerte al margen", "Sin ruido", {}), minAge=25, when={"reputation": [50, 100]})
# Selección
ev("lista-final", "La lista", "Sale la nómina de la Selección y estás en duda.",
   ("Jugar al límite para que te vean", "Vidriera. Riesgo alto", risk(0.55, fx(r=9, c=8, f=-8), fx(f=-18, c=-8))),
   ("Jugar normal", "Que hable el nivel", fx(c=1)), when={"ovr": [76, 99]})
ev("renuncia", "La Selección desgasta", "Los viajes te están pasando factura.",
   ("Tomarte un tiempo", "Alargás la carrera, la gente no entiende", fx(f=14, r=-9)),
   ("Seguir yendo", "Orgullo y cansancio", fx(r=6, f=-9)), minAge=30, when={"ovr": [74, 99]})
# Veteranos
ev("veterano-suplente", "Pasan los años", "Un pibe de 19 te está peleando el puesto.",
   ("Pelearle el puesto", "Orgullo. Castiga el físico", risk(0.45, fx(c=10, f=-8), fx(f=-12, c=-8))),
   ("Ser el primer relevo", "Cuidás el cuerpo", fx(f=10, c=-3, r=2)), minAge=33)
ev("ultimo-contrato", "El cheque", "Un empresario ofrece plata fuerte por jugar amistosos de exhibición.",
   ("Aceptar", "Plata grande, menos prestigio", fx(m=2000000, r=-8, f=-6)),
   ("Rechazar", "Primero la competencia", fx(r=5, c=4)), minAge=32, when={"reputation": [45, 100]})
ev("palco", "Ofertas de la tele", "Un canal quiere que comentes partidos en tus días libres.",
   ("Probar", "Pensás en el después", fx(m=150000, r=5, f=-4)),
   ("Todavía no", "Foco", fx(c=3)), minAge=34)
ev("despedida", "¿El último año?", "Los periodistas preguntan si te retirás.",
   ("Decir que queda cuerda", "Te obliga a rendir", risk(0.5, fx(c=12), fx(c=-10))),
   ("Disfrutar sin fechas", "Liviano", fx(c=6, r=2)), minAge=35)
ev("mentor-final", "El vestuario te escucha", "El club te pide que ordenes a los jóvenes.",
   ("Asumirlo", "Legado y energía gastada", fx(r=7, c=6, f=-4)),
   ("Ocuparte de lo tuyo", "Piernas frescas", fx(f=6)), minAge=32)

ev("lluvia", "La cancha es un barrial", "Diluvia, el pasto no existe y el partido se juega igual.",
   ("Trabar todo", "La hinchada lo ama. Riesgo de golpe", risk(0.65, fx(r=5, c=7), fx(f=-12))),
   ("Cuidar las piernas", "Partido discreto", fx(f=2, c=-2)))
ev("cabala", "La cábala", "Un compañero te jura que la racha es por no cambiarte las medias.",
   ("Seguir la cábala", "Ayuda a creer", fx(c=6)),
   ("Reírte", "A él no le causa gracia", fx(c=1, r=1)),
   ("Proponer una propia", "El vestuario se engancha", risk(0.5, fx(c=9), fx(c=-4))))
ev("charla-juveniles", "Charla en inferiores", "Te piden hablarles a los chicos del club.",
   ("Ir y contar tu historia", "Suma cariño", fx(r=5, c=4, f=-2)),
   ("Mandar un video", "Cumplís", fx(r=1)), minAge=21)

out = Path(__file__).resolve().parent.parent / "src/data/football.json"
out.write_text(json.dumps({"events": E}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(E), "eventos")
