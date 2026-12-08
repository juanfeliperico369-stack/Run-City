#!/usr/bin/env python3
"""Run City · la fidelidad del valle (ronda del 6‑dic noche, § 5): las listas de lugares que faltan, sacadas de los datos abiertos
que ya usa la tubería, sin internet y sin nada a mano.

Lee lo que deja el Motor del Valle (BicicletasUno/motor-valle, `geo/fetch.py`, Overture Maps 2026‑10‑21.0):
  - geo/cache/landuse.parquet: los usos del suelo con su polígono (de OpenStreetMap, ODbL): las universidades y los estadios;
  - geo/cache/lugares_poi.parquet: los lugares (Overture Places, CDLA Permissive 2.0): los skateparks y los miradores.
Escribe mundo/valle/fidelidad/lugares.json: cada lugar con su tipo, su nombre, lat y lon, x y z en metros del valle (el marco
del índice: x al oriente y z al norte), su sector (V<x // 250>_<z // 250>), su polígono si lo hay y su fuente.

Las reglas:
  - solo lo que cae dentro del índice del valle (sus límites);
  - nombres descriptivos, sin logos ni marcas (la política de hitos-ampliacion-f3.json): el nombre del dato se guarda como
    referencia y el juego decide cómo lo muestra;
  - las universidades: los campus de educación superior (universidad, institución universitaria, politécnico, SENA), no los
    colegios; si una institución tiene varios polígonos, va cada sede por aparte;
  - los estadios y escenarios: los de los datos (el Atanasio Girardot, el Cincuentenario, el Ditaires, el Polideportivo Sur…);
  - los skateparks: los lugares de la categoría skate_park con confianza ≥ 0,5, sin repetidos a menos de 120 m;
  - los miradores: los siete cerros tutelares de Medellín (con su parque de los datos) y los miradores con nombre que los datos
    clasifican como montaña, parque o sitio histórico, con confianza ≥ 0,7 (no los restaurantes ni las urbanizaciones).
Datos: © colaboradores de OpenStreetMap (ODbL), vía Overture Maps Foundation; Overture Places (CDLA Permissive 2.0).

Uso: python3 mundo/tuberia/valle/fidelidad.py --motor-valle ../BicicletasUno/motor-valle [--salida mundo/valle/fidelidad]
"""
import argparse, json, math, re, unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]
RELEASE = '2026-10-21.0'
FUENTE_LU = {'dataset': 'Overture Maps · base/land_use', 'release': RELEASE, 'origen': 'OpenStreetMap', 'licencia': 'ODbL 1.0', 'atribucion': '© colaboradores de OpenStreetMap'}
FUENTE_POI = {'dataset': 'Overture Maps · places/place', 'release': RELEASE, 'origen': 'Overture Places', 'licencia': 'CDLA Permissive 2.0', 'atribucion': 'Overture Maps Foundation'}

SUPERIOR = re.compile(r'universi|polit[eé]cnic|tecnol[oó]gic|\bITM\b|\bSENA\b|esumer|\bCES\b|\bEIA\b|escuela de ingenier|facultad|pascual bravo|colegio mayor|\bCEIPA\b|unilasallista|minuto de dios|salazar y herrera|luis amig|mar[ií]a cano|visi[oó]n de las am', re.I)
NO_SUPERIOR = re.compile(r'instituci[oó]n educativa|^ie\b|escuela (la|municipal)|liceo|colegio (parroquial|salesiano|san jos|rafael)|academia de belleza|centro de pr[aá]cticas|seminario', re.I)
# los siete cerros tutelares de Medellín, con el nombre con que aparecen en los datos (su parque) y uno corto para el juego
CERROS = [('Cerro Nutibara', r'^cerro de nutibara$'), ('Cerro El Volador', r'^cerro el volador$'), ('Cerro La Asomadera', r'^la asomadera$'),
          ('Cerro de las Tres Cruces', r'tres cruces|3 cruces'), ('Cerro El Picacho', r'cerro el picacho'), ('Cerro Pan de Azúcar', r'pan de az[uú]car'),
          ('Cerro Santo Domingo', r'santo domingo'), ('Cerro de La Virgen', r'^cerro de la virgen$')]

CERROS_CORTOS = [('Cerro Nutibara', 'nutibara'), ('Cerro El Volador', 'volador'), ('Cerro La Asomadera', 'asomadera'), ('Cerro de las Tres Cruces', 'tres cruces|3 cruces'),
                 ('Cerro El Picacho', 'picacho'), ('Cerro Pan de Azúcar', 'pan de az'), ('Cerro Santo Domingo', 'santo domingo'), ('Cerro de La Virgen', 'la virgen')]


def plano(s):
    return unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower().strip()


