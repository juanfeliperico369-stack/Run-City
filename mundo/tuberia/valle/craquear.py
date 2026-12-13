#!/usr/bin/env python3
"""Run City · F3 · A-F3-1: el craqueo del valle (plan § 13) a sectores, en el formato de Orbe. La primera rebanada: el Centro.

Lee lo que deja el Motor del Valle (BicicletasUno/motor-valle, `node motor-valle/motor.mjs fuentes` y `sanear`):
  - salida/sanear/vias_m.bin y rasante.bin: el eje de cada vía en metros, con su cota cada 5 m, su capa (puentes) y su ancho;
  - salida/sanear/huellas.parquet: las huellas saneadas (ninguna sobre una vía ni sobre el agua), con sus pisos o su altura;
  - geo/cache/dem: el relieve SRTM (AWS Terrain Tiles, terrarium z13); geo/cache/water.parquet: el río;
  - y de los datos del juego que arma el mismo motor (BicicletasUno/src/data: valle.json y valle.bin), los barrios oficiales
    y los parques con su nombre.
Escribe <salida>/<id>.json (sectores de 250 m: la mitad de los de Orbe, para que el Centro denso quepa en 200 KB por sector)
e <salida>/indice.json, que el juego y la escena del motor cargan como el de Orbe: con las dependencias de cada sector (los
vecinos dueños de los nodos de sus tramos), los barrios, el inicio y `tipo: valle`.

Coordenadas de Run City (docs/peticiones/2026-11-29-f3-el-valle.md § 3): metros, x al oriente y z al norte, con origen en
lon −75,70 y lat 6,015. Del Motor del Valle (x al oriente, y al sur desde lat 6,46): x = x_valle, z = 49 205,4 − y_valle.

Las reglas del craqueo (§ 13), y cómo se cumplen aquí:
  - ningún edificio sobre una vía ni sobre el agua: las huellas ya vienen saneadas (la ley de soberanía vial del motor);
  - cada vía con su ancho real (el de la malla vial oficial o el de su clase, anchos.json) y su rasante (cota suavizada);
  - las casas ancladas a la ladera: su base es el punto más bajo del relieve bajo la huella;
  - el relieve se iguala a la rasante bajo cada vía de la capa 0, así lo que se ve es lo que se pisa;
  - la red continua: los cruces a nivel comparten nodo (se nodan las líneas) y se guarda la red conectada más grande.
Datos: © colaboradores de OpenStreetMap (ODbL), vía Overture Maps Foundation; relieve SRTM (NASA), AWS Terrain Tiles.

Uso: python3 mundo/tuberia/valle/craquear.py --motor-valle ../BicicletasUno/motor-valle [--zona centro] [--salida mundo/valle/ciudad]
"""
import argparse, json, math, os, re, struct, sys, unicodedata, zlib
from collections import defaultdict
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely
from shapely.geometry import LineString, MultiLineString, Point, Polygon, box
from shapely.strtree import STRtree
from PIL import Image

LON0, LATN, LATS = -75.70, 6.46, 6.015
KXM = 111320 * math.cos(math.radians((LATN + LATS) / 2)); KYM = 110574.0
ALTO = (LATN - LATS) * KYM                     # 49 205,43 m: z = ALTO − y_valle
TAM, PASO_RELIEVE = 250, 10                     # sectores de 250 m, relieve cada 10 m (26 × 26)
CAJA_CENTRO = (13250, 25000, 16000, 27000)   # del río (Parques del Río y la Alpujarra) al Parque Bicentenario; de Prado a San Antonio
PARADA_BERRIO = {'id': 'parada_berrio', 'nombre': 'La parada de los buses al aeropuerto · Parque Berrío', 'lat': 6.24985, 'lon': -75.57035,
                 'nota': 'en Medellín, los buses al aeropuerto de Rionegro salen del Centro, a una cuadra del Parque Berrío'}
# el aeropuerto José María Córdova (Rionegro) y su camino hasta el Alto de Las Palmas (F3, ruta 2a, 1‑dic): la caja de la terminal y
# la pista (alineada a 250 m, en metros del valle) y el eje del camino real: el más corto por la red del Motor del Valle 1.3.3
# (`sanear --corredores`), del Alto a Llegadas, 17,2 km por la Avenida de Las Palmas, la Variante Las Palmas y la Conexión Vial
# Aburrá - Oriente (simplificado a 90 m); las vías, con sus curvas exactas, salen de las tiras. La pista y la plataforma: aeropuerto.py
CAJA_AEROPUERTO = (29750, 14750, 30750, 18500)
EJE_AEROPUERTO = [(6.15391, -75.5384), (6.15337, -75.53274), (6.15796, -75.5252), (6.15943, -75.51631), (6.16327, -75.51429), (6.1596, -75.50617),
                  (6.16305, -75.50262), (6.17028, -75.50109), (6.16997, -75.49824), (6.17249, -75.49777), (6.17475, -75.49452), (6.17395, -75.49208),
                  (6.16874, -75.48819), (6.16769, -75.48532), (6.16956, -75.48335), (6.16942, -75.4797), (6.17489, -75.47547), (6.17136, -75.47228),
                  (6.16779, -75.46385), (6.16306, -75.45957), (6.16395, -75.45407), (6.16881, -75.45454), (6.17167, -75.45146), (6.17717, -75.44849),
                  (6.1788, -75.44402), (6.17745, -75.43779), (6.17138, -75.43187), (6.17124, -75.42877)]
PUERTA_AEROPUERTO = {'id': 'aeropuerto_rionegro', 'nombre': 'El aeropuerto José María Córdova · Llegadas', 'lat': 6.17062, 'lon': -75.42818,
                     'nota': 'donde aterriza el viaje en avión desde Orbe (en Llegadas, frente a la terminal); de aquí se baja al valle por la '
                             'Variante y la Avenida Las Palmas, o en el bus del aeropuerto hasta el Alto de Las Palmas o el Parque Berrío'}
HITOS_AEROPUERTO = {'jmc': [('terminal_jmc', 'Terminal del aeropuerto José María Córdova', 'edificio', 6.171456, -75.427438, 18)],
                    'eoh': [('terminal_eoh', 'Terminal del aeropuerto Olaya Herrera', 'edificio', 6.21894, -75.58686, 14)]}
# la tanda 1 de la ruta 2b (el valle entero por tandas): el río y su valle al sur y al occidente del Centro, de Laureles y el estadio
# a Guayabal, con el aeropuerto Olaya Herrera (F3.2 del documento maestro) y El Poblado bajo hasta la Aguacatala
CAJA_T1 = (11250, 20500, 16000, 27000)
EJE_LLEGADA = [(6.15392, -75.53840), (6.17103, -75.54622), (6.20187, -75.54412), (6.21155, -75.54654), (6.21566, -75.55212),
               (6.21754, -75.56441), (6.2290, -75.5672), (6.2373, -75.5683)]   # el eje aproximado de la bajada, del Alto al Centro (el del #48)
# las zonas: un conjunto de celdas de 250 m, de cajas (alineadas a 250 m: x0, z0, x1, z1) y corredores (las celdas a menos de
# «ancho» metros de un eje en lat/lon) y vías (las celdas a menos de «ancho» metros de las vías reales cuyo nombre casa, a menos de
# «busqueda» metros del eje), con sus puertas a Orbe, su inicio y sus escenas (lo que lee juego/src/valle.js)
ZONAS = {
    'centro': {'nombre': 'el Centro', 'partes': [('caja', CAJA_CENTRO)], 'puertas': [PARADA_BERRIO], 'inicio': 'parada_berrio', 'escenas': []},
    # la llegada de la F3, a escala real (el autor, 29‑nov): la bajada por Las Palmas, del Alto (a 2500 m, donde llega el bus del
    # aeropuerto mientras el Motor del Valle no traiga Rionegro) a El Poblado y por la Avenida Las Palmas hasta el Centro. El eje,
    # las puertas y la escena son los del #48 (Claude B), para que su capa del juego funcione igual
    'llegada': {'nombre': 'la llegada: Las Palmas y el Centro', 'partes': [
        ('caja', CAJA_CENTRO),
        ('corredor', 400, EJE_LLEGADA),
        ('via', 350, r'Las Palmas', EJE_LLEGADA, 1500)],   # y la vía real, con sus curvas: ningún pedazo queda suelto
        'puertas': [{'id': 'alto_palmas', 'nombre': 'El Alto de Las Palmas · el bus del aeropuerto', 'lat': 6.15392, 'lon': -75.53840,
                     'nota': 'donde empieza la bajada: aquí espera el Señor Lugares a quien sube del aeropuerto de Rionegro'},
                    PARADA_BERRIO],
        'inicio': 'alto_palmas',
        'escenas': [{'id': 'mirador_valle_despeje', 'lat': 6.20187, 'lon': -75.54412, 'radio': 90,
                     'nota': 'en la bajada, donde se abre la vista del valle: el Señor Lugares avisa de las últimas curvas'}]},
}
# la llegada con el aeropuerto de Rionegro (F3, ruta 2a): la de siempre más la caja de la terminal y la pista, el corredor de 300 m del
# camino real y sus vías con las curvas exactas (los nombres de OSM de cada tramo). El hueco de 580 m que dejaba sueltas las vías de la
# terminal era la Conexión Vial Aburrá - Oriente, que faltaba entre las guías de `geo/corredores.json` (Motor del Valle 1.3.3)
ZONAS['llegada_aeropuerto'] = {**ZONAS['llegada'], 'nombre': 'la llegada con el aeropuerto de Rionegro', 'aeropuertos': ['jmc'], 'partes': ZONAS['llegada']['partes'] + [
    ('caja', CAJA_AEROPUERTO), ('corredor', 300, EJE_AEROPUERTO),
    ('via', 300, r'Avenida de Las Palmas|Rotonda Las Palmas|Variante Las Palmas|Conexión Vial Aburrá - Oriente|Acceso Llegadas|Departures', EJE_AEROPUERTO, 400)],
    'puertas': ZONAS['llegada']['puertas'] + [PUERTA_AEROPUERTO]}
# la tanda 1 de la ruta 2b: la llegada con el aeropuerto de Rionegro, más el río, Laureles, Guayabal y el Olaya Herrera
ZONAS['valle_t1'] = {**ZONAS['llegada_aeropuerto'], 'nombre': 'la llegada, el río y el Olaya Herrera', 'aeropuertos': ['jmc', 'eoh'],
                     'partes': ZONAS['llegada_aeropuerto']['partes'] + [('caja', CAJA_T1)]}
# la tanda 2 de la ruta 2b (2‑dic): el norte del río, del Hospital y la Universidad a Acevedo, con Castilla, Aranjuez bajo, Moravia,
# el Parque Norte, el Jardín Botánico y Pilarica (la caja, alineada a 250 m: 19 × 20 celdas). Bello y Niquía quedan para la tanda 3
CAJA_T2 = (12000, 27000, 16750, 32000)
ZONAS['valle_t2'] = {**ZONAS['valle_t1'], 'nombre': 'el valle, del Olaya Herrera a Castilla', 'partes': ZONAS['valle_t1']['partes'] + [('caja', CAJA_T2)]}
# la tanda 3 de la ruta 2b (2‑dic): Bello y Niquía, de Madera al norte de Niquía, con París, el centro de Bello y Fontidueño (la
# caja, alineada a 250 m: 16 × 24 celdas). La línea A llega a Niquía
CAJA_T3 = (14250, 32000, 18250, 38000)
ZONAS['valle_t3'] = {**ZONAS['valle_t2'], 'nombre': 'el valle, del Olaya Herrera a Niquía', 'partes': ZONAS['valle_t2']['partes'] + [('caja', CAJA_T3)]}
# la tanda 4 de la ruta 2b (2‑dic): el nororiente, de Villa Hermosa a Santo Domingo, con Manrique, Aranjuez alto, Popular y Santa
# Cruz, por donde sube el cable K (la caja, alineada a 250 m: 7 × 22 celdas, en la ladera oriental)
CAJA_T4 = (16750, 26500, 18500, 32000)
ZONAS['valle_t4'] = {**ZONAS['valle_t3'], 'nombre': 'el valle, del Olaya Herrera a Niquía y el nororiente', 'partes': ZONAS['valle_t3']['partes'] + [('caja', CAJA_T4)]}
# la tanda 5 de la ruta 2b (2‑dic): el occidente, de La América y San Javier a Robledo y la Facultad de Minas, con Calasanz y el
# 20 de Julio en la ladera (la caja, alineada a 250 m: 13 × 24 celdas; Belén va con el sur)
CAJA_T5 = (8750, 25000, 12000, 31000)
ZONAS['valle_t5'] = {**ZONAS['valle_t4'], 'nombre': 'el valle, del Olaya Herrera a Niquía, el nororiente y el occidente', 'partes': ZONAS['valle_t4']['partes'] + [('caja', CAJA_T5)]}
# la tanda 6 de la ruta 2b (2‑dic): el primer tramo del sur, con Belén (y Belén Rincón en la ladera) y la franja de Guayabal sur, la
# Aguacatala, Ayurá, Los Balsos y el norte de Envigado (dos cajas alineadas a 250 m: 10 × 18 y 28 × 8 celdas)
CAJA_T6_BELEN, CAJA_T6_SUR = (8750, 20500, 11250, 25000), (9000, 18500, 16000, 20500)
ZONAS['valle_t6'] = {**ZONAS['valle_t5'], 'nombre': 'el valle, de Niquía al norte de Envigado', 'partes': ZONAS['valle_t5']['partes'] + [('caja', CAJA_T6_BELEN), ('caja', CAJA_T6_SUR)]}
# la tanda 7 de la ruta 2b (2‑dic): el segundo tramo del sur, con Itagüí, Envigado y Sabaneta, de Ditaires a la Loma del Escobero
# (la caja, alineada a 250 m: 30 × 15 celdas). La línea A llega a Sabaneta
CAJA_T7 = (8000, 14750, 15500, 18500)
ZONAS['valle_t7'] = {**ZONAS['valle_t6'], 'nombre': 'el valle, de Niquía a Sabaneta', 'partes': ZONAS['valle_t6']['partes'] + [('caja', CAJA_T7)]}
# la tanda 8 de la ruta 2b (2‑dic, ya en el formato 2): Copacabana, de Machado y el oriente de Niquía al centro del pueblo, y La
# Estrella, al occidente de Sabaneta (dos cajas alineadas a 250 m: 18 × 13 y 10 × 15 celdas)
CAJA_T8_COPACABANA, CAJA_T8_ESTRELLA = (18250, 35250, 22750, 38500), (5500, 13750, 8000, 17500)
ZONAS['valle_t8'] = {**ZONAS['valle_t7'], 'nombre': 'el valle, de La Estrella a Copacabana', 'partes': ZONAS['valle_t7']['partes'] + [('caja', CAJA_T8_COPACABANA), ('caja', CAJA_T8_ESTRELLA)]}
# la tanda 9 de la ruta 2b (2‑dic): el centro oriente, las comunas 8 y 9 (Villa Hermosa y Buenos Aires, con los cables H y M y
# la parte alta del norte de El Poblado), y la franja que quedó sin craquear entre las cajas de las tandas 1, 6 y 7 (El Poblado
# alto y el oriente de Envigado). Dos cajas alineadas a 250 m: 14 × 22 y 4 × 27 celdas
CAJA_T9_ORIENTE, CAJA_T9_FRANJA = (16000, 21500, 19500, 27000), (15500, 14750, 16500, 21500)
ZONAS['valle_t9'] = {**ZONAS['valle_t8'], 'nombre': 'el valle, de La Estrella a Copacabana con el centro oriente', 'partes': ZONAS['valle_t8']['partes'] + [('caja', CAJA_T9_ORIENTE), ('caja', CAJA_T9_FRANJA)]}
# la tanda 10 de la ruta 2b (2‑dic, el autor: «cerrar lo que falta» de la F3): el norte, río abajo desde Copacabana. Las cajas van
# donde están las construcciones (contadas por celda en las huellas saneadas): el norte y el oriente de Copacabana, Girardota con
# su autopista, Hatillo y el casco de Barbosa (alineadas a 250 m: 17 × 13, 33 × 16, 15 × 14, 22 × 14 y 13 × 13 celdas). De Hatillo
# a Barbosa, la vía real «Hatillo - Barbosa» (las celdas a menos de 150 m de ella, buscada a 400 m de su eje). Suman 1 472 celdas
CAJA_T10_COPA_ORIENTE, CAJA_T10_COPA_NORTE = (22750, 35250, 27000, 38500), (18750, 38500, 27000, 42500)
CAJA_T10_GIRARDOTA, CAJA_T10_HATILLO, CAJA_T10_BARBOSA = (27000, 38500, 30750, 42000), (30750, 41750, 36250, 45250), (39250, 45000, 42500, 48250)
EJE_HATILLO_BARBOSA = [(6.41132, -75.39401), (6.41113, -75.38713), (6.41365, -75.38332), (6.41276, -75.37547), (6.41462, -75.37324), (6.41494, -75.36682),
                       (6.42, -75.36138), (6.42144, -75.35627), (6.42454, -75.35582), (6.42742, -75.35309), (6.43042, -75.34556), (6.44151, -75.3325)]
