#!/usr/bin/env python3
"""Run City · la base del mapa grande, al estilo del mapa de EnCicla (pedido del autor del 13‑dic‑2026: «el de EnCicla o el del
Metro sí son buenos mapas, así que recrea lo igual y mejor»).

El mapa de EnCicla (BicicletasUno, src/js/20-map.js · buildMini) es un plano oscuro hecho de casillas de 10 m:
  - el monte en verde oscuro (#24502c) y el pasto en verde (#4f8f45), con el relieve sombreado desde el noroeste;
  - la ciudad en ladrillo (#8a4a30) y pizarra (#56657c), con las calles oscuras (#2b3240, #384257, #14141c) entre las manzanas;
  - el agua en azul (#3d8cb0).
Encima, el juego dibuja las vías principales claras y amarillas, el río, las líneas del Transporte Público, la ruta rosada y los
nombres. Este archivo hace lo de abajo, la base, como una imagen por mundo, y lo de encima lo hace juego/src/gps.js con vectores.
Lo que mejora frente a EnCicla:
  - el relieve sale de un modelo de 19 m (SRTM de la NASA, en los mosaicos z13 de AWS Terrain Tiles), con la luz de Lambert desde el
    noroeste, y el verde cambia con la altura y la pendiente: el pasto abajo y el monte oscuro arriba;
  - la ciudad sale de las huellas reales de los edificios (más de medio millón en el valle), con el ladrillo de las casas, el
    ladrillo y concreto de los edificios medianos y la pizarra de las torres, y las calles a su ancho;
  - cada píxel mezcla lo que cae en sus 16 subpíxeles (4 × 4): sin escalones;
  - los bordes se desvanecen hacia el azul de la noche del mapa (la imagen lleva canal alfa).

Sale `mapa-base.webp` al lado de los sectores, y el índice lo nombra en `mapa_base`: la imagen, su marco (x0, z1 al norte, los
metros por píxel, el ancho y el alto) y los municipios con su nombre y su punto, para los rótulos en mayúsculas de lejos.

Uso:
  python3 -I mundo/tuberia/mapa_base.py --mundo valle --cache DIR
Los mosaicos del relieve se bajan a DIR, fuera del repositorio, la primera vez. La misma corrida da los mismos bytes.
Datos: relieve SRTM (NASA) en AWS Terrain Tiles; vías, edificios, parques y agua de © colaboradores de OpenStreetMap (ODbL), vía
Overture Maps Foundation, y el relleno de valle/rellenar.py."""
import argparse, json, math, os, subprocess, sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / 'mundo' / 'tuberia'))
import sector_formato   # noqa: E402

ARCHIVO = 'mapa-base.webp'
SUB = 4            # subpíxeles por lado: cada píxel mezcla 4 × 4
TESELA = 512       # se pinta por teselas de 512 × 512 píxeles (2 048 × 2 048 subpíxeles)
Z_RELIEVE = 13     # los mosaicos de AWS Terrain Tiles: z13 son unos 19 m por píxel a 6° de latitud

MUNDOS = {
    'valle': {'carpeta': 'mundo/valle/ciudad', 'margen': 4000, 'm_px': 20, 'relieve': 'srtm',
              # los municipios del valle, del mapa de EnCicla (78-ciudad-viva.js · MUNIS), en grados
              'municipios': [['Medellín', 6.2476, -75.5709], ['Bello', 6.3373, -75.5579], ['Itagüí', 6.1719, -75.6114],
                             ['Envigado', 6.1715, -75.5860], ['Sabaneta', 6.1515, -75.6164], ['La Estrella', 6.1577, -75.6434],
                             ['Caldas', 6.0911, -75.6357], ['Copacabana', 6.3463, -75.5089], ['Girardota', 6.3772, -75.4461],
                             ['Barbosa', 6.4390, -75.3320]],
              # de cerca, la ciudad nítida: teselas de 512 píxeles de 5 m (2,56 km) donde hay 30 edificios o más
              'detalle': {'m_px': 5, 'tesela': 512, 'minimo': 30, 'sub': 4, 'calidad': 78}},
    # la isla de Orbe II (la de la web y el APK), la Orbe de antes y Guatapé, con su mar y su embalse
    # (la costa del índice del valle es el contorno de lo craqueado, no el mar: solo las islas llevan 'mar')
    'orbe-ii': {'carpeta': 'mundo/orbe/expansion-v2/ciudad', 'margen': 1200, 'm_px': 5, 'relieve': 'sectores', 'exagera': 3.0,
                'campo': (4, 40), 'peso_alto': 0.45, 'suave_m': 80, 'borde': 600, 'mar': True,
                'generador': 'mundo/orbe/expansion-v2/generar.mjs'},
    'orbe': {'carpeta': 'mundo/orbe/ciudad', 'margen': 800, 'm_px': 4, 'relieve': 'sectores', 'exagera': 3.0,
             'campo': (4, 40), 'peso_alto': 0.45, 'suave_m': 80, 'borde': 450, 'mar': True,
             'generador': 'mundo/orbe/diseno/generar.mjs'},
    'guatape': {'carpeta': 'mundo/guatape/ciudad', 'margen': 1000, 'm_px': 8, 'relieve': 'srtm', 'exagera': 1.3,
                'campo': (1890, 300), 'borde': 600},
}

