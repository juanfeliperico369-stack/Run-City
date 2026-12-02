"""Run City · F3 · ruta 2a: el aeropuerto José María Córdova (Rionegro) a escala real.

Las vías de verdad hasta la terminal (la Variante Las Palmas, la Conexión Vial Aburrá - Oriente, Llegadas y Salidas) vienen
del Motor del Valle 1.3.3 (`motor.mjs sanear --corredores`). Lo que OSM no trae como vía, porque son superficies (aeroway) y el
Motor del Valle no las lee, sale de aquí:
  - la pista 18/36, con sus umbrales reales (las bases de datos aeronáuticas: 6,180358 N 75,423225 O y 6,148714 N 75,423014 O),
    de 45 m de ancho y unos 3 500 m de largo;
  - la plataforma, frente a los muelles de la terminal (la huella real de OSM llega hasta x = 30 202 m), sin pisar edificios;
  - dos calles de rodaje, de la plataforma a la pista;
  - la vía de servicio que une la plataforma con el cruce de Llegadas y Salidas, al norte de la terminal (sin pasar por ella).
La cota sale del relieve (SRTM): la pista, una recta ajustada a lo largo de ella (una pista no tiene lomas); la plataforma, plana a
la mediana del relieve bajo ella; el rodaje y el servicio, en rampa entre sus dos extremos. Todo en metros del valle (x al
oriente, z al norte), como las tiras de craquear.py, para que se noden, se partan por sectores y aplanen el suelo igual que las
calles. El rodaje y la plataforma son aproximados (la forma general de la plataforma real, no su trazado exacto)."""
import math

import numpy as np

# los tipos propios del aeropuerto (craquear.TIPOS: red, tipo del tramo y andén nominal): sin andén, ni tráfico (más de 2 carriles)
TIPOS_AEROPUERTO = {10: ('vial', 'pista', 0.0), 11: ('vial', 'rodaje', 0.0), 12: ('vial', 'plataforma', 0.0)}
PRIORIDAD_AEROPUERTO = {10: 9, 11: 8, 12: 7}
ANCHO_RODAJE, ANCHO_SERVICIO = 23.0, 7.0
# los aeropuertos del valle (F3, ruta 2): los umbrales de la pista (bases de datos aeronáuticas), la plataforma (su eje en metros del
# valle, o paralela a la pista a cierta distancia al oriente, entre dos alturas z), las calles de rodaje (en qué fracción del eje de la
# plataforma salen, perpendiculares a la pista) y la vía de servicio (desde qué extremo de la plataforma, por qué puntos y hasta qué
# vértice de una calle real). El rodaje y la plataforma son aproximados: la forma general, no el trazado exacto
AEROPUERTOS = {
    # el José María Córdova (Rionegro, ruta 2a): la plataforma frente a los muelles de la terminal (la huella de OSM llega hasta
    # x = 30 202 m) y el servicio por el norte de la terminal, a 80 m de su punta, hasta el cruce de Llegadas y Salidas
    'jmc': {'umbrales': ((6.148714, -75.423014), (6.180358, -75.423225)), 'ancho': 45.0, 'pista': 'Pista 18/36',
            'plataforma': {'eje': ((30310.0, 17020.0), (30310.0, 17560.0)), 'ancho': 190.0, 'nombre': 'Plataforma del aeropuerto'},
            'rodajes': (80 / 540, 440 / 540),
            'servicio': {'desde': 1, 'puntos': [(30020.0, 17560.0), (29930.0, 17500.0)], 'cruce': (29873.14, 17436.88)}},
    # el Olaya Herrera (Medellín, F3.2 del documento maestro): la pista 02/20 de 2 500 m; la plataforma paralela, a 148 m al
    # oriente, frente a la terminal y sin tocar las dos barras de OSM que salen de ella (x ≥ 12 277 m); el servicio hasta la Calle 8B
    'eoh': {'umbrales': ((6.208750, -75.592642), (6.231167, -75.588397)), 'ancho': 38.0, 'pista': 'Pista 02/20',
            'plataforma': {'paralela': 148.0, 'z': (22300.0, 22800.0), 'ancho': 56.0, 'nombre': 'Plataforma del Olaya Herrera'},
            'rodajes': (0.15, 0.85),
            'servicio': {'desde': 0, 'puntos': [], 'cruce': (12253.75, 22270.06)}},
}


def _linea(a, b, paso, cortes=()):
    """los puntos de a a b cada «paso» metros, con los puntos de «cortes» (a esas distancias, donde se une otra vía) incluidos exactos"""
    L = math.dist(a, b); s = sorted({*np.arange(0.0, L, paso).tolist(), L, *[c for c in cortes if 0 < c < L]})
    return [(a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L) for t in s]


