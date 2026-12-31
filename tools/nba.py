"""Franquicias y eventos de básquet: genera src/data/nba.json.

El nivel de cada franquicia es una ESTIMACIÓN propia para 2026-27.
"""
import json
from pathlib import Path

# (sigla, nombre, conferencia 1=Este 2=Oeste, nivel)
F = [("ATL","Atlanta Hawks",1,79),("BOS","Boston Celtics",1,81),("BKN","Brooklyn Nets",1,72),("CHA","Charlotte Hornets",1,76),
("CHI","Chicago Bulls",1,74),("CLE","Cleveland Cavaliers",1,83),("DET","Detroit Pistons",1,82),("IND","Indiana Pacers",1,79),
("MIA","Miami Heat",1,80),("MIL","Milwaukee Bucks",1,75),("NYK","New York Knicks",1,85),("ORL","Orlando Magic",1,80),
("PHI","Philadelphia 76ers",1,81),("TOR","Toronto Raptors",1,79),("WAS","Washington Wizards",1,75),
("DAL","Dallas Mavericks",2,77),("DEN","Denver Nuggets",2,83),("GSW","Golden State Warriors",2,79),("HOU","Houston Rockets",2,82),
("LAC","LA Clippers",2,76),("LAL","Los Angeles Lakers",2,81),("MEM","Memphis Grizzlies",2,73),("MIN","Minnesota Timberwolves",2,82),
("NOP","New Orleans Pelicans",2,74),("OKC","Oklahoma City Thunder",2,87),("PHX","Phoenix Suns",2,77),("POR","Portland Trail Blazers",2,77),
("SAC","Sacramento Kings",2,73),("SAS","San Antonio Spurs",2,86),("UTA","Utah Jazz",2,75)]
BASE = 2_000_000

def fx(o=0, f=0, c=0, r=0, m=0):
    return {k: v for k, v in dict(ovr=o, fitness=f, confidence=c, reputation=r, money=m).items() if v}
def risk(p, g, b):
    return {"chance": {"p": p, "good": g, "bad": b}}
E = []
def ev(id, title, text, *opts, **cond):
    E.append({"id": id, "title": title, "text": text, **cond, "options": [{"label": l, "hint": h, "effect": e} for l, h, e in opts]})

# Cuerpo y minutos
ev("gestion-minutos","Gestión de minutos","El cuerpo técnico quiere que descanses en las noches consecutivas.",
 ("Aceptar el plan","Cuida el físico, menos foco",fx(f=12,r=-3)),("Jugar las 82","Orgullo. Riesgo de lesión",risk(0.55,fx(r=8,c=6,f=-8),fx(f=-22,c=-6))))
ev("tobillo","El tobillo","Caíste mal en la práctica y está inflamado.",
 ("Vendarlo y jugar","Héroe o baja larga",risk(0.55,fx(c=8,r=4,f=-5),fx(f=-24,c=-8))),("Parar dos semanas","Prudente",fx(f=5,c=-4)))
ev("verano-tiro","Verano de tiro","Un especialista te propone rehacer la mecánica.",
 ("Rehacerla","Puede cambiar tu techo",risk(0.6,fx(o=3,c=4),fx(o=-1,c=-8))),("Pulir lo que tenés","Seguro",fx(o=1)))
ev("pesas","Masa muscular","El preparador quiere sumarte seis kilos.",
 ("Sumarlos","Más fuerte, rodillas cargadas",fx(o=2,f=-8)),("Trabajar movilidad","Menos lesiones",fx(f=11)))
ev("chef","Cocinero y fisio propios","Un equipo personal para todo el año.",
 ("Contratarlos (US$400 mil)","Invertís en el cuerpo",fx(o=1,f=15,m=-400000)),("Usar los del club","Sin gasto",{}),when={"money":[400000,10**10]})
ev("back-to-back","Segunda noche seguida","Llegaste a las cuatro de la mañana y hoy se juega.",
 ("Jugar 40 minutos","La gente lo nota",risk(0.6,fx(r=5,c=6,f=-6),fx(f=-14))),("Pedir 25","Sensato",fx(f=3,c=-2)))
ev("rodilla-nba","Rodilla cargada","Los médicos ven líquido.",
 ("Artroscopía ahora","Perdés ritmo, volvés entero",fx(f=14,o=-1,c=-5)),("Aguantar hasta junio","Riesgo serio",risk(0.5,fx(c=8,r=5),fx(f=-30,o=-3))),when={"fitness":[0,62]})
