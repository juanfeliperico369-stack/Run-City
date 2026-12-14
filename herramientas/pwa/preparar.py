#!/usr/bin/env python3
"""Construye el manifiesto y la caché exacta del paquete Orbe."""
import hashlib
import json
import shutil
import struct
import sys
import zlib
from pathlib import Path

LIMITE_ARCHIVO = 5_000_000
LIMITE_TOTAL = 30_000_000
LIMITE_CANTIDAD = 1000
# el Valle de Aburrá es grande (cientos de sectores): se guarda en la caché al usarse, no al instalar. Su huella sí entra en la
# versión, así que un valle nuevo trae una caché nueva
BAJO_DEMANDA = ('mundo/valle/',)
AQUI = Path(__file__).resolve().parent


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
            color = (233, 135, 159, 255) if dx*dx + dy*dy < .12 else (23, 56, 47, 255)
            if abs(dy - .32 * dx) < .025 and abs(dx) < .34:
                color = (238, 241, 232, 255)
            filas.extend(color)
    return (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', tamano, tamano, 8, 6, 0, 0, 0))
            + chunk(b'IDAT', zlib.compress(bytes(filas), 9)) + chunk(b'IEND', b''))


def preparar(raiz):
    raiz = raiz.resolve()
    shutil.copyfile(AQUI / 'iniciar.js', raiz / 'pwa-iniciar.js')
    for tamano in (192, 512):
        # el logo de Run City (arte/logo, herramientas/logo/generar.mjs); si no está, el dibujo de respaldo
        hecho = AQUI.parents[1] / 'arte' / 'logo' / f'icono-{tamano}.png'
        (raiz / f'icono-{tamano}.png').write_bytes(hecho.read_bytes() if hecho.exists() else icono(tamano))
    manifiesto = {'name': 'Run City', 'short_name': 'Run City', 'start_url': './juego/', 'scope': './',
                  'lang': 'es-CO', 'display': 'fullscreen', 'background_color': '#17382F', 'theme_color': '#17382F',
                  'icons': [{'src': f'icono-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png'} for n in (192, 512)]}
    (raiz / 'manifest.webmanifest').write_text(json.dumps(manifiesto, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    archivos = [raiz / p for p in ('index.html', 'pwa-iniciar.js', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png')]
    # comun/, contenido/ y mundo/ (la Orbe diseñada) van si el armador los copió: la escena de Claude B los usa.
    for directorio in ('motor', 'juego', 'datos', 'comun', 'contenido', 'mundo'):
        if (raiz / directorio).is_dir():
            archivos.extend(p for p in (raiz / directorio).rglob('*') if p.is_file())
    archivos.sort(key=lambda p: p.relative_to(raiz).as_posix())
    if sum(1 for p in archivos if not p.relative_to(raiz).as_posix().startswith(BAJO_DEMANDA)) > LIMITE_CANTIDAD:
        raise ValueError('Demasiados archivos para la caché sin conexión')
    digest = hashlib.sha256((AQUI / 'sw-plantilla.js').read_bytes())
    total = 0
    rutas = []
    for p in archivos:
        if p.is_symlink() or not p.resolve().is_relative_to(raiz):
            raise ValueError(f'Archivo fuera del paquete: {p}')
        contenido = p.read_bytes()
        if len(contenido) > LIMITE_ARCHIVO:
            raise ValueError(f'Archivo demasiado grande: {p}')
        ruta = p.relative_to(raiz).as_posix()
        digest.update(ruta.encode('utf-8') + b'\0' + hashlib.sha256(contenido).digest())
        if ruta.startswith(BAJO_DEMANDA): continue
        total += len(contenido)
        rutas.append(ruta)
    if total > LIMITE_TOTAL:
        raise ValueError('Paquete demasiado grande para la caché sin conexión')
    version = digest.hexdigest()[:20]
    sw = (AQUI / 'sw-plantilla.js').read_text(encoding='utf-8')
    sw = (sw.replace('__VERSION__', json.dumps(version)).replace('__ARCHIVOS__', json.dumps(rutas, ensure_ascii=True))
          .replace('__BAJO_DEMANDA__', json.dumps(list(BAJO_DEMANDA))))
    (raiz / 'sw.js').write_text(sw, encoding='utf-8')
    print(f'PWA: {len(rutas)} archivos, {total} bytes, versión {version}')


if __name__ == '__main__':
    preparar(Path(sys.argv[1]))
