"""Run City · el plano dibujado del valle (pedido del autor, 8‑dic: «hacer primero una construcción completamente dibujada de la
ciudad, para luego sobreponer esos dibujos y arreglar el diseño gráfico 3D», tomando también de referencia los mapas 2D
vectoriales de El Metro y de EnCicla). Dibuja a escala, en SVG, el plano de una zona y le sobrepone lo que hoy construye el juego:
  - las capas oficiales de la Alcaldía de Medellín: las manzanas, el espacio público y la malla vial con su ancho (las que baja
    el Motor del Valle: BicicletasUno/motor-valle/geo/oficial.py, en motor-valle/geo/cache/oficial);
  - el mapa 2D vectorial de El Metro (MetroZero/src/data/vias.js, el mismo de Juega EnCicla 1.3): las calles con su ancho, como
    se dibujaban en la ciudad vectorial antes del 3D;
  - lo del juego (los sectores de mundo/valle/ciudad): la vía con su andén y los edificios, reales y de relleno.
Y mide dónde no coinciden, para corregir el 3D con el plano y no al revés:
  - la vía del juego que se mete en una manzana oficial (una vía corrida o demasiado ancha);
  - los edificios del juego fuera de las manzanas (en la calle o en una plaza);
  - lo construido de cada manzana, y la calle oficial (lo que no es manzana ni espacio público) que el juego deja sin vía.
Los tres mapas usan el mismo origen (longitud −75,70); El Metro cuenta y hacia el sur desde la latitud 6,46 y el juego z hacia el
norte desde 6,015, así que z = 49 205,4 − y. Todo en metros, x al oriente.
Uso: python3 -B mundo/tuberia/valle/plano.py --zona centro [--caja x0,z0,x1,z1] [--oficial DIR] [--metro DIR] [--salida DIR]"""
import argparse, base64, json, math, sys, zlib
from pathlib import Path

import shapely
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import unary_union

RAIZ = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RAIZ / 'mundo' / 'tuberia'))
from sector_formato import decodificar   # noqa: E402

LON0, LATN, LATS = -75.70, 6.46, 6.015
KXM = 111320 * math.cos(math.radians((LATN + LATS) / 2)); KYM = 110574.0
Z_METRO = (LATN - LATS) * KYM
# las zonas del plano, en el orden en que se dibujan (el Centro primero: Parque Berrío, Plaza Botero, Junín y La Alpujarra)
ZONAS = {
    'centro': (13700, 25200, 15300, 26700),
    'laureles': (11600, 25300, 12900, 26500),
    'poblado': (15200, 22300, 16600, 23800),
    'comuna13': (8300, 25500, 9500, 26500),
}
# El Metro: medio ancho del andén por tipo de vía (11-ciudad2.js, hw) y el ancho por defecto (DEFW)
ANDEN_METRO = {1: 2.6, 2: 2.6, 4: 2.6, 3: 1.6}
ANCHO_METRO = {1: 7, 2: 15, 3: 12, 4: 10, 5: 2.5, 6: 5, 7: 3}


def a_xz(lon, lat): return (lon - LON0) * KXM, (lat - LATS) * KYM


def oficial(carpeta, nombre, caja):
    """las formas de una capa oficial que tocan la caja, en metros del juego"""
    x0, z0, x1, z1 = caja; lon0, lon1 = LON0 + (x0 - 60) / KXM, LON0 + (x1 + 60) / KXM; lat0, lat1 = LATS + (z0 - 60) / KYM, LATS + (z1 + 60) / KYM
    out = []
    for f in json.loads((carpeta / f'{nombre}.json').read_text(encoding='utf-8'))['features']:
        g = f.get('geometry')
        if not g or not g.get('coordinates'): continue
        try: s = shape(g)
        except Exception: continue
        b = s.bounds
        if b[2] < lon0 or b[0] > lon1 or b[3] < lat0 or b[1] > lat1: continue
        s = shapely.transform(s, lambda c: c * 0 + [[(x - LON0) * KXM, (y - LATS) * KYM] for x, y in c])
        if not s.is_valid: s = s.buffer(0)
        out.append((s, f.get('properties') or {}))
    return out


