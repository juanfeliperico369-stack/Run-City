#!/usr/bin/env python3
"""Run City · la red del GPS del valle en un solo archivo liviano (2‑dic, ruta 2b).

El mapa y el GPS (juego/src/gps.js) necesitan de cada sector solo las vías (para la ruta y el dibujo), los nombres de los hitos, los
parques y el agua. Antes los sacaban bajando los sectores enteros, con sus edificios: con el valle urbano eran 3 064 sectores y
166 MB, y en el celular el mapa se quedaba cargando (la prueba ruta1.mjs lo cazó: el viaje desde el mapa no alcanzaba a responder).
Este archivo trae solo eso, unas 20 veces más liviano: `red-gps.json`, al lado de los sectores, y el índice lo nombra en `red_gps`.
  - las vías de carros, con sus puntos simplificados a 1 m y al decímetro, su nivel, su ancho y su tipo (la red y los ids como en los
    sectores, para la ruta);
  - los hitos con nombre, los parques (su polígono) y el agua (el río por trozos, con su ancho; las lagunas, con su polígono);
  - (12‑dic, A3 del pedido del autor: el mapa nuevo de Run City) las ciclorrutas, para pintarlas verdes en el mapa grande; los
    verdes grandes (de VERDE_MIN m² o más, simplificados a 3 m: los cerros, los retiros de las quebradas, los parques sin nombre),
    y el tipo de cada hito, para su ícono. Los verdes chicos salen en el radar y en el mapa de cerca, de los sectores cargados.
Sale igual siempre: los sectores se leen en orden y cada lista va en orden por id.
Uso: python3 mundo/tuberia/valle/red_gps.py [carpeta]   (por defecto, mundo/valle/ciudad; craquear.py lo llama al terminar)"""
import json, sys
from pathlib import Path

from shapely.geometry import LineString, Polygon

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from sector_formato import decodificar   # noqa: E402  el formato 2 (2‑dic)

ARCHIVO = 'red-gps.json'
VERDE_MIN = 2000.0   # m²: 3 858 de los 14 294 verdes, 33 de sus 39 km² (0,31 MB); con todos, 0,72 MB por 6 km² más