ZONAS['valle_t10'] = {**ZONAS['valle_t9'], 'nombre': 'el valle, de La Estrella a Barbosa', 'partes': ZONAS['valle_t9']['partes'] + [
    ('caja', CAJA_T10_COPA_ORIENTE), ('caja', CAJA_T10_COPA_NORTE), ('caja', CAJA_T10_GIRARDOTA), ('caja', CAJA_T10_HATILLO),
    ('via', 150, r'^Hatillo - Barbosa$', EJE_HATILLO_BARBOSA, 400), ('caja', CAJA_T10_BARBOSA)]}
# la tanda 11 (2‑dic): el sur. El borde de Sabaneta y La Estrella que quedó por fuera de las tandas 7 y 8, La Tablaza y Caldas, por
# la Troncal de Occidente y la Carrera 50 (tres cajas alineadas a 250 m: 24 × 9, 14 × 10 y 15 × 13 celdas). Con ella, el valle
# va de Barbosa a Caldas: 511 celdas más, 5 780 en total
CAJA_T11_BORDE, CAJA_T11_TABLAZA, CAJA_T11_CALDAS = (5500, 12500, 11500, 14750), (5750, 10000, 9250, 12500), (5750, 6750, 9500, 10000)
ZONAS['valle_t11'] = {**ZONAS['valle_t10'], 'nombre': 'el valle, de Caldas a Barbosa', 'partes': ZONAS['valle_t10']['partes'] + [
    ('caja', CAJA_T11_BORDE), ('caja', CAJA_T11_TABLAZA), ('caja', CAJA_T11_CALDAS)]}
NOMBRES_LINEA = {'A': 'Línea A', 'B': 'Línea B', 'T': 'Tranvía de Ayacucho (Línea T)'}   # sin la marca de la empresa (plan § 11.5)
MARCAS = [('Metro de Medellín', 'El Transporte Público'), ('Metroplús', 'la línea de buses rápidos'), ('EnCicla', 'Las Bicis')]
def sin_marcas(texto):
    for a, b in MARCAS: texto = texto.replace(a, b)
    return texto


