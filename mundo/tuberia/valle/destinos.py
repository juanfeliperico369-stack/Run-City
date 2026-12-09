"""Lo que es cada edificio del valle (9‑dic, pedido del autor: «hay lugares demasiado genéricos, sin un diseño acorde a lo que son»).
El escaneo de lo genérico (escanear_generico.py) midió que el juego solo sabía «edificio», «casa» y «bodega»: de 574 colegios, 26
tenían algo propio; de 221 templos, 3; de 103 sedes de salud, 6; y en El Poblado o el Lleras, con cientos de locales en los datos,
ninguna fachada tenía vitrina. Este paso marca en los sectores, desde los datos:

  destino   lo que es el edificio, que el juego viste con su paleta y su remate (contenido/run-city/tipologias-medellin.json,
            «destinos»): colegio, universidad, culto (el templo, con su campanario), salud, deporte, cultura, comunitario,
            institucional, industria (bodega) y centro_comercial. De, en este orden:
              1. los lugares de Overture (places) que caen en el edificio o a menos de 15 m: el templo (christian_place_of_worship)
                 va al más grande de los cercanos; el colegio, la universidad, el hospital, el centro comercial y la estación de
                 servicio, al que lo contiene;
              2. los equipamientos oficiales de Medellín (su lote): los edificios que quedan en más de la mitad adentro, por su
                 componente (educación, salud, culto, deporte, cultura, comunitarios, asistencia social, institucionales…);
              3. los usos del suelo de Overture, para los municipios del valle que no son Medellín: school, college, university,
                 hospital, religious, industrial, works, retail y commercial.
  locales   cuántos locales de primer piso tiene (restaurantes, tiendas, cafés, peluquerías, talleres, droguerías…: los lugares de
            Overture de esas categorías, cada uno al edificio más cercano a menos de 12 m). El juego abre vitrinas y cortinas en la
            planta baja de esos edificios, también en los pequeños y en el relleno, que antes salían sin vanos.

(9‑dic, segundo pedido del autor: «que también las UVA, los colegios, los lugares de trabajo, las tiendas y los centros comerciales
estén bien recreados») además, antes que lo de arriba:
  0. la clase del edificio en los datos (Overture/OSM, building=*: huellas.parquet), que dice lo que es sin adivinar: la cubierta
     (roof, shelter: la placa cubierta de los barrios y los colegios, el techo de la bomba de gasolina), el tanque (storage_tank), el
     parqueadero de pisos (parking), la oficina (office), la bodega y la fábrica (industrial, warehouse), el invernadero de flores
     (greenhouse), el colegio, la universidad, el hospital, el templo, la biblioteca, la gradería y lo institucional; el comercio
     (retail, commercial) grande es centro comercial, y el pequeño, locales;
  y después de los lotes:
  4. la oficina: el edificio con tres o más oficinas de los datos (corporate, professional, real estate, financial, legal…), o con
     una y de 20 m o más en las centralidades económicas del POT de Medellín (la Milla de Oro, el Centro), o con dos y de 12 m o más;
  5. la bodega y la fábrica (industria): la que tiene un fabricante, un distribuidor o un mayorista de los datos, y la grande y baja
     de las áreas de actividad económica en transformación del POT (Guayabal, Barrio Colombia, el Naranjal);
  6. la UVA: los edificios del lote de cada Unidad de Vida Articulada (los 13 lotes oficiales y los lugares que se llaman así, a
     45 m; uno por nombre: el lote oficial manda, y entre los lugares, el parque), y un hito «uva» por cada una, en el sitio más
     despejado de su lote: la plaza con la fuente interactiva, la cubierta grande y las tuberías que son luminarias (como la UVA de
     La Imaginación: arqa.com). Las once de EPM se hicieron sobre sus tanques de agua (La Esperanza sobre el tanque Moscú, Los Sueños
     sobre el de Versalles, El Encanto se abre alrededor del suyo): el edificio redondo del sitio es el tanque (destino «tanque»), y
     si no hay ninguno la plaza lleva el suyo. Las del INDER (San Javier, El Paraíso, Sol de Oriente, Sin Fronteras…) no tienen
     tanque. Las casas de relleno a menos de 30 m de un lugar UVA sin lote oficial se quitan (la plaza); de ese lugar solo se marcan
     los edificios bajos y medianos sin destino de su centro, y nada si no hubo plaza.
  tienda    cuántas tiendas de barrio tiene (food_and_beverage_store, convenience_store, el estadero): el juego le pone la reja del
            mostrador, la fachada pintada y las mesas y sillas plásticas en el andén.
  gasolinera la cubierta de una bomba de gasolina (un lugar gas_station a menos de 30 m): techo plano, sin cancha debajo.

Rehacerlo es idempotente: borra los destino, locales, tienda, gasolinera y los hitos «uva» de antes. Sin --escribir solo mide.
Uso: python3 -B mundo/tuberia/valle/destinos.py [--escribir] [--oficial CARPETA] [--overture CARPETA] [--solo V58_85,...]
"""
import argparse, collections, glob, json, math, re, sys, time, unicodedata
from pathlib import Path

