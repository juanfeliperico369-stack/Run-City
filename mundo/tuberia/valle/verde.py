"""El verde del valle (9‑dic, pedido del autor: «hay lugares demasiado genéricos, sin un diseño acorde a lo que son; muchos lugares
que sí tienen bastantes árboles no los tienen»). El escaneo de lo genérico (escanear_generico.py) midió que los parques del juego
cubrían el 10 % del verde de los datos: faltaban los cerros, los retiros de las quebradas, las zonas verdes de los barrios, los
campus, los cementerios y el golf. Este paso los lleva a los sectores, cada uno con su clase, para que el juego siembre como es
cada lugar (un bosque no es un parque con bancas, ni un cementerio un potrero).

Las clases (de más a menos prioridad: donde dos se pisan, gana la primera):
  bosque      las áreas protegidas del POT, los ecoparques de cerro y las reservas (Overture nature_reserve y protected);
  retiro      los retiros de las quebradas (10 a 30 m a cada lado) y los ecoparques y corredores verdes de quebrada: el monte
              de la orilla, tupido;
  ribera      el retiro del río Medellín (60 m): el pasto con hileras de árboles entre la autopista y el agua;
  golf        los campos de golf (Overture golf_course, fairway, green, rough y tee);
  cementerio  los cementerios (Overture cemetery y grave_yard): prado con cipreses y arbustos;
  campus      las universidades, los colegios y los hospitales (Overture university, college, school, kindergarten, schoolyard
              y hospital): prados con árboles sueltos entre los edificios;
  parque      los parques recreativos y cívicos de la base de parques de Medellín y los parques y jardines de Overture;
  corredor    los corredores verdes de transporte (los separadores arborizados de la Oriental, El Poblado, el Ferrocarril…);
  zona_verde  las zonas verdes recreacionales, el pasto y los prados (Overture grass, meadow, village_green y greenfield), y el
              talud de grama alrededor de cada cancha en su terraza (canchas.py), de 1,5 a 18 m de su borde.

A cada pedazo se le quitan las calzadas del sector (con su ancho), el río, los parques que el juego ya viste (los hitos «parque»,
curados a mano) y las canchas y los juegos infantiles (canchas.py, que se corre antes), se simplifica a 0,6 m y se descarta lo de menos de 60 m². Se guarda como hito {tipo: 'verde', clase, nombre,
poligono, area_m2}: no es un «parque», así las palomas, las flores y los otros que leen los parques no cambian. El juego lo viste
en mundo.js (_decorado) según su clase, sin pisar edificios ni vías.

El relleno sobre el verde: el relleno de las manzanas (rellenar.py) inventa casas donde faltan huellas, y el escaneo encontró unas
9 000 encima de parques, zonas verdes, bosques y la ribera del río. Se quitan las de relleno (nunca un edificio real) que quedan
en más de la mitad sobre un verde seguro: la base de parques de Medellín (recreativos, cívicos, ecoparques y zonas verdes
recreacionales), las zonas de preservación del POT y los parques, jardines, golf, cementerios y reservas de Overture. No en los
retiros de quebrada (que de verdad están ocupados en muchos barrios) ni en el pasto o los prados de Overture (dibujados a ojo).

Rehacerlo es idempotente: los hitos «verde» de antes se quitan primero. Sin --escribir solo mide.
Uso: python3 -B mundo/tuberia/valle/verde.py [--escribir] [--oficial CARPETA] [--overture CARPETA] [--solo V56_105,...]
"""
import argparse, collections, glob, json, math, sys, time
from pathlib import Path

import duckdb
import shapely
from shapely import wkt as WKT
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union
from shapely.strtree import STRtree

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[2]
sys.path.insert(0, str(AQUI)); sys.path.insert(0, str(AQUI.parent))
from plano import oficial, a_xz   # noqa: E402
from sector_formato import codificar, decodificar, _escribir   # noqa: E402

