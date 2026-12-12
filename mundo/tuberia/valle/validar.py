#!/usr/bin/env python3
"""Run City · F3 · la prueba del valle craqueado (plan § 13), sobre los sectores que deja craquear.py.

1. El validador de los sectores de Orbe (mundo/tuberia/orbe.py): el formato, los ids, los nodos dentro de su sector, los
   extremos de cada tramo en sus nodos, la pendiente igual a las alturas, la red continua y los cruces a nivel con nodo.
2. Las reglas del craqueo:
   - ningún edificio sobre la calzada de una vía de la capa 0, ni sobre el río;
   - nada flotando: la base de cada edificio (o su zócalo, canchas.py) está en el punto más bajo del relieve bajo su huella;
   - las costuras del relieve entre sectores vecinos, iguales;
   - cada sector pesa 200 KB o menos;
   - el norte en +z y el oriente en +x (la Catedral queda al norte de Parque Berrío y el Teatro de La Playa, al oriente);
   - los hitos de la ficha del Centro, con su huella real (menos la plaza).
3. Lo que necesitan el juego y la escena para cargarlo como a Orbe:
   - sin huecos al cargar: los nodos de los tramos de cada sector están en él o en sus dependencias del índice;
   - `tipo: valle`, el inicio sobre el eje de una calle de carros a nivel, los barrios oficiales y la costa en el borde;
   - el paquete binario RCS1 (mundo/tuberia/empaquetar.py, con el relieve exigido y sus costuras a 1 mm).
Uso: python3 -B mundo/tuberia/valle/validar.py [mundo/valle/ciudad]
"""
import glob, json, math, os, shutil, sys, tempfile
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, Polygon
from shapely.strtree import STRtree

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent))
from orbe import validar   # noqa: E402

carpeta = Path(sys.argv[1] if len(sys.argv) > 1 else AQUI.parent.parent / 'valle' / 'ciudad')
rutas = sorted(p for p in carpeta.glob('V*.json'))
fallas = []
def ok(c, m):
    if not c: fallas.append(m)

ok(len(rutas) > 0, 'no hay sectores')
errores = validar(rutas, ciclovia_por_pedazos=True)   # (12‑dic) la ciclovía del valle va entera, por pedazos (ninguno de menos de 20 m)
ok(not errores, 'el validador de sectores: ' + '; '.join(errores[:8]))

from sector_formato import decodificar, normalizar_indice   # noqa: E402  el formato 2 (2‑dic)
S = {p.stem: decodificar(json.loads(p.read_text(encoding='utf-8'))) for p in rutas}
pesos = {k: p.stat().st_size for k, p in zip(S, rutas)}
ok(max(pesos.values()) <= 200_000, f'un sector pasa de 200 KB: {max(pesos, key=pesos.get)} ({max(pesos.values())} B)')

# el relieve de cada sector, para preguntar la altura en un punto (bilineal, como el motor). El sector sale de su id (V<col>_<fila>,
# con el lado de 250 m) en vez de recorrerlos todos: con el valle urbano, ese recorrido por cada vértice de cada edificio era casi
# toda la media hora que tardaba la prueba. En un borde sirve el vecino (las costuras son iguales); un sector con otro nombre se
# busca como antes
TAM = next(iter(S.values()))['tamano_m'] if S else 250
otros = [s for k, s in S.items() if not k.startswith('V')]
def altura(x, z):
    for s in [S.get(f'V{int(x // TAM)}_{int(z // TAM)}'), S.get(f'V{int(x // TAM) - 1}_{int(z // TAM)}'), S.get(f'V{int(x // TAM)}_{int(z // TAM) - 1}'), S.get(f'V{int(x // TAM) - 1}_{int(z // TAM) - 1}'), *otros]:
        if s is None: continue
        ox, oz = s['origen']; T = s['tamano_m']
        if ox <= x <= ox + T and oz <= z <= oz + T:
            r = s['relieve']; n, m = r['nx'], r['nz']; u = (x - ox) / T * (n - 1); v = (z - oz) / T * (m - 1)
            i, j = min(int(u), n - 2), min(int(v), m - 2); fu, fv = u - i, v - j; A = r['alturas_m']
            return A[j * n + i] * (1 - fu) * (1 - fv) + A[j * n + i + 1] * fu * (1 - fv) + A[(j + 1) * n + i] * (1 - fu) * fv + A[(j + 1) * n + i + 1] * fu * fv
    return None

