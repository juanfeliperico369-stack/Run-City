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
UMBRALES = ((6.148714, -75.423014), (6.180358, -75.423225))   # el umbral 36 (al sur) y el 18 (al norte)
ANCHO_PISTA, ANCHO_RODAJE, ANCHO_SERVICIO = 45.0, 23.0, 7.0
PLATAFORMA = (30215.0, 17020.0, 30405.0, 17560.0)   # x0, z0, x1, z1: entre la terminal y la pista, desde los muelles
RODAJES_Z = (17100.0, 17460.0)                     # las dos calles de rodaje salen de la plataforma a esta altura (z)
CRUCE_LLEGADAS = (29873.14, 17436.88)              # el cruce de Llegadas, Salidas y la vía de la glorieta (un vértice real)
SERVICIO = [(30020.0, 17560.0), (29930.0, 17500.0)]   # por el norte de la terminal, a 80 m de su punta


def _linea(a, b, paso, cortes=()):
    """los puntos de a a b cada «paso» metros, con los puntos de «cortes» (donde se une otra vía) incluidos exactos"""
    L = math.dist(a, b); s = sorted({*np.arange(0.0, L, paso).tolist(), L, *[c for c in cortes if 0 < c < L]})
    return [(a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L) for t in s]


def piezas(Tira, de_latlon, relieve, tiras):
    """las tiras del aeropuerto (Tira de craquear.py) y un resumen; relieve(x, z) es el SRTM; tiras, las del Motor del Valle"""
    s36, s18 = (de_latlon(*u) for u in UMBRALES)
    largo = math.dist(s36, s18)
    # la pista: la cota, una recta ajustada al relieve a lo largo de ella
    d = np.linspace(0, largo, 141); xs = s36[0] + (s18[0] - s36[0]) * d / largo; zs = s36[1] + (s18[1] - s36[1]) * d / largo
    pend, base = np.polyfit(d, relieve(xs, zs), 1)
    cota_pista = lambda x, z: float(base + pend * ((x - s36[0]) * (s18[0] - s36[0]) + (z - s36[1]) * (s18[1] - s36[1])) / largo)
    en_pista = lambda z: s36[0] + (s18[0] - s36[0]) * (z - s36[1]) / (s18[1] - s36[1])   # la x del eje de la pista a la altura z
    cortes = [(z - s36[1]) / (s18[1] - s36[1]) * largo for z in RODAJES_Z]
    pista = _linea(s36, s18, 25.0, cortes)
    # la plataforma: plana, a la mediana del relieve bajo ella; su eje, de sur a norte por el medio
    x0, z0, x1, z1 = PLATAFORMA; xm = (x0 + x1) / 2
    gx, gz = np.meshgrid(np.arange(x0, x1, 10.0), np.arange(z0, z1, 10.0)); cota_plat = float(np.median(relieve(gx.ravel(), gz.ravel())))
    plataforma = _linea((xm, z0), (xm, z1), 30.0, [z - z0 for z in RODAJES_Z])
    # el servicio: del cruce de Llegadas (su cota, la de la vía real que pasa por ahí) al extremo norte de la plataforma
    cerca = [t for t in tiras if t.capa == 0 and t.linea.distance(_punto(CRUCE_LLEGADAS)) < 0.05]
    if not cerca: raise SystemExit('✗ el aeropuerto: no está el cruce de Llegadas y Salidas en las vías (¿falta `sanear --corredores`?)')
    cota_cruce = cerca[0].altura(*CRUCE_LLEGADAS)
    servicio = [(xm, z1), *SERVICIO, CRUCE_LLEGADAS]
    out = [Tira(10, 'Pista 18/36', ANCHO_PISTA, 0, *_xz(pista), [cota_pista(x, z) for x, z in pista]),
           Tira(12, 'Plataforma del aeropuerto', x1 - x0, 0, *_xz(plataforma), [cota_plat] * len(plataforma))]
    for z in RODAJES_Z:
        r = [(xm, z), (en_pista(z), z)]; out.append(Tira(11, 'Calle de rodaje', ANCHO_RODAJE, 0, *_xz(r), [cota_plat, cota_pista(*r[1])]))
    acum = np.concatenate([[0], np.cumsum([math.dist(a, b) for a, b in zip(servicio, servicio[1:])])])
    out.append(Tira(1, 'Vía de servicio del aeropuerto', ANCHO_SERVICIO, 0, *_xz(servicio), list(cota_plat + (cota_cruce - cota_plat) * acum / acum[-1])))
    resumen = {'pista_m': round(largo), 'pendiente_pista': round(float(pend), 5), 'cota_pista_m': [round(cota_pista(*s36), 1), round(cota_pista(*s18), 1)],
               'cota_plataforma_m': round(cota_plat, 1)}
    return out, resumen


def _punto(p):
    from shapely.geometry import Point
    return Point(*p)


def _xz(pts): return np.array([p[0] for p in pts], np.float64), np.array([p[1] for p in pts], np.float64)
