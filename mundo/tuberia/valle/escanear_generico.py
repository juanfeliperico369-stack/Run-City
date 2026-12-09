"""El escaneo de lo genérico (9‑dic, pedido del autor: «hay lugares demasiado genéricos, sin un diseño acorde a lo que son; muchos
lugares que sí tienen bastantes árboles no los tienen, y muchas cosas más: busca qué otros casos parecidos existen»).

Compara, categoría por categoría, lo que dicen los datos abiertos con lo que el juego pone en los sectores del valle:
1. el verde (donde hay árboles): parques, zonas verdes, retiros de quebrada, corredores verdes, áreas protegidas (capas oficiales
   de Medellín) y los usos de Overture que son verdes (parque, prado, jardín, golf, cementerio, reserva, campus...), contra los
   parques y verdes del juego (hitos «parque» y «verde», donde el juego siembra árboles y bancas);
2. las quebradas (la red hídrica del POT), contra el agua del juego (hoy solo el río);
3. los equipamientos oficiales (colegios, salud, culto, deporte, cultura...), contra las piezas y los hitos del juego y los
   edificios vestidos por su destino (destinos.py);
4. los usos especiales de Overture (canchas, cementerios, industria, comercio, hospitales, plazas, canteras...), contra las piezas,
   los edificios vestidos y las canchas y los juegos que el juego dibuja (canchas.py: cada cancha en su terraza);
5. la vida del primer piso: los lugares (Overture places) de comercio por sector, contra las fachadas con tienda del juego
   (las tipologías con tienda y los edificios con locales);
6. los edificios sin tipología (los reales: el juego los viste solo por la zona).

Escribe mundo/valle/fidelidad/escaneo-generico.json y un resumen. No cambia nada.
Uso: python3 mundo/tuberia/valle/escanear_generico.py [--oficial CARPETA] [--overture CARPETA]
"""
import argparse, collections, glob, json, math, sys
from pathlib import Path

import duckdb
import shapely
from shapely import wkt as WKT
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union
from shapely.strtree import STRtree

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[2]
sys.path.insert(0, str(AQUI)); sys.path.insert(0, str(AQUI.parent))
from plano import oficial, a_xz   # noqa: E402
from sector_formato import decodificar   # noqa: E402

T = 250
VERDE_OVERTURE = {'park', 'grass', 'garden', 'recreation_ground', 'golf_course', 'fairway', 'green', 'rough', 'nature_reserve', 'cemetery',
                  'meadow', 'orchard', 'playground', 'village_green', 'forest', 'wood', 'university', 'college', 'zoo', 'botanical_garden'}
ESPECIALES = ['pitch', 'cemetery', 'industrial', 'retail', 'commercial', 'hospital', 'clinic', 'school', 'kindergarten', 'college', 'university',
              'religious', 'stadium', 'plaza', 'pedestrian', 'quarry', 'military', 'landfill', 'track', 'playground', 'recreation_ground', 'works']
COMERCIO = ('restaurant', 'shop', 'store', 'cafe', 'bakery', 'bar', 'pharmacy', 'supermarket', 'grocery', 'clothing', 'beauty', 'salon',
            'hardware', 'butcher', 'market', 'convenience', 'fast_food', 'ice_cream', 'pizza', 'food', 'boutique', 'shoe', 'jewelry', 'optical')
FACHADA_TIENDA = {'casa_con_tienda', 'pasaje_comercial', 'comercial_centro'}


def r1(v): return round(v, 1)


