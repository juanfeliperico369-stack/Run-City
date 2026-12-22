#!/usr/bin/env python3
"""Run City · las alturas del catastro de Medellín (la verificación del valle, 22‑dic; punto 6 de la lista del autor del 14‑dic).

La primera pasada (verificar_zonas.py) dejó claro que ninguna altura del valle era medida: 62,7 % estimadas y 36,6 % de relleno.
La Alcaldía de Medellín publica, como datos abiertos en su ArcGIS, las construcciones del catastro con su número de pisos:
- «3DConstruccciones»: Popular, El Poblado y Robledo;
- «Construcciones»: Robledo, Villa Hermosa, parte de Buenos Aires y San Cristóbal.
Aquí se baja cada capa (una sola vez: queda en mundo/tuberia/valle/.cache/, fuera del repositorio), se cruza cada huella del
valle con las construcciones del catastro que la tocan y, cuando entre todas cubren al menos la mitad de la huella, la huella
toma los pisos de la más alta de las que cubren el 10 % o más de ella (así una torre no toma el piso de una caseta de al lado):
- altura_m = 3 m por piso + 1 m (la misma regla que ya usaba el craqueo para «pisos»);
- altura_fuente = «catastro»;
- una «casa» de 4 pisos o más pasa a «edificio».
Lo que no toca: la huella, la base, el uso de lo demás y todo lo que no sea edificio o casa. Las teselas de lo lejano
(herramientas/lejos-valle.mjs) se fotografían con el juego: hasta volver a armarlas, de lejos se ven las alturas de antes.

Uso: python3 -B mundo/tuberia/valle/alturas_catastro.py [--sin-bajar]
"""
import json, sys, time, urllib.parse, urllib.request
from collections import Counter
from pathlib import Path

import shapely
from shapely.geometry import Polygon, shape
from shapely.strtree import STRtree

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent))
from sector_formato import leer, _escribir   # noqa: E402

RAIZ = AQUI.parent.parent.parent
CIUDAD = RAIZ / 'mundo' / 'valle' / 'ciudad'
CACHE = AQUI / '.cache'
BASE = 'https://services1.arcgis.com/FZVaYraI7sEGQ6rF/arcgis/rest/services'
CAPAS = ['3DConstruccciones', 'Construcciones']
LON0, LATS, KX, KY = -75.7, 6.015, 110660.993, 110574.0   # el marco del valle (mundo/valle/fidelidad/lugares.json)
CUBRE = 0.5


def bajar(capa):
    ruta = CACHE / f'{capa}.json'
    if ruta.exists() or '--sin-bajar' in sys.argv:
        return json.loads(ruta.read_text()) if ruta.exists() else []
    CACHE.mkdir(exist_ok=True); out, desde = [], 0
    while True:
        q = urllib.parse.urlencode({'where': 'numero_pis > 0', 'outFields': 'numero_pis', 'outSR': 4326, 'f': 'geojson',
                                    'resultOffset': desde, 'resultRecordCount': 2000, 'orderByFields': 'FID'})
        req = urllib.request.Request(f'{BASE}/{capa}/FeatureServer/0/query?{q}', headers={'User-Agent': 'RunCityTuberia/1.0'})
        for intento in range(4):
            try:
                fs = json.load(urllib.request.urlopen(req, timeout=120))['features']; break
            except Exception:
                if intento == 3: raise
                time.sleep(2 ** intento)
        for f in fs:
            if f.get('geometry'): out.append([f['properties']['numero_pis'], f['geometry']])
        if len(fs) < 2000: break
        desde += len(fs)
    ruta.write_text(json.dumps(out, separators=(',', ':')))
    return out


# las construcciones del catastro, en los metros del valle
polis, pisos = [], []
for capa in CAPAS:
    for p, g in bajar(capa):
        try:
            s = shapely.transform(shape(g), lambda c: (c - [LON0, LATS]) * [KX, KY])
        except Exception:
            continue
        if not s.is_valid: s = s.buffer(0)
        if s.is_empty or s.area < 4: continue
        polis.append(s); pisos.append(int(round(p)))
if not polis: sys.exit('✗ no hay construcciones del catastro (¿sin internet y sin .cache?)')
arbol = STRtree(polis)
x0, z0, x1, z1 = shapely.total_bounds(polis)

cambios, fuentes, casas = 0, Counter(), 0
for ruta in sorted(CIUDAD.glob('V*.json')):
    s = leer(ruta); ox, oz = s['origen']
    if ox + 250 < x0 or ox > x1 or oz + 250 < z0 or oz > z1: continue
    crudo = json.loads(ruta.read_text(encoding='utf-8')); tocado = False
    for o, c in zip(s['objetos'], crudo['objetos']):
        if o.get('uso') not in ('edificio', 'casa') or o.get('altura_fuente') == 'medida' or len(o.get('huella', [])) < 3: continue
        h = Polygon(o['huella'])
        if not h.is_valid: h = h.buffer(0)
        if h.area <= 0: continue
        mejor, cubierto = 0, 0.0
        for i in arbol.query(h, predicate='intersects'):
            a = h.intersection(polis[i]).area
            cubierto += a
            if a >= 0.10 * h.area: mejor = max(mejor, pisos[i])
        if not mejor or cubierto < CUBRE * h.area: continue
        alt = 3.0 * mejor + 1.0
        if c.get('altura_fuente') == 'catastro' and c.get('pisos') == mejor: continue
        fuentes[c.get('altura_fuente')] += 1
        c['altura_m'], c['pisos'], c['altura_fuente'] = alt, mejor, 'catastro'
        if c.get('uso') == 'casa' and mejor >= 4: c['uso'] = 'edificio'; casas += 1
        cambios += 1; tocado = True
    if tocado: _escribir(ruta, crudo)

print(f'✓ catastro: {len(polis)} construcciones; {cambios} huellas del valle con sus pisos de verdad '
      f'(antes {dict(fuentes)}); {casas} «casas» de 4 pisos o más pasan a edificio')