# la paleta de EnCicla (MINI_COL) y lo que se le suma
COLOR = {
    'monte': (0x2e, 0x63, 0x37), 'pasto': (0x4f, 0x8f, 0x45), 'urbano': (0x7e, 0x47, 0x33),
    'verde': (0x4f, 0x8f, 0x45), 'agua': (0x3d, 0x8c, 0xb0),
    'local': (0x2b, 0x32, 0x40), 'peatonal': (0x7d, 0x86, 0x96), 'avenida': (0x38, 0x42, 0x57), 'carretera': (0x14, 0x14, 0x1c),
    'pista': (0x3a, 0x40, 0x4a),
    'casa': (0x8a, 0x4a, 0x30), 'mediano': (0x84, 0x4e, 0x38), 'torre': (0x5a, 0x67, 0x7d), 'bodega': (0x60, 0x67, 0x72),
    'arena': (0xcf, 0xc4, 0xa6), 'mar': (0x1d, 0x6a, 0x9a), 'mar_hondo': (0x12, 0x3a, 0x63),
}
CLASES = ['suelo', 'verde', 'arena', 'agua', 'casa', 'mediano', 'torre', 'bodega', 'peatonal', 'local', 'avenida', 'carretera', 'pista']
K = {c: i for i, c in enumerate(CLASES)}
TIPO_VIA = {'local': 'local', 'peatonal': 'peatonal', 'avenida': 'avenida', 'carretera': 'carretera', 'pista': 'pista',
            'rodaje': 'pista', 'plataforma': 'pista'}


def mosaico_srtm(cache, lon0, lat0, lon1, lat1):
    """el relieve (m) de los mosaicos terrarium z13 que cubren la caja, y la esquina del mosaico en píxeles del mundo"""
    n = 2 ** Z_RELIEVE
    tx = lambda lon: int((lon + 180) / 360 * n)
    ty = lambda lat: int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    xs, ys = range(tx(lon0), tx(lon1) + 1), range(ty(lat1), ty(lat0) + 1)
    os.makedirs(cache, exist_ok=True)
    M = np.zeros((len(ys) * 256, len(xs) * 256), np.float32)
    for j, y in enumerate(ys):
        for i, x in enumerate(xs):
            f = os.path.join(cache, f'{Z_RELIEVE}_{x}_{y}.png')
            if not os.path.exists(f):
                url = f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z_RELIEVE}/{x}/{y}.png'
                subprocess.run(['curl', '-sSf', '--retry', '3', '-o', f + '.tmp', url], check=True); os.replace(f + '.tmp', f)
            a = np.asarray(Image.open(f).convert('RGB')).astype(np.float64)
            M[j * 256:(j + 1) * 256, i * 256:(i + 1) * 256] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
    return M, xs[0] * 256, ys[0] * 256


def relieve_srtm(cache, marco, X, Zs):
    """el relieve en los centros de los píxeles: X (columnas, al oriente) y Zs (filas, de norte a sur), en metros del mundo"""
    (lon_o, lat_o), (kx, kz) = marco['origen'], marco['escala_m_por_grado']
    lon, lat = lon_o + X / kx, lat_o + Zs / kz
    M, gx0, gy0 = mosaico_srtm(cache, lon.min() - .01, lat.min() - .01, lon.max() + .01, lat.max() + .01)
    n = 2 ** Z_RELIEVE * 256
    gx = (lon + 180) / 360 * n - gx0 - .5
    gy = (1 - np.arcsinh(np.tan(np.radians(lat))) / np.pi) / 2 * n - gy0 - .5
    ix, iy = np.floor(gx).astype(int), np.floor(gy).astype(int)
    fx, fy = (gx - ix).astype(np.float32), (gy - iy).astype(np.float32)[:, None]
    A, B = M[iy][:, ix], M[iy][:, ix + 1]
    C, D = M[iy + 1][:, ix], M[iy + 1][:, ix + 1]
    return (A * (1 - fx) + B * fx) * (1 - fy) + (C * (1 - fx) + D * fx) * fy