CLASES = ['bosque', 'retiro', 'ribera', 'golf', 'cementerio', 'campus', 'parque', 'corredor', 'zona_verde']
OVERTURE = {   # clase de Overture (land_use) → clase del juego
    'nature_reserve': 'bosque', 'species_management_area': 'bosque', 'forest': 'bosque', 'wood': 'bosque',
    'golf_course': 'golf', 'fairway': 'golf', 'green': 'golf', 'rough': 'golf', 'tee': 'golf',
    'cemetery': 'cementerio', 'grave_yard': 'cementerio',
    'university': 'campus', 'college': 'campus', 'school': 'campus', 'kindergarten': 'campus', 'schoolyard': 'campus', 'hospital': 'campus',
    'park': 'parque', 'garden': 'parque', 'dog_park': 'parque', 'botanical_garden': 'parque', 'zoo': 'parque',
    'grass': 'zona_verde', 'meadow': 'zona_verde', 'village_green': 'zona_verde', 'greenfield': 'zona_verde', 'recreation_ground': 'zona_verde', 'flowerbed': 'zona_verde',
}
MIN_M2 = 60.0
TOL = 0.6


def fuentes(ofi, ovt, caja):
    """[(clase, nombre, geometría, seguro)] en metros del juego; seguro: un verde donde ninguna casa de relleno debe quedar"""
    out = []
    for g, pr in oficial(ofi, 'areas_protegidas_mde', caja):
        out.append(('bosque', str(pr.get('elementos') or '').strip(), g, 'preservaci' in str(pr.get('zonificaci') or '').lower()))
    for g, pr in oficial(ofi, 'parques_mde', caja):
        cat, sub, nom = str(pr.get('CATEGORIA') or ''), str(pr.get('SubCategor') or ''), str(pr.get('NOMBRE') or '').strip()
        if cat == 'Ecoparque': out.append(('bosque' if 'cerro' in sub.lower() else 'retiro', nom, g, True))
        elif cat in ('Parque Recreativo', 'Parque Cívico'): out.append(('parque', nom, g, True))
        elif cat == 'Zona Verde Recreacional': out.append(('zona_verde', nom, g, True))
    for g, pr in oficial(ofi, 'retiros_mde', caja):
        faja = str(pr.get('faja_retir') or '').strip()
        out.append(('ribera' if faja == '60' else 'retiro', 'el río Medellín' if faja == '60' else '', g, False))
    for g, pr in oficial(ofi, 'corredores_verdes_mde', caja):
        tipo = str(pr.get('TipoCorred') or '')
        out.append(('retiro' if 'quebrada' in tipo.lower() else 'corredor', str(pr.get('Corredor') or '').split(':')[-1].strip(), g, False))
    con = duckdb.connect()
    for cls, sub, nom, w in con.execute(f"SELECT class, subtype, name, wkt FROM '{ovt / 'landuse.parquet'}'").fetchall():
        clase = OVERTURE.get(cls) or ('bosque' if sub == 'protected' else None)
        if not clase: continue
        try: g = shapely.transform(WKT.loads(w), lambda c: [list(a_xz(x, y)) for x, y in c])
        except Exception: continue
        b = g.bounds
        if b[2] < caja[0] or b[0] > caja[2] or b[3] < caja[1] or b[1] > caja[3]: continue
        out.append((clase, (nom or '').strip(), g, clase in ('bosque', 'golf', 'cementerio') or cls in ('park', 'garden', 'botanical_garden')))
    limpias = []
    for clase, nom, g, seguro in out:
        if not g.is_valid: g = shapely.make_valid(g)
        g = g.buffer(0) if g.geom_type not in ('Polygon', 'MultiPolygon') else g
        if g.is_empty or g.area < 20: continue
        limpias.append((clase, nom, g, seguro))
    return limpias


def calzadas(s):
    """las vías del sector con su ancho (todas: vial, rieles a nivel y las de los aeropuertos), más el río"""
    gs = []
    for t in s['tramos']:
        p = [(q[0], q[1]) for q in t['puntos']]
        if len(p) < 2: continue
        if t.get('nivel') == 1: continue   # lo elevado (viaductos, puentes altos) deja el suelo libre debajo
        gs.append(LineString(p).buffer(t.get('ancho_m', 6) / 2 + 0.3, cap_style='flat' if len(p) > 1 else 'round', quad_segs=2))
    for w in s.get('agua') or []:
        if w.get('tipo') == 'rio':
            for a, b in zip(w['puntos'], w['puntos'][1:]): gs.append(LineString([(a[0], a[1]), (b[0], b[1])]).buffer((a[3] + b[3]) / 4 + 2, quad_segs=2))
        elif w.get('tipo') == 'canal': gs.append(LineString([(q[0], q[1]) for q in w['puntos']]).buffer(w.get('ancho_m', 4) / 2 + 1, quad_segs=2))
        elif w.get('tipo') == 'laguna' and w.get('poligono'): gs.append(Polygon(w['poligono']).buffer(1))
    return unary_union(gs) if gs else Polygon()