def armar(carpeta):
    """la red compacta (versión 2): cada vía es [desde, hasta, nivel, ancho, tipo, x0, z0, dx1, dz1, …], con los nodos por su índice
    y los puntos al metro (el primero entero y los demás como diferencias); así cabe en menos de 5 MB, el tope de un archivo del
    paquete sin conexión (herramientas/pwa/preparar.py). gps.js la desarma en los tramos de siempre"""
    carpeta = Path(carpeta); vias, hitos, parques, agua, vistos, nodos, tipos = [], {}, [], [], set(), {}, {}
    ciclos, verdes, vistos_c = [], {}, set()
    nodo = lambda k: nodos.setdefault(k, len(nodos)); tipo = lambda k: tipos.setdefault(k or '', len(tipos))
    def plano(pts):
        q = [(int(round(x)), int(round(z))) for x, z in pts]; out = [q[0][0], q[0][1]]
        for (a, b), (c, d) in zip(q, q[1:]):
            if (c, d) != (a, b): out += [c - a, d - b]
        return out if len(out) >= 4 else out + [0, 0]   # al menos dos puntos: una vía de menos de 1 m sigue uniendo sus nodos
    crudas = []
    for f in sorted(carpeta.glob('V*.json')):
        s = decodificar(json.loads(f.read_text(encoding='utf-8')))
        for t in s.get('tramos', []):
            if t.get('red') != 'vial' or t['id'] in vistos or len(t['puntos']) < 2: continue
            vistos.add(t['id']); crudas.append(t)
        for t in s.get('tramos', []):
            if t.get('red') == 'ciclovia' and t['id'] not in vistos_c and len(t['puntos']) >= 2: vistos_c.add(t['id']); ciclos.append(t)
        for h in s.get('hitos', []):
            # los lugares con nombre de la lista «Lugar» del mapa (sin los verdes ni las canchas con nombre: son 5 693, la mayoría
            # «Cancha» o el colegio de al lado, y la lista dejaría de servir en el celular)
            if h.get('nombre') and h.get('posicion') and h.get('tipo') not in ('verde', 'cancha') and h['id'] not in hitos:
                hitos[h['id']] = [h['id'], h['nombre'], round(h['posicion'][0]), round(h['posicion'][1]), h.get('tipo') or '']
            if h.get('tipo') == 'parque' and h.get('poligono'): parques.append((h['id'], plano(h['poligono'])))
            elif h.get('tipo') == 'verde' and h.get('poligono') and (h.get('area_m2') or 0) >= VERDE_MIN and h['id'] not in verdes:
                g = Polygon(h['poligono']).simplify(3.0)
                if not g.is_empty and g.geom_type == 'Polygon' and len(g.exterior.coords) >= 4: verdes[h['id']] = plano(list(g.exterior.coords)[:-1])
        for a in s.get('agua', []):
            if a.get('tipo') == 'laguna' and a.get('poligono'): agua.append((a['id'], {'poligono': a['poligono']}))
            elif a.get('puntos'): agua.append((a['id'], {'p': plano([p[:2] for p in a['puntos']]), 'a': a.get('ancho_m') or max((p[3] for p in a['puntos'] if len(p) > 3), default=8)}))
    for t in sorted(crudas, key=lambda t: t['id']):
        l = LineString([p[:2] for p in t['puntos']]).simplify(1.0)
        vias.append([nodo(t['desde']), nodo(t['hasta']), t.get('nivel', 0), t.get('ancho_m') or 0, tipo(t.get('tipo')), *plano(l.coords)])
    return {'version': 2, 'nota': 'la red del GPS del valle (mundo/tuberia/valle/red_gps.py): las vías de carros, los hitos con nombre y su tipo, los parques, el agua, las ciclorrutas y los verdes grandes; '
                                  'se rehace con cada craqueo',
            'campos': {'vias': '[desde, hasta, nivel, ancho_m, tipo, x0, z0, dx1, dz1, …]: los nodos por su índice; los puntos al metro, el primero entero y los demás como diferencias',
                       'hitos': '[id, nombre, x, z, tipo]', 'parques': '[x0, z0, dx1, dz1, …]', 'agua': '{p: [x0, z0, dx1, dz1, …], a: ancho} o {poligono}',
                       'ciclo': '[x0, z0, dx1, dz1, …]: cada tramo de ciclorruta, simplificado a 1 m',
                       'verdes': f'[x0, z0, dx1, dz1, …]: los verdes de {VERDE_MIN:.0f} m² o más, simplificados a 3 m'},
            'tipos': list(tipos), 'nodos': len(nodos), 'vias': vias, 'hitos': [hitos[k] for k in sorted(hitos)],
            'parques': [p for _, p in sorted(parques, key=lambda x: x[0])], 'agua': [a for _, a in sorted(agua, key=lambda x: x[0])],
            'ciclo': [plano(LineString([p[:2] for p in t['puntos']]).simplify(1.0).coords) for t in sorted(ciclos, key=lambda t: t['id'])],
            'verdes': [verdes[k] for k in sorted(verdes)]}


def escribir(carpeta):
    """escribe red-gps.json y lo nombra en el índice (el mismo formato compacto de craquear.py)"""
    carpeta = Path(carpeta); red = armar(carpeta)
    (carpeta / ARCHIVO).write_text(json.dumps(red, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    fi = carpeta / 'indice.json'; ind = json.loads(fi.read_text(encoding='utf-8'))
    if ind.get('red_gps') != ARCHIVO:
        ind['red_gps'] = ARCHIVO; fi.write_text(json.dumps(ind, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    return red


if __name__ == '__main__':
    c = sys.argv[1] if len(sys.argv) > 1 else 'mundo/valle/ciudad'; r = escribir(c)
    print(f'✓ {ARCHIVO}: {len(r["vias"])} vías, {len(r["hitos"])} hitos, {len(r["parques"])} parques, {len(r["agua"])} aguas, '
          f'{len(r["ciclo"])} tramos de ciclorruta y {len(r["verdes"])} verdes '
          f'({(Path(c) / ARCHIVO).stat().st_size / 1e6:.1f} MB)')