import duckdb
import shapely
from shapely import wkt as WKT
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import polylabel
from shapely.strtree import STRtree

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[2]
sys.path.insert(0, str(AQUI)); sys.path.insert(0, str(AQUI.parent))
from plano import oficial, a_xz   # noqa: E402
from sector_formato import codificar, decodificar, _escribir   # noqa: E402

LOCAL = re.compile(r'store|restaurant|eatery|(^|_)bar$|cafe|coffee|bakery|pharmacy|beauty|barber|salon|automotive_service|vehicle_(service|parts)|'
                   r'^shopping$|bank_or_credit|fast_food|food_and_beverage|dessert|ice_cream|butcher|market|laundry|repair|optic|bookstore|florist|'
                   r'pizza|juice|liquor|tobacco|pawn|copy|print|hardware|furniture|jewel|shoe|clothing|fashion|electronics|pet_store|gift')
POI_DESTINO = [   # (expresión de la categoría de Overture, destino, ¿al más grande de los cercanos?)
    (re.compile(r'place_of_worship|^church|cathedral|religious_organization'), 'culto', True),
    (re.compile(r'college_university|^university'), 'universidad', False),
    (re.compile(r'^(place_of_learning|education|school|preschool|elementary_school|high_school|middle_school|specialty_school)$'), 'colegio', False),
    (re.compile(r'^hospital$|outpatient_care|emergency_room|^health_care$|medical_center'), 'salud', False),
    (re.compile(r'shopping_mall|shopping_center|department_store'), 'centro_comercial', True),
    (re.compile(r'^(library|museum|theatre|theater|cultural_center|art_gallery|performing_arts)'), 'cultura', False),
    (re.compile(r'^(stadium_arena|sports_complex|sport_or_fitness_facility|swimming_pool)$'), 'deporte', False),
]
COMPONENTE = [   # (texto del componente del equipamiento oficial, destino)
    ('Educación', 'colegio'), ('Salud', 'salud'), ('Culto', 'culto'), ('Recreación y Deporte', 'deporte'), ('Culturales', 'cultura'),
    ('Comunitarios', 'comunitario'), ('Asistencia Social', 'comunitario'), ('Institucionales', 'institucional'), ('Fuerza Pública', 'institucional'),
    ('Justicia', 'institucional'), ('Prevención', 'institucional'), ('Abastecimiento', 'centro_comercial'),
]
OVERTURE_USO = {'school': 'colegio', 'kindergarten': 'colegio', 'college': 'universidad', 'university': 'universidad', 'hospital': 'salud', 'clinic': 'salud',
                'religious': 'culto', 'industrial': 'industria', 'works': 'industria', 'retail': 'centro_comercial', 'commercial': 'centro_comercial', 'stadium': 'deporte'}