def vias_metro(carpeta, caja):
    """las calles del mapa vectorial de El Metro (vias.js): [(tipo, ancho de la calzada, medio ancho con andén, LineString)]"""
    src = (carpeta / 'src' / 'data' / 'vias.js').read_text(encoding='utf-8'); i = src.index('const VIAS')
    V = json.loads(src[src.index('=', i) + 1:].strip().rstrip(';')); b = zlib.decompress(base64.b64decode(V['d']), -15); o = 0

    def rv():
        nonlocal o
        v = sh = 0
        while True:
            c = b[o]; o += 1; v += (c & 127) << sh; sh += 7
            if not c & 128: return v
    uz = lambda v: -(v + 1) // 2 if v % 2 else v // 2
    px = py = 0; U = V['u']; x0, z0, x1, z1 = caja; out = []
    for _ in range(V['n']):
        k = rv(); rv(); w = rv() / 2 or ANCHO_METRO.get(k, 6); n = rv(); P = []
        for _ in range(n): px += uz(rv()); py += uz(rv()); P.append((px * U, Z_METRO - py * U))
        if len(P) < 2: continue
        xs = [p[0] for p in P]; zs = [p[1] for p in P]
        if max(xs) < x0 or min(xs) > x1 or max(zs) < z0 or min(zs) > z1: continue
        out.append((k, w, w / 2 + ANDEN_METRO.get(k, 0.7), LineString(P)))
    return out


