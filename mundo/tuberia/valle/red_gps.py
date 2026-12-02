#!/usr/bin/env python3
"""Run City · la red del GPS del valle en un solo archivo liviano (2‑dic, ruta 2b).

El mapa y el GPS (juego/src/gps.js) necesitan de cada sector solo las vías (para la ruta y el dibujo), los nombres de los hitos, los
parques y el agua. Antes los sacaban bajando los sectores enteros, con sus edificios: con el valle urbano eran 3 064 sectores y
166 MB, y en el celular el mapa se quedaba cargando (la prueba ruta1.mjs lo cazó: el viaje desde el mapa no alcanzaba a responder).
Este archivo trae solo eso, unas 20 veces más liviano: `red-gps.json`, al lado de los sectores, y el índice lo nombra en `red_gps`.
  - las vías de carros, con sus puntos simplificados a 1 m y al decímetro, su nivel, su ancho y su tipo (la red y los ids como en los
    sectores, para la ruta);
  - los hitos con nombre, los parques (su polígono) y el agua (el río por trozos, con su ancho; las lagunas, con su polígono).
Sale igual siempre: los sectores se leen en orden y cada lista va en orden por id.
Uso: python3 mundo/tuberia/valle/red_gps.py [carpeta]   (por defecto, mundo/valle/ciudad; craquear.py lo llama al terminar)"""
import json, sys
from pathlib import Path

from shapely.geometry import LineString

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from sector_formato import decodificar   # noqa: E402  el formato 2 (2‑dic)

ARCHIVO = 'red-gps.json'


def armar(carpeta):
    """la red compacta (versión 2): cada vía es [desde, hasta, nivel, ancho, tipo, x0, z0, dx1, dz1, …], con los nodos por su índice
    y los puntos al metro (el primero entero y los demás como diferencias); así cabe en menos de 5 MB, el tope de un archivo del
    paquete sin conexión (herramientas/pwa/preparar.py). gps.js la desarma en los tramos de siempre"""
    carpeta = Path(carpeta); vias, hitos, parques, agua, vistos, nodos, tipos = [], {}, [], [], set(), {}, {}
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
        for h in s.get('hitos', []):
            if h.get('nombre') and h.get('posicion') and h['id'] not in hitos: hitos[h['id']] = [h['id'], h['nombre'], round(h['posicion'][0]), round(h['posicion'][1])]
            if h.get('tipo') == 'parque' and h.get('poligono'): parques.append((h['id'], plano(h['poligono'])))
        for a in s.get('agua', []):
            if a.get('tipo') == 'laguna' and a.get('poligono'): agua.append((a['id'], {'poligono': a['poligono']}))
            elif a.get('puntos'): agua.append((a['id'], {'p': plano([p[:2] for p in a['puntos']]), 'a': a.get('ancho_m') or max((p[3] for p in a['puntos'] if len(p) > 3), default=8)}))
    for t in sorted(crudas, key=lambda t: t['id']):
        l = LineString([p[:2] for p in t['puntos']]).simplify(1.0)
        vias.append([nodo(t['desde']), nodo(t['hasta']), t.get('nivel', 0), t.get('ancho_m') or 0, tipo(t.get('tipo')), *plano(l.coords)])
    return {'version': 2, 'nota': 'la red del GPS del valle (mundo/tuberia/valle/red_gps.py): las vías de carros, los hitos con nombre, los parques y el agua; '
                                  'se rehace con cada craqueo',
            'campos': {'vias': '[desde, hasta, nivel, ancho_m, tipo, x0, z0, dx1, dz1, …]: los nodos por su índice; los puntos al metro, el primero entero y los demás como diferencias',
                       'hitos': '[id, nombre, x, z]', 'parques': '[x0, z0, dx1, dz1, …]', 'agua': '{p: [x0, z0, dx1, dz1, …], a: ancho} o {poligono}'},
            'tipos': list(tipos), 'nodos': len(nodos), 'vias': vias, 'hitos': [hitos[k] for k in sorted(hitos)],
            'parques': [p for _, p in sorted(parques, key=lambda x: x[0])], 'agua': [a for _, a in sorted(agua, key=lambda x: x[0])]}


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
    print(f'✓ {ARCHIVO}: {len(r["vias"])} vías, {len(r["hitos"])} hitos, {len(r["parques"])} parques y {len(r["agua"])} aguas '
          f'({(Path(c) / ARCHIVO).stat().st_size / 1e6:.1f} MB)')
