#!/usr/bin/env python3
"""Run City · las ciclorrutas del valle, enteras (12‑dic, el autor: «requiero que vuelvan hacer todas las rutas de ciclovías ya
que las del mundo 3D están cortadas y hasta se pierden, y necesito que vuelvan a ser nuevamente de color verde»).

El craqueo (craquear.armar_red) se quedaba con la red de ciclorrutas conectada más grande. Las ciclorrutas de los datos (vias_m.bin,
el tipo 5) son 128,6 km en 139 pedazos, y entraban 42,7 km: los demás pedazos quedaban fuera (resumen.json, sueltos_fuera: 1 122
tramos, 79,7 km), y en el juego la ciclorruta se cortaba en la esquina donde seguía el pedazo de otra red. En la ciudad la red de
ciclorrutas va por pedazos y se une por las calles. Desde el 12‑dic el craqueo la deja entera, menos los pedazos de menos de 20 m
(craquear.MIN_CICLO), y el validador la acepta así (orbe.validar con ciclovia_por_pedazos: ningún pedazo de menos de 20 m).

Este paso lleva los sectores ya craqueados a la misma regla sin volver a craquear el valle. Así se conserva lo que hicieron
después canchas.py, verde.py, destinos.py y al_plano.py:
  1. arma la red otra vez con las mismas funciones del craqueo (las tiras, armonizar, red_de_la_zona y armar_red con la ciclovía
     entera), y comprueba que reproduce los nodos y los tramos que ya están (los ids salen de la posición al centímetro);
  2. agrega los tramos de ciclorruta que faltan, cada uno en el sector de su punto medio y armado con craquear.tramo_json, y sus
     nodos nuevos, en el sector de su posición. Los nodos que ya están no cambian;
  3. la soberanía de la ciclorruta nueva, como en el craqueo (craquear.soberania): lo que pisa su calzada se recorta y se asienta
     otra vez en el relieve, y lo que queda de menos de 12 m² se quita. Su andén llega hasta la fachada más cercana;
  4. si un sector pasa del tope del paquete (200 KB), le quita su relleno más chico, como el craqueo;
  5. rehace las dependencias del índice y el resumen.
Además quita las colitas (A1 del pedido del 12‑dic: «lo que hoy sale como mancha … ramales cortos … se limpia en la tubería»): un
tramo de ciclorruta de menos de COLITA m que sale de un cruce (tres tramos o más, de cualquier red) y termina sin llegar a nada. Es
lo que sobra de un trazo que pasó de largo el cruce, y en el juego era una lengua verde suelta. Se quita con su punta, y el cruce de
donde salía se calcula otra vez como en el craqueo.
Sale igual cada vez: si ya están todas y no queda ninguna colita, no cambia nada.

Uso: python3 -B mundo/tuberia/valle/ciclorrutas.py [--motor-valle ../BicicletasUno/motor-valle] [--carpeta mundo/valle/ciudad]
     [--comprobar] [--red CACHE.pickle]
"""
import argparse, json, math, pickle, sys
from collections import defaultdict
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

AQUI = Path(__file__).resolve().parent; RAIZ = AQUI.parents[2]
sys.path.insert(0, str(AQUI.parent)); sys.path.insert(0, str(AQUI))
import craquear as C   # noqa: E402
from sector_formato import _escribir, codificar, decodificar   # noqa: E402
from empaquetar import json_canonico   # noqa: E402


COLITA = 12.0   # el largo de una colita (m): un trazo que pasa de largo un cruce y termina sin llegar a nada