def juego(caja):
    """lo que construye el juego en la caja: las vías (con su andén) y los edificios de los sectores del valle"""
    x0, z0, x1, z1 = caja; vias, edif = [], []
    for i in range(int(x0 // 250), int(x1 // 250) + 1):
        for j in range(int(z0 // 250), int(z1 // 250) + 1):
            f = RAIZ / 'mundo' / 'valle' / 'ciudad' / f'V{i}_{j}.json'
            if not f.exists(): continue
            s = decodificar(json.loads(f.read_text(encoding='utf-8')))
            for t in s['tramos']: vias.append((t['red'], t['tipo'], t['ancho_m'], t.get('nivel', 0), LineString(t['puntos'])))
            for o in s['objetos']:
                h = o.get('huella')
                if h and len(h) >= 3:
                    p = Polygon(h)
                    if not p.is_valid: p = p.buffer(0)
                    edif.append((o.get('altura_fuente') == 'relleno', o.get('uso'), p))
    return vias, edif


def area(g): return g.area if g is not None and not g.is_empty else 0.0


def medir(caja, manz, esp, vj, ej, vm):
    C = box(*caja); M = unary_union([m for m, _ in manz]).intersection(C); E = unary_union([e for e, _ in esp]).intersection(C)
    via = unary_union([l.buffer(a / 2, cap_style='flat') for r, _, a, nv, l in vj if r == 'vial' and nv == 0]).intersection(C)
    via_metro = unary_union([l.buffer(h, cap_style='flat') for _, _, h, l in vm]).intersection(C)
    reales = unary_union([p for rel, _, p in ej if not rel]).intersection(C); relleno = unary_union([p for rel, _, p in ej if rel]).intersection(C)
    todo = unary_union([reales, relleno])
    calle = C.difference(M).difference(E)   # la calle oficial: lo que no es manzana ni espacio público
    mal_via = via.intersection(M); mal_edif = todo.difference(M).difference(E.buffer(0)) if not todo.is_empty else todo
    r = {
        'caja_m': list(caja), 'area_m2': round(C.area),
        'manzanas_oficiales': len(manz), 'espacio_publico': len(esp),
        'via_juego_m2': round(area(via)), 'via_juego_en_manzana_pct': round(100 * area(mal_via) / max(area(via), 1), 1),
        'via_metro_en_manzana_pct': round(100 * area(via_metro.intersection(M)) / max(area(via_metro), 1), 1),
        'edificios_fuera_de_manzana_pct': round(100 * area(mal_edif) / max(area(todo), 1), 1),
        'relleno_fuera_de_manzana_pct': round(100 * area(relleno.difference(M).difference(E)) / max(area(relleno), 1), 1),
        'reales_fuera_de_manzana_pct': round(100 * area(reales.difference(M).difference(E)) / max(area(reales), 1), 1),
        'manzana_construida_pct': round(100 * area(todo.intersection(M)) / max(area(M), 1), 1),
        'manzana_con_edificio_real_pct': round(100 * area(reales.intersection(M)) / max(area(M), 1), 1),
        'calle_oficial_sin_via_pct': round(100 * area(calle.difference(via)) / max(area(calle), 1), 1),
    }
    return r, {'M': M, 'E': E, 'via': via, 'mal_via': mal_via, 'mal_edif': mal_edif, 'calle': calle}


def svg(caja, capas, manz, esp, vj, ej, vm, hitos, med, ruta):
    x0, z0, x1, z1 = caja; W, H = x1 - x0, z1 - z0

    def d(g):
        if g is None or g.is_empty: return ''
        out = []
        for p in getattr(g, 'geoms', [g]):
            if p.geom_type == 'Polygon':
                for anillo in [p.exterior, *p.interiors]:
                    c = anillo.coords; out.append('M' + 'L'.join(f'{x - x0:.1f},{z1 - z:.1f}' for x, z in c) + 'Z')
            elif p.geom_type in ('LineString', 'LinearRing'):
                out.append('M' + 'L'.join(f'{x - x0:.1f},{z1 - z:.1f}' for x, z in p.coords))
            elif hasattr(p, 'geoms'): out.append(d(p))
        return ''.join(out)
    verde = unary_union([e for e, pr in esp if 'Verde' in (pr.get('categoria') or '') or 'Parque' in (pr.get('categoria') or '')])
    plaza = unary_union([e for e, pr in esp if not ('Verde' in (pr.get('categoria') or '') or 'Parque' in (pr.get('categoria') or ''))])
    S = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="sans-serif">',
         f'<rect width="{W}" height="{H}" fill="#dcd7cb"/>',
         # el plano: las manzanas oficiales, el espacio público y la calle oficial
         f'<path d="{d(capas["calle"])}" fill="#c9c4b8" fill-rule="evenodd"/>',
         f'<path d="{d(capas["M"])}" fill="#f4efe3" stroke="#a89c84" stroke-width="0.5" fill-rule="evenodd"/>',
         f'<path d="{d(verde)}" fill="#bcd9a4" fill-rule="evenodd"/>',
         f'<path d="{d(plaza)}" fill="#ead9b8" fill-rule="evenodd"/>',
         # lo del juego: la vía con su andén y los edificios
         f'<path d="{d(capas["via"])}" fill="#7c828c" fill-opacity="0.55" fill-rule="evenodd"/>',
         f'<path d="{d(unary_union([p for rel, _, p in ej if rel]))}" fill="#9a8f80" fill-rule="evenodd"/>',
         f'<path d="{d(unary_union([p for rel, _, p in ej if not rel]))}" fill="#4a5262" fill-rule="evenodd"/>',
         # El Metro: el eje de sus calles
         f'<path d="{"".join(d(l) for _, _, _, l in vm)}" fill="none" stroke="#1f5fbf" stroke-width="0.9" stroke-opacity="0.8"/>',
         # dónde no coinciden
         f'<path d="{d(capas["mal_via"])}" fill="#e0262b" fill-opacity="0.75" fill-rule="evenodd"/>',
         f'<path d="{d(capas["mal_edif"])}" fill="#f08c00" fill-opacity="0.9" fill-rule="evenodd"/>']
    for _, nombre, x, z in hitos:
        if x0 < x < x1 and z0 < z < z1: S.append(f'<g><circle cx="{x - x0:.0f}" cy="{z1 - z:.0f}" r="4" fill="#111"/><text x="{x - x0 + 6:.0f}" y="{z1 - z + 4:.0f}" font-size="13" fill="#111" stroke="#fff" stroke-width="3" paint-order="stroke">{nombre}</text></g>')
    ley = [('#f4efe3', 'manzana oficial (Alcaldía)'), ('#c9c4b8', 'calle oficial'), ('#bcd9a4', 'zona verde oficial'), ('#ead9b8', 'plaza y espacio público'),
           ('#7c828c', 'vía del juego, con su andén'), ('#4a5262', 'edificio real del juego'), ('#9a8f80', 'edificio de relleno'), ('#1f5fbf', 'calle del mapa 2D de El Metro'),
           ('#e0262b', f'vía del juego dentro de una manzana: {med["via_juego_en_manzana_pct"]} %'), ('#f08c00', f'edificio fuera de las manzanas: {med["edificios_fuera_de_manzana_pct"]} %')]
    S.append(f'<g transform="translate(16,16)"><rect width="470" height="{24 * len(ley) + 40}" rx="8" fill="#fff" fill-opacity="0.92"/><text x="14" y="26" font-size="17" font-weight="700">{ruta}</text>')
    for k, (c, t) in enumerate(ley): S.append(f'<rect x="14" y="{40 + 24 * k}" width="18" height="16" fill="{c}"/><text x="40" y="{53 + 24 * k}" font-size="14">{t}</text>')
    S.append('</g>')
    # la escala: 100 m
    S.append(f'<g transform="translate({W - 140},{H - 30})"><rect x="-8" y="-22" width="132" height="40" rx="6" fill="#fff" fill-opacity="0.9"/><rect width="100" height="6" fill="#111"/><text x="0" y="-6" font-size="13">100 m</text></g>')
    S.append('</svg>')
    return '\n'.join(S)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--zona', default='centro', choices=sorted(ZONAS))
    ap.add_argument('--caja', help='x0,z0,x1,z1 en metros del juego (en vez de --zona)')
    ap.add_argument('--oficial', default=str(RAIZ.parent / 'BicicletasUno' / 'motor-valle' / 'geo' / 'cache' / 'oficial'))
    ap.add_argument('--metro', default=str(RAIZ.parent / 'MetroZero'))
    ap.add_argument('--salida', default=str(RAIZ / 'mundo' / 'valle' / 'plano'))
    a = ap.parse_args()
    caja = tuple(float(v) for v in a.caja.split(',')) if a.caja else ZONAS[a.zona]; nombre = 'caja' if a.caja else a.zona
    ofi = Path(a.oficial)
    if not (ofi / 'manzanas_mde.json').exists(): raise SystemExit(f'✗ no encuentro las capas oficiales en {ofi}: en BicicletasUno corre `python3 motor-valle/geo/oficial.py`')
    manz = [(m, p) for m, p in oficial(ofi, 'manzanas_mde', caja) if m.area > 20]
    esp = oficial(ofi, 'espacio_publico_mde', caja)
    vm = vias_metro(Path(a.metro), caja) if (Path(a.metro) / 'src' / 'data' / 'vias.js').exists() else []
    vj, ej = juego(caja)
    med, capas = medir(caja, manz, esp, vj, ej, vm)
    hitos = json.loads((RAIZ / 'mundo' / 'valle' / 'ciudad' / 'red-gps.json').read_text(encoding='utf-8'))['hitos']
    sal = Path(a.salida); sal.mkdir(parents=True, exist_ok=True)
    (sal / f'{nombre}.svg').write_text(svg(caja, capas, manz, esp, vj, ej, vm, hitos, med, f'El plano: {nombre}'), encoding='utf-8')
    (sal / f'{nombre}.json').write_text(json.dumps(med, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(json.dumps(med, ensure_ascii=False))


if __name__ == '__main__':
    main()