def sombra(H, m_px, exagera=1.15):
    """la luz de Lambert desde el noroeste a 40° de altura, como factor sobre el color: 1 en el plano, más en la cara que mira al
    noroeste y menos en la de atrás (entre 0,66 y 1,26, como el sombreado de EnCicla, que va de 0,7 a 1,25)"""
    gx = np.gradient(H, axis=1) / m_px * exagera          # sube al oriente
    gn = -np.gradient(H, axis=0) / m_px * exagera         # sube al norte (las filas van al sur)
    nrm = np.sqrt(gx * gx + gn * gn + 1)
    alt, az = math.radians(40), math.radians(315)
    lx, ln, lz = math.sin(az) * math.cos(alt), math.cos(az) * math.cos(alt), math.sin(alt)
    L = (-gx * lx - gn * ln + lz) / nrm
    return np.clip(1 + 0.6 * (L - lz), 0.8, 1.15).astype(np.float32), np.sqrt(gx * gx + gn * gn) / exagera


def suavizar(A, r):
    """promedio en una caja de (2r + 1)² (sumas acumuladas, sin scipy)"""
    for eje in (0, 1):
        P = np.pad(A, [(r + 1, r) if e == eje else (0, 0) for e in (0, 1)], mode='edge').cumsum(axis=eje, dtype=np.float64)
        A = (np.take(P, range(2 * r + 1, P.shape[eje]), axis=eje) - np.take(P, range(0, P.shape[eje] - 2 * r - 1), axis=eje)) / (2 * r + 1)
    return A.astype(np.float32)


def ruido_suave(H, W, celda, azar):
    """manchas suaves entre 0 y 1: un valor al azar cada `celda` píxeles, interpolado (bicúbico), sin las rayas de la caja"""
    gh, gw = H // celda + 4, W // celda + 4
    g = Image.fromarray(azar.random((gh, gw), dtype=np.float32), 'F').resize((gw * celda, gh * celda), Image.BICUBIC)
    return np.asarray(g, np.float32)[celda:celda + H, celda:celda + W]


def rejilla_sectores(ind, carpeta, X, Zs, fuera=-6.0):
    """el relieve diseñado de los sectores (las islas): cada sector trae su rejilla de nx × nz puntos desde su origen; fuera de los
    sectores, el fondo del mar"""
    T = ind.get('tamano_m', 500); L = ind['limites']; p = None; G = None
    for s in ind['sectores']:
        d = sector_formato.leer(carpeta / s['url']); R = d.get('relieve')
        if not isinstance(R, dict) or not R.get('alturas_m'): continue
        nx, nz = int(R['nx']), int(R['nz']); paso = T / (nx - 1)
        if G is None:
            p = paso; G = np.full((int(round((L[3] - L[1]) / p)) + 1, int(round((L[2] - L[0]) / p)) + 1), np.nan, np.float32)
        ox, oz = d['origen']; i0, j0 = int(round((ox - L[0]) / p)), int(round((oz - L[1]) / p))
        A = np.array(R['alturas_m'], np.float32).reshape(nz, nx)
        jj, ii = slice(max(0, j0), min(G.shape[0], j0 + nz)), slice(max(0, i0), min(G.shape[1], i0 + nx))
        G[jj, ii] = A[jj.start - j0:jj.stop - j0, ii.start - i0:ii.stop - i0]
    # los huecos entre sectores (dentro de la costa) se llenan con lo de alrededor, de cerca a lejos; afuera el mar lo tapa
    hueco = np.isnan(G); r = 2
    while hueco.any() and not hueco.all() and r < 4 * max(G.shape):
        num, den = suavizar(np.where(hueco, 0, G), r), suavizar((~hueco).astype(np.float32), r)
        lleno = hueco & (den > 0.02); G[lleno] = num[lleno] / den[lleno]; hueco = np.isnan(G); r *= 2
    G = np.where(np.isnan(G), fuera, G)
    gx = np.clip((X - L[0]) / p, 0, G.shape[1] - 1.001); gz = np.clip((Zs - L[1]) / p, 0, G.shape[0] - 1.001)
    ix, iz = np.floor(gx).astype(int), np.floor(gz).astype(int); fx, fz = gx - ix, (gz - iz)[:, None]
    fuera_x, fuera_z = (X < L[0]) | (X > L[2]), ((Zs < L[1]) | (Zs > L[3]))[:, None]
    A = (G[iz][:, ix] * (1 - fx) + G[iz][:, ix + 1] * fx) * (1 - fz) + (G[iz + 1][:, ix] * (1 - fx) + G[iz + 1][:, ix + 1] * fx) * fz
    return np.where(fuera_x[None, :] | fuera_z, fuera, A).astype(np.float32)


