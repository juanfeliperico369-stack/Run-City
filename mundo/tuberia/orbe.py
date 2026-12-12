#!/usr/bin/env python3
"""Valida sectores JSON de Orbe o del valle; no modifica los archivos de entrada."""
import argparse
import json
import math
from pathlib import Path

from sector_formato import decodificar   # los sectores del valle en formato 2 (2‑dic): se desarman antes de validar

LIMITE_BYTES = 200_000
EPS = 1e-8
MAX_MAGNITUD = 1_000_000_000


def finito(v):
    try:
        return not isinstance(v, bool) and isinstance(v, (int, float)) and math.isfinite(v) and abs(v) <= MAX_MAGNITUD
    except OverflowError:
        return False


def punto(valor):
    if not isinstance(valor, list) or len(valor) != 2 or any(not finito(x) for x in valor):
        raise ValueError('se esperaba un punto [x, z] finito')
    return valor


def distancia_punto_segmento(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    if dx == dy == 0:
        return math.dist(p, a)
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
    return math.dist(p, (a[0] + t * dx, a[1] + t * dy))


def orientacion(a, b, c):
    return (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])


def cortan(a, b, c, d):
    o1, o2, o3, o4 = orientacion(a,b,c), orientacion(a,b,d), orientacion(c,d,a), orientacion(c,d,b)
    if ((o1 > EPS and o2 < -EPS) or (o1 < -EPS and o2 > EPS)) and ((o3 > EPS and o4 < -EPS) or (o3 < -EPS and o4 > EPS)):
        return True
    return any(abs(o) <= EPS and distancia_punto_segmento(p, x, y) <= EPS for o, p, x, y in ((o1,c,a,b),(o2,d,a,b),(o3,a,c,d),(o4,b,c,d)))


def dentro(p, pol):
    resultado = False
    for a, b in zip(pol, pol[1:] + pol[:1]):
        if distancia_punto_segmento(p, a, b) <= EPS:
            return True
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]:
            resultado = not resultado
    return resultado


def segmento_poligono(a, b, pol, radio):
    if dentro(a, pol) or dentro(b, pol):
        return True
    for c, d in zip(pol, pol[1:] + pol[:1]):
        if cortan(a,b,c,d) or min(distancia_punto_segmento(c,a,b), distancia_punto_segmento(d,a,b), distancia_punto_segmento(a,c,d), distancia_punto_segmento(b,c,d)) <= radio + EPS:
            return True
    return False


def numero(v, nombre, positivo=False):
    if not finito(v) or (positivo and v <= 0):
        raise ValueError(f'{nombre} debe ser un número finito' + (' positivo' if positivo else ''))
    return v


def identificador(obj):
    v = obj['id']
    if not isinstance(v, str) or not v.strip():
        raise ValueError('id debe ser texto no vacío')
    return v


def objeto_json(pares):
    resultado = {}
    for clave, valor in pares:
        if clave in resultado:
            raise ValueError(f'campo JSON duplicado: {clave}')
        resultado[clave] = valor
    return resultado


def poligono_simple(pol):
    lados = list(zip(pol, pol[1:] + pol[:1]))
    for i, (a, b) in enumerate(lados):
        if math.dist(a, b) <= EPS:
            return False
        for j in range(i + 1, len(lados)):
            c, d = lados[j]
            if j == i + 1 or (i == 0 and j == len(lados) - 1):
                # Dos lados adyacentes no pueden devolverse sobre sí mismos.
                compartido = b if j == i + 1 else a
                otro1 = a if j == i + 1 else b
                otro2 = d if j == i + 1 else c
                if abs(orientacion(otro1, compartido, otro2)) <= EPS and (distancia_punto_segmento(otro1, compartido, otro2) <= EPS or distancia_punto_segmento(otro2, otro1, compartido) <= EPS):
                    return False
            elif cortan(a, b, c, d):
                return False
    return True


PEDAZO_CICLO = 20.0   # (12‑dic) el pedazo de ciclorruta más corto del valle, en metros (craquear.MIN_CICLO)


