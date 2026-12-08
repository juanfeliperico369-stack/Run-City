"""Run City · F3 · ruta 2: el relleno de las manzanas del valle (pedido del autor del 30‑nov: «las manzanas llenas de casas y
edificios pegados, como en Medellín»; las huellas de Overture/OSM cubren solo una parte del suelo).

En cada manzana (lo que queda entre las vías, sin el río, los parques, los usos sin construir ni los lugares del juego) se
conservan las huellas reales y el resto del frente se llena de construcciones, en bocetos 3D simples:
  - la franja de fachada va del borde de la manzana hacia adentro, con el fondo de su zona; el centro de la manzana queda de patio;
  - los lotes salen de semillas sobre el borde cada tantos metros (Voronoi), así cada frente mira a su calle y las esquinas se
    reparten solas;
  - las alturas por zona, según el barrio oficial (los biomas del Motor del Valle marcan el Centro y El Poblado como ladera):
    - el Centro, de 3 a 10 pisos, pegados;
    - lo residencial verde (El Poblado), torres de 12 a 30 pisos separadas por jardines;
    - las laderas, de 2 a 4 pisos de ladrillo, desiguales, y un tercio con la plancha y las varillas al aire esperando el
      siguiente piso (`remate: varillas`);
    - lo industrial, bodegas de 1 a 3 pisos;
  - nada va en la montaña rural ni en la costa, sobre una calzada con su andén, el río, un parque, una cancha, un colegio, o un
    lugar reservado del juego: las puertas, las escenas, los hitos, los destinos del acto 1 y las piezas de hitos-valle.json.
Las tipologías de Medellín (contenido/run-city/tipologias-medellin.json, ruta 2b): cada lote toma una de la familia de su zona
(el Centro → centro, la ladera → ladrillo, lo residencial verde → torres, lo industrial → bodega), elegida por su peso en esa
familia y entre las que caben en las alturas de la zona. La tipología decide el frente del lote (su área entre el fondo, dentro
del rango de la zona), el fondo (lo que necesita su área, hasta el de la zona) y los pisos (los suyos, dentro de los de la zona);
el lote queda marcado con su `tipologia`, y el juego lo viste con ella (colores, teja o azotea, varillas). Las reglas del craqueo
mandan: la zona pone el rango y la tipología escoge adentro.
Todo es fijo por la posición (la misma corrida da los mismos bytes) y va marcado `altura_fuente: relleno`, para cambiarlo cuando
llegue el Catastro. Lo usa craquear.py."""
import base64, json, math, zlib
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely
from shapely.geometry import LineString, MultiPoint, Point, Polygon

# bioma → fondo de la franja (m), frente de los lotes (m), pisos, si van pegadas y el uso
PERFIL = {
    'centro': {'fondo': 15.0, 'frente': (8.0, 14.0), 'pisos': (3, 10), 'pegadas': True},
    'ladera_ladrillo': {'fondo': 11.0, 'frente': (6.0, 10.0), 'pisos': (2, 4), 'pegadas': True, 'varillas': 0.33},
    'residencial_verde': {'fondo': 22.0, 'frente': (20.0, 30.0), 'pisos': (12, 30), 'pegadas': False},
    'industrial_rio': {'fondo': 24.0, 'frente': (18.0, 34.0), 'pisos': (1, 3), 'pegadas': True, 'uso': 'bodega'},
}
SE_CONSTRUYE = {'residential', 'retail', 'commercial', 'industrial', 'garages'}   # el resto de los usos de suelo queda libre
# la zona de cada barrio oficial (los de la llegada; un barrio que no esté aquí es de ladera)
CENTRO = {'La Candelaria', 'Boston', 'Prado', 'Jesús Nazareno', 'El Chagualo', 'Estación Villa', 'San Benito', 'Guayaquil', 'Corazón de Jesús',
          'Calle Nueva', 'Perpetuo Socorro', 'Barrio Colón', 'Bomboná No. 1', 'Los Ángeles', 'Villa Nueva', 'San Diego', 'La Alpujarra',
          'Centro Administrativo', 'Naranjal', 'San Joaquin', 'Carlos E. Restrepo', 'Suramericana', 'Los Conquistadores'}
