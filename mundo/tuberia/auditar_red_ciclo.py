#!/usr/bin/env python3
"""Audita candidatos de ciclorruta del Motor del Valle, no crea sectores jugables.

Ejemplo (caja aproximada, no límite oficial del Centro):
  python3 mundo/tuberia/auditar_red_ciclo.py --vias ../BicicletasUno/src/data/vias.bin \
    --meta ../BicicletasUno/src/data/valle.json --bbox -75.58 6.24 -75.56 6.26

La caja es oeste sur este norte, en grados. Se reportan líneas completas que la
intersectan; su longitud no está recortada a la caja. Las coordenadas y nombres
vienen de un producto simplificado y cuantizado, no son observaciones OSM directas.
"""
import argparse
import hashlib
import json
import math
import struct
import sys
import zlib
from pathlib import Path

MAX_META = 16 * 1024 * 1024
MAX_COMPRIMIDO = 64 * 1024 * 1024
MAX_RAW = 64 * 1024 * 1024


def leer_archivo(path, limite):
    with open(path, 'rb') as archivo:
        data = archivo.read(limite + 1)
    if len(data) > limite:
        raise ValueError(f'{path}: archivo excede el límite de {limite} bytes')
    return data


def numero(x):
    return type(x) in (int, float) and math.isfinite(x)


def intersecta(a, b, caja):
    """Liang-Barsky: límites cerrados, incluye cruce sin vértices interiores."""
    xmin, ymin, xmax, ymax = caja
    dx, dy = b[0] - a[0], b[1] - a[1]
    inferior, superior = 0.0, 1.0
    for p, q in ((-dx, a[0]-xmin), (dx, xmax-a[0]), (-dy, a[1]-ymin), (dy, ymax-a[1])):
        if p == 0:
            if q < 0:
                return False
        else:
            r = q / p
            if p < 0:
                inferior = max(inferior, r)
            else:
                superior = min(superior, r)
            if inferior > superior:
                return False
    return True