ev("verano-mundial","Verano con la selección","Tu país te convoca para un torneo en agosto.",
 ("Ir","Orgullo y desgaste",fx(r=7,c=6,f=-10)),("Descansar","Piernas frescas, críticas",fx(f=9,r=-4)))
ev("sueno-viajes","Los viajes","Cuatro ciudades en seis días.",
 ("Protocolo de sueño","Rendís mejor",fx(f=7,c=-2)),("Disfrutar las ciudades","Ánimo arriba, piernas pesadas",fx(c=8,f=-8)))
ev("campamento","Campamento de una leyenda","Una estrella retirada te invita a entrenar a puerta cerrada.",
 ("Ir","Aprendés el oficio",risk(0.75,fx(o=2,c=5,f=-4),fx(f=-10))),("Quedarte con tu rutina","Lo conocido",fx(f=3)),maxAge=27)
# Rol
ev("sexto-hombre","Salir desde el banco","El entrenador te propone ser el sexto hombre.",
 ("Aceptar","El equipo gana, el ego sufre",fx(c=-3,r=6,f=5)),("Exigir ser titular","Puede salir mal",risk(0.45,fx(c=10,r=3),fx(c=-10,r=-6))),roles=["Titular","Rotación"])
ev("titular-lesionado","Se abre un lugar","El titular de tu puesto se rompió.",
 ("Agarrarlo con todo","Oportunidad de oro",risk(0.6,fx(o=2,c=12,r=6,f=-6),fx(c=-8,f=-8))),("Jugar simple","Sin errores",fx(c=4)),roles=["Rotación","Promesa"])
ev("dleague","Liga de desarrollo","Te ofrecen bajar unas semanas para tener la pelota.",
 ("Ir con hambre","Minutos y crecimiento",fx(o=2,c=-3)),("Quedarte en el banco","Cerca de los grandes",risk(0.3,fx(c=8),fx(o=-1,c=-6))),roles=["Promesa"],maxAge=23)
ev("primera-opcion","La última pelota","Empate, cuatro segundos y el técnico dibuja para otro.",
 ("Pedirla","Gloria o papelón",risk(0.45,fx(c=14,r=9),fx(c=-10,r=-4))),("Cortar y abrir la cancha","Jugás para el equipo",fx(c=2,r=1)),roles=["Titular","Estrella"])
ev("veterano-mentor","El pibe del Draft","Eligieron a un novato en tu puesto.",
 ("Ser su mentor","Vestuario y legado",fx(r=7,c=4)),("Marcarle la cancha","Orgullo y desgaste",fx(o=1,f=-7)),minAge=30)
ev("banco-veterano","Menos minutos","El cuerpo técnico quiere dárselos a los jóvenes.",
 ("Aceptar el nuevo rol","Alargás la carrera",fx(f=11,c=-4,r=3)),("Pelear el puesto","Castiga el físico",risk(0.4,fx(c=10,f=-6),fx(f=-12,c=-9))),minAge=33)
# Vestuario
ev("quimica","Vestuario partido","Dos figuras no se hablan y el grupo se divide.",
 ("Mediar","Puede unir o salpicarte",risk(0.6,fx(r=7,c=6),fx(c=-9))),("Mirar para otro lado","Sin costo aparente",fx(c=-3)),minAge=23)
ev("novatada","Novatada","Te toca llevar donas y la mochila rosa.",
 ("Seguir el juego","El grupo te adopta",fx(c=8)),("Negarte","Queda un clima raro",fx(c=-7,r=2)),maxAge=20)
ev("cruce-entrenador","Cruce en el tiempo muerto","El entrenador te grita delante de todos.",
 ("Contestarle","Las cámaras lo toman",risk(0.3,fx(c=9,r=4),fx(c=-12,r=-7))),("Escuchar y hablar después","Crece la confianza",fx(c=5)))
ev("cena-equipo","La cena","Vienen cinco derrotas seguidas.",
 ("Pagar una cena de equipo","Une al grupo",fx(c=9,r=3,m=-30000)),("Entrenar aparte","Sumás tiro",fx(o=1,f=-4)),when={"money":[30000,10**10]})