def cancha(h):
    """el rectángulo de una cancha o unos juegos (canchas.py), con 1,5 m de margen"""
    if h.get('tipo') == 'juegos': c, L, W, r = h['posicion'], 6.5, 3.5, h.get('rumbo', 0)
    else: c, L, W, r = h['centro'], h['largo'] / 2 + 1.5, h['ancho'] / 2 + 1.5, h['rumbo']
    ux, uz = math.cos(r), math.sin(r)
    return Polygon([(c[0] + ux * a - uz * b, c[1] + uz * a + ux * b) for a, b in ((-L, -W), (L, -W), (L, W), (-L, W))])


def piezas(g):
    if g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [p for q in getattr(g, 'geoms', []) for p in piezas(q)]


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--escribir', action='store_true')
    ap.add_argument('--oficial', default=str(RAIZ.parent / 'BicicletasUno' / 'motor-valle' / 'geo' / 'cache' / 'oficial'))
    ap.add_argument('--overture', default=str(RAIZ.parent / 'BicicletasUno' / 'motor-valle' / 'geo' / 'cache'))
    ap.add_argument('--ciudad', default=str(RAIZ / 'mundo' / 'valle' / 'ciudad'))
    ap.add_argument('--solo', default='')
    a = ap.parse_args(); t0 = time.time()
    solo = set(x for x in a.solo.split(',') if x)
    archivos = [f for f in sorted(glob.glob(str(Path(a.ciudad) / 'V*.json'))) if not solo or Path(f).stem in solo]
    cajas = {}
    for f in archivos:
        x, z = (int(v) for v in Path(f).stem[1:].split('_')); cajas[f] = (x * 250, z * 250, x * 250 + 250, z * 250 + 250)
    todo = (min(c[0] for c in cajas.values()), min(c[1] for c in cajas.values()), max(c[2] for c in cajas.values()), max(c[3] for c in cajas.values()))
    F = fuentes(Path(a.oficial), Path(a.overture), todo)
    geoms = [f[2] for f in F]; arbol = STRtree(geoms)
    # el talud de grama alrededor de cada cancha en su terraza (canchas.py): de 1,5 a 18 m de su borde, menos las vías y lo demás
    # tomado; como zona verde (sus árboles y arbustos). Las canchas de todos los sectores, porque el talud pasa al vecino
    anillos = []
    for f in archivos:
        for h in decodificar(json.loads(Path(f).read_bytes()))['hitos']:
            if h.get('tipo') == 'cancha' and 'nivel' in h: q = cancha(h); anillos.append(q.buffer(16.5, join_style=2).difference(q))
    arbol_t = STRtree(anillos) if anillos else None
    print(f'  {len(F)} formas verdes en los datos y {len(anillos)} taludes de canchas ({time.time() - t0:.0f} s)'); sys.stdout.flush()
    por_clase, n_hitos, bytes_antes, bytes_despues, quitados, sectores_con = collections.Counter(), 0, 0, 0, 0, 0
    sin_relleno, sin_relleno_clase = 0, collections.Counter()
    for f in archivos:
        raw = Path(f).read_bytes(); bytes_antes += len(raw)
        s = decodificar(json.loads(raw)); sid = Path(f).stem
        viejos = [h for h in s['hitos'] if h.get('tipo') == 'verde']; quitados += len(viejos)
        s['hitos'] = [h for h in s['hitos'] if h.get('tipo') != 'verde']
        caja = box(*cajas[f]); cand = arbol.query(caja, predicate='intersects')
        nuevos = []
        taludes = [g for g in (anillos[i].intersection(caja) for i in arbol_t.query(caja, predicate='intersects')) if not g.is_empty and g.area > 5] if arbol_t is not None else []
        if len(cand) or taludes:
            por, seguros = collections.defaultdict(list), []
            for g in taludes: por['zona_verde'].append(('', g))
            for i in cand:
                c = geoms[i].intersection(caja)
                if not c.is_empty and c.area > 5:
                    por[F[i][0]].append((F[i][1], c))
                    if F[i][3]: seguros.append((F[i][0], c))
            if seguros:   # el relleno que cae sobre un verde seguro se quita (nunca un edificio real)
                S1 = unary_union([g for _, g in seguros]); queda = []
                for o in s['objetos']:
                    if o.get('altura_fuente') == 'relleno':
                        p = Polygon(o['huella'])
                        if not p.is_valid: p = p.buffer(0)
                        if p.area > 0 and p.intersection(S1).area / p.area >= 0.5:
                            sin_relleno += 1; sin_relleno_clase[max(seguros, key=lambda cg: cg[1].intersection(p).area)[0]] += 1; continue
                    queda.append(o)
                s['objetos'] = queda
            if por:
                fuera = calzadas(s)
                curados = unary_union([shapely.make_valid(Polygon(h['poligono'])) for h in s['hitos'] if h.get('tipo') in ('parque', 'playa') and h.get('poligono') and len(h['poligono']) >= 3]
                                      + [cancha(h) for h in s['hitos'] if h.get('tipo') in ('cancha', 'juegos')])   # y las canchas y los juegos (canchas.py)
                tomado = unary_union([fuera, curados]) if not curados.is_empty else fuera
                k = 0
                for clase in CLASES:
                    if clase not in por: continue
                    u = unary_union([g for _, g in por[clase]]).difference(tomado)
                    tomado = unary_union([tomado, u])
                    for p in piezas(u):
                        p = p.simplify(TOL, preserve_topology=True)
                        if p.is_empty or p.area < MIN_M2: continue
                        for q in piezas(p if p.geom_type == 'Polygon' else shapely.make_valid(p)):
                            if q.area < MIN_M2: continue
                            anillo = list(q.exterior.coords)[:-1]
                            if len(anillo) < 3: continue
                            nombre = ''
                            mejor = 0
                            for nom, g in por[clase]:
                                if not nom: continue
                                inter = g.intersection(q).area
                                if inter > mejor: mejor, nombre = inter, nom
                            c = q.representative_point()
                            h = {'id': f'verde_{sid}_{k}', 'tipo': 'verde', 'clase': clase, 'posicion': [round(c.x, 1), round(c.y, 1)],
                                 'poligono': [[round(x, 1), round(z, 1)] for x, z in anillo], 'area_m2': round(q.area)}
                            if nombre: h['nombre'] = nombre
                            nuevos.append(h); por_clase[clase] += q.area; k += 1
        if nuevos: sectores_con += 1
        n_hitos += len(nuevos)
        s['hitos'] += nuevos
        if a.escribir and (nuevos or viejos):
            _escribir(f, codificar(s)); bytes_despues += Path(f).stat().st_size
        else:
            bytes_despues += len(raw) + (len(json.dumps(nuevos, ensure_ascii=False, separators=(',', ':'))) if nuevos else 0)
    print(f"{'✓' if a.escribir else '·'} el verde del valle: {n_hitos} pedazos en {sectores_con} de {len(archivos)} sectores ({time.time() - t0:.0f} s)"
          + (f'; se quitaron {quitados} de antes' if quitados else ''))
    print('  ' + '; '.join(f'{c} {por_clase[c] / 1e4:.1f} ha' for c in CLASES if por_clase[c]) + f'; en total {sum(por_clase.values()) / 1e4:.1f} ha')
    print(f'  el relleno que estaba sobre un verde seguro: {sin_relleno} casas inventadas menos (' + ', '.join(f'{c} {n}' for c, n in sin_relleno_clase.most_common()) + ')')
    print(f'  los sectores pesan {bytes_despues / 1e6:.1f} MB (antes {bytes_antes / 1e6:.1f} MB, {100 * (bytes_despues - bytes_antes) / max(1, bytes_antes):+.1f} %)')


if __name__ == '__main__':
    main()