POBLADO = {'El Poblado', 'Altos del Poblado', 'Castropol', 'El Tesoro', 'Lalinde', 'Las Lomas No.1', 'Las Lomas No.2', 'Los Naranjos', 'San Lucas', 'Villa Carlota'}
INDUSTRIAL = {'Barrio Colombia'}
RURAL = {'Alto de Las Palmas', 'Suburbano Chacaltaya', 'Suburbano Mirador del Poblado', 'El Peñasco', 'El Escudero'}
FAMILIA = {'centro': 'centro', 'ladera_ladrillo': 'ladrillo', 'residencial_verde': 'torres', 'industrial_rio': 'bodega'}   # zona → familia de tipologías
_TIPOLOGIAS = None


def tipologias():
    """las 20 tipologías de Medellín (contenido/run-city/tipologias-medellin.json), o [] si no están"""
    global _TIPOLOGIAS
    if _TIPOLOGIAS is None:
        f = Path(__file__).resolve().parents[3] / 'contenido' / 'run-city' / 'tipologias-medellin.json'
        _TIPOLOGIAS = json.loads(f.read_text(encoding='utf-8'))['tipologias'] if f.exists() else []
    return _TIPOLOGIAS


def tipologia_del_lote(zona, P, x, z):
    """la tipología de un lote en (x, z) de esa zona: por su peso en la familia, entre las que caben en los pisos de la zona; con
    su rango de pisos (el suyo dentro del de la zona), su frente y su fondo. None si no hay tipologías"""
    fam = FAMILIA.get(zona); lo, hi = P['pisos']
    cand = [t for t in tipologias() if fam and t['familias'].get(fam) and t['pisos'][0] <= hi and t['pisos'][1] >= lo]
    if not cand: return None
    r = azar(x, z, 5) * sum(t['familias'][fam] for t in cand)
    for t in cand:
        r -= t['familias'][fam]
        if r < 0: break
    f0, f1 = P['frente']; a0, a1 = t['area']
    area = a0 + azar(x, z, 6) * (min(a1, f1 * P['fondo'] * 1.6) - a0) if a1 > a0 else a0
    frente = min(f1, max(f0, area / P['fondo']))
    fondo = min(P['fondo'], max(6.0, area / frente))
    return {'t': t, 'pisos': (max(lo, t['pisos'][0]), min(hi, t['pisos'][1])), 'frente': frente, 'fondo': fondo}


def perfil_de_barrio(nombre):
    if nombre is None or nombre in RURAL: return None
    if nombre in CENTRO: return 'centro'
    if nombre in POBLADO: return 'residencial_verde'
    if nombre in INDUSTRIAL: return 'industrial_rio'
    return 'ladera_ladrillo'


def azar(x, z, k=0):
    """un número fijo en [0, 1) para un punto (al décimo de metro) y una llave"""
    return zlib.crc32(f'{x:.1f},{z:.1f},{k}'.encode()) / 4294967296