ev("sistema-nuevo","Cambio de entrenador","Llega uno que quiere triples y ritmo alto.",
 ("Adaptarte","Cambiás tu juego",risk(0.65,fx(o=2,c=5,f=-4),fx(c=-7))),("Jugar a tu manera","Orgullo",fx(c=-4,r=2)))
ev("capitania","El vocero","Te piden ser la cara del vestuario con la prensa.",
 ("Asumir","Peso y prestigio",risk(0.7,fx(r=8,c=7),fx(c=-8))),("Que hable otro","Liviano",fx(c=3)),minAge=25,roles=["Titular","Estrella"])
# Mercado y prensa
ev("cierre-rumores","Rumores de traspaso","Tu nombre aparece en todos los cruces posibles.",
 ("Hablar con el gerente","Claridad, algo de tensión",fx(c=5,r=-2)),("Responder en redes","Ruido",risk(0.4,fx(r=6),fx(r=-7,c=-8))),("Bajar la cabeza","Aguantás",fx(c=-4,o=1)))
ev("podcast","Tu podcast","Te ofrecen uno semanal.",
 ("Arrancarlo","Fama y algún lío",risk(0.65,fx(r=8,m=200000),fx(r=-8,c=-5))),("Después del retiro","Foco",fx(c=3)),minAge=24,when={"reputation":[40,100]})
ev("conferencia","Pregunta con trampa","Un periodista te compara con la estrella del rival.",
 ("Picantearla","Show asegurado",risk(0.5,fx(r=10,c=8),fx(r=-6,c=-8))),("Respuesta de manual","Nada pasa",fx(c=1)))
ev("presion-medios","El mercado grande","Los diarios te liquidan después de un mal mes.",
 ("Apagar el teléfono","Ordenás la cabeza",fx(c=9,r=-2)),("Contestar en la cancha","Todo o nada",risk(0.5,fx(c=10,r=7,f=-5),fx(c=-12))),when={"confidence":[0,60]})
ev("tecnicas","Las técnicas","Llevás demasiadas faltas técnicas.",
 ("Trabajar la cabeza","Más frío",fx(c=5)),("Ser así","A tu gente le gusta",risk(0.5,fx(r=6,c=4),fx(r=-6,m=-100000))),minAge=21)
# Sponsors y plata
ev("zapatillas","Sponsor de zapatillas","Dos marcas te quieren.",
 ("La gigante","Plata y fama, muchos compromisos",fx(m=3000000,r=8,f=-6)),("La chica con tu línea","Apuesta propia",risk(0.45,fx(m=5000000,r=10),fx(m=500000,c=-4))),when={"reputation":[35,100]})
ev("primer-contrato","El primer cheque","Nunca viste tantos ceros.",
 ("Casa para tu vieja","La cabeza en paz",fx(c=12,m=-500000)),("Autos y joyas","Te ven agrandado",fx(c=6,r=-5,m=-300000)),("Ahorrar","Nada cambia",{}),maxAge=23,when={"money":[500000,10**10]})
ev("inversion-nba","Entrar a un fondo","Compañeros invierten en una empresa de tecnología.",
 ("Poner US$1 millón","Multiplicar o perder",risk(0.4,fx(m=3000000,r=3),fx(m=-1000000,c=-5))),("Pasar","Tranquilidad",{}),when={"money":[1000000,10**10]})
ev("fundacion","Tu fundación","Querés devolverle algo a tu barrio.",
 ("Armarla (US$800 mil)","El barrio no lo olvida",fx(r=10,c=6,m=-800000)),("Donar canchas sueltas","Gesto chico",fx(r=4,m=-50000)),minAge=23,when={"money":[800000,10**10]})
ev("publicidad","Comercial en el feriado","Te quieren grabando en tu único día libre.",
 ("Grabar","Plata y cansancio",fx(m=600000,r=4,f=-5)),("Dormir","Recuperás",fx(f=6)),when={"reputation":[30,100]})
ev("videojuego-nba","La tapa del videojuego","Quieren tu cara en la portada.",
 ("Aceptar","Todo el mundo te mira",risk(0.7,fx(r=8,m=1000000),fx(c=-10,m=1000000))),("Rechazar","Sin maldición",fx(c=4)),when={"reputation":[75,100]})
ev("agente","Cambio de agente","Una agencia poderosa te promete un contrato mayor.",
 ("Firmar","Más vidriera",fx(r=8,m=-200000)),("Seguir con el tuyo","Lealtad",fx(c=5)),maxAge=28)