def preparar(cfg, cache):
    """lo de todo el mundo, en la rejilla de la base: el relieve y su luz, la ciudad (dónde hay construido), el campo, el agua de
    fondo y el borde de lo craqueado; y las figuras (vías, agua, verdes y edificios) en metros del mundo, para pintar cualquier
    ventana: la base entera o una tesela de detalle"""
    carpeta = RAIZ / cfg['carpeta']
    ind = sector_formato.normalizar_indice(json.loads((carpeta / 'indice.json').read_text('utf-8')))
    m_px, mg = cfg['m_px'], cfg['margen']
    X0, Z0, X1, Z1 = ind['limites'][0] - mg, ind['limites'][1] - mg, ind['limites'][2] + mg, ind['limites'][3] + mg
    W, H = int(math.ceil((X1 - X0) / m_px)), int(math.ceil((Z1 - Z0) / m_px))
    X1, Z0 = X0 + W * m_px, Z1 - H * m_px
    X = X0 + (np.arange(W) + .5) * m_px
    Zs = Z1 - (np.arange(H) + .5) * m_px
    print(f'· {W} × {H} píxeles de {m_px} m ({(X1 - X0) / 1000:.1f} × {(Z1 - Z0) / 1000:.1f} km)', flush=True)
    alto = relieve_srtm(cache, ind['marco'], X, Zs) if cfg['relieve'] == 'srtm' else rejilla_sectores(ind, carpeta, X, Zs)
    # suavizado unos 40 m (las islas, 80): el SRTM trae ruido de unos metros, y entre los sectores de las islas hay escalones
    luz, pend = sombra(suavizar(alto, max(1, int(round(cfg.get('suave_m', 40) / m_px)))), m_px, cfg.get('exagera', 1.15))
    print(f'· relieve: de {alto.min():.0f} a {alto.max():.0f} m', flush=True)

    # lo que hay: las vías, el agua y los verdes del archivo del GPS (si el mundo lo tiene) o de los sectores; los edificios, de los
    # sectores. Cada figura: (clase, 'poli'|'linea', ancho en m, [(x, z)…]); su caja va aparte, en un arreglo
    figuras = []
    def via(tipo, ancho, P):
        t = TIPO_VIA.get(tipo, 'local')
        figuras.append((K[t], 'linea', (ancho or 7) * (0.8 if t in ('local', 'peatonal') else 0.85), P))
    red = json.loads((carpeta / ind['red_gps']).read_text('utf-8')) if ind.get('red_gps') else None
    if red:
        tipos = red['tipos']
        def puntos(v, i0):
            x, z = v[i0], v[i0 + 1]; out = [(x, z)]
            for k in range(i0 + 2, len(v) - 1, 2):
                x += v[k]; z += v[k + 1]; out.append((x, z))
            return out
        for v in red.get('verdes', []) + red.get('parques', []):
            figuras.append((K['verde'], 'poli', 0, puntos(v, 0)))
        for a in red.get('agua', []):
            if 'p' in a: figuras.append((K['agua'], 'linea', a.get('a', 8), puntos(a['p'], 0)))
            elif a.get('poligono'): figuras.append((K['agua'], 'poli', 0, [(x, z) for x, z in a['poligono']]))
        for v in red['vias']: via(tipos[v[4]], v[3], puntos(v, 5))
    n_ed = 0; dens = np.zeros((H, W), np.float32)
    for s in ind['sectores']:
        d = sector_formato.leer(carpeta / s['url'])
        for o in d.get('objetos', []):
            hu = o.get('huella')
            if not hu or len(hu) < 3: continue
            pisos = o.get('pisos') or max(1, round((o.get('altura_m') or 3) / 3))
            c = 'bodega' if o.get('uso') == 'bodega' else 'casa' if pisos <= 3 else 'mediano' if pisos <= 7 else 'torre'
            figuras.append((K[c], 'poli', 0, [(x, z) for x, z in hu])); n_ed += 1
            # la densidad construida, para saber qué es ciudad (el suelo de las manzanas) y qué es monte
            area = abs(sum(hu[i][0] * hu[i - 1][1] - hu[i - 1][0] * hu[i][1] for i in range(len(hu)))) / 2
            cx, cz = sum(p[0] for p in hu) / len(hu), sum(p[1] for p in hu) / len(hu)
            i, j = int((cx - X0) / m_px), int((Z1 - cz) / m_px)
            if 0 <= i < W and 0 <= j < H: dens[j, i] += area / (m_px * m_px)
        if red: continue
        # sin archivo del GPS (las islas): las vías, el agua y los parques salen del sector
        for t in d.get('tramos', []):
            if t.get('red') == 'vial' and len(t.get('puntos') or []) > 1:
                via({'colectora': 'avenida', 'glorieta': 'local'}.get(t.get('tipo'), t.get('tipo')), t.get('ancho_m'), [(p[0], p[1]) for p in t['puntos']])
        for a in d.get('agua', []):
            if a.get('poligono'):
                figuras.append((K['agua'], 'poli', 0, [(x, z) for x, z, *_ in a['poligono']]))
            elif a.get('puntos'):
                ancho = a.get('ancho_m') or max((p[3] if len(p) > 3 else 0) for p in a['puntos']) or 8
                figuras.append((K['agua'], 'linea', ancho, [(p[0], p[1]) for p in a['puntos']]))
        for h in d.get('hitos', []):
            if h.get('poligono') and h.get('tipo') in ('parque', 'verde', 'playa'):
                k = 'arena' if h.get('tipo') == 'playa' or h.get('id') == 'playa' else 'verde'
                figuras.append((K[k], 'poli', 0, [(p[0], p[1]) for p in h['poligono']]))
    print(f'· {n_ed} edificios y {len(figuras) - n_ed} figuras más', flush=True)
    cajas = np.array([(min(p[0] for p in f[3]) - f[2], min(p[1] for p in f[3]) - f[2], max(p[0] for p in f[3]) + f[2],
                       max(p[1] for p in f[3]) + f[2]) for f in figuras], np.float32).reshape(-1, 4)

    # la tierra y el agua: el mar de las islas (fuera de la costa) y el embalse (fuera de la tierra de su archivo del GPS)
    agua_fondo = None
    if cfg.get('mar') and ind.get('costa'):
        im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).polygon([((x - X0) / m_px, (Z1 - z) / m_px) for x, z in ind['costa']], fill=255)
        agua_fondo = 1 - np.asarray(im, np.float32) / 255
    elif red and red.get('terreno'):
        t = red['terreno']; import base64
        bits = np.unpackbits(np.frombuffer(base64.b64decode(t['tierra']), np.uint8), bitorder='little')[:t['ancho'] * t['alto']].reshape(t['alto'], t['ancho'])
        tx = np.clip(((X - 0) / t['paso_m']).astype(int), 0, t['ancho'] - 1); tz = np.clip(((t['norte_m'] - Zs) / t['paso_m']).astype(int), 0, t['alto'] - 1)
        dentro_t = ((X >= 0) & (X < t['ancho'] * t['paso_m']))[None, :] & ((Zs <= t['norte_m']) & (Zs > t['norte_m'] - t['alto'] * t['paso_m']))[:, None]
        dentro_agua = 1 - bits[tz][:, tx].astype(np.float32)
        # fuera del recuadro del juego, el embalse sigue: el agua es lo que está a la altura de su lámina (la del SRTM donde el juego
        # dice agua, más 2 m), para que no quede cortado en un rectángulo
        nivel = float(np.median(alto[dentro_t & (dentro_agua > 0.5)])) + 2.0
        agua_fondo = np.where(dentro_t, dentro_agua, (alto <= nivel).astype(np.float32))
        agua_fondo = suavizar(agua_fondo, 1)

    # el suelo: ciudad donde hay construido alrededor (el 9 % o más en unos 100 m), monte o pasto donde no
    urbano = np.clip((suavizar(dens, 3) - 0.04) / 0.08, 0, 1)
    if cfg.get('barrios_urbanos'):
        im = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(im)
        for b in ind.get('barrios', []):
            if not b.get('rural') and b.get('poligono') and len(b['poligono']) > 2:
                dr.polygon([((x - X0) / m_px, (Z1 - z) / m_px) for x, z in b['poligono']], fill=255)
        urbano = np.maximum(urbano, suavizar(np.asarray(im, np.float32) / 255, 2) * 0.92)
    h0, rango = cfg.get('campo', (1350, 900))
    t = np.clip((alto - h0) / rango, 0, 1) * 0.75 * cfg.get('peso_alto', 1.0) + np.clip(pend / 0.5, 0, 1) * 0.3
    t = np.clip(t, 0, 1)[..., None]
    campo = np.array(COLOR['pasto'], np.float32) * (1 - t) + np.array(COLOR['monte'], np.float32) * t

    # el borde de lo craqueado (el valle): se funde con el monte en unos 350 m. La ciudad del juego termina donde terminan sus
    # sectores, y en el mapa ese corte se vería como una regla (lo que el autor vio feo en el mosaico de lejos, a escalones)
    fundido = None
    if cfg['relieve'] == 'srtm' and agua_fondo is None:
        cob = np.zeros((H, W), np.float32); T = ind.get('tamano_m', 250)
        for s in ind['sectores']:
            i0, j0 = int((s['x'] - T / 2 - X0) / m_px), int((Z1 - s['z'] - T / 2) / m_px)
            cob[max(0, j0):max(0, j0 + int(T / m_px) + 1), max(0, i0):max(0, i0 + int(T / m_px) + 1)] = 1
        # el corte se mete un poco y a ratos hacia adentro, con un ruido suave de manchas de unos 400 y 150 m: así no queda a regla,
        # sino como el borde de una ciudad. Adentro, a más de unos 450 m del corte, no se toca nada
        r = max(1, int(300 / m_px)); f = suavizar(suavizar(suavizar(cob, r), r), r)
        azar = np.random.default_rng(13)
        n = 0.65 * ruido_suave(H, W, max(2, int(400 / m_px)), azar) + 0.35 * ruido_suave(H, W, max(2, int(150 / m_px)), azar)
        umbral = 0.5 + 0.42 * np.clip((n - 0.25) / 0.5, 0, 1)
        f = np.clip((f - umbral) / 0.16 + 0.5, 0, 1); fundido = f * f * (3 - 2 * f)
    # el agua de fondo: más clara cerca de la orilla, con la arena de la playa en el borde de la tierra (las islas)
    mar = orilla = None
    if agua_fondo is not None:
        cerca = suavizar(suavizar(1 - agua_fondo, max(1, int(90 / m_px))), max(1, int(90 / m_px)))
        prof = np.clip(cerca * 2.2, 0, 1)[..., None]
        mar = np.array(COLOR['mar_hondo'], np.float32) * (1 - prof) + np.array(COLOR['mar'], np.float32) * prof
        if cfg.get('mar'):
            orilla = np.clip((suavizar(agua_fondo, max(1, int(14 / m_px))) - 0.04) / 0.3, 0, 1) * (1 - agua_fondo)
    municipios = []
    if ind.get('marco') and cfg.get('municipios'):
        (lon_o, lat_o), (kx, kz) = ind['marco']['origen'], ind['marco']['escala_m_por_grado']
        municipios = [[n, round((lon - lon_o) * kx), round((lat - lat_o) * kz)] for n, lat, lon in cfg['municipios']]
    return {'cfg': cfg, 'carpeta': carpeta, 'X0': X0, 'Z1': Z1, 'm_px': m_px, 'W': W, 'H': H, 'figuras': figuras, 'cajas': cajas,
            'campos': {'luz': luz, 'urbano': urbano, 'campo': campo, 'fundido': fundido, 'agua_fondo': agua_fondo, 'mar': mar,
                       'orilla': orilla},
            'meta': {'imagen': ARCHIVO, 'x0': X0, 'z1': Z1, 'm_px': m_px, 'ancho': W, 'alto': H, 'municipios': municipios}}