def red_entera(mv, zona_id):
    """la red del craqueo con la ciclovía entera: lo mismo que hace craquear.main hasta armar_red, con la misma zona y las mismas
    tiras (las de los aeropuertos también: cuentan en la cota de los nodos)"""
    Z = C.ZONAS[zona_id]; guia = None
    if any(pt[0] == 'via' for pt in Z['partes']):
        bx = shapely.unary_union([LineString([C.de_latlon(la, lo) for la, lo in pt[3]]).buffer(pt[4] + 500) for pt in Z['partes'] if pt[0] == 'via']).bounds
        guia = C.tiras_de_la_zona(mv, bx, margen=0)
    zona = C.Zona(Z, guia or ()); caja = zona.caja
    relieve = C.Relieve(Path(mv) / 'geo' / 'cache' / 'dem')
    cerca = zona.forma.buffer(120)
    tiras = [t for t in C.tiras_de_la_zona(mv, caja) if t.linea.intersects(cerca)]
    for cual in Z.get('aeropuertos', []):
        from aeropuerto import piezas as piezas_aeropuerto
        extra, _ = piezas_aeropuerto(C.Tira, C.de_latlon, relieve, tiras, cual); tiras += extra
    C.armonizar(tiras)
    nodos, tramos, sueltos = C.armar_red(C.red_de_la_zona(tiras, zona), caja, None, ciclovia_entera=True)
    return zona, nodos, tramos, sueltos


def componentes(ts):
    """los pedazos conectados de una lista de tramos: {nodo: raíz} y la lista de nodos de cada pedazo, en el orden de armar_red"""
    vec = defaultdict(set)
    for tr in ts: vec[tr['desde']].add(tr['hasta']); vec[tr['hasta']].add(tr['desde'])
    comp, grupos = {}, []
    for n0 in vec:
        if n0 in comp: continue
        pila, grupo = [n0], set()
        while pila:
            n = pila.pop()
            if n in grupo: continue
            grupo.add(n); pila.extend(vec[n])
        for n in grupo: comp[n] = n0
        grupos.append(grupo)
    return comp, grupos