# All-Star, playoffs, partidos
ev("concurso","Fin de semana de estrellas","Te invitan al concurso de volcadas.",
 ("Anotarte","Video eterno o tobillo",risk(0.7,fx(r=10,c=8,f=-3),fx(f=-12,r=-3))),("Ver de afuera","Descanso",fx(f=5)),maxAge=26)
ev("game7","Séptimo partido","Se define la serie y amaneciste con fiebre.",
 ("Jugar igual","Partido de leyenda o desastre",risk(0.45,fx(r=14,c=14,f=-8),fx(f=-10,c=-12))),("Jugar pocos minutos","Cabeza fría",fx(f=2,c=-4)),roles=["Titular","Estrella"])
ev("marca-estrella","Marcar a la figura","Te piden defender al mejor del rival.",
 ("Asumir el desafío","Reputación de duro",risk(0.6,fx(r=7,c=8,f=-5),fx(c=-7,f=-5))),("Pedir ayuda","Sin exponerte",fx(c=-2)))
ev("sequia-triple","No entra","Venís 4 de 40 en triples.",
 ("Seguir tirando","La confianza manda",risk(0.5,fx(c=14,r=3),fx(c=-10))),("Atacar el aro","Sumás recurso, golpes",fx(o=1,f=-5,c=3)),("Trabajar de madrugada","Volvés a la base",fx(o=1,f=-6)))
ev("triple-doble","A una asistencia","Falta un minuto y estás a una del triple-doble.",
 ("Buscarla","Te miran de reojo o lo celebran",risk(0.6,fx(r=6,c=7),fx(r=-5))),("Cerrar el partido","El equipo primero",fx(c=3,r=2)),roles=["Titular","Estrella"])
ev("playground","Cancha de barrio","En verano te desafían en una plaza.",
 ("Jugar","Viral asegurado. Riesgo de lesión",risk(0.75,fx(r=7,c=8),fx(f=-22))),("Firmar autógrafos","Cumplís",fx(r=2)),maxAge=28)
ev("idioma-nba","El inglés","Te cuesta seguir las charlas.",
 ("Profesor particular","Te integrás",fx(c=8,m=-20000)),("Aprender solo","Más lento",risk(0.5,fx(c=3),fx(c=-7))),maxAge=24,when={"money":[20000,10**10]})
ev("analista","Los números","El analista muestra que tirás desde donde menos rendís.",
 ("Cambiar tu juego","Más eficiente",risk(0.7,fx(o=2),fx(c=-6))),("Confiar en lo tuyo","Cómodo",fx(c=4)))
ev("retiro-rumor","¿Última temporada?","La prensa pregunta si es la despedida.",
 ("Decir que queda nafta","Te obliga a rendir",risk(0.5,fx(c=12),fx(c=-10))),("Disfrutar la gira","Liviano",fx(c=6,r=4)),minAge=35)
ev("superequipo","Llamado de una estrella","Un amigo quiere que jueguen juntos y lo cuenta en público.",
 ("Seguirle el juego","Fama y enojo local",fx(r=7,c=-5)),("Jurar lealtad","La ciudad te ama",fx(c=7,r=3)),minAge=24,when={"ovr":[82,99]})
ev("defensa-equipo","El ancla","El equipo no defiende y te piden liderar atrás.",
 ("Hacerte cargo","Menos puntos, más respeto",fx(r=6,c=4,f=-7)),("Seguir con tu juego","Los números mandan",fx(c=2,r=-3)))
ev("charla-veterano","Consejo de veterano","Un compañero te enseña a mirar video.",
 ("Sumarte cada mañana","Leés mejor el juego",fx(o=2,f=-3)),("Otro día","Más descanso",fx(f=4)),maxAge=25)