def validar(rutas, ciclovia_por_pedazos=False):
    """los errores de un mapa de sectores (todos sus archivos juntos). Con ciclovia_por_pedazos (el valle real, 12‑dic) la red de
    ciclorrutas puede ir por pedazos, como en la ciudad (se unen por las calles, y en los parques hay senderos sueltos), si ninguno
    mide menos de PEDAZO_CICLO metros: un retazo así no se alcanza a ver como ciclorruta. La red vial siempre va entera"""
    errores, nodos, tramos, objetos, sectores = [], {}, [], [], set()
    for ruta in rutas:
        try:
            datos = ruta.read_bytes()
            if len(datos) > LIMITE_BYTES:
                raise ValueError(f'excede {LIMITE_BYTES} bytes')
            s = decodificar(json.loads(datos, object_pairs_hook=objeto_json, parse_constant=lambda x: (_ for _ in ()).throw(ValueError(f'número inválido: {x}'))))
            if type(s['version']) is not int or s['version'] != 1 or s['unidad'] != 'm':
                raise ValueError('se requiere versión 1 y unidad m')
            sid = identificador(s)
            if sid in sectores:
                raise ValueError(f'sector duplicado {sid}')
            nodos_locales, tramos_locales, objetos_locales = {}, [], []
            tam = numero(s['tamano_m'], 'tamano_m')
            if not 250 <= tam <= 500:
                raise ValueError('tamano_m debe estar entre 250 y 500')
            origen = punto(s['origen'])
            if any(not isinstance(s[k], list) for k in ('nodos', 'tramos', 'objetos')):
                raise ValueError('nodos, tramos y objetos deben ser listas')
            for n in s['nodos']:
                nid = identificador(n)
                if nid in nodos or nid in nodos_locales:
                    raise ValueError(f'nodo duplicado {nid}')
                pos = punto(n['posicion'])
                numero(n['altura_m'], 'altura_m')
                if not (origen[0] <= pos[0] < origen[0] + tam and origen[1] <= pos[1] < origen[1] + tam):
                    raise ValueError(f'nodo {nid} fuera de su sector')
                if n['cruce'] not in ('ninguno', 'semaforo', 'cebra', 'prioridad'):
                    raise ValueError(f'cruce inválido en {nid}')
                nodos_locales[nid] = n
            for t in s['tramos']:
                identificador(t)
                if any(not isinstance(t[k], str) or not t[k].strip() for k in ('desde', 'hasta')):
                    raise ValueError('desde y hasta deben ser identificadores de nodo')
                if t['red'] not in ('vial', 'ciclovia'):
                    raise ValueError('red debe ser vial o ciclovia')
                numero(t['ancho_m'], 'ancho_m', True)
                numero(t['pendiente'], 'pendiente')
                # Metadatos opcionales: nunca crean una red paralela ni omiten
                # las comprobaciones de continuidad, cruces y huellas.
                if 'atajo' in t:
                    atajo = t['atajo']
                    if not isinstance(atajo, dict) or set(atajo) != {'tipo', 'recompensa'}:
                        raise ValueError(f'{t["id"]}: atajo requiere tipo y recompensa')
                    if atajo['tipo'] not in ('pasillo', 'plaza', 'rampa'):
                        raise ValueError(f'{t["id"]}: tipo de atajo inválido')
                    recompensa = numero(atajo['recompensa'], 'atajo.recompensa')
                    if not 1 <= recompensa <= 3:
                        raise ValueError(f'{t["id"]}: atajo.recompensa fuera de [1, 3]')
                if not isinstance(t['nivel'], int) or isinstance(t['nivel'], bool):
                    raise ValueError('nivel debe ser entero')
                if not isinstance(t['puntos'], list) or len(t['puntos']) < 2:
                    raise ValueError('un tramo requiere al menos dos puntos')
                for p in t['puntos']:
                    punto(p)
                if any(math.dist(a,b) <= EPS for a,b in zip(t['puntos'],t['puntos'][1:])):
                    raise ValueError('tramo con segmento de longitud cero')
                lados = list(zip(t['puntos'], t['puntos'][1:]))
                for i, (a, b) in enumerate(lados):
                    for j in range(i + 1, len(lados)):
                        c, d = lados[j]
                        if j == i + 1:
                            if abs(orientacion(a, b, d)) <= EPS and (distancia_punto_segmento(a, c, d) <= EPS or distancia_punto_segmento(d, a, b) <= EPS):
                                raise ValueError(f'{t["id"]}: tramo se devuelve sobre sí mismo')
                        elif cortan(a, b, c, d):
                            raise ValueError(f'{t["id"]}: tramo autointersectado; partir en nodos')
                tramos_locales.append(t)
            for o in s['objetos']:
                identificador(o)
                pol = o['huella']
                if not isinstance(pol, list) or len(pol) < 3:
                    raise ValueError('huella requiere al menos tres vértices')
                for p in pol:
                    punto(p)
                if abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(pol,pol[1:]+pol[:1]))) <= EPS:
                    raise ValueError('huella sin área')
                if not poligono_simple(pol):
                    raise ValueError('huella autointersectada o con lados degenerados')
                objetos_locales.append(o)
            sectores.add(sid)
            nodos.update(nodos_locales)
            tramos.extend(tramos_locales)
            objetos.extend(objetos_locales)
        except (OSError, ValueError, KeyError, TypeError, json.JSONDecodeError) as e:
            errores.append(f'{ruta}: {e}')
    for nombre, elementos in (('tramo', tramos), ('objeto', objetos)):
        ids = set()
        for e in elementos:
            if e['id'] in ids:
                errores.append(f'{nombre} duplicado: {e["id"]}')
            ids.add(e['id'])
    por_red = {'vial': [], 'ciclovia': []}
    for t in tramos:
        try:
            a, b = nodos[t['desde']], nodos[t['hasta']]
            if t['desde'] == t['hasta'] or math.dist(t['puntos'][0], a['posicion']) > EPS or math.dist(t['puntos'][-1], b['posicion']) > EPS:
                errores.append(f'{t["id"]}: extremos no coinciden con sus nodos')
            longitud = sum(math.dist(x, y) for x, y in zip(t['puntos'], t['puntos'][1:]))
            if abs((b['altura_m'] - a['altura_m']) / longitud - t['pendiente']) > 0.001:
                errores.append(f'{t["id"]}: pendiente no coincide con alturas y longitud')
            # opcional (8‑dic): la cota de cada punto (la rasante del valle); las puntas son las de los nodos
            if 'alturas' in t:
                h = t['alturas']
                if not isinstance(h, list) or len(h) != len(t['puntos']) or any(not isinstance(v, (int, float)) or isinstance(v, bool) or not math.isfinite(v) for v in h):
                    errores.append(f'{t["id"]}: alturas debe tener un número por punto')
                elif abs(h[0] - a['altura_m']) > 0.011 or abs(h[-1] - b['altura_m']) > 0.011:
                    errores.append(f'{t["id"]}: alturas no empieza y termina en la altura de sus nodos')
            por_red[t['red']].append(t)
        except (KeyError, TypeError):
            errores.append(f'{t["id"]}: nodo de extremo inexistente')
    for red, ts in por_red.items():
        if not ts:
            errores.append(f'red {red} vacía')
            continue
        vecinos = {}
        for t in ts:
            vecinos.setdefault(t['desde'], set()).add(t['hasta'])
            vecinos.setdefault(t['hasta'], set()).add(t['desde'])
        visitados, pendientes = set(), [next(iter(vecinos))]
        while pendientes:
            n = pendientes.pop()
            if n not in visitados:
                visitados.add(n)
                pendientes.extend(vecinos.get(n, ()))
        if len(visitados) != len(vecinos):
            if red == 'ciclovia' and ciclovia_por_pedazos:
                raiz, largo = {}, {}
                for n0 in vecinos:
                    if n0 in raiz: continue
                    pila = [n0]
                    while pila:
                        n = pila.pop()
                        if n not in raiz: raiz[n] = n0; pila.extend(vecinos.get(n, ()))
                for t in ts: largo[raiz[t['desde']]] = largo.get(raiz[t['desde']], 0) + sum(math.dist(x, y) for x, y in zip(t['puntos'], t['puntos'][1:]))
                cortos = sum(1 for v in largo.values() if v < PEDAZO_CICLO)
                if cortos: errores.append(f'red ciclovia: {cortos} pedazos de menos de {PEDAZO_CICLO:g} m')
            else:
                errores.append(f'red {red} discontinua: {len(vecinos)-len(visitados)} nodos aislados del componente principal')
    # Cruces a nivel entre tramos no paralelos deben compartir un nodo extremo.
    # (las cajas de los tramos descartan rápido los pares que no se pueden tocar: lo exigido es lo mismo, y con miles de
    # tramos, como en el valle, la revisión pasa de horas a segundos)
    cajas = [(min(p[0] for p in t['puntos']) - EPS, min(p[1] for p in t['puntos']) - EPS, max(p[0] for p in t['puntos']) + EPS, max(p[1] for p in t['puntos']) + EPS) for t in tramos]
    lejos = lambda a, b, m=0: a[2] + m < b[0] or b[2] + m < a[0] or a[3] + m < b[1] or b[3] + m < a[1]
    # y una rejilla de 50 m con esas cajas: solo se comparan los pares que comparten una celda (los demás no se pueden tocar). Es
    # la misma revisión, en el mismo orden (para cada tramo, los siguientes de menor a mayor); con el valle urbano (más de 50 000
    # tramos), recorrer todos los pares en Python era casi toda la media hora de validar.py
    CEL_T = 50.0; rej_t = {}
    celdas_t = lambda b: [(ci, cj) for ci in range(int(b[0] // CEL_T), int(b[2] // CEL_T) + 1) for cj in range(int(b[1] // CEL_T), int(b[3] // CEL_T) + 1)]
    for k, b in enumerate(cajas):
        for c in celdas_t(b): rej_t.setdefault(c, []).append(k)
    for i, t in enumerate(tramos):
        cand = set()
        for c in celdas_t(cajas[i]): cand.update(rej_t[c])
        for k in sorted(k for k in cand if k > i):
            u = tramos[k]
            if t['nivel'] != u['nivel'] or lejos(cajas[i], cajas[k]):
                continue
            for a, b in zip(t['puntos'], t['puntos'][1:]):
                for c, d in zip(u['puntos'], u['puntos'][1:]):
                    if not cortan(a, b, c, d):
                        continue
                    paralelo = abs(orientacion([0, 0], [b[0]-a[0], b[1]-a[1]], [d[0]-c[0], d[1]-c[1]])) <= EPS
                    if paralelo:
                        # Las dos redes distintas pueden compartir la misma calzada. En
                        # la misma red una superposición genera rutas ambiguas.
                        eje = 0 if abs(b[0]-a[0]) >= abs(b[1]-a[1]) else 1
                        solape = min(max(a[eje],b[eje]),max(c[eje],d[eje])) - max(min(a[eje],b[eje]),min(c[eje],d[eje]))
                        if solape > EPS:
                            if t['red'] == u['red']:
                                errores.append(f'{t["id"]} y {u["id"]}: tramos de la misma red superpuestos')
                            continue
                    if cortan(a, b, c, d):
                        comunes = {t.get('desde'), t.get('hasta')} & {u.get('desde'), u.get('hasta')}
                        comunes.discard(None)
                        validos = [n for n in comunes if n in nodos and distancia_punto_segmento(nodos[n]['posicion'], a, b) <= EPS and distancia_punto_segmento(nodos[n]['posicion'], c, d) <= EPS]
                        if not validos:
                            errores.append(f'{t["id"]} y {u["id"]}: cruce sin nodo compartido')
                        elif t['red'] != u['red'] and all(nodos[n]['cruce'] == 'ninguno' for n in validos):
                            errores.append(f'{t["id"]} y {u["id"]}: cruce sin señalización')
    cajas_o = [(min(p[0] for p in o['huella']), min(p[1] for p in o['huella']), max(p[0] for p in o['huella']), max(p[1] for p in o['huella'])) for o in objetos]
    # los edificios cerca de cada tramo, con una rejilla de 50 m (la misma revisión exacta, en el mismo orden; con decenas de miles de
    # edificios, como en el valle por tandas, comparar todos contra todos tardaba más de diez minutos)
    CEL = 50.0; rej = {}
    for k, b in enumerate(cajas_o):
        for ci in range(int(b[0] // CEL), int(b[2] // CEL) + 1):
            for cj in range(int(b[1] // CEL), int(b[3] // CEL) + 1): rej.setdefault((ci, cj), []).append(k)
    for i, t in enumerate(tramos):
        m = t['ancho_m'] / 2 + EPS; b = cajas[i]; cand = set()
        for ci in range(int((b[0] - m) // CEL), int((b[2] + m) // CEL) + 1):
            for cj in range(int((b[1] - m) // CEL), int((b[3] + m) // CEL) + 1): cand.update(rej.get((ci, cj), ()))
        for k in sorted(cand):
            o = objetos[k]
            if lejos(cajas[i], cajas_o[k], m):
                continue
            if any(segmento_poligono(a,b,o['huella'],t['ancho_m']/2) for a,b in zip(t['puntos'],t['puntos'][1:])):
                errores.append(f'{o["id"]} invade {t["id"]}')
    return errores


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('sectores', nargs='+', type=Path, help='archivos JSON de todos los sectores del mapa')
    args = parser.parse_args()
    errores = validar(args.sectores)
    if errores:
        for error in errores:
            print('ERROR:', error)
        return 1
    print(f'Validación correcta: {len(args.sectores)} sectores')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