def poligonos_wkt(wkt):
    """Los anillos exteriores de un POLYGON o MULTIPOLYGON en WKT, como listas de [lon, lat]."""
    w = wkt.strip()
    if w.startswith('POLYGON'):
        partes = [w[w.index('((') + 2:w.rindex('))')]]
    elif w.startswith('MULTIPOLYGON'):
        cuerpo = w[w.index('(((') + 3:w.rindex(')))')]
        partes = re.split(r'\)\),\s*\(\(', cuerpo)
    else:
        return []
    anillos = []
    for p in partes:
        exterior = p.split('),')[0].strip('() ')
        pts = [[float(a) for a in q.split()[:2]] for q in exterior.split(',') if q.strip()]
        if len(pts) >= 4:
            anillos.append(pts)
    return anillos


def area_m2(pts):
    a = 0.0
    for i in range(len(pts)):
        x1, z1 = pts[i]; x2, z2 = pts[(i + 1) % len(pts)]
        a += x1 * z2 - x2 * z1
    return abs(a) / 2


def simplificar(pts, tol):
    """Douglas‑Peucker en metros, cerrando el anillo."""
    if len(pts) < 4:
        return pts
    def dp(p):
        if len(p) < 3:
            return p
        (x1, z1), (x2, z2) = p[0], p[-1]
        L = math.hypot(x2 - x1, z2 - z1) or 1e-9
        dmax, k = 0, 0
        for i in range(1, len(p) - 1):
            d = abs((x2 - x1) * (z1 - p[i][1]) - (x1 - p[i][0]) * (z2 - z1)) / L
            if d > dmax:
                dmax, k = d, i
        return dp(p[:k + 1])[:-1] + dp(p[k:]) if dmax > tol else [p[0], p[-1]]
    abierto = pts[:-1] if pts[0] == pts[-1] else pts
    r = dp(abierto + [abierto[0]])
    return r if len(r) >= 4 else pts


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--motor-valle', default=str(RAIZ.parent / 'BicicletasUno' / 'motor-valle'))
    ap.add_argument('--salida', default=str(RAIZ / 'mundo' / 'valle' / 'fidelidad'))
    ap.add_argument('--indice', default=str(RAIZ / 'mundo' / 'valle' / 'ciudad' / 'indice.json'))
    a = ap.parse_args()
    import pyarrow.parquet as pq
    cache = Path(a.motor_valle) / 'geo' / 'cache'
    indice = json.loads(Path(a.indice).read_text(encoding='utf-8'))
    M = indice['marco']; (ox, oz), (kx, kz) = M['origen'], M['escala_m_por_grado']
    x0, z0, x1, z1 = indice['limites']
    T = indice['tamano_m']
    xz = lambda lon, lat: [round((lon - ox) * kx, 1), round((lat - oz) * kz, 1)]
    dentro = lambda p: x0 <= p[0] <= x1 and z0 <= p[1] <= z1
    sector = lambda p: 'V%d_%d' % (math.floor(p[0] / T), math.floor(p[1] / T))
    lugares = []

    def con_poligono(r, tipo, nombre):
        anillos = [[xz(lon, lat) for lon, lat in an] for an in poligonos_wkt(r['wkt'])]
        anillos = [an for an in anillos if an]
        if not anillos:
            return
        mayor = max(anillos, key=area_m2)
        cx = sum(p[0] for p in mayor[:-1]) / max(1, len(mayor) - 1); cz = sum(p[1] for p in mayor[:-1]) / max(1, len(mayor) - 1)
        c = [round(cx, 1), round(cz, 1)]
        if not dentro(c):
            return
        lon, lat = c[0] / kx + ox, c[1] / kz + oz
        lugares.append({'id': r['id'], 'tipo': tipo, 'nombre': nombre, 'lat': round(lat, 6), 'lon': round(lon, 6), 'x': c[0], 'z': c[1],
                        'sector': sector(c), 'area_m2': round(sum(area_m2(an) for an in anillos)), 'poligono': simplificar(mayor, 1.5),
                        'clase': r['class'], 'fuente': 'landuse'})

    lu = pq.read_table(cache / 'landuse.parquet', columns=['id', 'class', 'name', 'wkt']).to_pylist()
    for r in lu:
        n = r['name'] or ''
        if r['class'] in ('university', 'college') and n and SUPERIOR.search(n) and not NO_SUPERIOR.search(n):
            con_poligono(r, 'universidad', n)
        elif r['class'] == 'stadium' and n:
            con_poligono(r, 'estadio', n)
    # los cerros tutelares: su parque (o reserva) de los datos, el de mayor área para cada uno
    faltan = []
    for nombre, patron in CERROS:
        cands = [r for r in lu if r['name'] and re.search(patron, r['name'], re.I) and r['class'] in ('park', 'nature_reserve', 'recreation_ground')]
        cands = [r for r in cands if area_m2([xz(lon, lat) for lon, lat in max(poligonos_wkt(r['wkt']) or [[]], key=len)] or [[0, 0]]) >= 5000]
        if not cands:
            faltan.append((nombre, patron))
            continue
        mejor = max(cands, key=lambda r: len(r['wkt']))
        antes = len(lugares)
        con_poligono(mejor, 'mirador', nombre)
        if len(lugares) > antes:
            lugares[-1]['cerro_tutelar'] = True; lugares[-1]['nombre_dato'] = mejor['name']

    poi = pq.read_table(cache / 'lugares_poi.parquet').to_pylist()
    def punto(r, tipo, nombre=None):
        p = xz(r['lon'], r['lat'])
        if not dentro(p):
            return
        if any(l['tipo'] == tipo and math.hypot(l['x'] - p[0], l['z'] - p[1]) < 120 for l in lugares):
            return
        lugares.append({'id': None, 'tipo': tipo, 'nombre': nombre or r['name'], 'lat': round(r['lat'], 6), 'lon': round(r['lon'], 6), 'x': p[0], 'z': p[1],
                        'sector': sector(p), 'confianza': round(r['confidence'], 2), 'clase': r['cat'], 'fuente': 'places'})
    for nombre, patron in faltan:
        cands = [r for r in poi if r['name'] and re.search(patron, r['name'], re.I) and r['cat'] in ('mountain', 'nature_reserve', 'geographic_entities', 'park') and r['confidence'] >= 0.7]
        if cands:
            mejor = max(cands, key=lambda r: r['confidence'])
            antes = len(lugares)
            punto(mejor, 'mirador', nombre)
            if len(lugares) > antes:
                lugares[-1]['cerro_tutelar'] = True; lugares[-1]['nombre_dato'] = mejor['name']
    for r in sorted(poi, key=lambda r: -r['confidence']):
        n = r['name'] or ''
        if r['cat'] == 'skate_park' and r['confidence'] >= 0.5:
            punto(r, 'skatepark')
        elif re.search(r'skate ?park|skate plaza', n, re.I) and r['confidence'] >= 0.6 and r['cat'] not in ('skate_store', 'sporting_goods_store', 'fashion_and_apparel_store', 'shopping'):
            punto(r, 'skatepark')
        elif re.search(r'\bmirador\b', n, re.I) and r['confidence'] >= 0.7 and r['cat'] in ('mountain', 'park', 'nature_reserve', 'geographic_entities'):
            # el mirador de un cerro tutelar que ya está (el Picacho, las Tres Cruces…) no se repite
            if not re.search(r'conjunto|edificio|urbaniz|apart|residencial', n, re.I) and not any(c.get('cerro_tutelar') and re.search(p_, n, re.I) for c in lugares for nm, p_ in CERROS_CORTOS if nm == c['nombre']):
                punto(r, 'mirador')

    clave = lambda l: re.sub(r'[^a-z]', '', plano(re.sub(r'\(.*?\)', '', l['nombre'])))[:18]
    lugares.sort(key=lambda l: -(l.get('area_m2') or 0))
    unidos = []
    for l in lugares:
        if l['tipo'] in ('universidad', 'estadio') and any(u['tipo'] == l['tipo'] and clave(u) == clave(l) and math.hypot(u['x'] - l['x'], u['z'] - l['z']) < 400 for u in unidos):
            continue
        unidos.append(l)
    lugares = unidos
    lugares.sort(key=lambda l: (l['tipo'], plano(l['nombre'])))
    for i, l in enumerate(lugares):
        if not l['id']:
            l['id'] = 'poi:%s:%d:%d' % (l['tipo'], round(l['x']), round(l['z']))
    cuenta = {}
    for l in lugares:
        cuenta[l['tipo']] = cuenta.get(l['tipo'], 0) + 1
    salida = Path(a.salida); salida.mkdir(parents=True, exist_ok=True)
    doc = {'version': 1, 'descripcion': 'Los lugares que faltan en el valle 3D (ronda del 6‑dic noche, § 5), de los datos abiertos de la tubería.',
           'marco': M, 'tamano_sector_m': T, 'fuentes': {'landuse': FUENTE_LU, 'places': FUENTE_POI},
           'politica': 'Nombres descriptivos en el juego, sin logos ni marcas; el nombre del dato queda como referencia.',
           'cuenta': cuenta, 'lugares': lugares}
    (salida / 'lugares.json').write_text(json.dumps(doc, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(json.dumps(cuenta, ensure_ascii=False), '·', len(lugares), 'lugares →', salida / 'lugares.json')


if __name__ == '__main__':
    main()