W = "https://en.wikipedia.org/wiki/"
DEC = "30/12/2026"
# Verificados el 31/12/2026. Los que vienen de DINASTIA-NBA también se comprobaron en Wikipedia.
R = [
 ("points","Puntos en la carrera",43890,"LeBron James",DEC,W+"List_of_NBA_career_scoring_leaders"),
 ("rebounds","Rebotes en la carrera",23924,"Wilt Chamberlain",DEC,W+"List_of_NBA_career_rebounding_leaders"),
 ("assists","Asistencias en la carrera",15806,"John Stockton",DEC,W+"List_of_NBA_career_assists_leaders"),
 ("matches","Partidos jugados",1647,"LeBron James",DEC,W+"List_of_NBA_career_games_played_leaders"),
 ("ppg","Puntos por partido en una temporada",50.4,"Wilt Chamberlain, 1961-62","31/12/2026",W+"List_of_NBA_annual_scoring_leaders"),
 ("rpg","Rebotes por partido en una temporada",27.2,"Wilt Chamberlain, 1960-61","31/12/2026","https://en.wikipedia.org/wiki/List_of_NBA_regular_season_individual_records"),
 ("apg","Asistencias por partido en una temporada",14.5,"John Stockton, 1989-90","31/12/2026","https://en.wikipedia.org/wiki/List_of_NBA_regular_season_individual_records"),
 ("spg","Robos por partido en una temporada",3.67,"Alvin Robertson, 1985-86","31/12/2026","https://en.wikipedia.org/wiki/List_of_NBA_regular_season_individual_records"),
 ("bpg","Tapones por partido en una temporada",5.56,"Mark Eaton, 1984-85","31/12/2026","https://en.wikipedia.org/wiki/List_of_NBA_regular_season_individual_records"),
 ("wins","Victorias de tu equipo en una temporada",73,"Golden State Warriors, 2015-16","31/12/2026","https://en.wikipedia.org/wiki/List_of_NBA_regular_season_team_records"),
 ("streak","Victorias seguidas de tu equipo",33,"Los Angeles Lakers, 1971-72","31/12/2026","https://en.wikipedia.org/wiki/List_of_NBA_regular_season_team_records"),
 ("seasonPoints","Puntos en una temporada",4029,"Wilt Chamberlain, 1961-62","31/12/2026",W+"List_of_NBA_annual_scoring_leaders"),
 ("rings","Anillos",11,"Bill Russell","31/12/2026",W+"List_of_NBA_players_with_most_championships"),
 ("mvp","Premios MVP",6,"Kareem Abdul-Jabbar","31/12/2026",W+"NBA_Most_Valuable_Player"),
 ("finalsMvp","MVP de las Finales",6,"Michael Jordan","31/12/2026",W+"NBA_Finals_Most_Valuable_Player"),
 ("allStar","Veces All-Star",22,"LeBron James","31/12/2026",W+"NBA_All-Star"),
 ("dpoy","Defensor del Año",4,"Mutombo, Ben Wallace y Gobert","31/12/2026",W+"NBA_Defensive_Player_of_the_Year"),
 ("olympicGold","Oros olímpicos",4,"Kevin Durant","31/12/2026",W+"List_of_Olympic_medalists_in_basketball"),
 ("olympicPoints","Puntos en Juegos Olímpicos",1093,"Oscar Schmidt","04/08/2024",W+"Basketball_at_the_Summer_Olympics"),
]
records = [dict(zip(("id","label","value","holder","asOf","source"), r)) for r in R]