# las costuras: el borde oriental de un sector es el occidental del vecino (y el norte, el sur del de arriba)
costuras = 0
for s in S.values():
    ox, oz = s['origen']; T = s['tamano_m']; r = s['relieve']; n = r['nx']; A = r['alturas_m']
    este = S.get(f'V{int((ox + T) // T)}_{int(oz // T)}'); norte = S.get(f'V{int(ox // T)}_{int((oz + T) // T)}')
    if este:
        B = este['relieve']['alturas_m']; ok(all(abs(A[j * n + n - 1] - B[j * n]) < 1e-6 for j in range(r['nz'])), f'costura {s["id"]} / {este["id"]}'); costuras += 1
    if norte:
        B = norte['relieve']['alturas_m']; ok(all(abs(A[(r['nz'] - 1) * n + i] - B[i]) < 1e-6 for i in range(n)), f'costura {s["id"]} / {norte["id"]}'); costuras += 1

# ningún edificio sobre la calzada (capa 0) ni sobre el río
calzadas, rio = [], []
for s in S.values():
    for t in s['tramos']:
        if t['nivel'] == 0 and t['red'] == 'vial' and t.get('tipo') != 'peatonal':
            calzadas.append(LineString(t['puntos']).buffer(max(0.5, t.get('calzada_m', t['ancho_m']) / 2 - 0.25), cap_style='flat'))
    for w in s['agua']: rio.append(LineString([p[:2] for p in w['puntos']]).buffer(16))   # el cauce (craquear.RIO_CAVA): ninguna casa en él
geoms = calzadas + rio; arbol = STRtree(geoms); edificios = 0; sobre_via = []; flotan = []
for s in S.values():
    for o in s['objetos']:
        edificios += 1; pol = Polygon(o['huella']).buffer(-0.3)
        if pol.is_empty: continue
        for i in arbol.query(pol, predicate='intersects'):
            if geoms[i].intersection(pol).area > 1.0: sobre_via.append(o['id']); break
        hs = [altura(x, z) for x, z in o['huella']]; hs = [h for h in hs if h is not None]
        if hs and o['base_m'] - o.get('zocalo_m', 0) > min(hs) + 0.5: flotan.append((o['id'], round(o['base_m'] - o.get('zocalo_m', 0) - min(hs), 2)))   # con su zócalo (canchas.py) llega al suelo
ok(not sobre_via, f'{len(sobre_via)} edificios sobre una calzada o el río: {sobre_via[:5]}')
# los parques que el juego viste (árboles, bancas y flores dentro de su polígono): ni sobre una calzada ni sobre un edificio
huellas = [Polygon(o['huella']) for s in S.values() for o in s['objetos']]; arbol_h = STRtree(huellas); arbol_c = STRtree(calzadas)
parques_malos = []
for s in S.values():
    for h in s['hitos']:
        if h.get('tipo') != 'parque': continue
        if 'poligono' not in h: parques_malos.append(h['id'] + ' sin polígono'); continue
        f = shapely.make_valid(Polygon(h['poligono'])).buffer(-0.2)
        pisa = sum(huellas[i].intersection(f).area for i in arbol_h.query(f, predicate='intersects')) + sum(calzadas[i].intersection(f).area for i in arbol_c.query(f, predicate='intersects'))
        if pisa > 2.0: parques_malos.append(f'{h["id"]} pisa {pisa:.0f} m²')
