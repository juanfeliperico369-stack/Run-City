#!/usr/bin/env python3
"""Run City · F3 · la prueba del valle craqueado (plan § 13), sobre los sectores que deja craquear.py.

1. El validador de los sectores de Orbe (mundo/tuberia/orbe.py): el formato, los ids, los nodos dentro de su sector, los
   extremos de cada tramo en sus nodos, la pendiente igual a las alturas, la red continua y los cruces a nivel con nodo.
2. Las reglas del craqueo:
   - ningún edificio sobre la calzada de una vía de la capa 0, ni sobre el río;
   - nada flotando: la base de cada edificio está en el punto más bajo del relieve bajo su huella;
   - las costuras del relieve entre sectores vecinos, iguales;
   - cada sector pesa 200 KB o menos;
   - el norte en +z y el oriente en +x (la Catedral queda al norte de Parque Berrío y el Teatro de La Playa, al oriente);
   - los hitos de la ficha del Centro, con su huella real (menos la plaza).
Uso: python3 -B mundo/tuberia/valle/validar.py [mundo/valle/ciudad]
"""
import glob, json, math, os, sys
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, Polygon
from shapely.strtree import STRtree

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent))
from orbe import validar   # noqa: E402

carpeta = Path(sys.argv[1] if len(sys.argv) > 1 else AQUI.parent.parent / 'valle' / 'ciudad')
rutas = sorted(p for p in carpeta.glob('V*.json'))
fallas = []
def ok(c, m):
    if not c: fallas.append(m)

ok(len(rutas) > 0, 'no hay sectores')
errores = validar(rutas)
ok(not errores, 'el validador de sectores: ' + '; '.join(errores[:8]))

S = {p.stem: json.loads(p.read_text(encoding='utf-8')) for p in rutas}
pesos = {k: p.stat().st_size for k, p in zip(S, rutas)}
ok(max(pesos.values()) <= 200_000, f'un sector pasa de 200 KB: {max(pesos, key=pesos.get)} ({max(pesos.values())} B)')

# el relieve de cada sector, para preguntar la altura en un punto (bilineal, como el motor)
def altura(x, z):
    for s in S.values():
        ox, oz = s['origen']; T = s['tamano_m']
        if ox <= x <= ox + T and oz <= z <= oz + T:
            r = s['relieve']; n, m = r['nx'], r['nz']; u = (x - ox) / T * (n - 1); v = (z - oz) / T * (m - 1)
            i, j = min(int(u), n - 2), min(int(v), m - 2); fu, fv = u - i, v - j; A = r['alturas_m']
            return A[j * n + i] * (1 - fu) * (1 - fv) + A[j * n + i + 1] * fu * (1 - fv) + A[(j + 1) * n + i] * (1 - fu) * fv + A[(j + 1) * n + i + 1] * fu * fv
    return None

# las costuras: el borde oriental de un sector es el occidental del vecino (y el norte, el sur del de arriba)
costuras = 0
for s in S.values():
    ox, oz = s['origen']; T = s['tamano_m']; r = s['relieve']; n = r['nx']; A = r['alturas_m']
    este = S.get(f'V{int((ox + T) // T)}_{int(oz // T)}'); norte = S.get(f'V{int(ox // T)}_{int((oz + T) // T)}')
    if este:
        B = este['relieve']['alturas_m']; ok(all(abs(A[j * n + n - 1] - B[j * n]) < 1e-6 for j in range(r['nz'])), f'costura {s["id"]} / {este["id"]}'); costuras += 1
    if norte:
        B = norte['relieve']['alturas_m']; ok(all(abs(A[(r['nz'] - 1) * n + i] - B[i]) < 1e-6 for i in range(n)), f'costura {s["id"]} / {norte["id"]}'); costuras += 1

# ningún edificio sobre la calzada (capa 0) ni sobre el río
calzadas, rio = [], []
for s in S.values():
    for t in s['tramos']:
        if t['nivel'] == 0 and t['red'] == 'vial' and t.get('tipo') != 'peatonal':
            calzadas.append(LineString(t['puntos']).buffer(max(0.5, t.get('calzada_m', t['ancho_m']) / 2 - 0.25), cap_style='flat'))
    for w in s['agua']: rio.append(LineString([p[:2] for p in w['puntos']]).buffer(10))
arbol = STRtree(calzadas + rio); edificios = 0; sobre_via = []; flotan = []
for s in S.values():
    for o in s['objetos']:
        edificios += 1; pol = Polygon(o['huella']).buffer(-0.3)
        if pol.is_empty: continue
        for i in arbol.query(pol, predicate='intersects'):
            if (calzadas + rio)[i].intersection(pol).area > 1.0: sobre_via.append(o['id']); break
        hs = [altura(x, z) for x, z in o['huella']]; hs = [h for h in hs if h is not None]
        if hs and o['base_m'] > min(hs) + 0.5: flotan.append((o['id'], round(o['base_m'] - min(hs), 2)))
ok(not sobre_via, f'{len(sobre_via)} edificios sobre una calzada o el río: {sobre_via[:5]}')
ok(not flotan, f'{len(flotan)} edificios flotando: {flotan[:5]}')

# el norte y el oriente, con los hitos de la ficha
hitos = {h['id']: h for s in S.values() for h in s['hitos']}
if hitos:
    pb, cat, tea = hitos.get('parque_berrio'), hitos.get('catedral_bolivar'), hitos.get('teatro_playa')
    ok(pb and cat and cat['posicion'][1] > pb['posicion'][1] + 300, 'el norte en +z: la Catedral del Parque Bolívar queda al norte de Parque Berrío')
    ok(pb and tea and tea['posicion'][0] > pb['posicion'][0] + 700, 'el oriente en +x: el Teatro de La Playa queda al oriente de Parque Berrío')
    sin = [k for k, h in hitos.items() if h['tipo'] == 'edificio' and 'huella' not in h]
    ok(not sin, f'hitos sin huella: {sin}')

if fallas:
    print('✗ el valle craqueado:\n  ' + '\n  '.join(fallas)); sys.exit(1)
print(f'✓ el valle craqueado: {len(S)} sectores (el más pesado, {max(pesos.values()) // 1024} KB), {costuras} costuras iguales, '
      f'{edificios} edificios fuera de las calzadas y del río y apoyados en el suelo, la red continua y con nodo en cada cruce, '
      f'el norte en +z y {len(hitos)} hitos de la ficha')