def muestrear(P, A, xs, zs):
    """un campo de la rejilla de la base (A: H × W o H × W × 3), en los centros xs (columnas) y zs (filas) de otra rejilla, bilineal"""
    if A is None: return None
    m, W, H = P['m_px'], P['W'], P['H']
    gi = np.clip((xs - P['X0']) / m - .5, 0, W - 1.001); gj = np.clip((P['Z1'] - zs) / m - .5, 0, H - 1.001)
    i, j = np.floor(gi).astype(int), np.floor(gj).astype(int); fi, fj = (gi - i).astype(np.float32), (gj - j).astype(np.float32)
    if A.ndim == 3: fi = fi[:, None]; fj = fj[:, None, None]
    else: fj = fj[:, None]
    a, b, c, d = A[j][:, i], A[j][:, i + 1], A[j + 1][:, i], A[j + 1][:, i + 1]
    return (a * (1 - fi) + b * fi) * (1 - fj) + (c * (1 - fi) + d * fi) * fj


def ventana(P, x0, z1, w, h, m, sub, lisa=False):
    """pinta la ventana de w × h píxeles de m metros con su esquina noroeste en (x0, z1): las clases en sub × sub subpíxeles, la
    mezcla, el suelo, la luz y el agua de fondo. Sale el color (h × w × 3, en 0..255). lisa: la ciudad en un solo ladrillo, sin
    los edificios uno por uno (las teselas de detalle: de cerca, minimalista y nítida; la textura queda para lo de lejos)"""
    xs, zs = x0 + (np.arange(w) + .5) * m, z1 - (np.arange(h) + .5) * m
    C = {k: muestrear(P, v, xs, zs) for k, v in P['campos'].items()}
    u = C['urbano'][..., None]
    suelo = C['campo'] * (1 - u) + np.array(COLOR['casa' if lisa else 'urbano'], np.float32) * u
    s = m / sub
    orden = ['verde', 'arena', 'agua', 'casa', 'mediano', 'torre', 'bodega', 'pista', 'peatonal', 'local', 'avenida', 'carretera']
    if lisa: orden = [c for c in orden if c not in ('casa', 'mediano', 'torre', 'bodega')]
    paleta = np.array([[0, 0, 0]] + [COLOR[c] for c in CLASES[1:]], np.float32)
    cajas, figuras = P['cajas'], P['figuras']
    salida = np.zeros((h, w, 3), np.float32)
    for tj in range(0, h, TESELA):
        for ti in range(0, w, TESELA):
            tw, th = min(TESELA, w - ti), min(TESELA, h - tj)
            ax0, az1 = x0 + ti * m, z1 - tj * m; ax1, az0 = ax0 + tw * m, az1 - th * m
            im = Image.new('L', (tw * sub, th * sub), 0); dr = ImageDraw.Draw(im)
            dentro = np.nonzero((cajas[:, 2] >= ax0 - 2 * s) & (cajas[:, 0] <= ax1 + 2 * s) & (cajas[:, 3] >= az0 - 2 * s) & (cajas[:, 1] <= az1 + 2 * s))[0]
            por_clase = {}
            for f in dentro: por_clase.setdefault(figuras[f][0], []).append(f)
            for nombre in orden:
                for f in por_clase.get(K[nombre], ()):
                    k, forma, ancho, pts = figuras[f]
                    Q = [((x - ax0) / s, (az1 - z) / s) for x, z in pts]
                    if forma == 'poli': dr.polygon(Q, fill=k)
                    else: dr.line(Q, fill=k, width=max(1, int(round(max(0.9 if k != K['agua'] else 1.0, ancho / s)))), joint='curve')
            A = np.asarray(im).reshape(th, sub, tw, sub)
            mezcla = np.zeros((th, tw, 3), np.float32); resto = np.ones((th, tw), np.float32)
            ut = u[tj:tj + th, ti:ti + tw]
            for k in range(1, len(CLASES)):
                fr = (A == k).mean(axis=(1, 3), dtype=np.float32)
                if not fr.any(): continue
                color = paleta[k] if k != K['verde'] else paleta[k] * ut + C['campo'][tj:tj + th, ti:ti + tw] * (1 - ut)
                mezcla += fr[..., None] * color; resto -= fr
            salida[tj:tj + th, ti:ti + tw] = mezcla + resto[..., None] * suelo[tj:tj + th, ti:ti + tw]
    if C['fundido'] is not None:
        f = C['fundido'][..., None]; salida = salida * f + C['campo'] * (1 - f)
    salida *= C['luz'][..., None]
    if C['agua_fondo'] is not None:
        if C['orilla'] is not None:
            o = C['orilla'][..., None]; salida = salida * (1 - o) + np.array(COLOR['arena'], np.float32) * o
        w_ = C['agua_fondo'][..., None]; salida = salida * (1 - w_) + C['mar'] * w_
    return np.clip(salida, 0, 255)