def piezas(Tira, de_latlon, relieve, tiras, cual='jmc'):
    """las tiras de un aeropuerto (Tira de craquear.py) y un resumen; relieve(x, z) es el SRTM; tiras, las del Motor del Valle"""
    A = AEROPUERTOS[cual]
    s0, s1 = (de_latlon(*u) for u in A['umbrales'])
    largo = math.dist(s0, s1); d = ((s1[0] - s0[0]) / largo, (s1[1] - s0[1]) / largo); oriente = (d[1], -d[0])   # a la derecha, mirando al norte
    # la pista: la cota, una recta ajustada al relieve a lo largo de ella (una pista no tiene lomas)
    t = np.linspace(0, largo, 141); pend, base = np.polyfit(t, relieve(s0[0] + d[0] * t, s0[1] + d[1] * t), 1)
    sobre = lambda x, z: (x - s0[0]) * d[0] + (z - s0[1]) * d[1]                     # la distancia a lo largo de la pista
    cota_pista = lambda x, z: float(base + pend * sobre(x, z))
    en_pista = lambda x, z: (s0[0] + d[0] * sobre(x, z), s0[1] + d[1] * sobre(x, z))   # el pie de la perpendicular sobre el eje
    # la plataforma: su eje (dado o paralelo a la pista); plana, a la mediana del relieve bajo ella
    P = A['plataforma']
    if 'eje' in P: a, b = P['eje']
    else:
        za, zb = P['z']; ta, tb = (za - s0[1]) / d[1], (zb - s0[1]) / d[1]
        a = (s0[0] + d[0] * ta + oriente[0] * P['paralela'], s0[1] + d[1] * ta + oriente[1] * P['paralela'])
        b = (s0[0] + d[0] * tb + oriente[0] * P['paralela'], s0[1] + d[1] * tb + oriente[1] * P['paralela'])
    Lp = math.dist(a, b); u = ((b[0] - a[0]) / Lp, (b[1] - a[1]) / Lp); n = (u[1], -u[0])
    rej = [(a[0] + u[0] * i + n[0] * j, a[1] + u[1] * i + n[1] * j) for i in np.arange(0, Lp, 10.0) for j in np.arange(-P['ancho'] / 2, P['ancho'] / 2, 10.0)]
    cota_plat = float(np.median(relieve(np.array([q[0] for q in rej]), np.array([q[1] for q in rej]))))
    salidas = [(a[0] + u[0] * f * Lp, a[1] + u[1] * f * Lp) for f in A['rodajes']]
    plataforma = _linea(a, b, 30.0, [f * Lp for f in A['rodajes']])
    pista = _linea(s0, s1, 25.0, [sobre(*en_pista(*q)) for q in salidas])
    # el servicio: del extremo de la plataforma a la calle real (con la cota de esa calle en ese vértice)
    S = A['servicio']; cruce = S['cruce']
    cerca = [tr for tr in tiras if tr.capa == 0 and tr.linea.distance(_punto(cruce)) < 0.05]
    if not cerca: raise SystemExit(f'✗ el aeropuerto {cual}: la calle del servicio no está en las vías de la zona (¿falta `sanear --corredores`, o la zona no la cubre?)')
    cota_cruce = cerca[0].altura(*cruce)
    servicio = [(a, b)[S['desde']], *S['puntos'], cruce]
    out = [Tira(10, A['pista'], A['ancho'], 0, *_xz(pista), [cota_pista(x, z) for x, z in pista]),
           Tira(12, P['nombre'], P['ancho'], 0, *_xz(plataforma), [cota_plat] * len(plataforma))]
    for q in salidas:
        r = [q, en_pista(*q)]; out.append(Tira(11, 'Calle de rodaje', ANCHO_RODAJE, 0, *_xz(r), [cota_plat, cota_pista(*r[1])]))
    acum = np.concatenate([[0], np.cumsum([math.dist(p, q) for p, q in zip(servicio, servicio[1:])])])
    out.append(Tira(1, 'Vía de servicio del aeropuerto', ANCHO_SERVICIO, 0, *_xz(servicio), list(cota_plat + (cota_cruce - cota_plat) * acum / acum[-1])))
    resumen = {'aeropuerto': cual, 'pista_m': round(largo), 'pendiente_pista': round(float(pend), 5), 'cota_pista_m': [round(cota_pista(*s0), 1), round(cota_pista(*s1), 1)],
               'cota_plataforma_m': round(cota_plat, 1)}
    return out, resumen


def _punto(p):
    from shapely.geometry import Point
    return Point(*p)


def _xz(pts): return np.array([p[0] for p in pts], np.float64), np.array([p[1] for p in pts], np.float64)
