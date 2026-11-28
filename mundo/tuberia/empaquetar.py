#!/usr/bin/env python3
"""X-2: empaqueta sectores JSON v1 en RCS1, con respaldo JSON sin pérdidas."""
import argparse
import json
import math
import re
import shutil
import struct
import tempfile
import zlib
from pathlib import Path

from orbe import validar, objeto_json, finito

LIMITE = 200_000
CABECERA = struct.Struct('<4sIII')
MAGIA = b'RCS1'
ID = re.compile(r'[A-Za-z0-9_-]{1,100}\Z')


def leer_json(raw):
    def constante(v):
        raise ValueError(f'constante no permitida: {v}')
    return json.loads(raw.decode('utf-8'), object_pairs_hook=objeto_json,
                      parse_constant=constante)


def json_canonico(s):
    return json.dumps(s, ensure_ascii=False, allow_nan=False, sort_keys=True,
                      separators=(',', ':')).encode('utf-8')


def extensiones(s):
    """Contrato opcional de relieve. No crea ni interpola alturas."""
    if 'relieve' not in s:
        return
    rel = s['relieve']
    if not isinstance(rel, dict):
        raise ValueError('relieve debe ser objeto')
    nx, nz = rel.get('nx'), rel.get('nz')
    if type(nx) is not int or type(nz) is not int or not (2 <= nx <= 129 and 2 <= nz <= 129):
        raise ValueError('dimensiones de relieve inválidas')
    h = rel.get('alturas_m')
    if not isinstance(h, list) or len(h) != nx * nz or not all(finito(v) for v in h):
        raise ValueError('muestras de relieve inválidas')
    if not isinstance(rel.get('fuente'), str) or not rel['fuente'].strip():
        raise ValueError('relieve sin fuente')


def empaquetar(s):
    extensiones(s)
    raw = json_canonico(s)
    if not 1 <= len(raw) <= LIMITE:
        raise ValueError('JSON canónico supera el límite de 200 KB')
    # zlib/gzip RFC 1952: nivel fijo, sin fecha ni nombre de archivo.
    c = zlib.compressobj(9, zlib.DEFLATED, 31)
    payload = c.compress(raw) + c.flush()
    blob = CABECERA.pack(MAGIA, len(raw), len(payload), zlib.crc32(raw)) + payload
    if len(blob) > LIMITE:
        raise ValueError('RCS1 supera el límite de 200 KB; subdividir el sector')
    return blob


def desempaquetar(blob):
    if not CABECERA.size < len(blob) <= LIMITE:
        raise ValueError('tamaño RCS1 inválido')
    magic, n, m, crc = CABECERA.unpack_from(blob)
    if magic != MAGIA or not 1 <= n <= LIMITE or m != len(blob) - CABECERA.size:
        raise ValueError('cabecera RCS1 inválida')
    try:
        d = zlib.decompressobj(31)
        raw = d.decompress(blob[CABECERA.size:], n + 1)
        if len(raw) != n or not d.eof or d.unused_data or d.unconsumed_tail:
            raise ValueError('longitud o flujo gzip inválido')
    except zlib.error as e:
        raise ValueError('gzip inválido') from e
    if zlib.crc32(raw) != crc:
        raise ValueError('CRC inválido')
    s = leer_json(raw)
    if not isinstance(s, dict):
        raise ValueError('sector debe ser objeto')
    extensiones(s)
    return s


def validar_indice(indice, sectores):
    if not isinstance(indice, dict) or indice.get('version') != 1 or not isinstance(indice.get('sectores'), list):
        raise ValueError('índice v1 inválido')
    vistos = set()
    for item in indice['sectores']:
        sid = item.get('id')
        if sid not in sectores or sid in vistos:
            raise ValueError('ID ausente o repetido en índice')
        vistos.add(sid)
        s = sectores[sid]
        tam = s['tamano_m']
        if indice.get('tamano_m') != tam or item.get('x') != s['origen'][0] + tam / 2 or item.get('z') != s['origen'][1] + tam / 2:
            raise ValueError(f'centro o tamaño de índice inválido: {sid}')
        deps = item.get('dependencias')
        if not isinstance(deps, list) or any(not isinstance(d, str) or d not in sectores or d == sid for d in deps) or len(deps) != len(set(deps)):
            raise ValueError(f'dependencias inválidas: {sid}')
    if vistos != set(sectores):
        raise ValueError('índice incompleto')


def exportar(entrada, salida):
    entrada, salida = Path(entrada), Path(salida)
    if salida.exists():
        raise ValueError('la salida ya existe')
    rutas = sorted(p for p in entrada.glob('*.json') if p.name != 'indice.json')
    if not rutas:
        raise ValueError('no hay sectores JSON')
    errores = validar(rutas)
    if errores:
        raise ValueError('geometría rechazada: ' + '; '.join(errores))
    sectores = {}
    for ruta in rutas:
        s = leer_json(ruta.read_bytes())
        sid = s['id']
        if not ID.fullmatch(sid) or sid == 'indice':
            raise ValueError(f'ID no apto para archivo: {sid}')
        sectores[sid] = s
    indice = leer_json((entrada / 'indice.json').read_bytes())
    validar_indice(indice, sectores)
    if not salida.parent.is_dir():
        raise ValueError('el directorio padre de salida no existe')
    tmp = Path(tempfile.mkdtemp(prefix='.rcs1-', dir=salida.parent))
    try:
        nuevo = {**indice, 'formato_binario': 'RCS1', 'sectores': []}
        for item in indice['sectores']:
            sid = item['id']
            s = sectores[sid]
            raw = json_canonico(s)
            blob = empaquetar(s)
            if desempaquetar(blob) != s:
                raise ValueError(f'roundtrip fallido: {sid}')
            (tmp / (sid + '.json')).write_bytes(raw)
            (tmp / (sid + '.rcs')).write_bytes(blob)
            # url conserva la ruta JSON que usa el motor actual.
            nuevo['sectores'].append({**item, 'url': sid + '.json',
                                      'url_binaria': sid + '.rcs',
                                      'bytes_json': len(raw), 'bytes_binarios': len(blob)})
        (tmp / 'indice.json').write_bytes(json_canonico(nuevo) + b'\n')
        if salida.exists():
            raise ValueError('la salida apareció durante la exportación')
        tmp.rename(salida)
        return nuevo
    finally:
        if tmp.exists():
            shutil.rmtree(tmp)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('entrada', type=Path)
    p.add_argument('salida', type=Path)
    args = p.parse_args()
    try:
        indice = exportar(args.entrada, args.salida)
        for s in indice['sectores']:
            print(f"{s['id']}: JSON={s['bytes_json']} B, RCS1={s['bytes_binarios']} B")
        print(f"OK: {len(indice['sectores'])} sectores verificados")
        return 0
    except (OSError, ValueError, KeyError, TypeError, RecursionError) as e:
        print('ERROR:', e)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
