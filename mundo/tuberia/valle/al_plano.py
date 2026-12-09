"""Run City · los sectores del valle al plano oficial (pedido del autor, 8‑dic: el plano dibujado primero, y el 3D sobre él).
El relleno de las manzanas (rellenar.py) partía las manzanas de lo que queda entre las vías, y en Medellín el plano oficial de la
Alcaldía (las manzanas catastrales) dice dónde está de verdad el paramento: el plano del Centro (plano.py) mostró que el 20 % de lo
construido de relleno quedaba fuera de su manzana, sobre el andén o en la calle (el 32 % en Laureles). Desde el 8‑dic, rellenar.py
construye solo dentro de las manzanas oficiales; esto lleva los sectores ya craqueados a la misma regla sin volver a craquear el
valle: cada construcción de relleno de Medellín se recorta a su manzana oficial (0,3 m adentro del paramento), y la que queda muy
chica o muy angosta (lo mismo que pide rellenar.py: 25 m², 2,8 m de ancho y 16 vértices) se quita. Y en todo el valle, el relleno
que pisa una vía (la soberanía vial del validador: el tramo con su medio ancho) se recorta igual: pasaba donde un tramo volvió a su
trazo de siempre (los lazos de la rasante, 8‑dic). Las huellas reales nunca se recortan a la manzana: solo donde pisan una vía, con
la misma soberanía vial del craqueo (craquear.soberania: lo que queda de menos de 12 m² se quita). Lo recortado se asienta otra vez
en el relieve (la base en el vértice más bajo, como craquear.py), y lo que haya quedado flotando de una pasada anterior, también.
Uso: python3 -B mundo/tuberia/valle/al_plano.py [--motor-valle ../BicicletasUno/motor-valle] [--carpeta mundo/valle/ciudad] [--comprobar]"""
import argparse, json, math, sys
from pathlib import Path

import shapely
from shapely import STRtree
from shapely.geometry import LineString, Polygon
from shapely.geometry.polygon import orient

RAIZ = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RAIZ / 'mundo' / 'tuberia')); sys.path.insert(0, str(Path(__file__).resolve().parent))
from sector_formato import codificar, decodificar, _escribir   # noqa: E402
from rellenar import manzanas_oficiales   # noqa: E402
from craquear import LON0, LATS, KXM, KYM   # noqa: E402


def recortar(huella, M=None, fuera=None):
    """la huella de relleno dentro de su manzana oficial (M) y fuera de las vías (fuera), o None si no queda una construcción que
    sirva"""
    p = Polygon(huella)
    if not p.is_valid: p = shapely.make_valid(p)
    q = p if M is None else p.intersection(M)
    if fuera is not None and not q.is_empty: q = q.difference(fuera)
    if q.is_empty: return None
    q = max(getattr(q, 'geoms', [q]), key=lambda g: g.area if g.geom_type == 'Polygon' else 0)
    if q.geom_type != 'Polygon' or q.area < 25 or q.interiors: return None
    caben = q.buffer(0.01)   # como rellenar.py: simplificar sin salirse de lo que quedó
    for tol in (0.35, 1.0):
        if tol == 1.0 and len(q.exterior.coords) <= 13: break
        r = q.simplify(tol)
        if r.is_valid and r.within(caben): q = r
    if len(q.exterior.coords) > 16 or q.buffer(-1.4).is_empty: return None
    q = orient(q, 1.0); out = []
    for x, z in q.exterior.coords[:-1]:
        v = [round(x, 2), round(z, 2)]
        if not out or v != out[-1]: out.append(v)
    if len(out) > 1 and out[0] == out[-1]: out.pop()
    if len(out) < 3 or not Polygon(out).is_valid or Polygon(out).area < 25: return None
    return out