CLASE_DESTINO = {   # (paso 0) la clase del edificio (building=* de OSM, en Overture) → lo que es
    'roof': 'cubierta', 'shelter': 'cubierta', 'storage_tank': 'tanque', 'parking': 'parqueadero', 'office': 'oficina',
    'industrial': 'industria', 'warehouse': 'industria', 'greenhouse': 'invernadero', 'school': 'colegio', 'kindergarten': 'colegio',
    'university': 'universidad', 'college': 'universidad', 'hospital': 'salud', 'church': 'culto', 'chapel': 'culto', 'religious': 'culto',
    'library': 'cultura', 'stadium': 'deporte', 'grandstand': 'deporte', 'civic': 'institucional', 'public': 'institucional',
    'government': 'institucional', 'retail': 'comercio', 'commercial': 'comercio'}
OFICINA = re.compile(r'^(corporate_or_business_office|professional_service|real_estate_service|financial_service|legal_service|'
                     r'b2b_office_and_professional_service|telecommunications_service)$')
FABRICA = re.compile(r'^(manufacturer|supplier_or_distributor|wholesaler|b2b_industrial_and_machine_service|industrial_facility_or_service|printing_service)$')
TIENDA = re.compile(r'^(food_and_beverage_store|convenience_store|alcoholic_beverage_venue|market)$')
UVA_SI, UVA_NO = re.compile(r'\buva\b', re.I), re.compile(r'caf[eé]|\bbar\b|latte|curuba|madura|salvaje|deportiva|billares|fruver|graspo|coliseo|\b(de|la)\s+uva\b', re.I)   # «el Mirador de la Uva» no es una UVA
VACIAS = {'uva', 'epm', 'parque', 'de', 'del', 'la', 'las', 'los', 'el', 'cultura', 'juegos', 'para', 'ninos', 'unidad', 'vida', 'articulada', 'y'}
EPM = {'imaginacion', 'libertad', 'armonia', 'esperanza', 'suenos', 'alegria', 'nuevo amanecer', 'cordialidad', 'encanto', 'mirador san cristobal', 'aguas claras'}   # las once sobre tanques de EPM
QUITAR = ('destino', 'locales', 'tienda', 'gasolinera')


def poligono(o):
    p = Polygon(o['huella'])
    return p if p.is_valid else p.buffer(0)


def losa(h):
    """el rectángulo de una cancha (canchas.py: centro, rumbo, largo y ancho)"""
    ux, uz = math.cos(h['rumbo']), math.sin(h['rumbo']); cx, cz = h['centro']; L, W = h['largo'] / 2, h['ancho'] / 2
    return Polygon([(cx + ux * a * L - uz * b * W, cz + uz * a * L + ux * b * W) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))])


def clave_uva(nom):
    """el nombre de una UVA sin tildes ni palabras de relleno: «Parque Uva De La Imaginación» → «imaginacion»"""
    t = ''.join(c for c in unicodedata.normalize('NFD', nom.lower()) if unicodedata.category(c) != 'Mn')
    return ' '.join(w for w in re.findall(r'[a-z0-9]+', t) if w not in VACIAS)


def redondo(p):
    """qué tan redondo es un polígono (1 el círculo): 4πA/P²"""
    return 4 * math.pi * p.area / max(p.length, 1e-9) ** 2