class Biomas:
    """la rejilla de biomas del Motor del Valle: trozos de 160 m, fila = y del valle (del norte al sur), columna = x"""
    def __init__(self, ruta, alto):
        b = json.loads(Path(ruta).read_text(encoding='utf-8')); crudo = base64.b64decode(b['datos'])
        try: datos = zlib.decompress(crudo)
        except zlib.error: datos = zlib.decompress(crudo, -15)
        self.T, self.nx, self.ny, self.nombres, self.alto = b['trozo_m'], b['nx'], b['ny'], b['biomas'], alto
        self.d = np.frombuffer(datos, dtype=np.uint8).reshape(self.ny, self.nx)

    def en(self, x, z):
        cx, cy = int(x // self.T), int((self.alto - z) // self.T)
        return self.nombres[self.d[cy, cx]] if 0 <= cx < self.nx and 0 <= cy < self.ny else 'rural_montana'


def usos_sin_construir(mv, caja, marco):
    """los usos de suelo de Overture que no se rellenan (parques, canchas, colegios, plazas, potreros…), en metros"""
    LON0, LATS, KXM, KYM = marco; x0, z0, x1, z1 = caja
    lon0, lon1, lat0, lat1 = LON0 + (x0 - 50) / KXM, LON0 + (x1 + 50) / KXM, LATS + (z0 - 50) / KYM, LATS + (z1 + 50) / KYM
    out = []
    for r in pq.read_table(Path(mv) / 'geo' / 'cache' / 'landuse.parquet', columns=['class', 'wkt']).to_pylist():
        if r['class'] in SE_CONSTRUYE: continue
        g = shapely.from_wkt(r['wkt']); bx = g.bounds
        if bx[2] < lon0 or bx[0] > lon1 or bx[3] < lat0 or bx[1] > lat1: continue
        out.append(shapely.make_valid(shapely.transform(g, lambda c: np.column_stack([(c[:, 0] - LON0) * KXM, (c[:, 1] - LATS) * KYM]))))
    return out


def manzanas_oficiales(mv, caja, marco):
    """el plano oficial (pedido del autor, 8‑dic: el plano dibujado primero): las manzanas catastrales de Medellín (Alcaldía,
    motor-valle/geo/cache/oficial/manzanas_mde.json) y el municipio que cubren (sus barrios y veredas). Dentro de Medellín el
    relleno solo construye dentro de una manzana oficial, así la fachada queda en su paramento y no sobre el andén (el plano del
    Centro: el 9 % de lo construido quedaba en la calle). Devuelve (manzanas, cobertura) en metros, o None sin las capas"""
    LON0, LATS, KXM, KYM = marco; x0, z0, x1, z1 = caja; ofi = Path(mv) / 'geo' / 'cache' / 'oficial'
    if not (ofi / 'manzanas_mde.json').exists() or not (ofi / 'barrios_mde.json').exists(): return None
    lon0, lon1, lat0, lat1 = LON0 + (x0 - 80) / KXM, LON0 + (x1 + 80) / KXM, LATS + (z0 - 80) / KYM, LATS + (z1 + 80) / KYM
    a_m = lambda g: shapely.make_valid(shapely.transform(g, lambda c: np.column_stack([(c[:, 0] - LON0) * KXM, (c[:, 1] - LATS) * KYM])))

    def capa(nombre, minimo):
        out = []
        for f in json.loads((ofi / f'{nombre}.json').read_text(encoding='utf-8'))['features']:
            g = f.get('geometry')
            if not g or not g.get('coordinates'): continue
            g = shapely.geometry.shape(g); bx = g.bounds
            if bx[2] < lon0 or bx[0] > lon1 or bx[3] < lat0 or bx[1] > lat1: continue
            g = a_m(g)
            if g.area >= minimo: out.append(g)
        return out
    cob = capa('barrios_mde', 0)
    if not cob: return None
    return shapely.union_all(capa('manzanas_mde', 20.0)), shapely.union_all(cob)


def reservas_del_juego(raiz, hitos, escenas_y_puertas, marco):
    """los lugares que el juego necesita libres: (x, z, radio)"""
    LON0, LATS, KXM, KYM = marco; out = []
    for h in hitos:
        if h['tipo'] == 'plaza' or (h['tipo'] == 'edificio' and 'huella' not in h): out.append((*h['posicion'], 40.0 if h['tipo'] == 'plaza' else 15.0))
    for lat, lon, r in escenas_y_puertas: out.append(((lon - LON0) * KXM, (lat - LATS) * KYM, r))
    acto = raiz / 'contenido' / 'run-city' / 'acto1-llegada.json'
    if acto.exists():
        texto = acto.read_text(encoding='utf-8')
        def buscar(v):
            if isinstance(v, dict):
                if 'lat' in v and 'lon' in v: out.append(((v['lon'] - LON0) * KXM, (v['lat'] - LATS) * KYM, 14.0))
                for w in v.values(): buscar(w)
            elif isinstance(v, list):
                for w in v: buscar(w)
        buscar(json.loads(texto))
    hv = raiz / 'contenido' / 'run-city' / 'hitos-valle.json'
    if hv.exists():
        H = json.loads(hv.read_text(encoding='utf-8'))
        for p in H.get('piezas', []): out.append((*p['centro'], math.hypot(p.get('ancho', 8), p.get('fondo', 8)) / 2 + 3))
        for m in H.get('mentores', []): out.append((*m['posicion'], 6.0))
    return out


def canonico(g):
    """el polígono con el borde exterior en sentido antihorario (los huecos, al revés) y cada anillo empezando en su vértice
    menor. Los recortes de shapely pueden entregar la misma manzana empezando en otro vértice cuando cambia el resto de la zona,
    y entonces los lotes (las semillas sobre el borde y la simplificación) salían distintos: con esto, una tanda nueva no cambia
    las manzanas de las viejas (2‑dic, ruta 2b)"""
    def anillo(coords, antihorario):
        c = list(coords)[:-1]; n = len(c)
        doble = sum(c[i][0] * c[(i + 1) % n][1] - c[(i + 1) % n][0] * c[i][1] for i in range(n))
        if (doble > 0) != antihorario: c.reverse()
        k = min(range(n), key=lambda i: c[i]); return c[k:] + c[:k]
    return Polygon(anillo(g.exterior.coords, True), sorted((anillo(r.coords, False) for r in g.interiors), key=lambda r: r[0]))


def rellenar(forma, tramos, objetos, agua, parques, usos_no, reservas, perfil_en, ancho_total, manzanas=None):
    """las construcciones nuevas de las manzanas: [{id, huella, altura_m, base_m, uso, pisos, altura_fuente, origen_huella}].
    manzanas: (las manzanas oficiales, el municipio que cubren), de manzanas_oficiales; dentro de él, solo en una manzana"""
    ocupa = [LineString(t['puntos']).buffer(ancho_total(t) / 2 + 0.8, quad_segs=3) for t in tramos]
    for w in agua:
        pts = [p[:2] for p in w['puntos']]
        an = max((p[3] for p in w['puntos'] if len(p) > 3), default=20.0)
        if len(pts) > 1: ocupa.append(LineString(pts).buffer(max(12.0, an / 2 + 5), quad_segs=3))
    ocupa += [shapely.make_valid(Polygon(q['poligono'])).buffer(1.5) for q in parques if q.get('poligono')]
    ocupa += [g.buffer(0.5) for g in usos_no]
    ocupa += [Point(x, z).buffer(r, quad_segs=4) for x, z, r in reservas]
    libre = shapely.make_valid(forma.buffer(-1.5).difference(shapely.union_all(ocupa)))
    if manzanas is not None:   # (8‑dic) el plano oficial: en Medellín, la fachada en el paramento de su manzana y nunca en el andén
        M, cob = manzanas; libre = shapely.make_valid(shapely.union_all([libre.difference(cob), libre.intersection(M.buffer(-0.3))]))
    reales = [shapely.Polygon(o['huella']) for o in objetos]; arbol = shapely.STRtree(reales)
    nuevos, usados = [], set()
    for g in getattr(libre, 'geoms', [libre]):
        if g.geom_type != 'Polygon' or g.area < 100: continue
        g = canonico(g)
        cerca = [reales[i] for i in sorted(arbol.query(g, predicate='intersects'))]
        ocupado = shapely.union_all(cerca).buffer(0.5) if cerca else None
        borde = g.exterior.simplify(0.5); L = borde.length
        c0 = g.representative_point(); P = PERFIL.get(perfil_en(c0.x, c0.y))
        if not P: continue
        # en la ladera, una «manzana» enorme y casi vacía es monte o potrero entre carreteras, no ciudad (en El Poblado las
        # manzanas grandes con torres sí son ciudad)
        if P is PERFIL['ladera_ladrillo'] and g.area > 30000 and sum(r.intersection(g).area for r in cerca) < 0.1 * g.area: continue
        semillas, s = [], 0.0
        while s < L:
            q = borde.interpolate(s); f0, f1 = P['frente']; tl = tipologia_del_lote(perfil_en(c0.x, c0.y), P, q.x, q.y)
            w = tl['frente'] * (0.85 + 0.3 * azar(q.x, q.y, 1)) if tl else f0 + azar(q.x, q.y, 1) * (f1 - f0)   # el frente de su tipología
            semillas.append(borde.interpolate(min(L, s + w / 2))); s += w
        adentro = g.buffer(-P['fondo'])
        franja = g.difference(adentro) if not adentro.is_empty else g
        celdas = list(shapely.voronoi_polygons(MultiPoint(semillas), extend_to=g.envelope.buffer(20), ordered=True).geoms) if len(semillas) > 2 else [g]   # en el orden de las semillas (la tipología de cada una)
        for k, celda in enumerate(celdas):
            lote = celda.intersection(franja)
            if ocupado is not None: lote = lote.difference(ocupado)
            for p in getattr(lote, 'geoms', [lote]):
                if p.geom_type != 'Polygon' or p.area < 30 or p.interiors: continue
                c = p.representative_point(); zq = perfil_en(c.x, c.y); Q = PERFIL.get(zq)
                if not Q: continue
                sm = semillas[k] if len(semillas) > 2 and k < len(semillas) else c
                tl = tipologia_del_lote(zq, Q, sm.x, sm.y)
                if tl and tl['fondo'] < Q['fondo'] - 0.5:   # el fondo de su tipología, desde la calle (el resto queda de patio)
                    p = p.intersection(g.exterior.buffer(tl['fondo'], quad_segs=2)); p = max(getattr(p, 'geoms', [p]), key=lambda h: h.area) if not p.is_empty else p
                    if p.is_empty or p.geom_type != 'Polygon' or p.area < 30: continue
                if not Q['pegadas']:
                    if azar(c.x, c.y, 2) < 0.45: continue   # el jardín entre torres
                    p = p.buffer(-3.0, join_style='mitre')
                else: p = p.buffer(-0.1, join_style='mitre')
                p = getattr(p, 'geoms', [p])[0] if p.geom_type == 'MultiPolygon' else p
                if p.is_empty or p.geom_type != 'Polygon': continue
                p = canonico(p)
                # simplificar sin salirse de la manzana (si no, una esquina puede quedar sobre el andén)
                for tol in (0.35, 1.0):
                    if tol == 1.0 and len(p.exterior.coords) <= 13: break
                    q2 = p.simplify(tol)
                    if q2.is_valid and q2.within(g): p = q2
                if len(p.exterior.coords) > 16: continue
                if not p.is_valid or p.area < 25 or p.buffer(-1.4).is_empty or p.interiors: continue
                q = []
                for x, z in p.exterior.coords[:-1]:
                    v = (round(x, 2), round(z, 2))
                    if not q or v != q[-1]: q.append(v)
                if len(q) > 1 and q[0] == q[-1]: q.pop()
                if len(q) < 3 or not shapely.Polygon(q).is_valid or shapely.Polygon(q).area < 25: continue
                lo, hi = tl['pisos'] if tl else Q['pisos']; r = azar(c.x, c.y, 3); pisos = min(hi, lo + int(r ** 1.6 * (hi - lo + 1)))
                alto = pisos * 3.0 + 1.0
                uso = Q.get('uso') or ('casa' if alto <= 7.5 else 'edificio')
                if tl and tl['t']['remate'] == 'teja' and alto <= 9.5 and shapely.Polygon(q).area <= 350 and not Q.get('uso'): uso = 'casa'
                ident = f'r{round(c.x)}_{round(c.y)}'
                while ident in usados: ident += 'b'
                usados.add(ident)
                o = {'id': ident, 'huella': [list(v) for v in q], 'altura_m': alto, 'base_m': 0.0, 'uso': uso, 'pisos': pisos,
                     'altura_fuente': 'relleno', 'origen_huella': 'relleno'}
                if tl: o['tipologia'] = tl['t']['id']
                if Q.get('varillas') and azar(c.x, c.y, 4) < Q['varillas'] and (not tl or tl['t']['remate'] != 'teja'): o['remate'] = 'varillas'
                nuevos.append(o)
    return nuevos