MAS = [
 ("madrugada","Tiros al amanecer","El utilero te abre el gimnasio a las seis.",("Ir todos los días","Mejorás, dormís poco",fx(o=2,f=-8)),("Tres veces por semana","Equilibrado",fx(o=1)),{}),
 ("libres","Los tiros libres","Fallaste dos que costaron el partido.",("Quedarte hasta meter 500","Obsesión sana",fx(c=6,f=-4)),("No darle vueltas","Confiar",risk(0.5,fx(c=5),fx(c=-8))),{}),
 ("mano-mala","La mano débil","Todos los rivales te mandan para ese lado.",("Entrenarla en juegos","Incómodo al principio",risk(0.65,fx(o=3),fx(c=-6))),("Fuera de la cancha","Lento y seguro",fx(o=1,f=-3)),dict(maxAge=26)),
 ("yoga","Yoga","Un veterano jura que le alargó la carrera.",("Probar","Ganás físico",fx(f=8)),("No es lo tuyo","Sin cambios",fx(c=2)),dict(minAge=28)),
 ("conmocion","Golpe en la cabeza","Chocaste y estuviste mareado.",("Cumplir el protocolo","Lo sano",fx(f=4,c=-3)),("Decir que estás bien","Peligroso",risk(0.4,fx(r=4),fx(f=-20,r=-6))),{}),
 ("espalda","La espalda","Te levantás duro todas las mañanas.",("Rutina de core","Constancia",fx(f=10,o=-1)),("Analgésicos y a jugar","Pan para hoy",risk(0.5,fx(c=4),fx(f=-18))),dict(minAge=29)),
 ("peso","Volviste pesado","La balanza marca cinco kilos de más.",("Dieta estricta","Sacrificio",fx(f=10,c=-4)),("Se baja jugando","Riesgo",risk(0.4,fx(c=3),fx(f=-14,r=-5))),{}),
 ("zaga-rival","El novato rival","Un recién llegado dice que te va a anular.",("Salir a buscarlo","Duelo de la semana",risk(0.6,fx(r=9,c=9),fx(r=-5,c=-8))),("Ignorarlo","Jugás tu partido",fx(c=2)),dict(minAge=24)),
 ("tanking","Equipo en liquidación","La franquicia apunta al Draft y te piden jugar menos en marzo.",("Acatar","Cuidás el físico",fx(f=10,c=-6)),("Exigir jugar","La gente te banca",fx(r=5,c=3,f=-6)),{}),
 ("asistente","Plan individual","Un asistente te ofrece una hora extra diaria.",("Aceptar","Mejorás con desgaste",fx(o=2,f=-6)),("Ver video en casa","Liviano",fx(o=1,c=-2)),dict(maxAge=27)),
 ("banco-fria","Cuartos sin entrar","El entrenador te tuvo sentado todo el final.",("Pedir explicaciones","Puede caer mal",risk(0.55,fx(c=8),fx(c=-8,r=-3))),("Responder en la práctica","Paciencia",fx(o=1,c=-2)),dict(roles=["Promesa","Rotación"])),
 ("jugada-final","Te dibujan la jugada","Primera vez que la última es para vos.",("Tirar","Para eso estás",risk(0.45,fx(c=15,r=8),fx(c=-9))),("Asistir al que está solo","Lectura de juego",fx(c=4,r=2)),dict(roles=["Rotación","Titular"])),
 ("foto-rival","Foto con la camiseta equivocada","Te sacaron con los colores del clásico rival.",("Pedir disculpas","Se enfría",fx(r=-2,c=-2)),("Reírte del tema","Puede explotar",risk(0.5,fx(r=5),fx(r=-9,c=-5))),{}),
 ("redes","Trasnoche en redes","Contestaste comentarios a las tres de la mañana.",("Contratar a alguien","Orden",fx(c=6,m=-50000)),("Seguir vos","Auténtico y expuesto",risk(0.45,fx(r=7),fx(r=-8,c=-6))),dict(when={"money":[50000,10**10]})),
 ("documental","Documental","Una plataforma quiere seguirte toda la temporada.",("Abrir la puerta","Fama y ruido",risk(0.65,fx(r=10,m=1500000),fx(r=3,c=-10,m=1500000))),("Cerrarla","Privacidad",fx(c=5)),dict(when={"reputation":[60,100]})),
 ("familia-cerca","La familia se muda","Quieren venir a vivir con vos.",("Traerlos","Contención",fx(c=10,m=-200000)),("Visitas cortas","Concentración",fx(o=1,c=-5)),dict(maxAge=25,when={"money":[200000,10**10]})),
 ("hijo","Nace tu primer hijo","El parto cae en medio de una gira.",("Volver a casa","Lo que importa",fx(c=12,r=2,f=-3)),("Jugar y volver después","La prensa opina",risk(0.5,fx(r=3,c=-3),fx(r=-4,c=-8))),dict(minAge=25)),
 ("entorno","El entorno","Amigos de la infancia viven de tu sueldo.",("Poner límites","Duele, ordena",fx(c=-4,r=2,m=200000)),("Seguir bancando","Lealtad cara",fx(c=4,m=-700000)),dict(when={"money":[2000000,10**10]})),
 ("casino","La noche previa","El plantel sale y mañana hay partido.",("Salir","Grupo feliz, piernas no",risk(0.6,fx(c=7,f=-6),fx(f=-10,r=-7))),("Quedarte","Profesional",fx(f=4)),dict(maxAge=30)),
 ("restaurante","Tu restaurante","Te proponen poner tu nombre.",("Invertir US$500 mil","Puede rendir",risk(0.45,fx(m=1200000,r=4),fx(m=-500000,c=-4))),("No","Tranquilidad",{}),dict(minAge=25,when={"money":[500000,10**10]})),
 ("franquicia-acciones","Negocio de tu futuro","Un fondo te ofrece entrar en un equipo de otra liga.",("Poner US$5 millones","Visión o capricho",risk(0.55,fx(m=9000000,r=5),fx(m=-5000000,c=-4))),("Todavía no","Foco en jugar",fx(c=2)),dict(minAge=30,when={"money":[5000000,10**10]})),
 ("sindicato","Representante del plantel","Te proponen para el sindicato de jugadores.",("Asumir","Influencia y reuniones",fx(r=7,f=-4)),("Pasar","Solo jugar",fx(c=3)),dict(minAge=28)),
 ("escuela-basquet","Gira en tu país","Te piden dar clínicas en el verano.",("Recorrer todo","Ídolo en casa",fx(r=8,c=5,f=-6)),("Un solo fin de semana","Medido",fx(r=3)),dict(when={"reputation":[30,100]})),
 ("numero","La camiseta","Llega una figura que quiere tu número.",("Cedérselo","Gesto de grupo",fx(r=3,c=-2,m=250000)),("Es tuyo","Carácter",fx(c=5,r=-2)),dict(minAge=22)),
 ("apuestas","Un mensaje raro","Alguien ofrece plata por información del vestuario.",("Denunciarlo a la liga","Lo correcto",fx(r=5,c=3)),("Borrarlo y callar","Puede salpicarte",risk(0.6,fx(c=-4),fx(r=-15,c=-10))),{}),
 ("arbitro","El árbitro","Sentís que no te cobran nada.",("Hablarle con respeto","Se gana con tiempo",fx(c=4,r=2)),("Protestar fuerte","Multa posible",risk(0.4,fx(c=7),fx(m=-50000,r=-4))),dict(minAge=22)),
 ("navidad","El partido de Navidad","Horario central, mira el mundo entero.",("Salir a lucirte","Vidriera",risk(0.55,fx(r=10,c=8),fx(r=-3,c=-6))),("Jugar para el equipo","Sobrio",fx(c=3,r=2)),dict(roles=["Titular","Estrella"])),
 ("racha-mala","Diez derrotas seguidas","Nadie habla en el micro.",("Convocar una reunión","Liderazgo",risk(0.6,fx(r=7,c=8),fx(c=-8))),("Cuidar tus números","Te sirve a vos",fx(o=1,r=-4)),{}),
 ("ovacion","Vuelta a tu ex casa","Volvés a una ciudad donde jugaste.",("Saludar a la gente","Buen recuerdo",fx(r=4,c=3)),("Salir a romperla","Revancha",risk(0.5,fx(c=10,r=5),fx(c=-7))),dict(minAge=25)),
 ("descanso-allstar","El parate de febrero","Podés irte a la playa o seguir.",("Desconectar","Recuperás",fx(f=10,c=4)),("Entrenar","Llegás afilado",fx(o=1,f=-5)),{}),
 ("zurda","Especialista defensivo","Te ofrecen estudiar a cada rival.",("Tomar el reto","Atrás se gana",fx(o=1,r=4,f=-4)),("Priorizar el ataque","Lo que vende",fx(c=4)),{}),
 ("leyenda-critica","La leyenda te critica","Un ex campeón dice por televisión que sos puro número.",("Invitarlo a charlar","Humildad",fx(o=1,r=3)),("Cruzarlo","Titulares",risk(0.5,fx(r=8,c=6),fx(r=-9,c=-6))),dict(minAge=23,when={"reputation":[35,100]})),
 ("minimo-anillo","Cazar el anillo","Tu agente sugiere resignar plata por un candidato.",("Pensarlo en serio","Cabeza de campeón",fx(o=1,m=-1000000)),("Cobrar lo que valés","Dignidad",fx(c=5)),dict(minAge=33,when={"money":[1000000,10**10]})),
 ("homenaje","Récord de la franquicia","Te preparan un homenaje en pleno partido.",("Disfrutarlo","Momento único",fx(r=6,c=8)),("Que sea breve","Foco",fx(c=3,r=2)),dict(minAge=30,when={"reputation":[60,100]})),
]
for id_, title, text, a, b, cond in MAS:
    ev(id_, title, text, a, b, **cond)

out = Path(__file__).resolve().parent.parent / "src/data/nba.json"
clubs = [[BASE + i, n, c, s, a] for i, (a, n, c, s) in enumerate(F)]
out.write_text(json.dumps({"clubs": clubs, "events": E, "records": records}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(clubs), "franquicias", len(E), "eventos")
