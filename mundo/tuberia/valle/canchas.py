"""Las canchas y los juegos infantiles del valle (9‑dic, pedido del autor: «hay lugares demasiado genéricos… busca qué otros casos
parecidos existen»). El escaneo de lo genérico (escanear_generico.py) encontró 1 073 canchas en los datos y 18 con algo en el juego,
y 113 parques infantiles sin nada: en su lugar había pasto, árboles o casas de relleno.

Lee las canchas de Overture (land_use «pitch»), los juegos infantiles de Overture («playground») y los parques infantiles del
inventario de espacio público de Medellín (los pequeños, de menos de 2 500 m²: el juego, no el parque entero). Cada cancha se
guarda como un rectángulo (el mínimo que la contiene, si la llena en un 60 % o más) en el sector de su centro:
  {tipo: 'cancha', clase, centro, largo, ancho, rumbo, posicion[, nombre]}
con su clase por el nombre o por el tamaño: tenis, baloncesto (menos de 700 m²), micro (la placa polideportiva o el microfútbol,
hasta 2 500 m²) o futbol. Los juegos: {tipo: 'juegos', posicion, rumbo}. El juego (mundo.js) dibuja la cancha sobre el terreno, con
sus líneas, sus arcos y sus tableros, y los juegos con su columpio y su rodadero.

Se descartan la cancha que cae sobre una calzada (más del 10 %) y la que un edificio real tapa en más de la mitad (un coliseo
cubierto ya es su edificio). Las casas de relleno que quedan en más del 40 % sobre una cancha se quitan (nunca un edificio real).
El terreno bajo cada cancha se nivela (nivelar): en Medellín las canchas se construyen sobre la montaña, cada una en su terraza
(pedido del autor del 9‑dic: «aquí sí construimos encima de las montañas»), y sobre el terreno inclinado la losa del juego quedaba
torcida o rota (el relieve asomaba por ella). Cada cancha es una placa plana a su altura (nivel): la mediana del relieve bajo la
losa, o más arriba si así el corte bajo una vía pasa de 6 m o bajo una casa de 3 m (la cancha queda más alta, con un muro más alto
hacia abajo, como las placas de las comunas); nunca por encima del punto más alto bajo la losa. La cancha que toca otra ya puesta
toma su altura (la misma terraza) si están a menos de 1,5 m, o si las losas se pisan. Se mueven los puntos de la rejilla de 10 m que
sostienen la losa (los seis triángulos del terreno que tocan cada punto), en coordenadas de todo el valle (el borde de un sector es
el mismo punto en sus dos sectores): el que está por encima de la placa se corta hasta ella (siempre: nada asoma por la losa; la vía
pone su muro de contención y su baranda, bordes.js, y la casa queda en su sitio sobre su zócalo de concreto, zocalo_m, que el juego
dibuja hasta el nuevo suelo y validar.py cuenta); el que está por debajo se rellena hasta ella, y alrededor el relleno baja en su talud de
grama a 45° (desde 5 m del borde, hasta 30 m), como las canchas de las laderas; menos si así sube el suelo de una vía o de una casa
más de 25 cm (su peso baja en línea recta hasta el borde de sus triángulos). Lo que falta hasta la placa, donde una vía o una casa no
deja rellenar, es el muro de contención que el juego dibuja (mundo.js), y la placa se pisa a su altura.
La clase: por el nombre; el tenis también por estar a menos de 150 m de un club o una cancha de tenis de los lugares (Overture),
con la forma de una cancha de tenis (los clubes la tienen en hileras, como el Country de la loma de Los Balsos).
Rehacerlo da lo mismo: la cancha que ya tenía su nivel lo conserva y no se rellena otra vez (el corte ya está hecho). Sin --escribir solo mide. verde.py se corre después: le quita al verde lo que ocupan las canchas.
Uso: python3 -B mundo/tuberia/valle/canchas.py [--escribir] [--oficial CARPETA] [--overture CARPETA] [--solo V56_105,...]
"""
import argparse, collections, glob, json, math, re, sys, time
from pathlib import Path