def pintar(cfg, cache):
    """la base entera (con el borde que se desvanece hacia la noche del mapa) y lo que se necesita para las teselas de detalle"""
    P = preparar(cfg, cache)
    W, H, m_px = P['W'], P['H'], P['m_px']
    salida = ventana(P, P['X0'], P['Z1'], W, H, m_px, SUB)
    borde = cfg.get('borde', 1500)
    bx = np.minimum(np.arange(W), np.arange(W)[::-1]) * m_px / borde
    bz = np.minimum(np.arange(H), np.arange(H)[::-1]) * m_px / borde
    alfa = np.clip(np.minimum(bz[:, None], bx[None, :]), 0, 1)
    alfa = alfa * alfa * (3 - 2 * alfa)
    rgba = np.dstack([salida, alfa * 255]).round().astype(np.uint8)
    return rgba, P


def detalle(P, cfg, calidad):
    """las teselas de detalle de la ciudad (pedido del autor del 13‑dic: «igual y mejor» que EnCicla, que de cerca se ve borroso):
    donde hay edificios, teselas de 512 × 512 píxeles de pocos metros, que el mapa pinta encima de la base cuando se acerca. Cada
    una es un WebP sin canal alfa en mapa-detalle/<i>_<j>.webp; el índice las nombra en mapa_base.detalle"""
    d = cfg['detalle']; m, n = d['m_px'], d.get('tesela', 512); lado = m * n
    X0, Z1 = P['X0'], P['Z1']
    cuenta = {}
    for k, forma, _, pts in P['figuras']:
        if k not in (K['casa'], K['mediano'], K['torre'], K['bodega']): continue
        cx, cz = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
        c = (int((cx - X0) // lado), int((Z1 - cz) // lado)); cuenta[c] = cuenta.get(c, 0) + 1
    teselas = sorted(c for c, v in cuenta.items() if v >= d.get('minimo', 30))
    destino = P['carpeta'] / 'mapa-detalle'; destino.mkdir(exist_ok=True)
    for f in destino.glob('*.webp'):
        if tuple(int(v) for v in f.stem.split('_')) not in teselas: f.unlink()
    total = 0
    for i, j in teselas:
        rgb = ventana(P, X0 + i * lado, Z1 - j * lado, n, n, m, d.get('sub', 4), lisa=True).round().astype(np.uint8)
        f = destino / f'{i}_{j}.webp'
        Image.fromarray(rgb, 'RGB').save(f, 'WEBP', quality=calidad, method=6)
        total += f.stat().st_size
    print(f'· {len(teselas)} teselas de detalle de {m} m: {total / 1e6:.2f} MB', flush=True)
    return {'carpeta': 'mapa-detalle/', 'm_px': m, 'tesela': n, 'teselas': [list(c) for c in teselas]}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--mundo', default='valle', choices=sorted(MUNDOS)); ap.add_argument('--cache', required=True)
    ap.add_argument('--calidad', type=int, default=82); ap.add_argument('--sin-detalle', action='store_true'); a = ap.parse_args()
    cfg = MUNDOS[a.mundo]; carpeta = RAIZ / cfg['carpeta']
    rgba, P = pintar(cfg, a.cache)
    meta = P['meta']
    f = carpeta / ARCHIVO
    Image.fromarray(rgba, 'RGBA').save(f, 'WEBP', quality=a.calidad, method=6, alpha_quality=60)
    print(f'· {f.relative_to(RAIZ)}: {f.stat().st_size / 1e6:.2f} MB', flush=True)
    fi = carpeta / 'indice.json'; ind = json.loads(fi.read_text('utf-8'))
    if cfg.get('detalle'):
        meta['detalle'] = detalle(P, cfg, cfg['detalle'].get('calidad', 78)) if not a.sin_detalle else (ind.get('mapa_base') or {}).get('detalle')
        if not meta['detalle']: meta.pop('detalle')
    if ind.get('mapa_base') != meta:
        ind['mapa_base'] = meta; fi.write_text(json.dumps(ind, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        print('· el índice nombra la base en mapa_base', flush=True)
        if cfg.get('generador'):
            # Orbe y Orbe II salen de su generador, que conserva mapa_base con la imagen: se vuelve a correr para que el
            # índice quede con su forma de siempre y la prueba de reproducible siga en verde
            subprocess.run(['node', str(RAIZ / cfg['generador'])], check=True, cwd=RAIZ)


if __name__ == '__main__':
    main()