def leer_juego():
    """los sectores del juego: su caja, sus parques, su agua, sus edificios (uso y tipología) y las piezas de hitos-valle.json"""
    S = {}
    for f in sorted(glob.glob(str(RAIZ / 'mundo' / 'valle' / 'ciudad' / 'V*.json'))):
        s = decodificar(json.loads(Path(f).read_text(encoding='utf-8')))
        x0, z0 = s['origen']; t = s.get('tamano_m', T)
        parques, canchas, puntos_cancha = [], collections.Counter(), []
        for h in s['hitos']:
            tp = h.get('tipo')
            if tp in ('parque', 'verde') and h.get('poligono') and len(h['poligono']) >= 3:
                p = Polygon(h['poligono']); parques.append(p if p.is_valid else p.buffer(0))
            elif tp == 'cancha':
                canchas[h.get('clase') or 'cancha'] += 1; canchas['en su terraza'] += 'nivel' in h; puntos_cancha.append(Point(h['centro']))   # canchas.py
            elif tp == 'juegos': canchas['juegos'] += 1; puntos_cancha.append(Point(h['posicion']))
        usos = collections.Counter(); tip = collections.Counter(); dest = collections.Counter(); reales_sin = con_tienda = 0; vestidos = []
        for o in s['objetos']:
            usos[o.get('uso')] += 1
            if o.get('destino'):
                dest[o['destino']] += 1
                if o.get('huella') and len(o['huella']) >= 3: vestidos.append(Polygon(o['huella']).representative_point())
            if o.get('locales') or o.get('tipologia') in FACHADA_TIENDA: con_tienda += 1
            if o.get('tipologia'): tip[o['tipologia']] += 1
            elif o.get('altura_fuente') != 'relleno': reales_sin += 1
        S[s['id']] = {'caja': (x0, z0, x0 + t, z0 + t), 'barrio': s.get('barrio') or '', 'parques': parques, 'agua': len(s.get('agua') or []),
                      'usos': usos, 'tip': tip, 'reales_sin_tipologia': reales_sin, 'objetos': len(s['objetos']),
                      'canchas': canchas, 'destinos': dest, 'con_tienda': con_tienda, 'vestidos': vestidos + puntos_cancha}
    piezas = json.loads((RAIZ / 'contenido' / 'run-city' / 'hitos-valle.json').read_text(encoding='utf-8'))['piezas']
    P = [(Point(p['centro']).buffer(max(p.get('ancho', 10), p.get('fondo', 10)) / 2 + 15), p['modelo'], p.get('nombre', '')) for p in piezas if p.get('centro')]
    return S, P


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--oficial', default=str(RAIZ.parent / 'BicicletasUno' / 'motor-valle' / 'geo' / 'cache' / 'oficial'))
    ap.add_argument('--overture', default=str(RAIZ.parent / 'BicicletasUno' / 'motor-valle' / 'geo' / 'cache'))
    ap.add_argument('--salida', default=str(RAIZ / 'mundo' / 'valle' / 'fidelidad' / 'escaneo-generico.json'))
    a = ap.parse_args(); ofi, ovt = Path(a.oficial), Path(a.overture)
    S, P = leer_juego()
    cajas = [v['caja'] for v in S.values()]
    caja = (min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas))
    huella_juego = unary_union([box(*c) for c in cajas])   # el valle que tiene el juego
    parques_j = unary_union([p for v in S.values() for p in v['parques']]) if any(v['parques'] for v in S.values()) else Polygon()
    arbol_p = STRtree([g for g, _, _ in P])
    def pieza_en(g):
        return [P[i] for i in arbol_p.query(g, predicate='intersects')]
    VEST = [pt for v in S.values() for pt in v['vestidos']]
    arbol_v = STRtree(VEST) if VEST else None
    def vestido_en(g):
        return arbol_v is not None and len(arbol_v.query(g, predicate='intersects')) > 0
    def sector_de(x, z):
        return f'V{int(x // T)}_{int(z // T)}'
    R = {'fuentes': {'oficial': 'Portal de Datos Abiertos de la Alcaldía de Medellín (ArcGIS Online)', 'overture': 'Overture Maps (land_use y places), OSM ODbL'},
         'valle_km2': r1(huella_juego.area / 1e6), 'sectores': len(S)}

    # ---- 1. el verde
    con = duckdb.connect()
    lu = con.execute(f"SELECT class, subtype, name, wkt FROM '{ovt / 'landuse.parquet'}'").fetchall()
    verde, nombres = [], []
    for cls, sub, nom, w in lu:
        if cls not in VERDE_OVERTURE and sub not in ('park', 'golf', 'protected', 'cemetery'): continue
        try: g = shapely.transform(WKT.loads(w), lambda c: [list(a_xz(x, y)) for x, y in c])
        except Exception: continue
        if not g.is_valid: g = g.buffer(0)
        if g.area < 50: continue
        verde.append(g); nombres.append(('overture', cls, nom or '', g))
    for capa, campo, cat in [('parques_mde', 'NOMBRE', 'CATEGORIA'), ('retiros_mde', None, 'faja_retir'), ('corredores_verdes_mde', 'Corredor', 'TipoCorred'),
                             ('areas_protegidas_mde', 'elementos', 'subcategor'), ('espacio_publico_mde', 'nombre', 'categoria')]:
        for g, pr in oficial(ofi, capa, caja):
            if capa == 'espacio_publico_mde' and not any(k in (pr.get('categoria') or '').lower() for k in ('verde', 'parque', 'ecoparque')): continue
            if g.area < 50: continue
            verde.append(g); nombres.append((capa, str(pr.get(cat) or ''), str(pr.get(campo) or '') if campo else ('retiro de ' + str(pr.get(cat)) + ' m'), g))
    V = unary_union(verde).intersection(huella_juego)
    cubierto = V.intersection(parques_j.buffer(5)).area if not parques_j.is_empty else 0
    sin = []
    for fuente, cat, nom, g in nombres:
        if g.area < 5000: continue
        c = g.intersection(huella_juego)
        if c.is_empty: continue
        cub = c.intersection(parques_j).area / c.area if not parques_j.is_empty else 0
        if cub < 0.2: sin.append({'nombre': nom or '(sin nombre)', 'fuente': fuente, 'categoria': cat, 'ha': r1(c.area / 1e4), 'centro': [r1(c.centroid.x), r1(c.centroid.y)], 'sector': sector_de(c.centroid.x, c.centroid.y)})
    sin.sort(key=lambda d: -d['ha'])
    vistos, unicos = set(), []
    for d in sin:
        k = (d['sector'], d['nombre'])
        if k in vistos: continue
        vistos.add(k); unicos.append(d)
    R['verde'] = {'datos_ha': r1(V.area / 1e4), 'parques_juego_ha': r1(parques_j.area / 1e4), 'cubierto_ha': r1(cubierto / 1e4),
                  'cubierto_pct': r1(100 * cubierto / V.area) if V.area else 0, 'lugares_verdes_sin_arboles': len(unicos), 'peores': unicos[:60]}

    # ---- 2. las quebradas
    qs = collections.defaultdict(float)
    for g, pr in oficial(ofi, 'red_hidrica_mde', caja):
        L = g.intersection(huella_juego).length
        if L > 0: qs[(pr.get('nombre') or '(sin nombre)').strip()] += L
    R['quebradas'] = {'datos_km': r1(sum(qs.values()) / 1000), 'en_el_juego_km': 0.0, 'nombradas': len(qs),
                      'mas_largas': [{'nombre': n, 'km': r1(L / 1000)} for n, L in sorted(qs.items(), key=lambda x: -x[1])[:30]],
                      'agua_del_juego': 'solo el río Medellín: ' + str(sum(v['agua'] for v in S.values())) + ' piezas de agua en los sectores'}

    # ---- 3. los equipamientos
    eq = collections.defaultdict(lambda: {'total': 0, 'con_pieza': 0, 'vestidos': 0, 'ejemplos_sin': []})
    for g, pr in oficial(ofi, 'equipamientos_mde', caja):
        if g.intersection(huella_juego).is_empty: continue
        comp = (pr.get('componente') or 'otro').replace('Equipamientos ', '').replace('Equipamiento ', '').strip()
        d = eq[comp]; d['total'] += 1
        if pieza_en(g.buffer(10)): d['con_pieza'] += 1
        elif vestido_en(g.buffer(5)): d['vestidos'] += 1
        elif len(d['ejemplos_sin']) < 12 and g.area > 1500:
            c = g.centroid; d['ejemplos_sin'].append({'nombre': pr.get('nombre') or '', 'tipo': (pr.get('tipo') or '').strip(), 'barrio': pr.get('nom_barrio') or '', 'm2': round(g.area), 'centro': [r1(c.x), r1(c.y)]})
    usos_juego = collections.Counter()
    for v in S.values(): usos_juego.update(v['usos'])
    dest_juego, canchas_juego = collections.Counter(), collections.Counter()
    for v in S.values(): dest_juego.update(v['destinos']); canchas_juego.update(v['canchas'])
    R['equipamientos'] = {'por_componente': dict(sorted(eq.items(), key=lambda x: -x[1]['total'])), 'usos_de_los_edificios_del_juego': dict(usos_juego),
                          'destinos_de_los_edificios_del_juego': dict(dest_juego.most_common()), 'canchas_y_juegos_del_juego': dict(canchas_juego.most_common())}

    # ---- 4. los usos especiales de Overture
    esp = collections.defaultdict(lambda: {'n': 0, 'ha': 0.0, 'con_pieza': 0, 'ejemplos': []})
    for cls, sub, nom, w in lu:
        if cls not in ESPECIALES: continue
        try: g = shapely.transform(WKT.loads(w), lambda c: [list(a_xz(x, y)) for x, y in c])
        except Exception: continue
        if not g.is_valid: g = g.buffer(0)
        c = g.intersection(huella_juego)
        if c.is_empty or c.area < 30: continue
        d = esp[cls]; d['n'] += 1; d['ha'] += c.area / 1e4
        if pieza_en(c) or vestido_en(c): d['con_pieza'] += 1   # una pieza, un edificio con su destino o una cancha o unos juegos dibujados
        elif len(d['ejemplos']) < 8 and (nom or c.area > 8000): d['ejemplos'].append({'nombre': nom or '', 'ha': r1(c.area / 1e4), 'centro': [r1(c.centroid.x), r1(c.centroid.y)]})
    for d in esp.values(): d['ha'] = r1(d['ha'])
    R['usos_especiales'] = dict(sorted(esp.items(), key=lambda x: -x[1]['n']))

    # ---- 5. la vida del primer piso
    lugares = con.execute(f"SELECT cat, lat, lon FROM '{ovt / 'lugares_poi.parquet'}' WHERE confidence IS NULL OR confidence >= 0.5").fetchall()
    porS, cats = collections.Counter(), collections.Counter()
    for cat, lat, lon in lugares:
        if not cat: continue
        cats[cat] += 1
        if any(k in cat for k in COMERCIO):
            x, z = a_xz(lon, lat); porS[sector_de(x, z)] += 1
    vida = []
    for sid, n in porS.most_common(400):
        v = S.get(sid)
        if not v or n < 25: continue
        tiendas = v['con_tienda']; total = max(1, v['objetos'])
        vida.append({'sector': sid, 'barrio': v['barrio'], 'comercios_datos': n, 'fachadas_con_tienda': tiendas, 'edificios': v['objetos'], 'pct_tienda': r1(100 * tiendas / total)})
    pobres = [d for d in vida if d['pct_tienda'] < 10]
    R['vida_primer_piso'] = {'lugares': len(lugares), 'categorias_top': cats.most_common(25), 'sectores_comerciales': len(vida),
                             'comerciales_sin_tiendas': len(pobres), 'peores': sorted(pobres, key=lambda d: -d['comercios_datos'])[:30]}

    # ---- 6. los edificios sin tipología
    sin_t = sum(v['reales_sin_tipologia'] for v in S.values()); tot = sum(v['objetos'] for v in S.values())
    porB = collections.Counter()
    for v in S.values(): porB[v['barrio']] += v['reales_sin_tipologia']
    R['edificios_sin_tipologia'] = {'reales_sin_tipologia': sin_t, 'edificios': tot, 'pct': r1(100 * sin_t / max(1, tot)), 'barrios_top': porB.most_common(20)}

    Path(a.salida).write_text(json.dumps(R, ensure_ascii=False, indent=1), encoding='utf-8')
    vd, q, e = R['verde'], R['quebradas'], R['equipamientos']['por_componente']
    print(f"✓ escaneo de lo genérico → {Path(a.salida).relative_to(RAIZ)} ({R['sectores']} sectores, {R['valle_km2']} km²)")
    print(f"  1. el verde: {vd['datos_ha']} ha en los datos; los parques del juego cubren {vd['cubierto_ha']} ha ({vd['cubierto_pct']} %); {vd['lugares_verdes_sin_arboles']} lugares verdes de más de 0,5 ha sin parque en el juego")
    print(f"  2. las quebradas: {q['datos_km']} km ({q['nombradas']} nombres) en los datos; 0 en el juego ({q['agua_del_juego']})")
    print('  3. los equipamientos: ' + '; '.join(f"{k} {d['con_pieza']}+{d['vestidos']}/{d['total']}" for k, d in list(e.items())[:9]) + ' (con pieza propia + con edificio vestido / total)')
    cj = R['equipamientos']['canchas_y_juegos_del_juego']; print('     canchas y juegos en el juego: ' + (', '.join(f'{k} {n}' for k, n in cj.items()) or 'ninguno'))
    print('  4. los usos especiales: ' + '; '.join(f"{k} {d['con_pieza']}/{d['n']} ({d['ha']} ha)" for k, d in list(R['usos_especiales'].items())[:12]))
    vp = R['vida_primer_piso']; print(f"  5. el primer piso: {vp['sectores_comerciales']} sectores con 25 comercios o más; {vp['comerciales_sin_tiendas']} con menos del 10 % de fachadas con tienda")
    et = R['edificios_sin_tipologia']; print(f"  6. los edificios reales sin tipología: {et['reales_sin_tipologia']} de {et['edificios']} ({et['pct']} %)")


if __name__ == '__main__':
    main()