import duckdb
import shapely
from shapely import wkt as WKT
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[2]
sys.path.insert(0, str(AQUI)); sys.path.insert(0, str(AQUI.parent))
from plano import oficial, a_xz   # noqa: E402
from sector_formato import codificar, decodificar, _escribir   # noqa: E402


def rectangulo(g):
    """(centro, largo, ancho, rumbo) del rectángulo mínimo; rumbo: el ángulo del lado largo con el eje x"""
    r = g.minimum_rotated_rectangle
    if r.geom_type != 'Polygon': return None
    p = list(r.exterior.coords)[:4]
    l1, l2 = math.dist(p[0], p[1]), math.dist(p[1], p[2])
    a, b = (p[0], p[1]) if l1 >= l2 else (p[1], p[2])
    c = r.centroid
    return (c.x, c.y), max(l1, l2), min(l1, l2), math.atan2(b[1] - a[1], b[0] - a[0]), r


def clase_de(nombre, area, tenis=False, alargada=False):
    """la clase por el nombre; si no lo dice, por el tamaño, o tenis si está junto a un club de tenis y tiene su forma"""
    n = (nombre or '').lower()
    if 'tenis' in n or 'tennis' in n: return 'tenis'
    if 'baloncesto' in n or 'basket' in n: return 'baloncesto'
    if 'tejo' in n or 'patin' in n or 'coliseo' in n: return None
    if 'placa' in n or 'micro' in n: return 'micro'
    if tenis and alargada and 300 <= area <= 1100: return 'tenis'
    if area < 700: return 'baloncesto'
    if area < 2500: return 'micro'
    return 'futbol'


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--escribir', action='store_true')
    ap.add_argument('--oficial', default=str(RAIZ.parent / 'BicicletasUno' / 'motor-valle' / 'geo' / 'cache' / 'oficial'))
    ap.add_argument('--overture', default=str(RAIZ.parent / 'BicicletasUno' / 'motor-valle' / 'geo' / 'cache'))
    ap.add_argument('--ciudad', default=str(RAIZ / 'mundo' / 'valle' / 'ciudad'))
    ap.add_argument('--solo', default='')
    ap.add_argument('--detalle', action='store_true', help='las canchas con el muro más alto y los edificios que más bajaron')
    a = ap.parse_args(); t0 = time.time(); ofi, ovt = Path(a.oficial), Path(a.overture)
    solo = set(x for x in a.solo.split(',') if x)
    archivos = {Path(f).stem: f for f in sorted(glob.glob(str(Path(a.ciudad) / 'V*.json'))) if not solo or Path(f).stem in solo}
    canchas, juegos = collections.defaultdict(list), collections.defaultdict(list)
    sector = lambda x, z: f'V{int(x // 250)}_{int(z // 250)}'
    descarte = collections.Counter()
    con = duckdb.connect()
    # los clubes y las canchas de tenis de los lugares (no las tiendas: en Colombia «tenis» también es el zapato, ni el tenis de mesa)
    clubes = [Point(*a_xz(lon, lat)) for lon, lat in con.execute(f"""SELECT lon, lat FROM '{ovt / 'lugares_poi.parquet'}' WHERE tax = 'tennis_court' OR
        ((lower(name) LIKE '%tenis%' OR lower(name) LIKE '%tennis%') AND lower(name) NOT LIKE '%mesa%' AND cat IN ('sport_court', 'sport_league',
        'sport_or_fitness_facility', 'sports_club_and_league', 'country_club', 'recreation_center'))""").fetchall()]
    arbol_c = STRtree(clubes) if clubes else None
    junto_club = lambda p: arbol_c is not None and bool(len(arbol_c.query(p.buffer(150), predicate='intersects')))
    for cls, nom, w in con.execute(f"SELECT class, name, wkt FROM '{ovt / 'landuse.parquet'}' WHERE class IN ('pitch', 'playground')").fetchall():
        try: g = shapely.transform(WKT.loads(w), lambda c: [list(a_xz(x, y)) for x, y in c])
        except Exception: continue
        if not g.is_valid: g = g.buffer(0)
        if g.is_empty: continue
        if cls == 'playground':
            if g.area < 3000: c = g.representative_point(); juegos[sector(c.x, c.y)].append((c.x, c.y, rectangulo(g)))
            continue
        if not 150 <= g.area <= 12000: descarte['tamaño'] += 1; continue
        R = rectangulo(g)
        if not R or g.area / R[4].area < 0.6: descarte['forma'] += 1; continue
        k = clase_de(nom, g.area, junto_club(Point(*R[0])), 1.5 <= R[1] / max(R[2], 0.1) <= 2.8)
        if not k: descarte['no es cancha al aire libre'] += 1; continue
        canchas[sector(*R[0])].append((k, (nom or '').strip(), R))
    # el tenis va en hileras (el Country tiene ocho canchas en terrazas): la cancha con forma de tenis, paralela y pegada a una de tenis
    # (a menos de 30 m de centro a centro), también lo es
    todas_c = [c for L in canchas.values() for c in L]
    for _ in range(8):
        tenis = [c[2] for c in todas_c if c[0] == 'tenis']; cambio = False
        for i, (k, nom, R) in enumerate(todas_c):
            if k not in ('baloncesto', 'micro') or nom or not (1.6 <= R[1] / max(R[2], 0.1) <= 2.4 and 450 <= R[4].area <= 900): continue
            if any(math.dist(R[0], T[0]) < 30 and abs(math.sin(R[3] - T[3])) < 0.15 for T in tenis): todas_c[i] = ('tenis', nom, R); cambio = True
        if not cambio: break
    canchas = collections.defaultdict(list)
    for c in todas_c: canchas[sector(*c[2][0])].append(c)
    for g, pr in oficial(ofi, 'parques_infantiles_mde', (0, 0, 60000, 80000)):
        if g.area < 2500:
            c = g.representative_point(); juegos[sector(c.x, c.y)].append((c.x, c.y, rectangulo(g)))
    print(f'  {sum(map(len, canchas.values()))} canchas y {sum(map(len, juegos.values()))} juegos en los datos ({time.time() - t0:.0f} s)'); sys.stdout.flush()
    n_c, n_j, quitadas, por_clase, todas, previo = 0, 0, 0, collections.Counter(), [], {}
    for sid, f in archivos.items():
        s = decodificar(json.loads(Path(f).read_bytes()))
        antes = len(s['hitos']); previo.update({h['id']: h['nivel'] for h in s['hitos'] if h.get('tipo') == 'cancha' and 'nivel' in h})
        s['hitos'] = [h for h in s['hitos'] if h.get('tipo') not in ('cancha', 'juegos')]
        cambio = len(s['hitos']) != antes
        C, J = canchas.get(sid, []), juegos.get(sid, [])
        if C or J:
            vias = [LineString([(q[0], q[1]) for q in t['puntos']]).buffer(t.get('ancho_m', 6) / 2) for t in s['tramos'] if t.get('red') == 'vial' and t.get('nivel') != 1 and len(t['puntos']) > 1]
            av = STRtree(vias) if vias else None
            P = [Polygon(o['huella']) for o in s['objetos']]; P = [p if p.is_valid else p.buffer(0) for p in P]; ao = STRtree(P) if P else None
            fuera = set()
            for k, (clase, nom, (c, largo, ancho, rumbo, rect)) in enumerate(C):
                if av is not None and sum(vias[i].intersection(rect).area for i in av.query(rect, predicate='intersects')) > 0.1 * rect.area: descarte['sobre una calzada'] += 1; continue
                if ao is not None and sum(P[i].intersection(rect).area for i in ao.query(rect, predicate='intersects') if s['objetos'][i].get('altura_fuente') != 'relleno') > 0.5 * rect.area: descarte['bajo techo'] += 1; continue
                if ao is not None:
                    for i in ao.query(rect, predicate='intersects'):
                        if s['objetos'][i].get('altura_fuente') == 'relleno' and P[i].area > 0 and P[i].intersection(rect).area >= 0.4 * P[i].area: fuera.add(i)
                h = {'id': f'cancha_{sid}_{k}', 'tipo': 'cancha', 'clase': clase, 'centro': [round(c[0], 2), round(c[1], 2)], 'largo': round(largo, 2), 'ancho': round(ancho, 2),
                     'rumbo': round(rumbo, 4), 'posicion': [round(c[0], 1), round(c[1], 1)]}
                if nom: h['nombre'] = nom
                s['hitos'].append(h); n_c += 1; por_clase[clase] += 1; cambio = True; todas.append((sid, h))
            for k, (x, z, R) in enumerate(J):
                pt = Point(x, z)
                if av is not None and any(vias[i].distance(pt) < 3 for i in av.query(pt.buffer(3))): continue
                if ao is not None and any(P[i].distance(pt) < 3 and s['objetos'][i].get('altura_fuente') != 'relleno' for i in ao.query(pt.buffer(3))): continue
                if ao is not None:
                    for i in ao.query(pt.buffer(6)):
                        if s['objetos'][i].get('altura_fuente') == 'relleno' and P[i].distance(pt) < 6: fuera.add(i)
                s['hitos'].append({'id': f'juegos_{sid}_{k}', 'tipo': 'juegos', 'posicion': [round(x, 1), round(z, 1)], 'rumbo': round(R[3], 3) if R else 0.0}); n_j += 1; cambio = True
            if fuera:
                s['objetos'] = [o for i, o in enumerate(s['objetos']) if i not in fuera]; quitadas += len(fuera); cambio = True
        if a.escribir and cambio: _escribir(f, codificar(s))
    print(f"{'✓' if a.escribir else '·'} las canchas: {n_c} ({', '.join(f'{k} {v}' for k, v in por_clase.most_common())}) y {n_j} juegos infantiles ({time.time() - t0:.0f} s)")
    print('  descartadas: ' + ', '.join(f'{k} {v}' for k, v in descarte.most_common()) + f'; {quitadas} casas de relleno que estaban encima, quitadas')
    nivelar(todas, archivos, a.escribir, previo)