def recortar_real(huella, fuera):
    """una huella real (OpenStreetMap o del catastro) fuera de las vías, como craquear.soberania: el pedazo más grande, de 12 m² o
    más, o None"""
    p = Polygon(huella)
    if not p.is_valid: p = shapely.make_valid(p)
    q = p.difference(fuera.buffer(0.03))
    if q.is_empty: return None
    q = max(getattr(q, 'geoms', [q]), key=lambda g: g.area if g.geom_type == 'Polygon' else 0)
    if q.geom_type != 'Polygon' or q.area < 12: return None
    out = []
    for x, z in orient(q, 1.0).exterior.coords[:-1]:
        v = [round(x, 2), round(z, 2)]
        if not out or v != out[-1]: out.append(v)
    if len(out) > 1 and out[0] == out[-1]: out.pop()
    if len(out) < 3 or not Polygon(out).is_valid or Polygon(out).area < 12 or Polygon(out).intersects(fuera): return None
    return out


def relieve(sec):
    """la altura del suelo en (x, z), bilineal en el relieve del sector (como el motor y validar.py)"""
    por_id = {s['id']: s for s in sec.values()}; T = next(iter(sec.values()))['tamano_m']
    def altura(x, z):
        for k in ((0, 0), (-1, 0), (0, -1), (-1, -1)):
            s = por_id.get(f'V{int(x // T) + k[0]}_{int(z // T) + k[1]}')
            if s is None: continue
            ox, oz = s['origen']
            if not (ox <= x <= ox + T and oz <= z <= oz + T): continue
            r = s['relieve']; n, m = r['nx'], r['nz']; u = (x - ox) / T * (n - 1); v = (z - oz) / T * (m - 1)
            i, j = min(int(u), n - 2), min(int(v), m - 2); fu, fv = u - i, v - j; A = r['alturas_m']
            return A[j * n + i] * (1 - fu) * (1 - fv) + A[j * n + i + 1] * fu * (1 - fv) + A[(j + 1) * n + i] * (1 - fu) * fv + A[(j + 1) * n + i + 1] * fu * fv
        return None
    return altura


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--motor-valle', default=str(RAIZ.parent / 'BicicletasUno' / 'motor-valle'))
    ap.add_argument('--carpeta', default=str(RAIZ / 'mundo' / 'valle' / 'ciudad'))
    ap.add_argument('--comprobar', action='store_true', help='solo dice cuántas construcciones de relleno quedan fuera del plano')
    a = ap.parse_args(); carpeta = Path(a.carpeta)
    arch = sorted(carpeta.glob('V*.json'))
    sec = {f: decodificar(json.loads(f.read_text(encoding='utf-8'))) for f in arch}
    x0 = min(s['origen'][0] for s in sec.values()); z0 = min(s['origen'][1] for s in sec.values())
    x1 = max(s['origen'][0] + s.get('tamano_m', 250) for s in sec.values()); z1 = max(s['origen'][1] + s.get('tamano_m', 250) for s in sec.values())
    mz = manzanas_oficiales(a.motor_valle, (x0, z0, x1, z1), (LON0, LATS, KXM, KYM))
    if mz is None: raise SystemExit(f'✗ sin las capas oficiales en {a.motor_valle}/geo/cache/oficial: en BicicletasUno corre `python3 motor-valle/geo/oficial.py`')
    M, cob = mz; shapely.prepare(cob)
    # cada manzana oficial por separado (0,3 m adentro del paramento), con su árbol: contra el valle entero junto, cada pregunta
    # tardaba como si recorriera las 11 000 manzanas
    partes = [g for m in getattr(M, 'geoms', [M]) for g in getattr(m.buffer(-0.3), 'geoms', [m.buffer(-0.3)]) if not g.is_empty]
    arbol_m = STRtree(partes)
    # para preguntar si ya está adentro, 10 cm de tolerancia: el sector guarda las huellas al decímetro (sector_formato, huella_dm),
    # así que un vértice recortado se corre hasta 7 cm al guardarse, y sin ella cada pasada lo volvía a recortar todo (sigue 20 cm
    # adentro del paramento)
    partes_h = [g.buffer(0.1, quad_segs=2) for g in partes]; shapely.prepare(partes_h)
    # las vías de todo el valle, como las ve el validador de sectores: cada tramo con su medio ancho, y 12 cm de holgura para
    # recortar (el decímetro del formato corre un vértice hasta 7 cm). Con 16 lados o más por cuarto de círculo en las puntas
    # redondas: con 4, la cuerda quedaba 9 cm adentro del radio en una vía de 9 m, y una casa recortada seguía tocando la punta
    lineas = [LineString(t['puntos']) for s in sec.values() for t in s['tramos']]; radios = [t['ancho_m'] / 2 for s in sec.values() for t in s['tramos']]
    vias = [L.buffer(r + 0.12, quad_segs=max(16, math.ceil(r))) for L, r in zip(lineas, radios)]
    arbol = STRtree(vias); altura = relieve(sec)
    def pisadas(p):   # las vías que la huella pisa de verdad (la distancia exacta al eje, como el validador, con 1 cm de holgura)
        return [vias[i] for i in arbol.query(p, predicate='intersects') if lineas[i].distance(p) < radios[i] + 0.01]
    def asentar(o):   # la base en el vértice más bajo de la huella, como craquear.py
        hs = [h for h in (altura(x, z) for x, z in o['huella']) if h is not None]
        if hs: o['base_m'] = round(min(hs), 2)
    fuera = recortadas = quitadas = reales = reales_q = asentadas = 0; cuenta = {'relleno fuera de su manzana': 0, 'relleno sobre una vía': 0, 'reales sobre una vía': 0}
    for f, s in sec.items():
        cambia, nuevos = False, []
        for o in s['objetos']:
            if not o.get('huella'): nuevos.append(o); continue
            if o.get('altura_fuente') != 'relleno':
                p = Polygon(o['huella']); pisa = pisadas(p)
                if not pisa: nuevos.append(o); continue
                fuera += 1; cuenta['reales sobre una vía'] += 1
                if a.comprobar: nuevos.append(o); continue
                h = recortar_real(o['huella'], shapely.union_all(pisa)); cambia = True
                if h is None: reales_q += 1; continue
                o['huella'] = h; asentar(o); reales += 1; nuevos.append(o); continue
            p = Polygon(o['huella']); c = p.representative_point(); enM = cob.contains(c)
            cerca = arbol_m.query(p, predicate='intersects') if enM else []; mz_cerca = [partes[i] for i in cerca]
            adentro = not enM or any(partes_h[i].contains(p) for i in cerca)
            pisa = pisadas(p)
            if adentro and not pisa: nuevos.append(o); continue
            fuera += 1; cuenta['relleno fuera de su manzana'] += not adentro; cuenta['relleno sobre una vía'] += bool(pisa)
            if a.comprobar: nuevos.append(o); continue
            if enM and not mz_cerca: quitadas += 1; cambia = True; continue   # en Medellín, fuera de toda manzana oficial
            h = recortar(o['huella'], shapely.union_all(mz_cerca) if enM and not adentro else None, shapely.union_all(pisa) if pisa else None); cambia = True
            if h is None: quitadas += 1; continue
            o['huella'] = h; asentar(o); recortadas += 1; nuevos.append(o)
        # lo que una pasada anterior recortó sin asentar (8‑dic): la base, otra vez en el vértice más bajo
        for o in nuevos:
            if not o.get('huella'): continue
            hs = [h for h in (altura(x, z) for x, z in o['huella']) if h is not None]
            if hs and o['base_m'] - o.get('zocalo_m', 0) > min(hs) + 0.5:   # lo mismo que mira validar.py (con su zócalo, canchas.py, llega al suelo)
                asentadas += 1
                if not a.comprobar: o['base_m'] = round(min(hs), 2); cambia = True
        if cambia:
            s['objetos'] = nuevos; _escribir(f, codificar(s))
    if a.comprobar:
        print(('✗' if fuera or asentadas else '✓'), fuera, 'construcciones fuera de su manzana oficial o sobre una vía', cuenta, 'y', asentadas, 'flotando')
        sys.exit(1 if fuera or asentadas else 0)
    print(f'✓ al plano oficial: {recortadas} construcciones de relleno recortadas a su manzana o a la orilla de la vía y {quitadas} quitadas; '
          f'{reales} huellas reales recortadas a la orilla de la vía y {reales_q} quitadas (de {fuera}); {asentadas} bases asentadas en el relieve')


if __name__ == '__main__':
    main()