def relieve_de(sec):
    """la altura del suelo en (x, z), bilineal en el relieve del sector (como el motor, validar.py y al_plano.py)"""
    T = next(iter(sec.values()))['tamano_m']
    def altura(x, z):
        for di, dj in ((0, 0), (-1, 0), (0, -1), (-1, -1)):
            s = sec.get(f'V{int(x // T) + di}_{int(z // T) + dj}')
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
    ap.add_argument('--comprobar', action='store_true', help='solo dice cuántas ciclorrutas faltan (sale con 1 si falta alguna)')
    ap.add_argument('--red', help='un archivo para guardar la red armada (o leerla, si ya está): armarla tarda unos minutos')
    a = ap.parse_args(); carpeta = Path(a.carpeta)
    resumen = json.loads((carpeta / 'resumen.json').read_text(encoding='utf-8')); zona_id = resumen['zona']
    arch = {f.stem: f for f in sorted(carpeta.glob('V*.json'))}
    sec = {k: decodificar(json.loads(f.read_text(encoding='utf-8'))) for k, f in arch.items()}
    nodos_hay = {n['id']: k for k, s in sec.items() for n in s['nodos']}
    alt_hay = {n['id']: n['altura_m'] for s in sec.values() for n in s['nodos']}
    tramos_hay = {t['id']: k for k, s in sec.items() for t in s['tramos']}
    puntas_hay = {t['id']: (t['red'], t['desde'], t['hasta']) for s in sec.values() for t in s['tramos']}
    print(f'{len(sec)} sectores: {len(nodos_hay)} nodos y {len(tramos_hay)} tramos', file=sys.stderr)

    if a.red and Path(a.red).exists():
        zona, nodos, tramos, sueltos = pickle.loads(Path(a.red).read_bytes())
    else:
        zona, nodos, tramos, sueltos = red_entera(a.motor_valle, zona_id)
        if a.red: Path(a.red).write_bytes(pickle.dumps((zona, nodos, tramos, sueltos)))
    red = lambda tr: C.TIPOS[tr['t'].k][0]
    viales = [tr for tr in tramos if red(tr) == 'vial']; cic = [tr for tr in tramos if red(tr) == 'ciclovia']
    comp, grupos = componentes(cic)
    mejor = max(grupos, key=len) if grupos else set()   # el pedazo que guardaba el craqueo (el de más nodos, el primero si empatan)
    for g in grupos:
        if len(g) == len(mejor): mejor = g; break
    viejos = [tr for tr in cic if tr['desde'] in mejor]; nuevos = [tr for tr in cic if tr['desde'] not in mejor]
    # las colitas, medidas en la red armada (la pasada siguiente encuentra las mismas): de menos de COLITA m, con una punta en un cruce
    # de tres tramos o más (de cualquier red) y la otra sin nada más
    llegan = defaultdict(int)
    for tr in tramos: llegan[tr['desde']] += 1; llegan[tr['hasta']] += 1
    colitas = {id(tr) for tr in cic if tr['desde'] != tr['hasta'] and LineString(tr['puntos']).length < COLITA and
               ((llegan[tr['desde']] == 1 and llegan[tr['hasta']] >= 3) or (llegan[tr['hasta']] == 1 and llegan[tr['desde']] >= 3))}

    # 1. la red armada reproduce la de los sectores: los mismos ids y los mismos nodos
    _, id_v = C.ids_de_tramos(viales); _, id_c = C.ids_de_tramos(viejos)
    id_c_quedan = [b for tr, b in zip(viejos, id_c) if id(tr) not in colitas]   # las colitas se quitan (más abajo)
    hay_v = {i for i, k in tramos_hay.items() if i.startswith('v')}; hay_c = {i for i in tramos_hay if i.startswith('c')}
    # (las calles, iguales de ida y de vuelta; de la ciclovía de antes, todos sus tramos están: en una segunda pasada, el juego ya
    # tiene también los nuevos)
    igual_v = len(hay_v & set(id_v)) / max(1, len(hay_v), len(id_v)); igual_c = len(hay_c & set(id_c_quedan)) / max(1, len(id_c_quedan))
    print(f'la red armada otra vez: {len(viales)} tramos de calle ({igual_v:.2%} iguales a los del juego, con su id) y {len(viejos)} de la '
          f'red de ciclorrutas de antes ({igual_c:.2%} están en el juego)', file=sys.stderr)
    if igual_v < 0.995 or igual_c < 0.995:
        raise SystemExit('✗ la red armada no es la de los sectores: ¿cambiaron vias_m.bin o rasante.bin desde el craqueo? Corre craquear.py entero')

    # 2. los tramos de ciclorruta que faltan, con sus ids, y sus nodos. Un tramo ya está si en el juego hay uno con su id y sus mismos
    # nodos (la pasada anterior lo agregó); si el id es de otro tramo (dos puntos medios en el mismo centímetro), lleva otro sufijo
    medios, id_n = C.ids_de_tramos(nuevos); usados = set(tramos_hay); faltan = []
    for tr, m, b in zip(nuevos, medios, id_n):
        if id(tr) in colitas or puntas_hay.get(b) == ('ciclovia', tr['desde'], tr['hasta']): continue
        if b in usados:
            r = 1
            while f'{b.split("_")[0]}_{r}' in usados: r += 1
            b = f'{b.split("_")[0]}_{r}'
        usados.add(b); faltan.append((tr, m, b))
    km = sum(LineString(tr['puntos']).length for tr, _, _ in faltan) / 1000
    piezas = {comp[tr['desde']] for tr, _, _ in faltan}
    nodos_viales = {tr[e] for tr in viales for e in ('desde', 'hasta')}
    sin_calle = [r for r in piezas if not any(n in nodos_viales for g in grupos if r in g for n in g)]
    print(f'las ciclorrutas que faltan: {len(faltan)} tramos, {km:.1f} km en {len(piezas)} pedazos ({len(sin_calle)} sin llegar a una calle)', file=sys.stderr)
    # las colitas que están en el juego (de antes o de la pasada anterior), por sus dos nodos
    por_puntas = {v: i for i, v in puntas_hay.items()}
    sobran = [tr for tr in cic if id(tr) in colitas and ('ciclovia', tr['desde'], tr['hasta']) in por_puntas]
    print(f'las colitas: {len(colitas)} en la red armada ({sum(LineString(tr["puntos"]).length for tr in cic if id(tr) in colitas):.0f} m), '
          f'{len(sobran)} en el juego por quitar', file=sys.stderr)
    # lo que queda a menos de 2 m de la calzada de una ciclorruta nueva (para su soberanía, más abajo)
    objetos = [(k, o) for k, s in sec.items() for o in s['objetos'] if o.get('huella')]
    bufs = [LineString(tr['puntos']).buffer(tr['t'].ancho / 2 + 2.0) for tr, _, _ in faltan]
    cerca = [objetos[i] for i in sorted(set(STRtree(bufs).query([Polygon(o['huella']) for _, o in objetos], predicate='intersects')[0].tolist()))] if bufs else []
    calzadas = STRtree([LineString(tr['puntos']).buffer(tr['t'].ancho / 2 + 0.08) for tr, _, _ in faltan]) if faltan else None
    pisan = [(k, o) for k, o in cerca if len(calzadas.query(Polygon(o['huella']), predicate='intersects'))]
    hitos_pisados = [o for _, o in pisan if o.get('hito')]
    print(f'lo que pisa la calzada de una ciclorruta nueva: {len(pisan)} construcciones ({sum(o.get("altura_fuente") == "relleno" for _, o in pisan)} de relleno, '
          f'{len(hitos_pisados)} hitos: {[o.get("nombre") for o in hitos_pisados][:10]})', file=sys.stderr)
    if a.comprobar:
        print(('✗' if faltan or sobran else '✓'), len(faltan), 'tramos de ciclorruta por agregar y', len(sobran), 'colitas por quitar')
        sys.exit(1 if faltan or sobran else 0)
    if not faltan and not sobran: print('✓ las ciclorrutas ya están enteras y sin colitas'); return

    # la cota de la ciclorruta nueva a nivel (la capa 0): la del relieve final, por donde va. El relieve de la ciudad se interpoló de la
    # rasante de las vías que quedaron en el juego (craquear.Suelo, con tiras0), y estas ciclorrutas no estaban: con la rasante cruda
    # del SRTM, el relieve las tapaba en el 5,4 % de su largo, hasta 7,7 m (ciclorrutas-continuas.mjs). Se muestrea en el eje cada 2 m
    # y se arman sus puntos como con la rasante (craquear.con_alturas: un vértice donde el relieve se aparta más de 15 cm de la recta).
    # Los puentes y los deprimidos (capa ≠ 0) siguen con su rasante
    altura = relieve_de(sec); clave = lambda x, z: (round(x, 2), round(z, 2))
    class Perfil:   # lo que lee con_alturas de una tira: el trazo, y la cota a lo largo de él
        def __init__(self, q):
            self.linea = LineString(q); L = self.linea.length; dv = [0.0]
            for u, v in zip(q, q[1:]): dv.append(dv[-1] + math.dist(u, v))
            self.d = np.unique(np.concatenate([np.arange(0.0, L, 2.0), np.asarray(dv) * (L / max(dv[-1], 1e-9)), [L]]))
            self.z = np.array([altura(*self.linea.interpolate(v).coords[0]) for v in self.d], np.float64)
    a_nivel = [tr for tr, _, _ in faltan if tr['t'].capa == 0]
    for tr in a_nivel:
        q0 = tr['puntos0']; pf = Perfil(q0)
        if not np.isfinite(pf.z).all(): continue   # fuera del relieve (no pasa en el valle): se queda con la rasante
        tr['puntos'], tr['alturas'] = C.con_alturas(pf, q0, clave)
    con_suelo = {tr[e] for tr in a_nivel for e in ('desde', 'hasta')}

    # los nodos: los que ya están, como están; los nuevos, como los arma el craqueo, y si llega una ciclorruta a nivel, a la altura del
    # relieve (la de los puentes, el promedio de las vías que llegan)
    sid = zona.sid; nuevos_nodos = {}; cambian = set()
    for tr, _, _ in faltan:
        for e in ('desde', 'hasta'):
            n = tr[e]
            if n in nodos_hay or n in nuevos_nodos: continue
            v = nodos[n]; x, z = v['posicion']; t = v['tipos']; g = v['grado']; h = altura(x, z) if n in con_suelo else None
            d = {'id': n, 'posicion': [x, z], 'altura_m': round(h, 2) if h is not None else v['altura_m'],
                 'cruce': 'cebra' if 5 in t and len(t) > 1 else ('ninguno' if g <= 2 else 'prioridad')}
            nuevos_nodos[n] = d; k = sid(x, z); sec[k]['nodos'].append(d); cambian.add(k)
    altura_nodo = lambda n: alt_hay[n] if n in alt_hay else nuevos_nodos[n]['altura_m']

    # 3. la soberanía de la ciclorruta: lo que pisa su calzada se recorta (o se quita) y su andén llega hasta la fachada
    antes = {id(o): [list(p) for p in o['huella']] for _, o in cerca}
    quedan = C.soberania([o for _, o in cerca], [tr for tr, _, _ in faltan])
    quedan_ids = {id(o) for o in quedan}; quitados = recortados = 0
    for k, o in cerca:
        if id(o) not in quedan_ids:
            sec[k]['objetos'].remove(o); quitados += 1; cambian.add(k); continue
        if o['huella'] != antes[id(o)]:
            recortados += 1; cambian.add(k)
            # la base en el vértice más bajo, como el craqueo; con zócalo (canchas.py), solo si quedó flotando, como al_plano.py
            hs = [h for h in (altura(x, z) for x, z in o['huella']) if h is not None]
            if hs and (not o.get('zocalo_m') or o['base_m'] - o['zocalo_m'] > min(hs) + 0.5): o['base_m'] = round(min(hs), 2)
    print(f'lo que pisaba una ciclorruta nueva: {recortados} construcciones recortadas y {quitados} quitadas', file=sys.stderr)

    # los tramos, en el sector de su punto medio
    for tr, m, ident in faltan:
        k = sid(m.x, m.y); sec[k]['tramos'].append(C.tramo_json(tr, ident, altura_nodo(tr['desde']), altura_nodo(tr['hasta']))); cambian.add(k)

    # las colitas que están se quitan, con su punta suelta (no llega nada más); el cruce de donde salen se calcula otra vez como en el
    # craqueo, con lo que sigue llegando: si era la única ciclorruta, ya no es un cruce de cebra
    tipos_n = defaultdict(set); grado_n = defaultdict(int)
    for tr in tramos:
        if id(tr) in colitas: continue
        for e in ('desde', 'hasta'): tipos_n[tr[e]].add(tr['t'].k); grado_n[tr[e]] += 1
    nodos_quitados = cruces_cambian = 0
    for tr in sobran:
        ident = por_puntas[('ciclovia', tr['desde'], tr['hasta'])]; k = tramos_hay[ident]
        sec[k]['tramos'] = [t for t in sec[k]['tramos'] if t['id'] != ident]; cambian.add(k)
        for e in ('desde', 'hasta'):
            n = tr[e]; kn = nodos_hay.get(n)
            if kn is None: continue
            if not grado_n[n]:
                sec[kn]['nodos'] = [v for v in sec[kn]['nodos'] if v['id'] != n]; nodos_quitados += 1; cambian.add(kn); continue
            t, g = tipos_n[n], grado_n[n]; cruce = 'cebra' if 5 in t and len(t) > 1 else ('ninguno' if g <= 2 else 'prioridad')
            for v in sec[kn]['nodos']:
                if v['id'] == n and v.get('cruce') != cruce: v['cruce'] = cruce; cruces_cambian += 1; cambian.add(kn)
    if sobran: print(f'las colitas quitadas: {len(sobran)} tramos, {nodos_quitados} puntas sueltas y {cruces_cambian} cruces que cambian', file=sys.stderr)

    # 4. el tope del paquete RCS1, como el craqueo: el relleno más chico sale primero (nunca un hito)
    recortes = {}
    for k in sorted(cambian):
        s = sec[k]
        s['tramos'].sort(key=lambda e: (e['id'], json.dumps(e, sort_keys=True)))   # como el craqueo
        s['nodos'].sort(key=lambda n: tuple(n['posicion']))   # el craqueo los pone en el orden de su posición
        if len(json_canonico(s)) <= C.TOPE_RCS1: continue
        area = lambda o: abs(Polygon(o['huella']).area)
        relleno = lambda o: o.get('altura_fuente') == 'relleno'
        orden = sorted((o for o in s['objetos'] if relleno(o) and o.get('huella')), key=lambda o: (area(o), o['id']))
        quitar = set()
        while orden and len(json_canonico({**s, 'objetos': [o for o in s['objetos'] if o['id'] not in quitar]})) > C.TOPE_RCS1:
            quitar.update(o['id'] for o in orden[:8]); orden = orden[8:]
        s['objetos'] = [o for o in s['objetos'] if o['id'] not in quitar]; recortes[k] = len(quitar)
    if recortes: print(f'el tope del paquete: {sum(recortes.values())} construcciones de relleno menos en {len(recortes)} sectores', file=sys.stderr)

    for k in sorted(cambian): _escribir(arch[k], codificar(sec[k]))

    # 5. las dependencias del índice (los vecinos dueños de los nodos de sus tramos) y el resumen
    dueno = {n['id']: k for k, s in sec.items() for n in s['nodos']}
    deps = {k: sorted({dueno[t[e]] for t in s['tramos'] for e in ('desde', 'hasta')} - {k}) for k, s in sec.items()}
    ind_f = carpeta / 'indice.json'; ind = json.loads(ind_f.read_text(encoding='utf-8')); n_deps = 0
    for e in ind['sectores']:
        if isinstance(e, dict) and e['id'] in deps and e.get('dependencias', []) != deps[e['id']]: e['dependencias'] = deps[e['id']]; n_deps += 1
    ind_f.write_text(json.dumps(ind, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    todos = [t for s in sec.values() for t in s['tramos']]
    resumen.update({'nodos': sum(len(s['nodos']) for s in sec.values()), 'tramos_ciclovia': sum(1 for t in todos if t['red'] == 'ciclovia'),
                    'km_ciclovia': round(sum(LineString(t['puntos']).length for t in todos if t['red'] == 'ciclovia') / 1000, 2)})
    resumen['sueltos_fuera']['ciclovia'] = {**sueltos['ciclovia'], 'nota': f'desde el 12‑dic la ciclovía va entera (ciclorrutas.py): fuera, solo los pedazos de menos de {C.MIN_CICLO:.0f} m'}
    pesos = [arch[k].stat().st_size for k in arch]
    resumen.update({'peso_max_kb': round(max(pesos) / 1024, 1), 'peso_total_kb': round(sum(pesos) / 1024, 1)})
    if recortes: resumen.setdefault('recortes_rcs1', {}).update({k: resumen.get('recortes_rcs1', {}).get(k, 0) + v for k, v in recortes.items()})
    (carpeta / 'resumen.json').write_text(json.dumps(resumen, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'✓ las ciclorrutas enteras: {len(faltan)} tramos y {len(nuevos_nodos)} nodos nuevos ({km:.1f} km) y {len(sobran)} colitas menos, en {len(cambian)} sectores; '
          f'{n_deps} sectores con otras dependencias; la ciclovía del valle mide {resumen["km_ciclovia"]} km')


if __name__ == '__main__':
    main()