PASO = 10.0                                    # la rejilla del relieve de los sectores (craquear.py, PASO_RELIEVE)
CORTE_VIA, CORTE_CASA, MISMA = 6.0, 3.0, 1.5   # m: lo que se corta bajo una vía o una casa, y la misma terraza
TALUD, ORILLA, RADIO_TALUD = 1.0, 5.0, 30.0   # el talud del relleno: 45°, desde 5 m del borde de la placa, hasta 30 m


def losa_de(h):
    c, u = h['centro'], (math.cos(h['rumbo']), math.sin(h['rumbo'])); v = (-u[1], u[0]); L, W = h['largo'] / 2, h['ancho'] / 2
    return Polygon([(c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b) for a, b in ((-L, -W), (L, -W), (L, W), (-L, W))])


def nivelar(todas, archivos, escribir, previo=None):
    """cada cancha en su terraza (ver arriba). Lee los sectores de las canchas y sus vecinos, decide la altura de cada cancha y la de
    cada punto de la rejilla del valle que sostiene una losa, la escribe en todos los sectores que tienen ese punto y asienta los
    edificios que quedaron por encima de su suelo"""
    t0 = time.time(); necesarios = set(); previo = previo or {}
    for sid, _ in todas:
        i, j = map(int, sid[1:].split('_'))
        necesarios.update(f'V{i + di}_{j + dj}' for di in (-1, 0, 1) for dj in (-1, 0, 1))
    S = {sid: decodificar(json.loads(Path(archivos[sid]).read_bytes())) for sid in sorted(necesarios) if sid in archivos}
    vias = [LineString([(q[0], q[1]) for q in t['puntos']]).buffer(t.get('ancho_m', 6) / 2 + 0.3) for s in S.values() for t in s['tramos'] if t.get('red') == 'vial' and len(t['puntos']) > 1]
    edif = [Polygon(o['huella']).buffer(0.3) for s in S.values() for o in s['objetos'] if len(o.get('huella') or []) >= 3]
    av, ae = STRtree(vias) if vias else None, STRtree(edif) if edif else None
    def peso(arbol, geoms, x, z, ap):
        """lo más que pesa el punto (x, z) en el suelo de una vía o de una casa: 1 encima, 0 fuera de sus triángulos (el peso cae
        en línea recta hasta el borde; el más lejano está a √2 pasos)"""
        if arbol is None: return 0.0
        ids = arbol.query(ap, predicate='intersects')
        if not len(ids): return 0.0
        return max(0.0, 1 - min(geoms[k].distance(Point(x, z)) for k in ids) / (math.sqrt(2) * PASO))
    def apoyo(x, z):
        """los seis triángulos del terreno que tocan el punto (x, z): la diagonal de cada celda va de (i+1, j) a (i, j+1)"""
        return Polygon([(x + PASO, z), (x + PASO, z - PASO), (x, z - PASO), (x - PASO, z), (x - PASO, z + PASO), (x, z + PASO)])
    def rel(GX, GZ):
        """la altura del punto (GX, GZ) de la rejilla del valle, del sector que lo tiene. En el borde de arriba o de la derecha sirve
        el vecino de abajo o de la izquierda (las costuras son iguales): sin él, la orilla del valle salía vacía y una casa ahí quedaba
        sin su zócalo (validar.py la vio flotar 1,3 m en V54_127)"""
        for di, dj in ((0, 0), (-1, 0), (0, -1), (-1, -1)):
            s = S.get(f'V{int(GX * PASO // 250) + di}_{int(GZ * PASO // 250) + dj}')
            if not s: continue
            R = s['relieve']; i, j = round(GX - s['origen'][0] / PASO), round(GZ - s['origen'][1] / PASO)
            if 0 <= i < R['nx'] and 0 <= j < R['nz']: return R['alturas_m'][j * R['nx'] + i]
        return None
    def alt(x, z):
        """el relieve en (x, z) como lo dibuja el juego: dos triángulos por celda, con la diagonal de (i+1, j) a (i, j+1)"""
        GX, GZ = math.floor(x / PASO), math.floor(z / PASO); f, g = x / PASO - GX, z / PASO - GZ
        ha, hb, hc, hd = rel(GX, GZ), rel(GX + 1, GZ), rel(GX, GZ + 1), rel(GX + 1, GZ + 1)
        if None in (ha, hb, hc, hd): return None
        return ha + (hb - ha) * f + (hc - ha) * g if f + g <= 1 else hd + (hc - hd) * (1 - f) + (hb - hd) * (1 - g)
    def alt_b(x, z):
        """el relieve en (x, z) bilineal, como el motor y validar.py"""
        GX, GZ = math.floor(x / PASO), math.floor(z / PASO); f, g = x / PASO - GX, z / PASO - GZ
        ha, hb, hc, hd = rel(GX, GZ), rel(GX + 1, GZ), rel(GX, GZ + 1), rel(GX + 1, GZ + 1)
        if None in (ha, hb, hc, hd): return None
        return ha * (1 - f) * (1 - g) + hb * f * (1 - g) + hc * (1 - f) * g + hd * f * g
    # 1. la altura de cada cancha, una por una (la que toca otra ya puesta puede tomar la suya)
    tope, limite, puestas, dueno, por, detalle, talud, limite_t = {}, {}, [], {}, collections.Counter(), {}, {}, {}   # tope: la altura más baja de las placas que sostiene cada punto
    hitos = {h['id']: next((x for x in S[sid]['hitos'] if x.get('id') == h['id']), None) for sid, h in todas}
    for sid, h in todas:
        losa = losa_de(h); x0, z0, x1, z1 = losa.bounds; dentro_h, puntos = [], []
        for GX in range(math.floor((x0 - PASO) / PASO), math.ceil((x1 + PASO) / PASO) + 1):
            for GZ in range(math.floor((z0 - PASO) / PASO), math.ceil((z1 + PASO) / PASO) + 1):
                x, z = GX * PASO, GZ * PASO; ap = apoyo(x, z)
                if not ap.intersects(losa): continue
                hr = rel(GX, GZ)
                if hr is None: continue
                if losa.contains(Point(x, z)): dentro_h.append(hr)
                puntos.append((GX, GZ, hr, peso(av, vias, x, z, ap), peso(ae, edif, x, z, ap)))
        hh = hitos[h['id']]
        if not puntos or hh is None: continue
        apoyos = {(p[0], p[1]) for p in puntos}
        base = sorted(dentro_h or [p[2] for p in puntos]); alto = max(p[2] for p in puntos)
        H0 = previo.get(h['id'])
        if H0 is not None and alto <= H0 + 0.005: H, rellena = H0, False; por['ya estaba'] += 1   # ya se hizo: conserva su nivel
        else:
            rellena = True
            bajo = max([-math.inf] + [hr - CORTE_VIA / wv for _, _, hr, wv, _ in puntos if wv > 0] + [hr - CORTE_CASA / wc for _, _, hr, _, wc in puntos if wc > 0])
            H = min(max(base[len(base) // 2], bajo), base[-1])   # la mediana, más arriba si corta mucho una vía o una casa, nunca sobre lo más alto
            if bajo > base[len(base) // 2] + 0.005: por['más alta por una vía o una casa'] += 1
            # la misma terraza que la cancha que toca: si las losas se pisan, siempre; si solo comparten puntos, la más cercana a menos de MISMA m
            vecinas = sorted({i for p in puntos for i in dueno.get((p[0], p[1]), ())})
            pisa = next((puestas[i][0] for i in vecinas if puestas[i][1].intersects(losa)), None)
            cerca = min((puestas[i][0] for i in vecinas if abs(puestas[i][0] - H) <= MISMA), key=lambda H2: abs(H2 - H), default=None)
            if pisa is not None or cerca is not None: H = pisa if pisa is not None else cerca; por['la terraza de la vecina'] += 1
        H = math.floor(H * 100 + 1e-6) / 100
        detalle[h['id']] = (sid, h['clase'], h['largo'], h['ancho'], base[-1] - base[0], H - base[len(base) // 2], alto - H)
        for p in puntos: dueno.setdefault((p[0], p[1]), []).append(len(puestas))
        puestas.append((H, losa))
        if hh.get('nivel') != H: hh['nivel'] = H
        hh.pop('ladera', None)
        for GX, GZ, hr, wv, wc in puntos:
            k = (GX, GZ); tope[k] = min(tope.get(k, math.inf), H)
            # lo que se puede subir este punto: nada si ya se hizo; hasta la placa; menos si sube el suelo de una vía o una casa más de 25 cm
            w = max(wv, wc); lim = 0.0 if not rellena else (0.25 / w if w > 0 else math.inf)
            limite[k] = min(limite.get(k, math.inf), lim)
        # el talud del relleno: alrededor, los puntos que no sostienen la placa bajan a 45° desde 5 m de su borde (la grama de las
        # canchas de ladera); el que está más bajo se sube hasta él (lo mismo: menos bajo una vía o una casa)
        if rellena:
            for GX in range(math.floor((x0 - RADIO_TALUD) / PASO), math.ceil((x1 + RADIO_TALUD) / PASO) + 1):
                for GZ in range(math.floor((z0 - RADIO_TALUD) / PASO), math.ceil((z1 + RADIO_TALUD) / PASO) + 1):
                    k = (GX, GZ)
                    if k in apoyos: continue
                    x, z = GX * PASO, GZ * PASO; d = losa.distance(Point(x, z))
                    if d > RADIO_TALUD: continue
                    hr = rel(GX, GZ); y = H - max(0.0, d - ORILLA) * TALUD
                    if hr is None or hr >= y: continue
                    if y > talud.get(k, -math.inf):
                        ap = apoyo(x, z); w = max(peso(av, vias, x, z, ap), peso(ae, edif, x, z, ap))
                        talud[k] = y; limite_t[k] = 0.25 / w if w > 0 else math.inf
    # 2. cada punto: cortado hasta la placa más baja que sostiene; rellenado hasta ella o hasta su talud, con su límite
    movido, cortes, rellenos, nuevo = [], [], [], {}
    for k in set(tope) | set(talud):
        hr = rel(*k)
        if hr is None: continue
        Hk = tope.get(k, math.inf)
        if hr > Hk: y = Hk
        else:
            y = hr
            if k in tope: y = max(y, min(Hk, hr + limite[k]))
            if k in talud: y = max(y, min(talud[k], Hk, hr + limite_t[k]))
        if abs(y - hr) > 0.005: nuevo[k] = y; movido.append(abs(y - hr)); (cortes if y < hr else rellenos).append(abs(y - hr))
    tocados = set()
    for sid, s in S.items():
        R = s['relieve']; A = R['alturas_m']; gx0, gz0 = round(s['origen'][0] / PASO), round(s['origen'][1] / PASO)
        for j in range(R['nz']):
            for i in range(R['nx']):
                y = nuevo.get((gx0 + i, gz0 + j))
                if y is not None and abs(A[j * R['nx'] + i] - y) > 0.005: A[j * R['nx'] + i] = round(y, 2); tocados.add(sid)
    # 3. la casa al borde del corte no se hunde: queda en su sitio, sobre su zócalo de concreto a la vista hasta el nuevo suelo
    #    (zocalo_m; el juego ya baja el cimiento hasta el terreno, arquitectura.js, y validar.py lo cuenta)
    asentados, bajaron = 0, []
    for sid, s in S.items():
        for o in s['objetos']:
            if not o.get('huella'): continue
            hs = [min(a, b) for a, b in ((alt(x, z), alt_b(x, z)) for x, z in o['huella']) if a is not None and b is not None]   # lo más bajo de las dos maneras de leerlo
            if hs and o['base_m'] > min(hs) + 0.5:
                z = math.ceil((o['base_m'] - min(hs)) * 100) / 100; bajaron.append((z, o['id'], o.get('altura_fuente'))); asentados += 1
                if o.get('zocalo_m') != z: o['zocalo_m'] = z; tocados.add(sid)
            elif 'zocalo_m' in o: o.pop('zocalo_m'); tocados.add(sid)   # el zócalo es de este paso: el de una pasada anterior se quita
    # 4. lo que mide el muro de cada cancha: de la placa al punto más bajo del terreno en su borde
    muros = []
    for sid, h in todas:
        hh = hitos[h['id']]
        if hh is None or 'nivel' not in hh: continue
        losa = losa_de(hh); borde = [losa.exterior.interpolate(d) for d in range(0, int(losa.length) + 1, 2)]
        ys = [y for y in (alt(p.x, p.y) for p in borde) if y is not None]
        if ys: muros.append(hh['nivel'] - min(ys)); detalle[h['id']] += (hh['nivel'] - min(ys),)
        tocados.add(sid)
    if escribir:
        for sid in tocados: _escribir(archivos[sid], codificar(S[sid]))
    q = lambda L, f: sorted(L)[int(len(L) * f)] if L else 0.0
    print(f"{'✓' if escribir else '·'} cada cancha en su terraza: {len(puestas)} canchas, {len(nuevo)} puntos de la rejilla movidos en {len(tocados)} sectores ({time.time() - t0:.0f} s)")
    print(f'  el corte: {len(cortes)} puntos, la mediana {q(cortes, .5):.2f} m, el 90 % {q(cortes, .9):.2f} m, el máximo {max(cortes or [0]):.2f} m; el relleno: {len(rellenos)} puntos, '
          f'la mediana {q(rellenos, .5):.2f} m, el máximo {max(rellenos or [0]):.2f} m; ' + ', '.join(f'{k} {v}' for k, v in por.most_common()))
    print(f'  el muro de contención (de la placa al terreno más bajo de su borde): ninguno o de menos de 30 cm en {sum(m < 0.3 for m in muros)}, hasta 2 m en {sum(0.3 <= m < 2 for m in muros)}, '
          f'hasta 5 m en {sum(2 <= m < 5 for m in muros)} y más en {sum(m >= 5 for m in muros)} (el más alto, {max(muros or [0]):.1f} m); {asentados} edificios al borde del corte, sobre su zócalo '
          f'(la mediana {q([b[0] for b in bajaron], .5):.2f} m, más de 3 m {sum(b[0] > 3 for b in bajaron)}, el más alto {max([b[0] for b in bajaron] or [0]):.2f} m)')
    if '--detalle' in sys.argv:
        for k, d in sorted(detalle.items(), key=lambda kv: -kv[1][-1] if len(kv[1]) > 7 else 0)[:25]: print('   ', k, d[0], d[1], f'{d[2]:.0f}×{d[3]:.0f} desnivel {d[4]:.1f} sobre la mediana {d[5]:.1f} corte {d[6]:.1f} muro {d[7] if len(d) > 7 else 0:.1f}')
        for b in sorted(bajaron, reverse=True)[:12]: print('    zócalo de', f'{b[0]:.1f} m', b[1], b[2])


if __name__ == '__main__':
    main()