ok(not parques_malos, f'parques que el juego vestiría sobre una calzada o un edificio: {parques_malos[:5]}')
ok(not flotan, f'{len(flotan)} edificios flotando: {flotan[:5]}')
# el relleno con las tipologías de Medellín (rellenar.py, ruta 2b): cada lote trae una tipología que existe, y sus pisos caben en ella
TIPO = {t['id']: t for t in json.loads((AQUI.parents[2] / 'contenido' / 'run-city' / 'tipologias-medellin.json').read_text(encoding='utf-8'))['tipologias']}
relleno = [o for s in S.values() for o in s['objetos'] if o.get('altura_fuente') == 'relleno']
malos_t = [o['id'] for o in relleno if 'tipologia' in o and (o['tipologia'] not in TIPO or not TIPO[o['tipologia']]['pisos'][0] - 1 <= o['pisos'] <= TIPO[o['tipologia']]['pisos'][1])]
ok(not malos_t, f'{len(malos_t)} lotes del relleno con una tipología que no existe o con pisos fuera de ella: {malos_t[:5]}')

# los ids estables (2‑dic, ruta 2b): el de cada nodo sale de su posición al centímetro (craquear.id_posicion) y cada sector trae
# sus tramos y sus objetos en orden por id. Así una tanda nueva no reescribe los sectores de las anteriores
B36 = '0123456789abcdefghijklmnopqrstuvwxyz'
def de_posicion(ident):
    try: n = sum(B36.index(ch) * 36 ** i for i, ch in enumerate(reversed(ident[1:])))
    except ValueError: return None
    return divmod(n, 5_000_000)
mal_id = [n['id'] for s in S.values() for n in s['nodos']
          if not n['id'].startswith('n') or de_posicion(n['id']) != (round(n['posicion'][0] * 100), round(n['posicion'][1] * 100))]
ok(not mal_id, f'{len(mal_id)} nodos con un id que no sale de su posición: {mal_id[:5]}')
desorden = [k for k, s in S.items() for lista in ('tramos', 'objetos') if [e['id'] for e in s[lista]] != sorted(e['id'] for e in s[lista])]
ok(not desorden, f'{len(desorden)} sectores con sus tramos u objetos fuera de orden: {desorden[:5]}')
# la red del GPS (red_gps.py, 2‑dic): el índice la nombra y trae las mismas vías de carros que los sectores
I0 = json.loads((carpeta / 'indice.json').read_text(encoding='utf-8'))
if I0.get('red_gps'):
    RG = json.loads((carpeta / I0['red_gps']).read_text(encoding='utf-8')) if (carpeta / I0['red_gps']).exists() else {'vias': []}
    viales = sum(1 for s in S.values() for t in s['tramos'] if t['red'] == 'vial' and len(t['puntos']) >= 2)
    ok(len(RG['vias']) == viales, f'la red del GPS no está al día: {len(RG["vias"])} vías contra {viales} en los sectores (python3 mundo/tuberia/valle/red_gps.py)')

# el norte y el oriente, con los hitos de la ficha
hitos = {h['id']: h for s in S.values() for h in s['hitos']}
if hitos:
    pb, cat, tea = hitos.get('parque_berrio'), hitos.get('catedral_bolivar'), hitos.get('teatro_playa')
    ok(pb and cat and cat['posicion'][1] > pb['posicion'][1] + 300, 'el norte en +z: la Catedral del Parque Bolívar queda al norte de Parque Berrío')
    ok(pb and tea and tea['posicion'][0] > pb['posicion'][0] + 700, 'el oriente en +x: el Teatro de La Playa queda al oriente de Parque Berrío')
    sin = [k for k, h in hitos.items() if h['tipo'] == 'edificio' and 'huella' not in h]
    ok(not sin, f'hitos sin huella: {sin}')