class Zona:
    """La zona del craqueo: sus celdas de 250 m (las encerradas también, para que no queden huecos de mar), su forma y su caja."""
    def __init__(self, definicion, tiras=()):
        celdas = set()
        for parte in definicion['partes']:
            if parte[0] == 'via':
                eje = LineString([de_latlon(la, lo) for la, lo in parte[3]]).buffer(parte[4])
                for t in tiras:
                    if not re.search(parte[2], t.nombre or '') or not t.linea.intersects(eje): continue
                    g = t.linea.intersection(eje); bx = g.buffer(parte[1]).bounds
                    celdas |= {(i, j) for i in range(int(bx[0] // TAM), int(bx[2] // TAM) + 1) for j in range(int(bx[1] // TAM), int(bx[3] // TAM) + 1)
                               if box(i * TAM, j * TAM, (i + 1) * TAM, (j + 1) * TAM).distance(g) <= parte[1]}
                continue
            if parte[0] == 'caja':
                x0, z0, x1, z1 = parte[1]
                celdas |= {(i, j) for i in range(int(x0 // TAM), int(x1 // TAM)) for j in range(int(z0 // TAM), int(z1 // TAM))}
            else:
                eje = LineString([de_latlon(la, lo) for la, lo in parte[2]]); bx = eje.buffer(parte[1] + TAM).bounds
                celdas |= {(i, j) for i in range(int(bx[0] // TAM), int(bx[2] // TAM) + 1) for j in range(int(bx[1] // TAM), int(bx[3] // TAM) + 1)
                           if box(i * TAM, j * TAM, (i + 1) * TAM, (j + 1) * TAM).distance(eje) <= parte[1]}
        forma = shapely.unary_union([box(i * TAM, j * TAM, (i + 1) * TAM, (j + 1) * TAM) for i, j in celdas])
        if forma.geom_type != 'Polygon': raise SystemExit('✗ la zona no es una sola pieza: revisa sus cajas y corredores')
        for hueco in forma.interiors:
            h = Polygon(hueco); bx = h.bounds
            celdas |= {(i, j) for i in range(int(bx[0] // TAM), int(bx[2] // TAM) + 1) for j in range(int(bx[1] // TAM), int(bx[3] // TAM) + 1)
                       if h.contains(Point((i + 0.5) * TAM, (j + 0.5) * TAM))}
        self.celdas = celdas
        self.forma = shapely.unary_union([box(i * TAM, j * TAM, (i + 1) * TAM, (j + 1) * TAM) for i, j in celdas])
        I = [c[0] for c in celdas]; J = [c[1] for c in celdas]
        self.caja = (min(I) * TAM, min(J) * TAM, (max(I) + 1) * TAM, (max(J) + 1) * TAM)
    def dentro(self, x, z): return (int(x // TAM), int(z // TAM)) in self.celdas
    def sid(self, x, z):
        """el sector de un punto; en el borde de dos celdas, la que sí es de la zona, y lo que asoma por fuera, al de adentro"""
        i, j = int(x // TAM), int(z // TAM)
        for di, dj in ((0, 0), (-1, 0), (0, -1), (-1, -1), (1, 0), (0, 1), (1, 1), (1, -1), (-1, 1)):
            if (i + di, j + dj) in self.celdas: return f'V{i + di}_{j + dj}'
        c = min(self.celdas, key=lambda c: (math.dist(((c[0] + 0.5) * TAM, (c[1] + 0.5) * TAM), (x, z)), c))
        return f'V{c[0]}_{c[1]}'
# los 9 hitos de la ficha del Centro (docs/zonas/centro.md, G-4), con su nombre limpio (sin marcas) y su coordenada verificada
HITOS_CENTRO = [   # (id, nombre, tipo, lat, lon, alto de la ficha en m: «Alto MC4», de motorcity/docs/sitios/sitios.json). El nombre es el
    # real donde se puede usar (lugares y edificios públicos e históricos) y referencial solo para marcas y empresas (el autor, 29‑nov)
    ('torre_aguja', 'Torre de la Aguja', 'edificio', 6.250136, -75.566060, 175),   # 175 m: la altura oficial (Alcaldía de Medellín; § 2c, de Eón)
    ('palacio_cultura', 'Palacio de la Cultura Rafael Uribe Uribe', 'edificio', 6.251705, -75.568210, 24),
    ('plaza_botero', 'Plaza Botero', 'plaza', 6.251829, -75.568199, 0),
    ('museo_antioquia', 'Museo de Antioquia', 'edificio', 6.252403, -75.569144, 20),
    ('parque_berrio', 'Basílica de La Candelaria', 'edificio', 6.249958, -75.567388, 16),
    ('catedral_bolivar', 'Catedral Metropolitana', 'edificio', 6.254030, -75.563926, 30),
    ('palacio_nacional', 'Palacio Nacional', 'edificio', 6.249010, -75.570401, 24),
    ('teatro_playa', 'Teatro Pablo Tobón Uribe', 'edificio', 6.247459, -75.559109, 14),
    ('casa_memoria', 'Museo Casa de la Memoria', 'edificio', 6.245899, -75.556501, 12),
]
# los hitos del valle fuera de la ficha del Centro (§ 2c): su huella real lleva el modelo de Eón (#57) con hitos-valle.mjs
HITOS_VALLE = [('estadio_atanasio', 'Estadio Atanasio Girardot', 'edificio', 6.2565, -75.5900, 30)]
BIOMAS = ['centro', 'ladera_ladrillo', 'residencial_verde', 'industrial_rio', 'rural_montana', 'costa']   # salida/sanear/biomas.json


def pisos_estimados(ident, area, bioma):
    """sin altura ni pisos en los datos (la mayoría): una cuenta de pisos verosímil para su bioma y su tamaño, fija por su id
    (así sale igual en cada corrida). Se marca `altura_fuente: estimada`, para cambiarla cuando haya dato (catastro o cotejo)."""
    h = int.from_bytes(ident.encode()[-6:].ljust(6, b'0'), 'little') % 1000 / 1000
    b = BIOMAS[bioma] if bioma is not None and 0 <= bioma < len(BIOMAS) else 'residencial_verde'
    if b == 'centro': return int(min(16, max(2, round(3 + area / 160 + h * 4))))
    if b == 'residencial_verde': return int(min(10, max(1, round(2 + area / 350 + h * 3))))
    if b == 'ladera_ladrillo': return int(min(5, max(1, round(2 + h * 2.5))))
    if b == 'industrial_rio': return int(min(4, max(1, round(1 + area / 900 + h))))
    return int(min(3, max(1, round(1 + h * 1.5))))
# tipo de vía del Motor del Valle → red, tipo de Orbe, andén (m) y carriles. 1 calle, 2 avenida, 3 autopista, 4 carrera,
# 5 ciclorruta, 6 peatonal (7 escalas, 8 senderos y 9 quebradas no entran en esta rebanada)
TIPOS = {1: ('vial', 'local', 1.3), 2: ('vial', 'avenida', 1.3), 3: ('vial', 'carretera', 1.3), 4: ('vial', 'local', 1.3),
         5: ('ciclovia', 'troncal', 0.3), 6: ('vial', 'peatonal', 0.3)}
PRIORIDAD = {3: 6, 2: 5, 4: 4, 1: 3, 6: 2, 5: 1}   # si dos vías comparten un trozo, gana la mayor
sys.path.insert(0, str(Path(__file__).resolve().parent.parent)); import sector_formato   # noqa: E402  el formato 2 de los sectores (2‑dic)
from empaquetar import json_canonico, LIMITE as LIMITE_RCS1   # noqa: E402  el tope del paquete RCS1 (200 KB de JSON canónico por sector)
TOPE_RCS1 = LIMITE_RCS1 - 1000   # con 1 KB de margen
from aeropuerto import TIPOS_AEROPUERTO, PRIORIDAD_AEROPUERTO   # noqa: E402  la pista, el rodaje y la plataforma (ruta 2a)
TIPOS.update(TIPOS_AEROPUERTO); PRIORIDAD.update(PRIORIDAD_AEROPUERTO)
FUENTE = ('Motor del Valle (BicicletasUno/motor-valle): © colaboradores de OpenStreetMap (ODbL), vía Overture Maps Foundation; '
          'relieve SRTM (NASA), AWS Terrain Tiles; huellas saneadas y rasante de la versión 1.3')


def a_valle(x, z): return x, ALTO - z
def de_latlon(lat, lon): return (lon - LON0) * KXM, (lat - LATS) * KYM
def slug(s): return re.sub(r'[^a-z0-9]+', '_', unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()).strip('_')


# ---------------- los barrios oficiales y los parques, de los datos del juego (BicicletasUno/src/data) ----------------
# los nombres de los parques: los reales, menos las marcas y las empresas, que van con un nombre referencial (el autor, 29‑nov;
# plan § 11.5); None: no entra (sin nombre). Los que ya son un hito de la ficha se quitan por cercanía
NOMBRES_LIMPIOS = [(r'^plaza mayor', 'Plaza de Ferias'), (r'^uva ', 'Parque de la Imaginación'), (r'^parques del r[ií]o', 'Parques del Río'),
                   (r'estaci[oó]n ta ', 'Plazoleta Estación Bicentenario'), (r'estaci[oó]n prado', 'Plazoleta Estación Prado'),
                   (r'^jard[ií]n p[uú]blico teatro', 'Jardín del Teatro Pablo Tobón Uribe'), (r'^plazoleta$', None)]


def nombre_limpio(nombre):
    for patron, otro in NOMBRES_LIMPIOS:
        if re.search(patron, nombre.strip(), re.I): return otro
    return nombre.strip()


def barrios_y_parques(datos, zona, hitos_ficha):
    """Los barrios vienen en casillas de 80 m (valle.bin, tras las casillas, el relieve, los municipios y las comunas): cada
    barrio es la unión de sus casillas dentro de la zona. Los parques, un punto con su nombre (los repetidos a menos de 60 m,
    uno solo)."""
    M = json.loads((datos / 'valle.json').read_text(encoding='utf-8'))
    vb = zlib.decompress((datos / 'valle.bin').read_bytes(), -15)
    mW, mH, L = M['mW'], M['mH'], 8 * M['tile']
    assert mW == math.ceil(M['W'] / 8) and mH == math.ceil(M['H'] / 8), 'valle.bin: la rejilla de barrios no es de 8 casillas'
    bar = np.frombuffer(vb, dtype='<u2', count=mW * mH, offset=M['W'] * M['H'] + 2 * M['eW'] * M['eH'] + 2 * mW * mH).reshape(mH, mW)
    x0, z0, x1, z1 = zona.caja; celdas = defaultdict(list)
    for j in range(max(0, int((ALTO - z1) // L)), min(mH, math.ceil((ALTO - z0) / L))):
        for i in range(max(0, int(x0 // L)), min(mW, math.ceil(x1 / L))):
            if bar[j, i]: celdas[int(bar[j, i])].append(box(i * L, ALTO - (j + 1) * L, (i + 1) * L, ALTO - j * L))
    barrios = []
    for b, cs in sorted(celdas.items()):
        g = shapely.unary_union(cs).intersection(zona.forma).simplify(0.5)
        partes = sorted((p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > 400), key=lambda p: -p.area)
        for k, p in enumerate(partes):
            nombre = M['barrios'][b - 1]
            barrios.append({'id': 'b_' + slug(nombre) + (f'_{k + 1}' if k else ''), 'nombre': nombre, 'zona': 0, 'rural': False,
                            'poligono': [[round(x, 1), round(z, 1)] for x, z in list(p.exterior.coords)[:-1]], 'area': p.area, 'forma': p})
    barrios.sort(key=lambda b: (b['area'], b['id']))   # los pequeños primero: el juego toma el primero que contiene el punto (los enclaves)
    U, parques = M['tile'] / M['vq'], []
    clave = lambda n: ' '.join(w for w in slug(n).split('_') if w not in ('de', 'del', 'la', 'las', 'los', 'el'))   # «Parque de San Antonio» = «Parque San Antonio»
    for p in M['parques']:
        nombre, x, z = nombre_limpio(p[0]), p[1] * U, ALTO - p[2] * U
        if not nombre or not zona.dentro(x, z): continue
        if any(math.dist((x, z), h) < 60 for h in hitos_ficha) or any(math.dist((x, z), q['posicion']) < 60 or clave(q['nombre']) == clave(nombre) for q in parques): continue
        parques.append({'id': 'parque_' + slug(nombre), 'nombre': nombre, 'tipo': 'parque', 'posicion': [round(x, 1), round(z, 1)],
                        'fuente': 'parques con nombre del Motor del Valle (OpenStreetMap y el espacio público de Catastro)'})
    return barrios, parques, M['src']


def fuera_del_rio(objetos, agua, franja=None):
    """ninguna casa sobre el río: lo que entra en la franja de su eje (la misma de validar.py y del dibujo del juego) se recorta, y si
    queda muy chico, se quita. El Motor del Valle sanea contra el polígono del agua, que en algunos tramos es más angosto que el río del
    juego (tanda 1: un edificio de diez pisos junto al río metía 45 m² en la franja)"""
    franja = RIO_FRANJA if franja is None else franja
    rio = [LineString([p[:2] for p in w['puntos']]).buffer(franja + 0.15) for w in agua if len(w['puntos']) > 1]
    if not rio: return objetos
    arbol = STRtree(rio); salida = []; recortados = quitados = 0
    for o in objetos:
        pol = shapely.Polygon(o['huella']); toca = [rio[i] for i in arbol.query(pol, predicate='intersects')]
        if not toca or o.get('hito'): salida.append(o); continue
        resto = pol.difference(shapely.unary_union(toca))
        if resto.geom_type == 'MultiPolygon': resto = max(resto.geoms, key=lambda g: g.area)
        if resto.is_empty or resto.geom_type != 'Polygon' or resto.area < 12: quitados += 1; continue
        q = []
        for x, z in resto.exterior.coords[:-1]:
            p = (round(x, 2), round(z, 2))
            if not q or p != q[-1]: q.append(p)
        if len(q) > 1 and q[0] == q[-1]: q.pop()
        nuevo = shapely.Polygon(q) if len(q) >= 3 else None
        if nuevo is None or not nuevo.is_valid or nuevo.area < 12: quitados += 1; continue
        o['huella'] = [list(p) for p in q]; recortados += 1; salida.append(o)
    if recortados or quitados: print(f'fuera del río: {recortados} huellas recortadas y {quitados} quitadas', file=sys.stderr)
    return salida


def lugares_fuera(mv, zona, barrios, propios):
    """Lo de la zona que no cubre ningún barrio oficial (fuera de los 10 municipios, como Rionegro, o una vereda sin barrio en
    valle.bin): primero sus lugares propios (el aeropuerto) y lo demás, la zona rural de su municipio (los «county» de Overture en
    div.parquet del Motor del Valle). Todos rurales: el suelo, de vegetación; sin relleno de manzanas (rellenar.perfil_de_barrio)."""
    resto = zona.forma.difference(shapely.unary_union([b['forma'] for b in barrios])) if barrios else zona.forma
    nuevos = []
    def poner(nombre, g):
        partes = sorted((p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > 2000), key=lambda p: -p.area)
        for k, p in enumerate(partes):
            p = shapely.Polygon(p.exterior).simplify(0.5)
            nuevos.append({'id': 'b_' + slug(nombre) + (f'_{k + 1}' if k else ''), 'nombre': nombre, 'zona': 0, 'rural': True,
                           'poligono': [[round(x, 1), round(z, 1)] for x, z in list(p.exterior.coords)[:-1]], 'area': p.area, 'forma': p})
    for nombre, forma in propios:
        poner(nombre, resto.intersection(forma)); resto = resto.difference(forma)
    if resto.area > 2000:
        x0, z0, x1, z1 = resto.bounds; lon0, lon1 = LON0 + x0 / KXM, LON0 + x1 / KXM; lat0, lat1 = LATS + z0 / KYM, LATS + z1 / KYM
        for r in pq.read_table(Path(mv) / 'geo' / 'cache' / 'div.parquet').to_pylist():
            if r['subtype'] != 'county' or r['class'] != 'land' or not r['name']: continue
            g = shapely.from_wkt(r['wkt'])
            if not g.intersects(box(lon0, lat0, lon1, lat1)): continue
            g = shapely.transform(g, lambda c: np.column_stack(de_latlon(c[:, 1], c[:, 0]))).intersection(resto)
            if g.is_empty: continue
            poner(r['name'] + ' · zona rural', g); resto = resto.difference(g)
    if nuevos: print('los lugares fuera de los barrios oficiales:', sorted({b['nombre'] for b in nuevos}), file=sys.stderr)
    todos = barrios + nuevos
    todos.sort(key=lambda b: (b['area'], b['id']))   # los pequeños primero: el juego toma el primero que contiene el punto
    return todos


def sin_huecos(p):
    """Un polígono con huecos como un solo anillo, con un corte de ancho cero hasta cada hueco: el juego pregunta «dentro» con
    un solo anillo (par-impar), y así ningún árbol ni banca cae en el hueco (una casa o un kiosco dentro del parque)."""
    ext = list(p.exterior.coords)[:-1]
    for h in p.interiors:
        hc = list(h.coords)[:-1]
        i, j = min(((i, j) for i in range(len(ext)) for j in range(len(hc))), key=lambda ij: math.dist(ext[ij[0]], hc[ij[1]]))
        ext = ext[:i + 1] + hc[j:] + hc[:j + 1] + ext[i:]
    return ext


def parques_con_forma(parques, mv, zona, objetos, tramos):
    """La forma de cada parque: el área verde o la plaza más pequeña de Overture (landuse) que contiene su punto, sin las
    calzadas ni los edificios, para que el juego la vista (árboles, bancas, flores) sin pisar nada. Sin forma, queda como punto."""
    x0, z0, x1, z1 = zona.caja; lon0, lon1 = LON0 + (x0 - 50) / KXM, LON0 + (x1 + 50) / KXM; lat0, lat1 = LATS + (z0 - 50) / KYM, LATS + (z1 + 50) / KYM
    formas = []
    for r in pq.read_table(Path(mv) / 'geo' / 'cache' / 'landuse.parquet', columns=['class', 'wkt']).to_pylist():
        if r['class'] not in ('park', 'garden', 'plaza', 'recreation_ground', 'village_green', 'grass', 'playground'): continue
        g = shapely.from_wkt(r['wkt']); bx = g.bounds
        if bx[2] < lon0 or bx[0] > lon1 or bx[3] < lat0 or bx[1] > lat1: continue
        formas.append(shapely.transform(g, lambda c: np.column_stack([(c[:, 0] - LON0) * KXM, (c[:, 1] - LATS) * KYM])))
    arbol_f = STRtree(formas)
    obst = [shapely.Polygon(o['huella']).buffer(1.0) for o in objetos] + \
           [LineString(t['puntos']).buffer(t['t'].ancho / 2 + 0.6) for t in tramos if TIPOS[t['t'].k][0] == 'vial' and TIPOS[t['t'].k][1] != 'peatonal']
    arbol_o = STRtree(obst); usadas = set()
    for q in parques:
        P = Point(*q['posicion']); dentro = [int(i) for i in arbol_f.query(P, predicate='within')]
        k = min(dentro, key=lambda i: (formas[i].area, i)) if dentro else None
        if k is None or k in usadas: q['tipo'] = 'punto'; continue   # sin forma, o la misma de otro parque (no se viste dos veces)
        usadas.add(k); f = formas[k].intersection(zona.forma)
        cerca = [obst[i] for i in arbol_o.query(f, predicate='intersects')]
        if cerca: f = f.difference(shapely.unary_union(cerca))
        partes = sorted((p for p in getattr(f, 'geoms', [f]) if p.geom_type == 'Polygon' and p.area > 150), key=lambda p: -p.area)
        if not partes: q['tipo'] = 'punto'; continue
        forma = partes[0].simplify(0.3)
        q['poligono'] = [[round(x, 1), round(z, 1)] for x, z in sin_huecos(forma)]
        q['area_m2'] = round(forma.area)
        if not forma.contains(P): rp = forma.representative_point(); q['posicion'] = [round(rp.x, 1), round(rp.y, 1)]


# ---------------- el relieve: el mosaico SRTM de ~19 m, como geo/rasante.py ----------------
class Relieve:
    def __init__(self, carpeta):
        Z = 13; tiles = {}
        for f in os.listdir(carpeta):
            if not f.endswith('.png'): continue
            z, x, y = map(int, f[:-4].split('_')); a = np.asarray(Image.open(os.path.join(carpeta, f)).convert('RGB')).astype(np.float64)
            tiles[(x, y)] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
        xs, ys = [k[0] for k in tiles], [k[1] for k in tiles]; self.X0, self.Y0, self.Z = min(xs), min(ys), Z
        self.mos = np.zeros(((max(ys) - self.Y0 + 1) * 256, (max(xs) - self.X0 + 1) * 256))
        for (x, y), a in tiles.items(): self.mos[(y - self.Y0) * 256:(y - self.Y0 + 1) * 256, (x - self.X0) * 256:(x - self.X0 + 1) * 256] = a

    def __call__(self, x, z):
        """la altura (m) en (x, z) de Run City: bilineal sobre el mosaico"""
        x = np.asarray(x, dtype=np.float64); z = np.asarray(z, dtype=np.float64)
        lon = LON0 + x / KXM; lat = LATS + z / KYM; n = 2 ** self.Z * 256
        px = (lon + 180) / 360 * n - self.X0 * 256; r = np.radians(lat); py = (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * n - self.Y0 * 256
        M = self.mos; i = np.clip(np.floor(px).astype(int), 0, M.shape[1] - 2); j = np.clip(np.floor(py).astype(int), 0, M.shape[0] - 2); fx = px - i; fy = py - j
        return M[j, i] * (1 - fx) * (1 - fy) + M[j, i + 1] * fx * (1 - fy) + M[j + 1, i] * (1 - fx) * fy + M[j + 1, i + 1] * fx * fy


class Suelo:
    """el suelo de la ciudad. El SRTM es un modelo de superficie: en el Centro mide también los techos, y entre calles deja lomas
    que no existen. Las vías sí van a ras de piso, así que donde hay vías cerca (a menos de 70 m) el suelo se interpola de su
    rasante (inverso de la distancia al cuadrado), y se funde con el SRTM a medida que se alejan; lejos de las vías, el SRTM."""
    def __init__(self, relieve, tiras0, paso=5.0, celda=50.0):
        self.relieve, self.celda, pts = relieve, celda, []
        for t in tiras0:
            n = max(2, int(t.linea.length // paso) + 1)
            for d in np.linspace(0, t.linea.length, n):
                q = t.linea.interpolate(d); pts.append((q.x, q.y, float(np.interp(d, t.d, t.z))))
        self.P = np.array(pts) if pts else np.zeros((0, 3)); self.cubos = defaultdict(list)
        for i, (x, z, _) in enumerate(self.P): self.cubos[(int(x // celda), int(z // celda))].append(i)

    def __call__(self, x, z, radio=70.0):
        x = np.atleast_1d(np.asarray(x, np.float64)); z = np.atleast_1d(np.asarray(z, np.float64)); h = self.relieve(x, z)
        for k in range(len(x)):
            cx, cz = int(x[k] // self.celda), int(z[k] // self.celda); idx = []
            for a in (-2, -1, 0, 1, 2):
                for b in (-2, -1, 0, 1, 2): idx += self.cubos.get((cx + a, cz + b), [])
            if len(idx) < 4: continue
            Q = self.P[idx]; d = np.hypot(Q[:, 0] - x[k], Q[:, 1] - z[k]); m = d < radio
            if m.sum() < 4: continue
            w = 1 / np.maximum(d[m], 2.0) ** 2; hv = float((w * Q[m, 2]).sum() / w.sum())
            f = min(1.0, max(0.0, (radio - d.min()) / 30.0)); h[k] = hv * f + h[k] * (1 - f)
        return h

    def urbano(self, x, z, radio=150.0):
        """el suelo bajo los edificios altos (8‑dic): ahí el SRTM mide sus techos (la Alpujarra: 30 m sobre la plaza). Solo las
        rasantes de las vías de alrededor, hasta radio m (inverso de la distancia al cuadrado); None si no hay vías"""
        cx, cz = int(x // self.celda), int(z // self.celda); r = int(math.ceil(radio / self.celda)); idx = []
        for a in range(-r, r + 1):
            for b in range(-r, r + 1): idx += self.cubos.get((cx + a, cz + b), [])
        if len(idx) < 4: return None
        Q = self.P[idx]; d = np.hypot(Q[:, 0] - x, Q[:, 1] - z); m = d < radio
        if m.sum() < 4: return None
        w = 1 / np.maximum(d[m], 2.0) ** 2; return float((w * Q[m, 2]).sum() / w.sum())


# ---------------- las vías del Motor del Valle ----------------
def cargar_vias(path):
    b = zlib.decompress(open(path, 'rb').read()); _, _, n = struct.unpack_from('<4sII', b, 0); o = 12; L = []
    for _ in range(n):
        k, nm, nom, w2, np_ = struct.unpack_from('<BHHBI', b, o); o += 10
        P = np.frombuffer(b[o:o + np_ * 8], '<f4').reshape(-1, 2).astype(np.float64); o += np_ * 8; L.append((k, nm, nom, w2, P))
    return L


def leer_rasante(path):
    b = zlib.decompress(open(path, 'rb').read()); _, _, n = struct.unpack_from('<4sII', b, 0); o = 12; R = []
    for _ in range(n):
        m, = struct.unpack_from('<I', b, o); o += 4
        R.append(np.frombuffer(b[o:o + m * 18], dtype=np.dtype([('x', '<f4'), ('y', '<f4'), ('z', '<f4'), ('s', '<f4'), ('capa', 'i1'), ('rampa', 'u1')]))); o += m * 18
    return R


class Tira:
    """un trozo de vía de una sola capa, con su cota a lo largo (para interpolar la de cualquier punto). Desde el 8‑dic la cota es
    la de la rasante cada 5 m (perfil), no solo la de los vértices: entre dos vértices lejanos la vía sube y baja con el terreno"""
    __slots__ = ('k', 'nombre', 'ancho', 'capa', 'linea', 'd', 'z', 'fijo')
    def __init__(self, k, nombre, ancho, capa, xs, zs, alturas, perfil=None, fijo=None):
        self.k, self.nombre, self.ancho, self.capa = k, nombre, ancho, capa
        self.linea = LineString(np.column_stack([xs, zs]))
        self.d = np.concatenate([[0], np.cumsum(np.hypot(np.diff(xs), np.diff(zs)))]); self.z = np.asarray(alturas, np.float64)
        if perfil is not None: self.d, self.z = perfil
        self.fijo = fijo   # las muestras de las rampas a un puente o un túnel: armonizar() no las toca
    def altura(self, x, z): return float(np.interp(self.linea.project(Point(x, z)), self.d, self.z))


PEND_VIA = 0.30   # la pendiente más fuerte de una vía, salvo que sus dos nodos pidan más (las calles más empinadas del mundo rondan el 35 %)


def rasante_suave(rs, rz, capas, rampa, ancho=40.0, pend=PEND_VIA, liso=10.0, lejos=30.0):
    """la rasante suave (8‑dic). La del Motor del Valle sigue el SRTM vía por vía, y el SRTM es un modelo de superficie: donde hay
    un edificio junto a la vía mide el techo, y la Carrera 46 subía y bajaba 20 m en 15 m. En cada trozo de la capa 0 (lejos de
    las rampas de los puentes y los túneles):
    1. una apertura de ancho m (el mínimo y después el máximo en la ventana): quita los bultos de menos de ancho m, que son techos y
       copas, y deja igual una cuesta pareja (la apertura de una recta es la misma recta);
    2. la pendiente, a lo sumo pend (las calles más empinadas del mundo rondan el 35 %);
    3. un promedio de ±liso m, para que no queden quiebres.
    Devuelve la cota nueva de cada muestra"""
    z = np.asarray(rz, np.float64).copy(); n = len(z)
    if n < 3: return z
    s = np.asarray(rs, np.float64); c0 = np.asarray(capas) == 0
    # lo que no se toca: otra capa, la rampa y lo que está a menos de lejos m de un cambio de capa
    cambios = s[np.flatnonzero(np.diff(c0.astype(np.int8))) + 1] if n > 1 else np.zeros(0)
    cerca = np.zeros(n, bool)
    for q in cambios: cerca |= np.abs(s - q) < lejos
    libre = c0 & ~(np.asarray(rampa) > 0) & ~cerca
    W = ancho + liso + 5.0
    # los trozos seguidos de la capa 0 se suavizan cada uno aparte (un puente no se mezcla con la calle de abajo)
    corte = np.flatnonzero(np.diff(c0.astype(np.int8))) + 1
    for a, b in zip(np.r_[0, corte], np.r_[corte, n]):
        if not c0[a] or b - a < 3: continue
        s0, z0 = s[a:b], z[a:b]
        # el reflejo impar en cada punta (una recta sigue recta): así la apertura y el promedio no tuercen las puntas, que son cruces
        i = np.flatnonzero(s0 - s0[0] <= W)[1:]; j = np.flatnonzero(s0[-1] - s0 <= W)[:-1]
        ss = np.concatenate([2 * s0[0] - s0[i][::-1], s0, 2 * s0[-1] - s0[j][::-1]])
        zz = np.concatenate([2 * z0[0] - z0[i][::-1], z0, 2 * z0[-1] - z0[j][::-1]])
        m = len(zz); lo = np.searchsorted(ss, ss - ancho / 2, 'left'); hi = np.searchsorted(ss, ss + ancho / 2, 'right')
        er = np.array([zz[lo[k]:hi[k]].min() for k in range(m)]); ap = np.array([er[lo[k]:hi[k]].max() for k in range(m)])
        for k in range(1, m):   # la pendiente máxima, hacia adelante y hacia atrás
            g = pend * (ss[k] - ss[k - 1]); ap[k] = min(max(ap[k], ap[k - 1] - g), ap[k - 1] + g)
        for k in range(m - 2, -1, -1):
            g = pend * (ss[k + 1] - ss[k]); ap[k] = min(max(ap[k], ap[k + 1] - g), ap[k + 1] + g)
        lo = np.searchsorted(ss, ss - liso, 'left'); hi = np.searchsorted(ss, ss + liso, 'right'); cs = np.concatenate([[0], np.cumsum(ap)])
        ap = ((cs[hi] - cs[lo]) / (hi - lo))[len(i):len(i) + b - a]
        q = libre[a:b]; z[a:b][q] = ap[q]
    return z


def tiras_de_la_zona(mv, caja, margen=40.0):
    sal = Path(mv) / 'salida' / 'sanear'
    V = cargar_vias(sal / 'vias_m.bin'); R = leer_rasante(sal / 'rasante.bin'); calles = json.load(open(sal / 'vias_m.bin.json'))['calles']
    if len(V) != len(R): raise SystemExit(f'✗ vias_m.bin ({len(V)}) y rasante.bin ({len(R)}) no van en el mismo orden: corre otra vez `motor.mjs sanear`')
    x0, z0, x1, z1 = caja; tiras = []
    for (k, nm, nom, w2, P), r in zip(V, R):
        if k not in TIPOS or len(r) < 2 or len(P) < 2: continue
        # la geometría es el eje exacto (vias_m.bin: los cruces comparten vértice); la cota y la capa salen de la rasante, por la
        # distancia a lo largo de la vía (rasante.bin la da cada 5 m sobre el mismo eje)
        xs = P[:, 0]; zs = ALTO - P[:, 1]
        if xs.max() < x0 - margen or xs.min() > x1 + margen or zs.max() < z0 - margen or zs.min() > z1 + margen: continue
        sv = np.concatenate([[0], np.cumsum(np.hypot(np.diff(xs), np.diff(zs)))])
        rs = r['s'].astype(np.float64); rz = rasante_suave(rs, r['z'], r['capa'], r['rampa']); alturas = np.interp(sv, rs, rz)
        capas = r['capa'].astype(int)[np.clip(np.searchsorted(rs, sv), 0, len(rs) - 1)]
        nombre = calles[nm - 1] if nm else (calles[nom - 1] if nom else '')
        corte = np.flatnonzero(np.diff(capas)) + 1
        for a, b in zip(np.r_[0, corte], np.r_[corte, len(xs)]):
            b2 = min(len(xs), b + 1)   # la tira llega hasta el primer punto de la capa siguiente (la rampa queda unida)
            if b2 - a < 2: continue
            # el perfil (8‑dic): los vértices y las muestras de la rasante de en medio (cada 5 m), con su cota
            s0, s1 = sv[a], sv[b2 - 1]
            dd = np.unique(np.concatenate([sv[a:b2], rs[(rs > s0 + 0.01) & (rs < s1 - 0.01)]]))
            rampa = r['rampa'][np.clip(np.searchsorted(rs, dd), 0, len(rs) - 1)] > 0
            fijo = rampa | ((a > 0) & (dd - s0 < 15)) | ((b < len(xs)) & (s1 - dd < 15))   # junto a un cambio de capa
            tiras.append(Tira(k, nombre, max(1.0, w2 / 2), int(capas[a]), xs[a:b2], zs[a:b2], alturas[a:b2],
                              perfil=(dd - s0, np.interp(dd, rs, rz)), fijo=fijo))
    return tiras


def armonizar(tiras, vueltas=6, celda=40.0, solape=0.9, gemelas=35.0, ladeo=0.05):
    """las vías a nivel que se pisan, a la misma altura (8‑dic). La rasante del Motor del Valle sale del SRTM vía por vía, y dos
    calzadas que se solapan (la Carrera 46 y los carriles del Metroplús, a 7 m) podían llegar con 10 m de diferencia: una quedaba
    enterrada y la otra flotando. Dos calzadas de la capa 0 cuyos ejes están más cerca que el 90 % de la suma de sus medios anchos
    son el mismo piso: cada muestra del perfil va hacia la altura de las de las otras vías que la pisan (Jacobi, unas vueltas).
    Las dos calzadas de una avenida (el mismo nombre, paralelas, a menos de gemelas m) quedan a lo sumo con un ladeo de 5 % entre
    ellas: la Avenida Carrera 62 llegaba con sus dos calzadas, a 16 m, con 4,5 m de diferencia. Las calles escalonadas en una
    ladera no se tocan (ni se solapan ni se llaman igual), ni las rampas a un puente o un túnel. Devuelve cuántas muestras
    cambiaron más de 0,5 m"""
    T0 = [t for t in tiras if t.capa == 0 and len(t.d) >= 2]
    if not T0: return 0
    xy = [shapely.get_coordinates(shapely.line_interpolate_point(t.linea, t.d)) for t in T0]
    X = np.concatenate([q[:, 0] for q in xy]); Z = np.concatenate([q[:, 1] for q in xy]); H0 = np.concatenate([t.z for t in T0])
    # la dirección de cada muestra (para las calzadas paralelas) y el nombre de su vía
    U = np.concatenate([np.gradient(q, axis=0) if len(q) > 1 else np.zeros_like(q) for q in xy]); U /= np.maximum(np.hypot(U[:, 0], U[:, 1]), 1e-9)[:, None]
    nombres = {}; N = np.concatenate([np.full(len(t.d), nombres.setdefault(t.nombre, len(nombres)) if t.nombre else -1) for t in T0])
    I = np.concatenate([np.full(len(t.d), k) for k, t in enumerate(T0)]); R = np.concatenate([np.full(len(t.d), t.ancho / 2) for t in T0])
    F = np.concatenate([t.fijo if t.fijo is not None else np.full(len(t.d), t.k in (10, 11, 12)) for t in T0])   # el aeropuerto, plano a propósito
    cx, cz = np.floor(X / celda).astype(np.int64), np.floor(Z / celda).astype(np.int64)
    grupos = defaultdict(list)
    for n, c in enumerate(zip(cx.tolist(), cz.tolist())): grupos[c].append(n)
    grupos = {c: np.array(v) for c, v in grupos.items()}
    PI, PJ, PG = [], [], []
    for (a, b), idx in grupos.items():
        idx = idx[~F[idx]]
        if not len(idx): continue
        blk = np.concatenate([grupos[c] for c in ((a + da, b + db) for da in (-1, 0, 1) for db in (-1, 0, 1)) if c in grupos])
        blk = blk[~F[blk]]
        d = np.hypot(X[idx][:, None] - X[blk][None], Z[idx][:, None] - Z[blk][None]); otra = I[idx][:, None] != I[blk][None]
        pisa = (d <= solape * (R[idx][:, None] + R[blk][None])) & otra
        par = np.abs(U[idx, 0][:, None] * U[blk, 0][None] + U[idx, 1][:, None] * U[blk, 1][None]) > 0.87   # a menos de 30°
        gem = ~pisa & otra & (d <= gemelas) & (N[idx][:, None] >= 0) & (N[idx][:, None] == N[blk][None]) & par
        for m, g in ((pisa, 0.0), (gem, ladeo)):
            pi, pj = np.nonzero(m); PI.append(idx[pi]); PJ.append(blk[pj]); PG.append(g * d[pi, pj])
    if not PI: return 0
    PI, PJ, PG = np.concatenate(PI), np.concatenate(PJ), np.concatenate(PG)
    if not len(PI): return 0
    H = H0.copy(); C = np.bincount(PI, minlength=len(H))
    for _ in range(vueltas):
        # cada pareja lleva la muestra hacia la otra hasta que la diferencia sea la permitida (0 si se pisan; el ladeo si son gemelas)
        S = np.bincount(PI, weights=H[PJ] + np.clip(H[PI] - H[PJ], -PG, PG), minlength=len(H)); H = np.where(C > 0, (H + S) / (1 + C), H)
    # el cambio se reparte a lo largo de cada vía (un promedio de ±15 m), para que donde empieza o termina el solape no quede un
    # escalón; las rampas siguen fijas
    o, D = 0, H - H0
    for t in T0:
        n = len(t.d); dz = D[o:o + n].copy(); f = F[o:o + n]; dz[f] = 0
        if n > 2:
            cs = np.concatenate([[0], np.cumsum(dz)]); cd = np.concatenate([[0], np.cumsum(np.ones(n))])
            lo = np.searchsorted(t.d, t.d - 15, 'left'); hi = np.searchsorted(t.d, t.d + 15, 'right')
            dz = (cs[hi] - cs[lo]) / np.maximum(cd[hi] - cd[lo], 1); dz[f] = 0
        t.z = H0[o:o + n] + dz; H[o:o + n] = t.z; o += n
    return int((np.abs(H - H0) > 0.5).sum())


# ---------------- la red: nodar, partir en los bordes de los sectores, nodos y tramos ----------------
def red_de_la_zona(tiras, zona):
    x0, z0, x1, z1 = zona.caja; marco = zona.forma.buffer(-0.02, join_style='mitre')   # 2 cm adentro: ningún nodo queda en el borde de afuera
    rejilla = [LineString([(x, z0 - 1), (x, z1 + 1)]) for x in np.arange(x0 + TAM, x1, TAM)] + [LineString([(x0 - 1, z), (x1 + 1, z)]) for z in np.arange(z0 + TAM, z1, TAM)]
    piezas = []
    for capa in sorted({t.capa for t in tiras}):
        de_capa = [t for t in tiras if t.capa == capa]
        lineas = []
        for t in de_capa:
            g = t.linea.intersection(marco)
            lineas += [h for h in getattr(g, 'geoms', [g]) if isinstance(h, LineString) and h.length > 0.05]
        if not lineas: continue
        nodadas = shapely.node(MultiLineString(lineas + rejilla))
        arbol = STRtree([t.linea for t in de_capa])
        for p in nodadas.geoms:
            if p.length < 0.05: continue
            m = p.interpolate(0.5, normalized=True)
            cand = [de_capa[i] for i in arbol.query(m, predicate='dwithin', distance=0.02)]
            if not cand: continue   # un trozo de la rejilla, no de una vía
            t = max(cand, key=lambda c: (PRIORIDAD[c.k], c.ancho))
            piezas.append((t, p))
    return piezas


# los ids de la red, estables (2‑dic, ruta 2b): salen de la posición al centímetro y no de un contador. Antes, sumar una tanda
# renumeraba todos los nodos y tramos, y git reescribía los 1 004 sectores viejos solo por los ids
B36 = '0123456789abcdefghijklmnopqrstuvwxyz'


def _b36(n):
    s = ''
    while True:
        n, r = divmod(n, 36); s = B36[r] + s
        if not n: return s


def id_posicion(pref, x, z):
    cx, cz = int(round(x * 100)), int(round(z * 100))
    assert 0 <= cx < 5_000_000 and 0 <= cz < 5_000_000, ('fuera del marco del valle', pref, x, z)   # de 0 a 50 km en x y en z
    return pref + _b36(cx * 5_000_000 + cz)


def con_alturas(t, q, clave, tol=0.15, corto=4.0):
    """los puntos de un tramo con su cota de la rasante (8‑dic). Antes el juego dibujaba cada vía recta entre sus dos nodos, y entre
    dos nodos lejanos la recta flotaba en las hondonadas y se enterraba en las lomas (el escaneo del 7‑dic: 6 242 vías flotando y
    8 485 enterradas, hasta 34 m). Ahora cada tramo lleva la cota de cada punto, y donde la rasante se aparta más de tol de la
    recta entre dos puntos se agrega el punto de la vía donde más se aparta (Douglas‑Peucker en la vertical), hasta que ningún
    trozo se aparte más de tol o mida menos de corto. Devuelve (puntos, alturas)"""
    s = [float(t.linea.project(Point(p))) for p in q]; h = [float(np.interp(v, t.d, t.z)) for v in s]
    P, H = [q[0]], [h[0]]

    def interior(s0, h0, s1, h1, p0, p1, prof=0):
        lo, hi = min(s0, s1), max(s0, s1)
        if hi - lo < corto or prof > 40: return
        m = (t.d > lo + 0.5) & (t.d < hi - 0.5)
        if not m.any(): return
        ds, zs = t.d[m], t.z[m]; dev = np.abs(zs - (h0 + (h1 - h0) * (ds - s0) / (s1 - s0))); k = int(dev.argmax())
        if dev[k] <= tol: return
        sm, hm = float(ds[k]), float(zs[k]); g = t.linea.interpolate(sm); pm = clave(g.x, g.y)
        if pm == p0 or pm == p1: return
        interior(s0, h0, sm, hm, p0, pm, prof + 1); P.append(pm); H.append(hm); interior(sm, hm, s1, h1, pm, p1, prof + 1)

    for i in range(1, len(q)):
        interior(s[i - 1], h[i - 1], s[i], h[i], q[i - 1], q[i]); P.append(q[i]); H.append(h[i])
    # (8‑dic) los puntos agregados salen de la tira de la rasante, que en una glorieta, un retorno o una vía partida no sigue el
    # trazo de este tramo: si alguno queda a más de 0,6 m de su trazo, fuera de orden a lo largo de él, o el tramo se cruza a sí
    # mismo (el validador lo rechaza), se queda con sus puntos de siempre y la cota en cada uno (73 tramos del valle, 8‑dic)
    if len(P) > len(q):
        L, ant = LineString(q), -1.0
        for p in P:
            g = Point(p); sp = L.project(g)
            if L.distance(g) > 0.6 or sp < ant - 0.05: return list(q), list(h)
            ant = max(ant, sp)
        if not LineString(P).is_simple: return list(q), list(h)
    return P, H


MIN_CICLO = 20.0   # (12‑dic) el pedazo de ciclorruta más corto que entra, en metros


def armar_red(piezas, caja, auditoria_ciclista=None, ciclovia_entera=True):
    x0, z0, x1, z1 = caja
    clave = lambda x, z: (round(x, 2), round(z, 2))
    nodos, alturas, grado = {}, defaultdict(list), defaultdict(set)
    tramos = []
    vistos = set()
    for t, p in piezas:
        c = list(p.simplify(0.25).coords)
        pts = [clave(*c[0])]
        for q in c[1:]:
            q = clave(*q)
            if q != pts[-1]: pts.append(q)
        if len(pts) < 2: continue
        a, b = pts[0], pts[-1]
        if a == b:   # un lazo: se parte en dos por la mitad
            if len(pts) < 4: continue
            mitad = len(pts) // 2; partes = [pts[:mitad + 1], pts[mitad:]]
        else: partes = [pts]
        for q in partes:
            red = TIPOS[t.k][0]; firma = (red, q[0], q[-1], len(q)); firma2 = (red, q[-1], q[0], len(q))
            if firma in vistos or firma2 in vistos: continue   # dos vías sobre el mismo trozo: queda una
            vistos.add(firma)
            for e in (q[0], q[-1]):
                alturas[e].append(t.altura(*e)); grado[e].add(t.k)
            q3, h3 = con_alturas(t, q, clave)
            tramos.append({'t': t, 'puntos': q3, 'alturas': h3, 'puntos0': q})   # puntos0: el id sale de aquí, como antes
    # los nodos: la cota es el promedio de las vías que llegan (la rasante ya da una sola cota por nodo)
    ids = {}
    for e in sorted(alturas):
        ids[e] = id_posicion('n', *e)   # la posición ya viene al centímetro (clave): un id por nodo
        nodos[ids[e]] = {'id': ids[e], 'posicion': [e[0], e[1]], 'altura_m': round(float(np.mean(alturas[e])), 2), 'grado': 0, 'tipos': grado[e]}
    for tr in tramos:
        tr['desde'], tr['hasta'] = ids[tr['puntos'][0]], ids[tr['puntos'][-1]]
        nodos[tr['desde']]['grado'] += 1; nodos[tr['hasta']]['grado'] += 1
    # X-1: conservar también componentes desconectados como evidencia, no inventar enlaces.
    if auditoria_ciclista is not None:
        cic = [tr for tr in tramos if TIPOS[tr['t'].k][0] == 'ciclovia']
        usados_c = {tr[k] for tr in cic for k in ('desde', 'hasta')}
        auditoria_ciclista.update({'fuente': FUENTE, 'caja_m': list(caja), 'nodos': [{**n, 'tipos': sorted(n['tipos'])} for k,n in nodos.items() if k in usados_c], 'tramos': [{'id': 'c-audit-'+str(i+1), 'desde':tr['desde'], 'hasta':tr['hasta'], 'puntos':[list(p) for p in tr['puntos']], 'ancho_m':float(tr['t'].ancho), 'nivel':int(tr['t'].capa), 'nombre':tr['t'].nombre, 'confianza':'clasificacion_motor_valle; ancho nominal o fuente oficial sin distincion por tramo'} for i,tr in enumerate(cic)]})
    # la red conectada más grande de cada tipo (lo que queda suelto sí se conecta, pero fuera de la rebanada). (12‑dic, el autor:
    # «las del mundo 3D están cortadas y hasta se pierden») la ciclovía va entera, como en la ciudad: sus pedazos se unen por las
    # calles. Quedarse con el pedazo más grande dejaba fuera 1 122 tramos (80 km de los 129); ahora solo sale el de menos de
    # MIN_CICLO metros, que no se alcanza a ver como ciclorruta (orbe.validar con ciclovia_por_pedazos lo acepta así)
    sueltos = {}
    for red in ('vial', 'ciclovia'):
        ts = [tr for tr in tramos if TIPOS[tr['t'].k][0] == red]
        vec = defaultdict(set)
        for tr in ts: vec[tr['desde']].add(tr['hasta']); vec[tr['hasta']].add(tr['desde'])
        comp, mejor = {}, None
        for n0 in vec:
            if n0 in comp: continue
            pila, grupo = [n0], set()
            while pila:
                n = pila.pop()
                if n in grupo: continue
                grupo.add(n); pila.extend(vec[n])
            for n in grupo: comp[n] = n0
            if mejor is None or len(grupo) > len(mejor): mejor = grupo
        if red == 'ciclovia' and ciclovia_entera:
            largo_c = defaultdict(float)
            for tr in ts: largo_c[comp[tr['desde']]] += LineString(tr['puntos']).length
            quitar = [tr for tr in ts if largo_c[comp[tr['desde']]] < MIN_CICLO]
        else: quitar = [tr for tr in ts if mejor is None or tr['desde'] not in mejor]
        largo = sum(LineString(tr['puntos']).length for tr in quitar)
        sueltos[red] = {'tramos': len(quitar), 'km': round(largo / 1000, 2)}
        for tr in quitar: tramos.remove(tr)
    usados = {tr['desde'] for tr in tramos} | {tr['hasta'] for tr in tramos}
    nodos = {k: v for k, v in nodos.items() if k in usados}
    return nodos, tramos, sueltos


def ids_de_tramos(tramos):
    """el punto medio y el id de cada tramo: su punto medio al centímetro (estable entre tandas); si dos tramos de la misma red lo
    comparten, se desempatan por sus puntos, sin depender del orden en que salieron"""
    medios = [LineString(tr.get('puntos0', tr['puntos'])).interpolate(0.5, normalized=True) for tr in tramos]
    id_tr = [id_posicion('c' if TIPOS[tr['t'].k][0] == 'ciclovia' else 'v', m.x, m.y) for tr, m in zip(tramos, medios)]
    repetidos = defaultdict(list)
    for i, b in enumerate(id_tr): repetidos[b].append(i)
    for b, ii in repetidos.items():
        if len(ii) > 1:
            for r, i in enumerate(sorted(ii, key=lambda i: tramos[i]['puntos']), 1): id_tr[i] = f'{b}_{r}'
    return medios, id_tr


def tramo_json(tr, ident, ha, hb):
    """el tramo como va en el sector, con la cota de cada punto (la rasante, con la diferencia con sus nodos repartida en las
    puntas y la pendiente acotada); ha y hb, la altura de sus nodos. (12‑dic) aparte, para que ciclorrutas.py arme igual los
    tramos que agrega"""
    t = tr['t']; red, tipo, anden = TIPOS[t.k]; q = tr['puntos']
    L = sum(math.dist(u, v) for u, v in zip(q, q[1:]))
    anden = tr.get('anden', anden)
    d = {'id': ident, 'red': red, 'desde': tr['desde'], 'hasta': tr['hasta'], 'ancho_m': math.floor((t.ancho + 2 * anden) * 100) / 100,
         'pendiente': round((hb - ha) / L, 5), 'nivel': int(t.capa), 'puntos': [list(p) for p in q], 'tipo': tipo}
    if len(q) > 2:   # la cota de cada punto (8‑dic); los extremos, exactos en sus nodos
        # la diferencia con la altura del nodo (el promedio de las vías que llegan) se reparte en los 30 m de cada punta, para
        # que no quede un escalón junto al cruce (la Carrera 58 subía 51 % en la punta)
        al = np.asarray(tr['alturas'], np.float64); s = np.concatenate([[0.0], np.cumsum([math.dist(u, v) for u, v in zip(q, q[1:])])])
        al = al + (ha - al[0]) * np.clip(1 - s / 30.0, 0, 1) + (hb - al[-1]) * np.clip(1 - (s[-1] - s) / 30.0, 0, 1)
        al[0], al[-1] = ha, hb
        # ningún pedazo más empinado de lo necesario: el tope es el 30 %, o la pendiente media entre los dos nodos si es mayor.
        # Antes, entre dos nodos con 33 m de desnivel en 71 m (la Calle 59A), la rasante seguía un barranco del relieve (97 % en
        # 30 m, el modelo de superficie mide techos y árboles) entre dos pedazos casi planos; ahora es una rampa pareja del 47 %.
        # Primero la envolvente que alcanzan los dos nodos y luego una pasada hacia adelante y otra hacia atrás: los extremos no se mueven
        p = max(PEND_VIA, abs(hb - ha) / max(s[-1], 1e-6) * 1.02)
        al = np.clip(al, np.maximum(ha - p * s, hb - p * (s[-1] - s)), np.minimum(ha + p * s, hb + p * (s[-1] - s)))
        for i in range(1, len(al)): al[i] = min(max(al[i], al[i - 1] - p * (s[i] - s[i - 1])), al[i - 1] + p * (s[i] - s[i - 1]))
        for i in range(len(al) - 2, 0, -1): al[i] = min(max(al[i], al[i + 1] - p * (s[i + 1] - s[i])), al[i + 1] + p * (s[i + 1] - s[i]))
        al[0], al[-1] = ha, hb; d['alturas'] = [round(float(v), 2) for v in al]
    if t.nombre: d['nombre'] = t.nombre
    if red == 'vial': d.update({'calzada_m': math.floor(t.ancho * 100) / 100, 'anden_m': anden, 'carriles': 0 if tipo == 'peatonal' else max(1, int(round(t.ancho / 3.3)))})
    return d


# ---------------- las huellas saneadas ----------------
def huellas_de_la_zona(mv, zona, relieve):
    x0, z0, x1, z1 = zona.caja
    f = Path(mv) / 'salida' / 'sanear' / 'huellas.parquet'
    pos = pq.read_table(f, columns=['ax', 'ay'])
    ax = pos.column('ax').to_numpy(); ay = pos.column('ay').to_numpy(); az = ALTO - ay
    filas = [k for k in np.flatnonzero((ax >= x0) & (ax < x1) & (az >= z0) & (az < z1)) if zona.dentro(ax[k], az[k])]
    t = pq.read_table(f, columns=['id', 'parte', 'src', 'class', 'height', 'num_floors', 'bioma', 'wkb']).take(filas)
    salida, usados = [], set()
    for r in t.to_pylist():
        g = shapely.from_wkb(r['wkb'])
        if g.geom_type == 'MultiPolygon': g = max(g.geoms, key=lambda h: h.area)
        if g.geom_type != 'Polygon' or g.area < 12: continue
        c = [(round(x, 2), round(ALTO - y, 2)) for x, y in g.exterior.coords[:-1]]
        q = []
        for p in c:
            if not q or p != q[-1]: q.append(p)
        if len(q) > 1 and q[0] == q[-1]: q.pop()
        if len(q) < 3: continue
        pol = shapely.Polygon(q)
        if not pol.is_valid or pol.area < 12: continue
        h, pisos = r['height'], r['num_floors']
        if h is not None and np.isfinite(h) and h > 2: alto, fuente = float(h), 'medida'
        elif pisos is not None and np.isfinite(pisos) and pisos >= 1: alto, fuente = float(pisos) * 3.0 + 1.0, 'pisos'
        else: alto, fuente = pisos_estimados(r['id'], pol.area, r['bioma']) * 3.0 + 1.0, 'estimada'
        base = float(np.min(relieve(np.array([p[0] for p in q]), np.array([p[1] for p in q]))))
        cls = (r['class'] or '').lower()
        if cls == 'greenhouse' and fuente == 'estimada': alto = 4.5   # los invernaderos del Oriente: bajos, aunque sean grandes
        uso = 'bodega' if cls in ('warehouse', 'industrial', 'manufacture', 'hangar', 'greenhouse') else ('casa' if alto <= 7.5 and cls in ('house', 'residential', 'detached', 'semidetached_house', '') else 'edificio')
        ident = 'e' + r['id'].replace('-', '')[:14] + (f"_{r['parte']}" if r['parte'] else '')
        while ident in usados: ident += 'b'
        usados.add(ident)
        salida.append({'id': ident, 'huella': [list(p) for p in q],
                       'altura_m': round(alto, 1), 'base_m': round(base, 2), 'uso': uso, 'pisos': max(1, int(round((alto - 1) / 3))),
                       'altura_fuente': fuente, 'origen_huella': r['src'] or ''})
    return salida


def soberania(objetos, tramos, holgura=0.08):
    """la ley de soberanía vial con la geometría final de las vías (el eje simplificado se puede correr unos centímetros, y el
    Motor del Valle deja sin recortar las casas confiables de OSM que rozan calles menores):
      1. la calzada queda libre: lo que la pisa se recorta, y si queda muy chico, se quita;
      2. el andén de cada tramo es lo que hay de verdad hasta la fachada más cercana, hasta su ancho nominal (1,3 m en las
         calles de carros y 0,3 m en las peatonales y las ciclorrutas). Así no se borran casas reales en las calles angostas, y
         ningún edificio queda dentro del ancho del tramo (calzada y andenes)."""
    # el borde redondeado de cada extremo, con más lados en las vías anchas (la plataforma del aeropuerto mide 190 m: con 8 lados por
    # cuarto de círculo, la cuerda quedaba 0,46 m adentro del radio y un edificio recortado seguía tocando)
    calzadas = [LineString(tr['puntos']).buffer(tr['t'].ancho / 2 + holgura, quad_segs=max(8, math.ceil(tr['t'].ancho / 2))) for tr in tramos]
    arbol = STRtree(calzadas); salida = []; recortados = quitados = 0
    for o in objetos:
        pol = shapely.Polygon(o['huella']); toca = [calzadas[i] for i in arbol.query(pol, predicate='intersects')]
        if not toca: salida.append(o); continue
        resto = pol.difference(shapely.unary_union(toca).buffer(0.03))
        if resto.geom_type == 'MultiPolygon': resto = max(resto.geoms, key=lambda g: g.area)
        if resto.is_empty or resto.geom_type != 'Polygon' or resto.area < 12: quitados += 1; continue
        q = []
        for x, z in resto.exterior.coords[:-1]:
            p = (round(x, 2), round(z, 2))
            if not q or p != q[-1]: q.append(p)
        if len(q) > 1 and q[0] == q[-1]: q.pop()
        nuevo = shapely.Polygon(q) if len(q) >= 3 else None
        if nuevo is None or not nuevo.is_valid or nuevo.area < 12 or any(c.intersects(nuevo) for c in toca): quitados += 1; continue
        o['huella'] = [list(p) for p in q]; recortados += 1; salida.append(o)
    polys = [shapely.Polygon(o['huella']) for o in salida]; arbol_o = STRtree(polys); angostos = 0
    for tr in tramos:
        linea, nominal, mitad = LineString(tr['puntos']), TIPOS[tr['t'].k][2], tr['t'].ancho / 2
        d = min((linea.distance(polys[i]) for i in arbol_o.query(linea, predicate='dwithin', distance=mitad + nominal + holgura)), default=math.inf)
        tr['anden'] = math.floor(max(0.0, min(nominal, d - mitad - holgura)) * 100) / 100
        angostos += tr['anden'] < nominal
    print(f'soberanía vial con la geometría final: {recortados} huellas recortadas y {quitados} quitadas de la calzada; '
          f'{angostos} tramos con el andén más angosto que el nominal (hasta la fachada)', file=sys.stderr)
    return salida


# ---------------- el río (el cauce de Overture, como el agua de Orbe: puntos con su cota y su ancho) ----------------
# el río Medellín en el juego (2‑dic): el cauce, entre sus muros, mide de 20 a 30 m. El agua va RIO_HONDO bajo la orilla y el relieve
# se cava hasta RIO_CAVA del eje, 1,5 m bajo el agua. Ninguna casa a menos de RIO_FRANJA del eje (fuera_del_rio y validar.py)
RIO_ANCHO, RIO_HONDO, RIO_CAVA, RIO_FRANJA = 24.0, 3.0, 16.0, 17.0
ALTOS_PISO, ALTOS_CERCA, ALTOS_FUNDE = 12.0, 15.0, 45.0   # los edificios de 12 m o más: su techo sale en el SRTM
RIO_TALUD, RIO_ORILLA = 0.8, 45.0   # la orilla: sube a lo sumo 0,8 m por metro hasta 45 m del eje (y se funde en 30 m más)


def rio_del_valle(mv, relieve):
    """El río en todo el marco del valle, sin depender de la zona (antes se recortaba a la zona y se simplificaba después, así que
    crecer la zona movía sus puntos, y el río entero, de 12 km, quedaba en un solo sector: el juego solo lo veía a menos de 820 m de
    ese sector y su agua quedaba bajo el relieve). Cada línea va de sur a norte (río abajo), con un punto cada 10 m, y su nivel sale
    del relieve SRTM: la mediana en unos 200 m, que nunca sube río abajo, suavizada, menos RIO_HONDO.
    Devuelve [(línea, distancias a lo largo, niveles)]."""
    from shapely.ops import linemerge
    t = pq.read_table(Path(mv) / 'geo' / 'cache' / 'water.parquet', columns=['class', 'name', 'wkt']).to_pylist()
    lineas = []
    for r in t:
        if (r['class'] or '') not in ('river', 'canal') or not any(n in (r['name'] or '') for n in ('Medell', 'Aburr')): continue
        g = shapely.from_wkt(r['wkt'])
        for h in getattr(g, 'geoms', [g]):
            if h.geom_type != 'LineString': continue
            c = np.asarray(h.coords); lineas.append(LineString(np.column_stack([(c[:, 0] - LON0) * KXM, (c[:, 1] - LATS) * KYM])))
    if not lineas: return []
    unidas = linemerge(lineas); rios = []
    for l in sorted(getattr(unidas, 'geoms', [unidas]), key=lambda l: l.coords[0]):
        if l.length < 20: continue
        if l.coords[0][1] > l.coords[-1][1]: l = l.reverse()   # río abajo es hacia el norte (+z)
        l = shapely.segmentize(l.simplify(4.0), 10.0); c = np.asarray(l.coords)
        s = np.concatenate([[0.0], np.cumsum(np.hypot(np.diff(c[:, 0]), np.diff(c[:, 1])))])
        h = relieve(c[:, 0], c[:, 1]); k = 10
        h = np.array([np.median(h[max(0, i - k):i + k + 1]) for i in range(len(h))])
        h = np.minimum.accumulate(h); w = 7
        h = np.convolve(np.pad(h, w, mode='edge'), np.ones(2 * w + 1) / (2 * w + 1), mode='valid')
        rios.append((l, s, h - RIO_HONDO))
    return rios


def rio_de_la_zona(rios, zona):
    """los trozos del río en cada celda de la zona, cortados en el borde de la celda (cada sector trae el agua que pasa por él)"""
    agua = []
    for l, s, nivel in rios:
        c = np.asarray(l.coords); celdas = set()
        for x, z in c:
            for di in (-1, 0, 1):
                for dj in (-1, 0, 1): celdas.add((int(x // TAM) + di, int(z // TAM) + dj))
        for i, j in sorted(celdas & set(zona.celdas)):
            parte = l.intersection(box(i * TAM, j * TAM, (i + 1) * TAM, (j + 1) * TAM))
            for m in getattr(parte, 'geoms', [parte]):
                if m.geom_type != 'LineString' or m.length < 1.0: continue
                q = np.asarray(m.coords); niv = np.interp([l.project(Point(x, z)) for x, z in q], s, nivel)
                agua.append({'id': id_posicion('rio_', *q[0]), 'tipo': 'rio', 'nombre': 'Río Medellín', '_sector': f'V{i}_{j}',
                             'puntos': [[round(float(x), 2), round(float(z), 2), round(float(h), 2), RIO_ANCHO] for (x, z), h in zip(q, niv)]})
    return agua


def cauce_del_rio(rios):
    """para cavar el relieve: los trozos de 10 m del eje, con su nivel, y una función que da los de cerca de un sector"""
    segs = []
    for l, s, nivel in rios:
        c = np.asarray(l.coords)
        for k in range(len(c) - 1): segs.append((c[k, 0], c[k, 1], c[k + 1, 0], c[k + 1, 1], nivel[k], nivel[k + 1]))
    if not segs: return None
    S = np.array(segs); arbol = STRtree([LineString([(a, b), (c, d)]) for a, b, c, d, _, _ in segs])
    def cerca(ox, oz):
        m = RIO_ORILLA + 30.0; ii = arbol.query(box(ox - m, oz - m, ox + TAM + m, oz + TAM + m))   # con las orillas
        return S[np.sort(ii)] if len(ii) else None
    return cerca


# ---------------- el relieve de cada sector, igualado a la rasante bajo las vías de la capa 0 ----------------
def relieve_sector(ox, oz, relieve, arbol, tiras0, anchas=None, cauce=None, altos=None):
    n = TAM // PASO_RELIEVE + 1; xs = ox + np.arange(n) * PASO_RELIEVE; zs = oz + np.arange(n) * PASO_RELIEVE
    X, Zg = np.meshgrid(xs, zs); H = relieve(X.ravel(), Zg.ravel()).reshape(X.shape); bajo_via = np.zeros(X.shape, bool)
    # junto a los edificios altos (8‑dic), el suelo urbano: del todo hasta ALTOS_CERCA m de la huella y, de ahí a ALTOS_FUNDE m, cada vez
    # menos (sin escalón)
    if altos is not None:
        for j in range(n):
            for i in range(n):
                p = Point(X[j, i], Zg[j, i]); ii = altos[0].query(p, predicate='dwithin', distance=ALTOS_FUNDE)
                if not len(ii): continue
                dmin = min(altos[1][k].distance(p) for k in ii); w = min(1.0, max(0.0, (ALTOS_FUNDE - dmin) / (ALTOS_FUNDE - ALTOS_CERCA)))
                hu = relieve.urbano(X[j, i], Zg[j, i]) if w > 0 else None
                if hu is not None and hu < H[j, i]: H[j, i] = hu * w + H[j, i] * (1 - w)
    for j in range(n):
        for i in range(n):
            p = Point(X[j, i], Zg[j, i]); mejor = None
            # las vías de más de 14 m del eje al borde del aplanado (la pista, la plataforma) se buscan aparte, con su ancho (ruta 2a)
            extra = [ix for ix in anchas[0].query(p, predicate='dwithin', distance=anchas[1])] if anchas else []
            for k in [*arbol.query(p, predicate='dwithin', distance=14.0), *[anchas[2][ix] for ix in extra]]:
                t = tiras0[k]; d = t.linea.distance(p); borde = t.ancho / 2 + TIPOS[t.k][2]
                if d <= borde + 6 and (mejor is None or d - borde < mejor[0]): mejor = (d - borde, t)
            if mejor:
                hv = mejor[1].altura(p.x, p.y); f = 1.0 if mejor[0] <= 1.0 else max(0.0, 1 - (mejor[0] - 1.0) / 5.0)
                H[j, i] = hv * f + H[j, i] * (1 - f)
                if f == 1.0: bajo_via[j, i] = True
    # el cauce del río (2‑dic): los puntos a menos de RIO_CAVA del eje quedan 1,5 m bajo el agua, salvo bajo una calle
    segs = cauce(ox, oz) if cauce else None
    if segs is not None:
        P = np.stack([X.ravel(), Zg.ravel()], 1); A, B = segs[:, 0:2], segs[:, 2:4]; AB = B - A; L2 = np.maximum((AB ** 2).sum(1), 1e-9)
        tt = np.clip(((P[:, None, :] - A[None]) * AB[None]).sum(2) / L2[None], 0, 1); Q = A[None] + tt[..., None] * AB[None]
        d = np.hypot(P[:, None, 0] - Q[..., 0], P[:, None, 1] - Q[..., 1]); k = d.argmin(1); r = np.arange(len(P))
        nivel = segs[k, 4] + tt[r, k] * (segs[k, 5] - segs[k, 4]); dk = d[r, k]; cava = (dk <= RIO_CAVA) & ~bajo_via.ravel()
        Hf = H.ravel(); Hf[cava] = np.minimum(Hf[cava], nivel[cava] - 1.5)
        # las orillas (8‑dic): el SRTM mide los árboles y los edificios de la orilla, y junto al cauce quedaban paredes de 30 m (la
        # Alpujarra). Fuera del cauce el suelo sube a lo sumo RIO_TALUD por metro, del todo hasta RIO_ORILLA m del eje y, de ahí a
        # 30 m más, cada vez menos (sin escalón). Las vías no se tocan: tienen su rasante
        tope = nivel - 1.5 + np.maximum(0.0, dk - RIO_CAVA) * RIO_TALUD; w = np.clip((RIO_ORILLA + 30.0 - dk) / 30.0, 0.0, 1.0)
        orilla = ~cava & ~bajo_via.ravel() & (w > 0) & (Hf > tope); Hf[orilla] -= w[orilla] * (Hf[orilla] - tope[orilla]); H = Hf.reshape(H.shape)
        bajo_via = bajo_via | (cava | orilla).reshape(H.shape)   # (lo que la orilla bajó, el despique no lo vuelve a subir)
        cauce_m = cava.copy()
    else: cauce_m = np.zeros(n * n, bool)
    return [round(float(v), 2) for v in H.ravel()], bajo_via.ravel(), cauce_m


def despicar(rejillas, n, umbral=4.0, vueltas=3, bloque=256):
    """los picos y los hoyos falsos del relieve (8‑dic): el SRTM es un modelo de superficie (mide techos y copas de árboles) y la
    interpolación de las rasantes deja escalones. Cada punto que se aparta más de umbral de la mediana de sus 8 vecinos se
    lleva a esa mediana; los puntos bajo una vía o en el cauce del río no se tocan. Se hace sobre la rejilla de todo el valle, así
    las costuras entre sectores siguen iguales. Una pendiente pareja no cambia: la mediana de un plano es el plano"""
    if not rejillas: return 0
    I = [int(k[1:].split('_')[0]) for k in rejillas]; J = [int(k.split('_')[1]) for k in rejillas]; i0, j0 = min(I), min(J)
    W, Hn = (max(I) - i0 + 1) * (n - 1) + 1, (max(J) - j0 + 1) * (n - 1) + 1
    G = np.full((Hn, W), np.nan, np.float32); F = np.zeros((Hn, W), bool)
    for k, (ox, oz, A, fijo, *_) in rejillas.items():
        i, j = int(k[1:].split('_')[0]) - i0, int(k.split('_')[1]) - j0
        G[j * (n - 1):j * (n - 1) + n, i * (n - 1):i * (n - 1) + n] = np.asarray(A, np.float32).reshape(n, n)
        F[j * (n - 1):j * (n - 1) + n, i * (n - 1):i * (n - 1) + n] |= np.asarray(fijo, bool).reshape(n, n)
    cambiados = np.zeros((Hn, W), bool)
    for _ in range(vueltas):
        nuevo = G.copy()
        for r0 in range(0, Hn, bloque):
            r1 = min(Hn, r0 + bloque); a, b = max(0, r0 - 1), min(Hn, r1 + 1)
            P = np.pad(G[a:b], ((1 if a == r0 else 0, 1 if b == r1 else 0), (1, 1)), constant_values=np.nan)
            V = np.stack([P[1 + dj:P.shape[0] - 1 + dj, 1 + di:P.shape[1] - 1 + di] for dj in (-1, 0, 1) for di in (-1, 0, 1) if dj or di])   # los 8 vecinos, sin él
            with np.errstate(all='ignore'): med = np.nanmedian(V, axis=0)   # V ya va de la fila r0 a la r1 − 1
            g = G[r0:r1]; m = np.isfinite(g) & np.isfinite(med) & ~F[r0:r1] & (np.abs(g - med) > umbral)
            nuevo[r0:r1][m] = med[m]; cambiados[r0:r1] |= m
        G = nuevo
    for k, (ox, oz, A, fijo, *resto) in list(rejillas.items()):
        i, j = int(k[1:].split('_')[0]) - i0, int(k.split('_')[1]) - j0
        B = G[j * (n - 1):j * (n - 1) + n, i * (n - 1):i * (n - 1) + n].ravel()
        rejillas[k] = (ox, oz, [round(float(v), 2) for v in B], fijo, *resto)
    return int(cambiados.sum())


def corte_y_relleno(rejillas, n, perfiles, paso=2.0, vueltas=24, hondo=0.15, alto=0.5):
    """el corte y el relleno (8‑dic, § 3.1 del pedido del autor): el relieve se corta donde tapa una vía a nivel y se rellena
    donde la vía va más de alto m por encima. Cada paso m a lo largo de cada vía, en el eje y cerca de los dos bordes de la
    calzada, el relieve (el triángulo que la tiene, como lo dibuja el juego: la diagonal de (i+1, j) a (i, j+1)) debe quedar
    entre la vía − hondo m y la vía. Cada muestra que no cumple corrige sus tres vértices con el cambio más pequeño (más el
    vértice más cercano), y cada vértice toma el promedio de lo que le piden (Cimmino, unas vueltas): donde dos vías a distinta
    altura comparten un triángulo, queda el término medio, sin enterrar del todo una ni dejar la otra en el aire; el corte pesa
    el doble. El cauce del río no se toca. Sobre la rejilla de todo el valle, así las costuras siguen iguales.
    perfiles: [(puntos [[x, z]…], alturas […], medio ancho de la calzada)]. Devuelve cuántos vértices cambiaron"""
    if not rejillas or not perfiles: return 0
    I = [int(k[1:].split('_')[0]) for k in rejillas]; J = [int(k.split('_')[1]) for k in rejillas]; i0, j0 = min(I), min(J)
    W, Hn = (max(I) - i0 + 1) * (n - 1) + 1, (max(J) - j0 + 1) * (n - 1) + 1
    G = np.full((Hn, W), np.nan, np.float64); Cv = np.zeros((Hn, W), bool)
    for k, (ox, oz, A, fijo, cauce_m, *_) in rejillas.items():
        i, j = int(k[1:].split('_')[0]) - i0, int(k.split('_')[1]) - j0
        G[j * (n - 1):j * (n - 1) + n, i * (n - 1):i * (n - 1) + n] = np.asarray(A, np.float64).reshape(n, n)
        Cv[j * (n - 1):j * (n - 1) + n, i * (n - 1):i * (n - 1) + n] |= np.asarray(cauce_m, bool).reshape(n, n)
    X0, Z0 = i0 * TAM, j0 * TAM; XS, ZS, HS = [], [], []
    for P, A, w in perfiles:
        P = np.asarray(P, np.float64); A = np.asarray(A, np.float64)
        s = np.concatenate([[0.0], np.cumsum(np.hypot(np.diff(P[:, 0]), np.diff(P[:, 1])))])
        if s[-1] <= 0: continue
        ss = np.append(np.arange(0.0, s[-1], paso), s[-1]); x = np.interp(ss, s, P[:, 0]); z = np.interp(ss, s, P[:, 1]); h = np.interp(ss, s, A)
        k = np.clip(np.searchsorted(s, ss, 'right') - 1, 0, len(P) - 2); dx = P[k + 1, 0] - P[k, 0]; dz = P[k + 1, 1] - P[k, 1]
        l = np.maximum(np.hypot(dx, dz), 1e-9); nx, nz = -dz / l, dx / l; e = max(0.0, w - 0.4)
        for o in (0.0, e, -e):
            XS.append(x + nx * o); ZS.append(z + nz * o); HS.append(h)
    X = np.concatenate(XS); Z = np.concatenate(ZS); Hv = np.concatenate(HS)
    u = (X - X0) / PASO_RELIEVE; v = (Z - Z0) / PASO_RELIEVE
    ok = (u >= 0) & (v >= 0) & (u <= W - 1) & (v <= Hn - 1); X, Z, Hv, u, v = X[ok], Z[ok], Hv[ok], u[ok], v[ok]
    i = np.clip(np.floor(u).astype(np.int64), 0, W - 2); j = np.clip(np.floor(v).astype(np.int64), 0, Hn - 2); f = u - i; g = v - j
    bajo = f + g <= 1
    V1 = np.where(bajo, j * W + i, (j + 1) * W + i + 1); V2 = np.where(bajo, j * W + i + 1, (j + 1) * W + i); V3 = np.where(bajo, (j + 1) * W + i, j * W + i + 1)
    W1 = np.where(bajo, 1 - f - g, f + g - 1); W2 = np.where(bajo, f, 1 - f); W3 = np.where(bajo, g, 1 - g)
    Gf = G.ravel(); antes = Gf.copy(); libre = ~Cv.ravel()
    L1, L2, L3 = W1 * libre[V1], W2 * libre[V2], W3 * libre[V3]   # lo que se puede mover (el cauce no)
    S2 = np.maximum(L1 ** 2 + L2 ** 2 + L3 ** 2, 1e-9); N = len(Gf)
    suelta = (L1 + L2 + L3) >= 0.6   # la muestra casi toda sobre el cauce no se corrige (sus vértices libres pesan poco: se dispararían)
    for _ in range(vueltas):
        hr = Gf[V1] * W1 + Gf[V2] * W2 + Gf[V3] * W3   # (con los pesos de siempre: el cauce también es parte del triángulo)
        c = np.where(hr > Hv, Hv - hr, np.where(hr < Hv - alto, Hv - hondo - hr, 0.0)); c[~np.isfinite(c) | ~suelta] = 0
        p = np.where(c < 0, 2.0, 1.0) * (c != 0)   # el corte pesa el doble
        if not p.any(): break
        num = np.zeros(N); den = np.zeros(N)
        for V, Wk in ((V1, L1), (V2, L2), (V3, L3)):
            dv = np.clip(c * Wk / S2, -1.5 * np.abs(c), 1.5 * np.abs(c))   # (sin pasarse: a lo sumo 1,5 veces lo que falta)
            num += np.bincount(V, weights=p * dv, minlength=N); den += np.bincount(V, weights=p * (Wk > 0), minlength=N)
        Gf += np.where(den > 0, num / np.maximum(den, 1e-9), 0.0)
    G = Gf.reshape(Hn, W); cambio = np.isfinite(antes) & (np.abs(Gf - antes) > 0.01)
    for k, (ox, oz, A, fijo, *resto) in list(rejillas.items()):
        i, j = int(k[1:].split('_')[0]) - i0, int(k.split('_')[1]) - j0
        B = G[j * (n - 1):j * (n - 1) + n, i * (n - 1):i * (n - 1) + n].ravel()
        rejillas[k] = (ox, oz, [round(float(v), 2) for v in B], fijo, *resto)
    return int(cambio.sum())


def comprobar_saneado(mv):
    """El saneado tiene que venir con las capas oficiales (motor-valle/geo/cache/oficial, que baja geo/oficial.py). Sin ellas,
    build.py sigue en silencio (ofi() devuelve []), y el saneado sale sin las comunas, sin el ancho oficial de las vías y sin los
    barrios: el bioma «centro» (la comuna 10) queda en cero y los edificios altos del Centro se vuelven bajos. Pasó el 5‑dic en
    un contenedor nuevo: 3749 edificios de 10 pisos o más bajaron a 3122. Aquí se corta antes de craquear."""
    f = Path(mv) / 'salida' / 'sanear' / 'informe.json'
    if not f.exists(): raise SystemExit(f'✗ no encuentro {f}: corre primero `node motor-valle/motor.mjs sanear --corredores` en BicicletasUno')
    centro = (json.load(open(f, encoding='utf-8')).get('biomas') or {}).get('centro', 0)
    if not centro:
        raise SystemExit('✗ el saneado no tiene el bioma «centro»: le faltan las capas oficiales. En BicicletasUno corre '
                         '`python3 motor-valle/geo/oficial.py` (o todas las fuentes, con `node motor-valle/motor.mjs fuentes`) '
                         'y después `node motor-valle/motor.mjs sanear --corredores`')


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--motor-valle', required=True); ap.add_argument('--zona', default='llegada', choices=sorted(ZONAS))
    ap.add_argument('--salida', default='mundo/valle/ciudad')
    ap.add_argument('--sin-relleno', action='store_true', help='sin el relleno de las manzanas (como la 0.4.0)')
    ap.add_argument('--datos', help='los datos del juego del Motor del Valle (por defecto, src/data al lado de motor-valle)')
    ap.add_argument('--auditoria-ciclista', type=Path, help='JSON de todas las componentes antes del filtro; no se incorpora al juego')
    a = ap.parse_args(); Z = ZONAS[a.zona]
    comprobar_saneado(a.motor_valle)
    guia = None   # las vías que guían la zona (las partes «via»), de una caja amplia alrededor de sus ejes
    if any(pt[0] == 'via' for pt in Z['partes']):
        bx = shapely.unary_union([LineString([de_latlon(la, lo) for la, lo in pt[3]]).buffer(pt[4] + 500) for pt in Z['partes'] if pt[0] == 'via']).bounds
        guia = tiras_de_la_zona(a.motor_valle, bx, margen=0)
    zona = Zona(Z, guia or ()); caja = zona.caja; x0, z0, x1, z1 = caja
    datos = Path(a.datos) if a.datos else Path(a.motor_valle).resolve().parent / 'src' / 'data'
    sal = Path(a.salida); sal.mkdir(parents=True, exist_ok=True)
    relieve = Relieve(Path(a.motor_valle) / 'geo' / 'cache' / 'dem')
    cerca = zona.forma.buffer(120)   # las vías de cerca también sirven para el suelo del borde
    tiras = [t for t in tiras_de_la_zona(a.motor_valle, caja) if t.linea.intersects(cerca)]
    recintos = []   # el recinto de cada aeropuerto: el relleno de las manzanas no construye ahí (los edificios reales sí quedan)
    for cual in Z.get('aeropuertos', []):   # F3, ruta 2: lo que OSM no trae como vía en cada aeropuerto (aeropuerto.py)
        from aeropuerto import piezas as piezas_aeropuerto
        extra, res = piezas_aeropuerto(Tira, de_latlon, relieve, tiras, cual); tiras += extra
        recintos += [t.linea.buffer(t.ancho / 2 + {10: 180.0, 11: 40.0, 12: 30.0}[t.k]) for t in extra if t.k in (10, 11, 12)]
        print('el aeropuerto:', json.dumps(res, ensure_ascii=False), file=sys.stderr)
    print(f'las vías a nivel que se pisan, a la misma altura: {armonizar(tiras)} muestras de la rasante movidas más de 0,5 m', file=sys.stderr)
    evidencia = {} if a.auditoria_ciclista else None
    nodos, tramos, sueltos = armar_red(red_de_la_zona(tiras, zona), caja, evidencia)
    if a.auditoria_ciclista:
        with a.auditoria_ciclista.open('x', encoding='utf-8') as f:
            json.dump(evidencia, f, ensure_ascii=False, indent=1, allow_nan=False)
    # el suelo sigue solo las vías que quedan en el juego (8‑dic): las sueltas que se quitan dejaban su meseta sin vía (junto al río,
    # una Avenida Carrera 62 suelta, 20 m sobre el agua)
    usadas = {id(tr['t']) for tr in tramos}
    tiras0 = [t for t in tiras if t.capa == 0 and id(t) in usadas]; arbol = STRtree([t.linea for t in tiras0])
    anchas_i = [k for k, t in enumerate(tiras0) if t.ancho / 2 + TIPOS[t.k][2] + 6 > 14]
    anchas = (STRtree([tiras0[k].linea for k in anchas_i]), max(tiras0[k].ancho / 2 + TIPOS[tiras0[k].k][2] + 6 for k in anchas_i), anchas_i) if anchas_i else None
    suelo = Suelo(relieve, tiras0)
    objetos = soberania(huellas_de_la_zona(a.motor_valle, zona, suelo), tramos)
    rios = rio_del_valle(a.motor_valle, relieve); agua = rio_de_la_zona(rios, zona); cauce = cauce_del_rio(rios)
    objetos = fuera_del_rio(objetos, agua)
    # los hitos: la huella bajo la coordenada de la ficha, o la plaza
    hitos = []
    arbol_o = STRtree([shapely.Polygon(o['huella']) for o in objetos])
    for hid, nombre, tipo, lat, lon, alto_ficha in HITOS_CENTRO + HITOS_VALLE + [h for cual in Z.get('aeropuertos', []) for h in HITOS_AEROPUERTO[cual]]:
            x, z = de_latlon(lat, lon)
            if not zona.dentro(x, z): continue
            h = {'id': hid, 'nombre': nombre, 'tipo': tipo, 'posicion': [round(x, 1), round(z, 1)], 'fuente': 'la huella de OpenStreetMap (ruta 2)' if hid.startswith('terminal_') else 'la huella de OpenStreetMap (§ 2c)' if any(hid == v[0] for v in HITOS_VALLE) else 'docs/zonas/centro.md (G-4)'}
            if tipo == 'edificio':
                dentro = [objetos[i] for i in arbol_o.query(Point(x, z)) if shapely.Polygon(objetos[i]['huella']).contains(Point(x, z))]
                if not dentro:
                    cerca = sorted(arbol_o.query(Point(x, z), predicate='dwithin', distance=25.0), key=lambda i: shapely.Polygon(objetos[i]['huella']).distance(Point(x, z)))
                    dentro = [objetos[cerca[0]]] if cerca else []
                if dentro:
                    o = max(dentro, key=lambda o: shapely.Polygon(o['huella']).area)
                    o.update({'uso': 'hito', 'hito': True, 'nombre': nombre})
                    if o['altura_fuente'] != 'medida' and alto_ficha: o.update({'altura_m': float(alto_ficha), 'pisos': max(1, round(alto_ficha / 3.5)), 'altura_fuente': 'ficha G-4'})
                    h['huella'] = o['huella']; h['altura_m'] = o['altura_m']
                else: h['nota'] = 'sin huella a menos de 25 m: por medir'
            hitos.append(h)
    # los barrios oficiales y los parques (para el nombre del lugar, las palomas y el arte por barrio)
    barrios, parques, fuente_barrios = barrios_y_parques(datos, zona, [h['posicion'] for h in hitos])
    barrios = lugares_fuera(a.motor_valle, zona, barrios, [('Aeropuerto José María Córdova', box(*CAJA_AEROPUERTO))] if 'jmc' in Z.get('aeropuertos', []) else [])
    parques_con_forma(parques, a.motor_valle, zona, objetos, tramos)
    hitos += parques
    # la ruta 2 (30‑nov): el relleno de las manzanas, sin tocar lo real ni lo que el juego necesita libre (rellenar.py)
    if not a.sin_relleno:
        from rellenar import manzanas_oficiales, perfil_de_barrio, rellenar, reservas_del_juego, usos_sin_construir
        marco = (LON0, LATS, KXM, KYM); arbol_b = STRtree([b['forma'] for b in barrios])
        reservas = reservas_del_juego(Path(__file__).resolve().parents[3], hitos,
                                      [(e['lat'], e['lon'], e['radio'] + 10) for e in Z['escenas']] + [(pu['lat'], pu['lon'], 15.0) for pu in Z['puertas']], marco)
        relleno = rellenar(zona.forma, tramos, objetos, agua, parques, usos_sin_construir(a.motor_valle, zona.caja, marco) + recintos, reservas,
                           # los lugares rurales (el aeropuerto y la zona rural de cada municipio, ruta 2a) no se rellenan
                           lambda x, z: perfil_de_barrio(next((barrios[int(i)]['nombre'] for i in arbol_b.query(Point(x, z), predicate='within') if not barrios[int(i)].get('rural')), None)),
                           lambda t: t['t'].ancho + 2 * max(TIPOS[t['t'].k][2], t.get('anden', 0)), manzanas_oficiales(a.motor_valle, zona.caja, marco))
        print(f'el relleno de las manzanas: {len(relleno)} construcciones nuevas junto a {len(objetos)} huellas reales', file=sys.stderr)
        objetos += relleno
    # repartir por sectores
    sid = zona.sid; celdas = sorted(zona.celdas, key=lambda c: (c[1], c[0]))   # de sur a norte y de occidente a oriente
    por = defaultdict(lambda: {'nodos': [], 'tramos': [], 'objetos': [], 'hitos': [], 'agua': []})
    for n in nodos.values():
        x, z = n['posicion']; t = n.pop('tipos'); g = n.pop('grado')
        n['cruce'] = 'cebra' if 5 in t and len(t) > 1 else ('ninguno' if g <= 2 else 'prioridad')
        por[sid(x, z)]['nodos'].append(n)
    # el id de cada tramo: su punto medio al centímetro (estable entre tandas); si dos tramos de la misma red lo comparten, se
    # desempatan por sus puntos, sin depender del orden en que salieron
    medios, id_tr = ids_de_tramos(tramos)
    for tr, m, ident in zip(tramos, medios, id_tr):
        por[sid(m.x, m.y)]['tramos'].append(tramo_json(tr, ident, nodos[tr['desde']]['altura_m'], nodos[tr['hasta']]['altura_m']))
    for o in objetos:
        c = shapely.Polygon(o['huella']).representative_point(); por[sid(c.x, c.y)]['objetos'].append(o)
    for h in hitos: por[sid(*h['posicion'])]['hitos'].append(h)
    for w in agua: por[w.pop('_sector')]['agua'].append(w)   # cada trozo del río, en la celda que lo cortó
    # el relieve de cada sector primero; la base de cada edificio es el punto más bajo de ese relieve bajo su huella
    rejillas = {}
    pol_altos = [shapely.Polygon(o['huella']) for o in objetos if o.get('altura_fuente') != 'relleno' and o.get('altura_m', 0) >= ALTOS_PISO]
    altos = (STRtree(pol_altos), pol_altos) if pol_altos else None
    for i, j in celdas:
            ox, oz = i * TAM, j * TAM; rejillas[f'V{i}_{j}'] = (ox, oz, *relieve_sector(ox, oz, suelo, arbol, tiras0, anchas, cauce, altos))
    n_r = TAM // PASO_RELIEVE + 1
    print(f'el relieve sin picos ni hoyos falsos: {despicar(rejillas, n_r)} puntos llevados a la mediana de sus vecinos', file=sys.stderr)
    alt_n = {nn['id']: nn['altura_m'] for nn in nodos.values()}
    perfiles = [(d['puntos'], d.get('alturas') or [alt_n[d['desde']], alt_n[d['hasta']]], d.get('calzada_m', d['ancho_m']) / 2)
                for s_ in por.values() for d in s_['tramos'] if d['nivel'] == 0 and d['red'] == 'vial' and d['tipo'] not in ('pista', 'rodaje', 'plataforma')]
    print(f'el corte y el relleno bajo las vías a nivel: {corte_y_relleno(rejillas, n_r, perfiles)} vértices del relieve', file=sys.stderr)
    def altura_final(x, z):
        ox, oz, A = rejillas[sid(x, z)][:3]; u = min(max((x - ox) / PASO_RELIEVE, 0), n_r - 1.000001); v = min(max((z - oz) / PASO_RELIEVE, 0), n_r - 1.000001)
        i, j = int(u), int(v); fu, fv = u - i, v - j
        return A[j * n_r + i] * (1 - fu) * (1 - fv) + A[j * n_r + i + 1] * fu * (1 - fv) + A[(j + 1) * n_r + i] * (1 - fu) * fv + A[(j + 1) * n_r + i + 1] * fu * fv
    for o in objetos: o['base_m'] = round(min(altura_final(x, z) for x, z in o['huella']), 2)
    # las puertas a Orbe, el inicio y las estaciones: cada una en el punto de la calle (de carros, a nivel) más cercano, sobre su
    # eje y con su altura: se llega a la vía, no a una manzana
    calles = [(LineString(t['puntos']), t) for t in tramos if TIPOS[t['t'].k][0] == 'vial' and TIPOS[t['t'].k][1] != 'peatonal' and t['t'].capa == 0]
    arbol_calles = STRtree([l for l, _ in calles])
    def en_calle(x, z, tope=None):
        P = Point(x, z)
        for r in (60, 250, 1000, 5000):
            cand = [calles[i] for i in arbol_calles.query(P, predicate='dwithin', distance=r)]
            if cand: break
        if not cand: return None
        l, t = min(cand, key=lambda c: (c[0].distance(P), c[0].coords[0]))
        if tope is not None and l.distance(P) > tope: return None
        d = l.project(P); q = l.interpolate(d); ha, hb = nodos[t['desde']]['altura_m'], nodos[t['hasta']]['altura_m']
        return [round(q.x, 2), round(q.y, 2)], round(ha + (hb - ha) * d / l.length, 2)
    puertas = []
    for pu in Z['puertas']:
        x, z = de_latlon(pu['lat'], pu['lon'])
        if not zona.dentro(x, z): continue
        (pos, h) = en_calle(x, z) or (None, None)
        if pos is None: print('⚠ la puerta', pu['id'], 'no tiene una calle a menos de 5 km: se omite'); continue
        puertas.append({'id': pu['id'], 'nombre': pu['nombre'], 'posicion': pos, 'altura_m': h, 'nota': pu['nota'],
                                                    'lat': pu['lat'], 'lon': pu['lon']})
        if math.dist(pos, (x, z)) > 80: print(f'⚠ la puerta {pu["id"]} quedó a {math.dist(pos, (x, z)):.0f} m de su punto: la calle de cerca no está en la red')
    p0 = next(pu for pu in puertas if pu['id'] == Z['inicio'])
    # El Transporte Público: las estaciones de las líneas A, B y T que caen en la zona (valle.json del Motor del Valle), cada una en
    # su calle más cercana (la estación va elevada sobre la calle), con su dato y los hechos de su línea (red_metro.json, de El Metro)
    M = json.loads((datos / 'valle.json').read_text(encoding='utf-8')); U = M['tile'] / M['vq']
    RM = json.loads((datos / 'red_metro.json').read_text(encoding='utf-8')) if (datos / 'red_metro.json').exists() else {'datos': {}, 'hechos': {}}
    estaciones = []
    for linea, L in (M.get('metro') or {}).items():
        for orden, (nombre, x4, y4) in enumerate(L.get('st') or []):
            x, z = x4 * U, ALTO - y4 * U
            r = en_calle(x, z, 160) if zona.dentro(x, z) else None
            if not r: continue
            e = {'id': f'metro_{linea.lower()}_{orden}', 'nombre': nombre, 'linea': linea, 'orden': orden, 'posicion': r[0], 'altura_m': r[1]}
            if (RM.get('datos') or {}).get(nombre): e['dato'] = sin_marcas(RM['datos'][nombre])
            estaciones.append(e)
    lineas = {l: {'nombre': NOMBRES_LINEA.get(l, 'Línea ' + l), 'hechos': [sin_marcas(h) for h in (RM.get('hechos') or {}).get(l, [])]}
              for l in (M.get('metro') or {}) if any(e['linea'] == l for e in estaciones)}
    escenas = [{'id': e['id'], 'posicion': [round(v, 1) for v in de_latlon(e['lat'], e['lon'])], 'radio': e['radio'], 'nota': e['nota']}
               for e in Z['escenas'] if zona.dentro(*de_latlon(e['lat'], e['lon']))]
    # las dependencias de cada sector: los vecinos dueños de los nodos de sus tramos (como en Orbe), para cargarlo sin huecos
    dueno = {n: sid(*v['posicion']) for n, v in nodos.items()}
    deps = {k: sorted({dueno[t[e]] for t in s['tramos'] for e in ('desde', 'hasta')} - {k}) for k, s in por.items()}
    costa = [[round(x, 1), round(z, 1)] for x, z in list(zona.forma.simplify(0).exterior.coords)[:-1]]
    indice = {'version': 1, 'tamano_m': TAM, 'tipo': 'valle', 'zona': a.zona, 'nombre': 'Valle de Aburrá · ' + Z['nombre'],
              'estado': 'prueba de la F3: se abre con ?mundo=valle',
              'descripcion': 'El valle craqueado de datos reales (plan § 13), la primera rebanada de la F3. ' + FUENTE,
              'atribucion': FUENTE + '. Barrios y parques: ' + fuente_barrios + (('. Estaciones y datos: ' + RM['fuente']) if estaciones and RM.get('fuente') else ''),
              'marco': {'origen': [LON0, LATS], 'escala_m_por_grado': [round(KXM, 3), KYM], 'ejes': 'x al oriente y z al norte, en metros',
                        'sectores': f'de {TAM} m, con id V<columna>_<fila> = V<x // {TAM}>_<z // {TAM}>'},
              'limites': [x0, z0, x1, z1], 'costa': costa,
              'inicio': {'posicion': p0['posicion'], 'rumbo_grados': 0, 'nota': p0['nombre'] + ': ' + p0['nota']},
              'puertas': puertas, 'estaciones': estaciones, 'lineas': lineas, 'escenas': escenas,
              'barrios': [{k: v for k, v in b.items() if k not in ('area', 'forma')} for b in barrios], 'sectores': []}
    pesos = []; recortes = {}; recortados = defaultdict(int)
    for i, j in celdas:
            ox, oz = i * TAM, j * TAM; k = f'V{i}_{j}'; s = por[k]; celda = box(ox, oz, ox + TAM, oz + TAM)
            barrio = max(barrios, key=lambda b: (b['forma'].intersection(celda).area, b['id'])) if barrios else None
            barrio = barrio['nombre'] if barrio and barrio['forma'].intersects(celda) else Z['nombre']
            # en un orden fijo (por id), para que un sector que no cambió quede igual byte a byte aunque la zona crezca
            for clave_l in ('tramos', 'objetos', 'hitos', 'agua'): s[clave_l].sort(key=lambda e: (e['id'], json.dumps(e, sort_keys=True)))
            sector = {'id': k, 'version': 1, 'unidad': 'm', 'origen': [ox, oz], 'tamano_m': TAM, 'nombre': 'Valle de Aburrá',
                      'barrio': barrio, 'zona': 'zona_01',
                      'fuente': FUENTE, 'nodos': s['nodos'], 'tramos': s['tramos'], 'objetos': s['objetos'], 'hitos': s['hitos'], 'agua': s['agua'],
                      'relieve': {'nx': n_r, 'nz': n_r, 'alturas_m': rejillas[k][2],
                                  'fuente': 'SRTM (NASA, AWS Terrain Tiles); en la ciudad, interpolado de la rasante del Motor del Valle (las vías van a ras de piso) e igualado a ella bajo las vías de la capa 0'}}
            # el tope del paquete RCS1 (empaquetar.LIMITE: 200 KB de JSON canónico, en el formato 1): en las laderas más densas
            # (en la tanda 9, dos sectores de Villa Hermosa) el relleno de las manzanas lo pasaba. Se quitan sus lotes, del más chico
            # al más grande, y si no alcanza, las construcciones reales más chicas (nunca un hito), de a 8, hasta que quepa. Solo
            # cambian los sectores que se pasaban
            if len(json_canonico(sector)) > TOPE_RCS1:
                area = lambda o: abs(Polygon(o['huella']).area)
                relleno = lambda o: o.get('altura_fuente') == 'relleno'
                orden = sorted((o for o in sector['objetos'] if relleno(o)), key=lambda o: (area(o), o['id'])) + sorted((o for o in sector['objetos'] if not relleno(o) and not o.get('hito')), key=lambda o: (area(o), o['id']))
                quitar = set()
                while orden and len(json_canonico({**sector, 'objetos': [o for o in sector['objetos'] if o['id'] not in quitar]})) > TOPE_RCS1:
                    quitar.update(o['id'] for o in orden[:8]); orden = orden[8:]
                for o in sector['objetos']:
                    if o['id'] in quitar: recortados[o['altura_fuente']] += 1
                sector['objetos'] = [o for o in sector['objetos'] if o['id'] not in quitar]; recortes[k] = len(quitar)
            texto = json.dumps(sector_formato.codificar(sector), ensure_ascii=False, separators=(',', ':'))   # formato 2: un 29 % menos comprimido
            (sal / f'{k}.json').write_text(texto, encoding='utf-8'); pesos.append(len(texto.encode('utf-8')))
            indice['sectores'].append({'id': k, 'x': ox + TAM / 2, 'z': oz + TAM / 2, 'url': f'{k}.json', 'dependencias': deps.get(k, [])})
    (sal / 'indice.json').write_text(json.dumps(sector_formato.compactar_indice(indice), ensure_ascii=False, separators=(',', ':')), encoding='utf-8')   # compacto: el juego lo baja al empezar
    alt = defaultdict(int)
    for o in objetos: alt[o['altura_fuente']] += 1
    for f, n in recortados.items(): alt[f] -= n   # lo que se quitó por el tope del paquete
    resumen = {'zona': a.zona, 'caja': list(caja), 'celdas': len(celdas), 'sectores': len(pesos), 'puertas': [pu['id'] for pu in puertas],
               'estaciones': [e['linea'] + ' ' + e['nombre'] for e in estaciones], 'altitud_m': [round(min(min(r[2]) for r in rejillas.values())), round(max(max(r[2]) for r in rejillas.values()))], 'nodos': len(nodos), 'tramos_viales': sum(1 for t in tramos if TIPOS[t['t'].k][0] == 'vial'),
               'tramos_ciclovia': sum(1 for t in tramos if TIPOS[t['t'].k][0] == 'ciclovia'), 'puentes': sum(1 for t in tramos if t['t'].capa != 0),
               'km_vial': round(sum(LineString(t['puntos']).length for t in tramos if TIPOS[t['t'].k][0] == 'vial') / 1000, 2),
               'km_ciclovia': round(sum(LineString(t['puntos']).length for t in tramos if TIPOS[t['t'].k][0] == 'ciclovia') / 1000, 2),
               'sueltos_fuera': sueltos, 'edificios': len(objetos) - sum(recortes.values()), 'recortes_rcs1': recortes, 'altura_de': dict(alt), 'hitos': {h['id']: ('huella' in h) for h in hitos},
               'rio': len(agua), 'peso_max_kb': round(max(pesos) / 1024, 1), 'peso_total_kb': round(sum(pesos) / 1024, 1)}
    (sal / 'resumen.json').write_text(json.dumps(resumen, ensure_ascii=False, indent=1), encoding='utf-8')
    print('VALLE', json.dumps(resumen, ensure_ascii=False))
    import red_gps; r = red_gps.escribir(sal)   # la red del GPS en un solo archivo liviano (2‑dic): el mapa no baja los sectores enteros
    print(f'la red del GPS: {len(r["vias"])} vías y {len(r["hitos"])} hitos en {red_gps.ARCHIVO}', file=sys.stderr)


if __name__ == '__main__':
    main()
