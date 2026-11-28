#!/usr/bin/env python3
"""Genera iconos provisionales de Orbe para el manifiesto web."""
import struct
import sys
import zlib
from pathlib import Path


def icono(tamano):
    def chunk(tipo, datos):
        cuerpo = tipo + datos
        return struct.pack('>I', len(datos)) + cuerpo + struct.pack('>I', zlib.crc32(cuerpo) & 0xffffffff)
    filas = bytearray()
    for y in range(tamano):
        filas.append(0)
        for x in range(tamano):
            # Sol y caminos estilizados, sin letras ni marcas.
            dx, dy = (x / tamano - .5), (y / tamano - .5)
            color = (218, 176, 91, 255) if dx*dx + dy*dy < .12 else (16, 43, 59, 255)
            if abs(dy - .32 * dx) < .025 and abs(dx) < .34:
                color = (235, 229, 201, 255)
            filas.extend(color)
    return (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', tamano, tamano, 8, 6, 0, 0, 0))
            + chunk(b'IDAT', zlib.compress(bytes(filas), 9)) + chunk(b'IEND', b''))


def preparar(raiz):
    raiz = raiz.resolve()
    for tamano in (192, 512):
        (raiz / f'icono-{tamano}.png').write_bytes(icono(tamano))


if __name__ == '__main__':
    preparar(Path(sys.argv[1]))