def auditar(vias_path, meta_path, caja):
    if len(caja) != 4 or not all(numero(x) for x in caja):
        raise ValueError('bbox debe contener cuatro números finitos')
    oeste, sur, este, norte = caja
    if not (-180 <= oeste < este <= 180 and -90 <= sur < norte <= 90):
        raise ValueError('bbox inválida: use oeste sur este norte')
    meta_bytes = leer_archivo(meta_path, MAX_META)
    try:
        meta = json.loads(meta_bytes, parse_constant=lambda x: (_ for _ in ()).throw(ValueError('constante JSON inválida')))
    except (UnicodeDecodeError, json.JSONDecodeError) as e:
        raise ValueError(f'metadatos JSON inválidos: {e}') from e
    if not isinstance(meta, dict) or meta.get('v') != 3:
        raise ValueError('se requieren metadatos v3 del Motor del Valle')
    for k in ('tile', 'vq', 'kx', 'ky'):
        if not numero(meta.get(k)) or meta[k] <= 0:
            raise ValueError(f'metadato {k} inválido')
    for k in ('lon0', 'latN'):
        if not numero(meta.get(k)):
            raise ValueError(f'metadato {k} inválido')
    if not (-180 <= meta['lon0'] <= 180 and -90 <= meta['latN'] <= 90):
        raise ValueError('origen geográfico inválido')
    if type(meta.get('viasB')) is not int or not 4 <= meta['viasB'] <= MAX_RAW:
        raise ValueError('metadato viasB inválido')
    if type(meta.get('vias')) is not int or meta['vias'] < 0:
        raise ValueError('metadato vias inválido')
    calles = meta.get('calles')
    if not isinstance(calles, list) or not all(isinstance(n, str) for n in calles):
        raise ValueError('metadato calles inválido')
    src = meta.get('src')
    if not isinstance(src, str) or not src.strip():
        raise ValueError('metadato de procedencia src ausente')
    comprimido = leer_archivo(vias_path, MAX_COMPRIMIDO)
    try:
        dec = zlib.decompressobj(-15)
        raw = dec.decompress(comprimido, meta['viasB'] + 1)
    except zlib.error as e:
        raise ValueError(f'deflate inválido: {e}') from e
    if not dec.eof or dec.unused_data or dec.unconsumed_tail or len(raw) != meta['viasB']:
        raise ValueError('flujo truncado, con datos sobrantes o longitud distinta de viasB')
    n, = struct.unpack_from('<I', raw)
    if n != meta['vias']:
        raise ValueError('número de vías no coincide con metadatos')
    offset = 4
    candidatos = []
    tipos_ciclo = 0
    for indice in range(n):
        if offset + 8 > len(raw):
            raise ValueError(f'cabecera truncada en vía {indice}')
        k, nombre, nomenclatura, _ancho, cantidad = struct.unpack_from('<BHHBH', raw, offset)
        offset += 8
        if cantidad < 2 or offset + 4 * cantidad > len(raw):
            raise ValueError(f'geometría truncada o insuficiente en vía {indice}')
        if nombre > len(calles) or nomenclatura > len(calles):
            raise ValueError(f'nombre fuera del índice en vía {indice}')
        x = y = 0
        metros, geo = [], []
        for _ in range(cantidad):
            dx, dy = struct.unpack_from('<hh', raw, offset); offset += 4
            x += dx; y += dy
            if k == 5:
                mx, my = x * meta['tile'] / meta['vq'], y * meta['tile'] / meta['vq']
                longitud = meta['lon0'] + (x / meta['vq']) / meta['kx']
                latitud = meta['latN'] - (y / meta['vq']) / meta['ky']
                if not all(map(math.isfinite, (mx, my, longitud, latitud))) or not (-180 <= longitud <= 180 and -90 <= latitud <= 90):
                    raise ValueError(f'coordenada inválida en vía {indice}')
                metros.append((mx, my)); geo.append((longitud, latitud))
        if k != 5:
            continue
        tipos_ciclo += 1
        if any(intersecta(a, b, caja) for a, b in zip(geo, geo[1:])):
            longitud = sum(math.hypot(b[0]-a[0], b[1]-a[1]) for a, b in zip(metros, metros[1:]))
            candidatos.append({'indice_local': indice, 'nombre': calles[nombre-1] if nombre else None,
                               'nomenclatura': calles[nomenclatura-1] if nomenclatura else None,
                               'longitud_completa_m_aprox': round(longitud, 3),
                               'coordenadas_lon_lat': [[round(lon, 8), round(lat, 8)] for lon, lat in geo],
                               'ancho_m': None, 'pendiente': None, 'senales': None,
                               'identificadores_osm': None})
    if offset != len(raw):
        raise ValueError('bytes sobrantes después de la última vía')
    return {'tipo': 'auditoria_no_jugable', 'bbox_lon_lat': list(caja),
            'fuente': {'vias_sha256': hashlib.sha256(comprimido).hexdigest(),
                       'meta_sha256': hashlib.sha256(meta_bytes).hexdigest(),
                       'atribucion_declarada_en_meta': src,
                       'licencia': 'Consultar atribución declarada; licencia por tramo no verificada.',
                       'referencia': 'Motor del Valle v3: tipo 5; geometría simplificada y cuantizada'},
            'resumen': {'vias_totales': n, 'vias_tipo_5_totales': tipos_ciclo,
                        'candidatos_que_intersectan_bbox': len(candidatos),
                        'longitud_completa_km_aprox': round(sum(c['longitud_completa_m_aprox'] for c in candidatos)/1000, 3)},
            'limitaciones': ['La caja es un filtro de consulta, no delimita oficialmente el Centro.',
                             'Longitudes y coordenadas son aproximadas; cada línea se incluye completa.',
                             'Sin cotejo OSM ni identificadores originales no se acredita una red real ni su conectividad.',
                             'Anchos, pendientes y señales no se deducen de este archivo; campos desconocidos son null.'],
            'candidatos': candidatos}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--vias', required=True, type=Path)
    parser.add_argument('--meta', required=True, type=Path)
    parser.add_argument('--bbox', required=True, nargs=4, type=float, metavar=('OESTE', 'SUR', 'ESTE', 'NORTE'))
    args = parser.parse_args()
    try:
        resultado = auditar(args.vias, args.meta, args.bbox)
        json.dump(resultado, sys.stdout, ensure_ascii=False, allow_nan=False, indent=2)
        print()
    except (OSError, ValueError, struct.error) as e:
        print(f'Error: {e}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