def sitios_uva(ofi, todo, uvas_poi, ciudad, clases):
    """las UVA: los lotes oficiales que se llaman así y los lugares de los datos con ese nombre (un círculo de 45 m, si no hay lote a
    menos de 150 m; los de un mismo sitio, una vez). La plaza de cada una va en el punto más despejado del lote (polylabel: el centro
    del círculo más grande que cabe lejos de los edificios, las calzadas, las canchas y los juegos), con su radio (hasta 16 m); lleva
    el tanque del acueducto si los datos no traen el suyo (storage_tank) y si cabe (radio de 9 m o más)"""
    sitios = []
    for g, pr in oficial(ofi, 'equipamientos_mde', todo):
        nom = str(pr.get('nombre') or '').strip()
        if re.match(r'uva\b', nom, re.I): sitios.append((nom, g, True))
    claves = {clave_uva(nom) for nom, _, _ in sitios}
    for x, z, nom, cat in sorted(uvas_poi, key=lambda u: 0 if u[3] in ('park', 'playground') else 1):
        pt, k = Point(x, z), clave_uva(nom)
        if k in claves or any(g.distance(pt) < 150 for _, g, _ in sitios): continue
        claves.add(k); sitios.append((nom, pt.buffer(45), False))
    cache, out = {}, []
    def sector(sid):
        if sid not in cache:
            f = ciudad / f'{sid}.json'
            cache[sid] = decodificar(json.loads(f.read_bytes())) if f.exists() else None
        return cache[sid]
    for nom, g, ofic in sitios:
        x0, z0, x1, z1 = g.bounds; obst, tanque, quitar, tanques = [], False, set(), set()
        epm = clave_uva(nom) in EPM or 'epm' in nom.lower(); centro = g.centroid
        for i in range(int((x0 - 20) // 250), int((x1 + 20) // 250) + 1):
            for j in range(int((z0 - 20) // 250), int((z1 + 20) // 250) + 1):
                s = sector(f'V{i}_{j}')
                if s is None: continue
                for o in s['objetos']:
                    p = poligono(o)
                    if not p.intersects(g.buffer(20)): continue
                    if not ofic and o.get('altura_fuente') == 'relleno' and p.centroid.distance(centro) <= 30: quitar.add(o['id']); continue   # la plaza
                    obst.append(p.buffer(2.5))
                    if o['id'].startswith('e') and clases.get(o['id'].split('_')[0]) == 'storage_tank' and p.intersects(g): tanque = True
                    elif epm and o.get('altura_fuente') != 'relleno' and 150 <= p.area <= 3000 and redondo(p) >= 0.8 and p.intersects(g): tanques.add(o['id']); tanque = True   # el tanque de EPM que vio el satélite
                for t in s['tramos']:
                    if t.get('red') == 'vial' and len(t['puntos']) > 1 and t.get('nivel', 0) == 0: obst.append(LineString([q[:2] for q in t['puntos']]).buffer(t.get('ancho_m', 6) / 2 + 1))
                for h in s['hitos']:
                    if h.get('tipo') == 'cancha' and h.get('centro'): obst.append(losa(h).buffer(1.5))
                    elif h.get('tipo') == 'juegos' and h.get('posicion'): obst.append(Point(h['posicion']).buffer(7))
        libre = g.difference(shapely.union_all(obst)) if obst else g
        piezas = [q for q in getattr(libre, 'geoms', [libre]) if q.geom_type == 'Polygon' and not q.is_empty]
        plaza = None
        if piezas:
            q = max(piezas, key=lambda q: q.area); c = polylabel(q, tolerance=0.5); r = min(16.0, q.boundary.distance(c))
            if r >= 5: plaza = {'centro': [round(c.x, 2), round(c.y, 2)], 'radio': round(r, 2), 'tanque': epm and (not tanque) and r >= 9}
        out.append((nom, g, ofic, plaza, quitar if plaza else set(), tanques))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--escribir', action='store_true')
    ap.add_argument('--oficial', default=str(RAIZ.parent / 'BicicletasUno' / 'motor-valle' / 'geo' / 'cache' / 'oficial'))
    ap.add_argument('--overture', default=str(RAIZ.parent / 'BicicletasUno' / 'motor-valle' / 'geo' / 'cache'))
    ap.add_argument('--ciudad', default=str(RAIZ / 'mundo' / 'valle' / 'ciudad'))
    ap.add_argument('--solo', default='')
    a = ap.parse_args(); t0 = time.time(); ofi, ovt = Path(a.oficial), Path(a.overture)
    solo = set(x for x in a.solo.split(',') if x)
    archivos = [f for f in sorted(glob.glob(str(Path(a.ciudad) / 'V*.json'))) if not solo or Path(f).stem in solo]
    todo = (0, 0, 60000, 80000)
    # los lugares
    con = duckdb.connect()
    L, uvas_poi = [], []
    for nom, cat, lat, lon in con.execute(f"SELECT name, cat, lat, lon FROM '{ovt / 'lugares_poi.parquet'}' WHERE (confidence IS NULL OR confidence >= 0.5) AND cat IS NOT NULL").fetchall():
        x, z = a_xz(lon, lat); dest = next(((d, g) for rx, d, g in POI_DESTINO if rx.search(cat)), None)
        if dest: L.append((x, z, 'destino', dest))
        elif LOCAL.search(cat): L.append((x, z, 'local', None))
        for rx, k in ((TIENDA, 'tienda'), (OFICINA, 'oficina'), (FABRICA, 'fabrica')):
            if rx.search(cat): L.append((x, z, k, None))
        if cat in ('gas_station', 'fueling_station'): L.append((x, z, 'gasolinera', None))
        if nom and UVA_SI.search(nom) and not UVA_NO.search(nom): uvas_poi.append((x, z, nom.strip(), cat))
    porS = collections.defaultdict(list)
    for x, z, k, d in L:
        for i in (int((x - 30) // 250), int((x + 30) // 250)):
            for j in (int((z - 30) // 250), int((z + 30) // 250)):
                porS[f'V{i}_{j}'].append((x, z, k, d))
    # (paso 0) la clase de cada edificio en los datos: el id del sector es 'e' y los primeros 14 del de Overture (craquear.py)
    clases = {'e' + i.replace('-', '')[:14]: c for i, c in con.execute(f"SELECT id, class FROM '{ovt / 'huellas.parquet'}' WHERE class IS NOT NULL").fetchall() if c in CLASE_DESTINO}
    # las centralidades económicas y las áreas de actividad económica en transformación del POT de Medellín
    centro_eco, transformacion = [], []
    for g, pr in oficial(ofi, 'usos_pot_mde', todo):
        sub = str(pr.get('subcategor') or '')
        if 'predominancia económica' in sub: centro_eco.append(g)
        elif 'actividad económica en tr' in sub: transformacion.append(g)
    arbol_eco, arbol_tr = STRtree(centro_eco), STRtree(transformacion)
    def en(arbol, geoms, p): return any(geoms[k].intersection(p).area >= 0.5 * p.area for k in arbol.query(p, predicate='intersects'))
    uvas = sitios_uva(ofi, todo, uvas_poi, Path(a.ciudad), clases)
    arbol_u = STRtree([g for _, g, _, _, _, _ in uvas]) if uvas else None
    quitar_uva = set().union(*(q for _, _, _, _, q, _ in uvas)) if uvas else set(); tanques_uva = set().union(*(t for *_, t in uvas)) if uvas else set()
    print(f'  {len(clases)} edificios con su clase en los datos, {len(uvas)} UVA ({time.time() - t0:.0f} s)'); sys.stdout.flush()
    # los lotes de los equipamientos y los usos del suelo
    lotes = []
    for g, pr in oficial(ofi, 'equipamientos_mde', todo):
        comp = str(pr.get('componente') or ''); nombre = str(pr.get('nombre') or '')
        d = next((dd for txt, dd in COMPONENTE if txt in comp), None)
        if d == 'colegio' and re.search(r'universi|polit[eé]cnico|tecnol[oó]gic|instituci[oó]n universitaria', nombre, re.I): d = 'universidad'
        if d: lotes.append((d, g, 'oficial'))
    for cls, w in con.execute(f"SELECT class, wkt FROM '{ovt / 'landuse.parquet'}'").fetchall():
        d = OVERTURE_USO.get(cls)
        if not d: continue
        try: g = shapely.transform(WKT.loads(w), lambda c: [list(a_xz(x, y)) for x, y in c])
        except Exception: continue
        if not g.is_valid: g = g.buffer(0)
        lotes.append((d, g, 'overture'))
    arbolL = STRtree([g for _, g, _ in lotes])
    print(f'  {len(L)} lugares y {len(lotes)} lotes ({time.time() - t0:.0f} s)'); sys.stdout.flush()
    cuenta, n_loc, edif_loc, b0, b1 = collections.Counter(), 0, 0, 0, 0
    n_tienda, n_gas, plazas, n_quitadas = 0, 0, 0, 0
    for f in archivos:
        raw = Path(f).read_bytes(); b0 += len(raw)
        s = decodificar(json.loads(raw)); sid = Path(f).stem
        quedan = [o for o in s['objetos'] if o['id'] not in quitar_uva]   # las casas de relleno de la plaza de una UVA
        quito = len(quedan) != len(s['objetos']); n_quitadas += len(s['objetos']) - len(quedan); s['objetos'] = quedan
        objs = [o for o in s['objetos'] if not o.get('hito')]
        for o in s['objetos']:
            for k in QUITAR: o.pop(k, None)
        # el hito de cada UVA (su plaza), en el sector de su centro
        antes = len(s['hitos']); s['hitos'] = [h for h in s['hitos'] if h.get('tipo') != 'uva']; cambio = len(s['hitos']) != antes
        for n, (nom, g, ofic, plaza, _, _) in enumerate(uvas):
            if plaza and f'V{int(plaza["centro"][0] // 250)}_{int(plaza["centro"][1] // 250)}' == sid:
                s['hitos'].append({'id': f'uva_{n}', 'tipo': 'uva', 'nombre': nom, 'posicion': plaza['centro'], 'centro': plaza['centro'], 'radio': plaza['radio'], 'tanque': plaza['tanque']})
                cambio = True; plazas += 1
        if not objs:
            if a.escribir and (cambio or quito): _escribir(f, codificar(s))
            b1 += len(raw); continue
        P = [poligono(o) for o in objs]; arbol = STRtree(P)
        # 0. la clase del edificio en los datos
        for i, o in enumerate(objs):
            d = CLASE_DESTINO.get(clases.get(o['id'].split('_')[0])) if o['id'].startswith('e') else None
            if d == 'comercio':
                if P[i].area >= 1500: o['destino'] = 'centro_comercial'
                else: o['locales'] = max(o.get('locales', 0), 2)
            elif d: o['destino'] = d
        # 1. los lugares
        cuantos = {'oficina': collections.Counter(), 'fabrica': collections.Counter()}
        for x, z, k, d in porS.get(sid, []):
            pt = Point(x, z); ox, oz = s['origen']
            if not (ox <= x < ox + 250 and oz <= z < oz + 250): continue
            if k in ('local', 'tienda', 'oficina', 'fabrica'):
                cand = arbol.query(pt.buffer(12))
                if not len(cand): continue
                i = min(cand, key=lambda i: P[i].distance(pt))
                if P[i].distance(pt) > 12: continue
                if k == 'local': objs[i]['locales'] = objs[i].get('locales', 0) + 1; n_loc += 1
                elif k == 'tienda': objs[i]['tienda'] = objs[i].get('tienda', 0) + 1; n_tienda += 1
                else: cuantos[k][i] += 1
            elif k == 'gasolinera':   # la cubierta de la bomba: techo plano, sin cancha debajo
                for i in arbol.query(pt.buffer(30)):
                    if objs[i].get('destino') == 'cubierta' and P[i].distance(pt) <= 30 and not objs[i].get('gasolinera'): objs[i]['gasolinera'] = True; n_gas += 1
            else:
                dest, mayor = d
                cand = [i for i in arbol.query(pt.buffer(15)) if P[i].distance(pt) <= 15 and P[i].area >= 60]
                if not cand: continue
                i = max(cand, key=lambda i: P[i].area) if mayor else min(cand, key=lambda i: (P[i].distance(pt), -P[i].area))
                if not objs[i].get('destino'): objs[i]['destino'] = dest
        # 2 y 3. los lotes (lo oficial primero, luego Overture), a los que no tienen destino
        caja = box(*s['origen'], s['origen'][0] + 250, s['origen'][1] + 250)
        for idx in sorted(arbolL.query(caja, predicate='intersects'), key=lambda i: 0 if lotes[i][2] == 'oficial' else 1):
            dest, g, _ = lotes[idx]
            dentro = [i for i in arbol.query(g, predicate='intersects') if not objs[i].get('destino')]
            if not dentro: continue
            if dest == 'culto':   # en el lote de una parroquia, el templo es el más grande; los demás, la casa cural y el salón
                adentro = [i for i in dentro if P[i].intersection(g).area >= 0.5 * P[i].area]
                if adentro:
                    i = max(adentro, key=lambda i: P[i].area); objs[i]['destino'] = 'culto'
                    for j in adentro:
                        if j != i: objs[j]['destino'] = 'comunitario'
                continue
            for i in dentro:
                if P[i].intersection(g).area >= 0.5 * P[i].area:
                    if dest == 'centro_comercial' and P[i].area < 600: objs[i]['locales'] = max(objs[i].get('locales', 0), 1); continue
                    if dest == 'industria' and objs[i].get('altura_m', 0) > 18: continue   # una torre en un lote industrial no es una bodega
                    objs[i]['destino'] = dest
        # 4 y 5. la oficina y la bodega o la fábrica, a los que siguen sin destino
        for i, o in enumerate(objs):
            if o.get('destino'): continue
            nof, nfa, alto, area = cuantos['oficina'][i], cuantos['fabrica'][i], o.get('altura_m', 0), P[i].area
            if nof >= 3 or (nof >= 2 and alto >= 12) or (nof >= 1 and alto >= 20 and en(arbol_eco, centro_eco, P[i])): o['destino'] = 'oficina'
            elif o.get('uso') != 'casa' and alto <= 15 and ((nfa >= 1 and area >= 150) or (area >= 600 and en(arbol_tr, transformacion, P[i]))): o['destino'] = 'industria'
        # 6. los edificios de cada UVA (el tanque y la cubierta de los datos siguen siendo lo que son; el tanque de EPM que vio el satélite, también)
        if arbol_u is not None:
            for k in arbol_u.query(caja, predicate='intersects'):
                nom, g, ofic, plaza, _, tanques = uvas[k]
                for i in arbol.query(g, predicate='intersects'):
                    if objs[i]['id'] in tanques: objs[i]['destino'] = 'tanque'; continue
                    if not ofic and not plaza: continue   # un lugar sin sitio: quizá no es la UVA (su tanque sí es tanque)
                    if objs[i].get('destino') in ('tanque', 'cubierta'): continue
                    if ofic: ok = P[i].intersection(g).area >= 0.5 * P[i].area
                    else: ok = not objs[i].get('destino') and 150 <= P[i].area <= 2500 and objs[i].get('altura_m', 0) <= 12 and P[i].centroid.distance(g.centroid) <= 30   # el círculo de un lugar: lo bajo y mediano del centro
                    if ok: objs[i]['destino'] = 'uva'
        for o in objs:
            if o.get('destino'): cuenta[o['destino']] += 1
            if o.get('locales'): edif_loc += 1
        if a.escribir:
            _escribir(f, codificar(s)); b1 += Path(f).stat().st_size
        else: b1 += len(raw)
    print(f"{'✓' if a.escribir else '·'} lo que es cada edificio: {sum(cuenta.values())} con destino ({time.time() - t0:.0f} s)")
    print('  ' + '; '.join(f'{d} {n}' for d, n in cuenta.most_common()))
    print(f'  {n_loc} locales en {edif_loc} edificios (antes ninguna fachada sabía si tenía local); {n_tienda} tiendas de barrio; {n_gas} cubiertas de bombas de gasolina')
    print(f'  {plazas} plazas de UVA en los sectores (las demás caen fuera de ellos): ' + '; '.join(f"{nom} ({p['radio']:.0f} m{', con tanque' if p['tanque'] else ''}{f', {len(t)} tanque de los datos' if t else ''})" if p else f'{nom} (sin sitio)' for nom, _, _, p, _, t in uvas))
    print(f'  {n_quitadas} casas de relleno quitadas de las plazas de las UVA')
    print(f'  los sectores pesan {b1 / 1e6:.1f} MB (antes {b0 / 1e6:.1f} MB)')

if __name__ == '__main__':
    main()