# lo que necesitan el juego y la escena: el índice, sin huecos al cargar
I = normalizar_indice(json.loads((carpeta / 'indice.json').read_text(encoding='utf-8'))); cat = {e['id']: e for e in I['sectores']}
ok(set(cat) == set(S), 'el índice no trae los mismos sectores que la carpeta')
dueno = {n['id']: k for k, s in S.items() for n in s['nodos']}
huecos = [f'{k}→{t["id"]}' for k, s in S.items() for t in s['tramos'] for e in ('desde', 'hasta') if dueno.get(t[e]) not in {k, *cat.get(k, {}).get('dependencias', [])}]
ok(not huecos, f'{len(huecos)} tramos con un nodo fuera de su sector y de sus dependencias (se cargarían con huecos): {huecos[:5]}')
ok(I.get('tipo') == 'valle' and I.get('tamano_m') == next(iter(S.values()))['tamano_m'], 'el índice sin tipo valle o con otro tamaño de sector')
calles = [LineString(t['puntos']) for s in S.values() for t in s['tramos'] if t['red'] == 'vial' and t['nivel'] == 0 and t.get('tipo') != 'peatonal']
p0 = shapely.Point(*I['inicio']['posicion']) if I.get('inicio') else None
ok(p0 is not None and min(l.distance(p0) for l in calles) < 0.5, 'el inicio no está sobre una calle de carros a nivel')
barrios = [Polygon(b['poligono']) for b in I.get('barrios', [])]
sin_barrio = [k for k, s in S.items() if not any(b.contains(shapely.Point(s['origen'][0] + s['tamano_m'] / 2, s['origen'][1] + s['tamano_m'] / 2)) for b in barrios)]
ok(barrios and len(sin_barrio) <= len(S) // 20, f'{len(sin_barrio)} sectores sin barrio en su centro: {sin_barrio[:5]}')
costa = Polygon(I.get('costa') or [[0, 0]] * 3).buffer(0.01)
fuera = [k for k, s in S.items() if not costa.contains(shapely.box(s['origen'][0], s['origen'][1], s['origen'][0] + s['tamano_m'], s['origen'][1] + s['tamano_m']))]
ok(not fuera, f'{len(fuera)} sectores fuera de la costa (el juego toma lo de afuera como mar): {fuera[:5]}')
# las puertas a Orbe y las estaciones, sobre una calle de carros a nivel; las escenas, dentro de la zona
for pu in I.get('puertas', []) + I.get('estaciones', []):
    ok(min(l.distance(shapely.Point(*pu['posicion'])) for l in calles) < 0.5, f'{pu["id"]} no está sobre una calle de carros a nivel')
ok(not I.get('puertas') or I['inicio']['posicion'] in [pu['posicion'] for pu in I['puertas']], 'el inicio no es una de las puertas')
LON0, LATS, KXM, KYM = I['marco']['origen'][0], I['marco']['origen'][1], *I['marco']['escala_m_por_grado']
for pu in I.get('puertas', []):
    if 'lat' in pu: ok(math.dist(pu['posicion'], ((pu['lon'] - LON0) * KXM, (pu['lat'] - LATS) * KYM)) <= 80, f'la puerta {pu["id"]} quedó a más de 80 m de su punto')
for e in I.get('escenas', []): ok(costa.contains(shapely.Point(*e['posicion'])), f'la escena {e["id"]} queda fuera de la zona')
# el paquete binario RCS1, con su propio validador (las costuras del relieve a 1 mm y 200 KB por sector)
sys.path.insert(0, str(AQUI.parent)); from empaquetar import exportar   # noqa: E402
with tempfile.TemporaryDirectory() as tmp:
    entrada = Path(tmp) / 'entrada'; entrada.mkdir()
    for p in [*rutas, carpeta / 'indice.json']: shutil.copy(p, entrada / p.name)
    try: rcs1 = len(exportar(entrada, Path(tmp) / 'rcs1', exigir_relieve=True, ciclovia_por_pedazos=True)['sectores'])
    except Exception as e: rcs1 = 0; fallas.append(f'el paquete RCS1: {e}')

if fallas:
    print('✗ el valle craqueado:\n  ' + '\n  '.join(fallas)); sys.exit(1)
print(f'✓ el valle craqueado: {len(S)} sectores (el más pesado, {max(pesos.values()) // 1024} KB), {costuras} costuras iguales, {sum(1 for o in relleno if "tipologia" in o)} lotes del relleno con su tipología, '
      f'{edificios} edificios fuera de las calzadas y del río y apoyados en el suelo, la red continua y con nodo en cada cruce, '
      f'el norte en +z y {len(hitos)} hitos (la ficha y los parques); sin huecos al cargar, {len(barrios)} barrios, el inicio, {len(I.get("puertas", []))} puertas y {len(I.get("estaciones", []))} estaciones en la calle, y {rcs1} sectores en RCS1')
