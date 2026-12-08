"""Run City · la silueta del valle entero (ronda del 6‑dic, noche). El autor pidió «poder lograr ver la ciudad desde diferentes
perspectivas»: desde un cerro, desde el aire y el valle entero. Los sectores se cargan a unos 400 m del jugador, así que de lejos
hacía falta lo demás. Este archivo escribe mundo/valle/ciudad/silueta.json con dos cosas:
  - El relieve de todo el Valle de Aburrá y de sus montañas, cada 300 m.
    - Cubre 12 km más allá del marco del valle.
    - Sale del SRTM (NASA), en los mosaicos de AWS Terrain Tiles (terrarium, z11), los mismos de craquear.py, a menos detalle.
  - La ciudad, en dos capas.
    - El suelo (`suelo`) lleva una cifra por punto del relieve: 0 es monte y 1 a 4 son ciudad (el ladrillo de las laderas, el
      centro, la torre clara o la bodega). Es lo que más hay construido en esos 300 m, si cubre el 12 % o más. Desde el aire,
      las casas de 2 a 4 pisos casi no tienen volumen y se ven como un tapete de ladrillo.
    - Los volumenes (`bloques`):
      - por cada cuarto de sector (125 m) cuyos edificios miden 14 m o más en promedio (pesado por el área), uno con el área
        construida del cuarto y esa altura;
      - cada edificio de 45 m o más va aparte, con la caja de su huella. Así se ven las torres de El Poblado contra la montaña.
El formato es el `silueta` del motor (motor/src/render/silueta.js): x0, z0, paso, nx, nz y alturas_m. Los bloques van compactos,
siete números enteros por bloque (x, z, ancho, largo, alto, base y color), porque como objetos pesarían el triple.
Lo dibuja juego/src/valle-lejano.js.
Uso:
  python3 -I mundo/tuberia/valle/silueta.py --cache DIR [--comprobar]
Los mosaicos se bajan a DIR, fuera del repositorio, la primera vez. Todo es fijo: la misma corrida da los mismos bytes.
Datos: relieve SRTM (NASA) en AWS Terrain Tiles; edificios de © colaboradores de OpenStreetMap (ODbL), vía Overture Maps
Foundation, y el relleno de rellenar.py."""
import argparse, json, math, os, subprocess, sys
from pathlib import Path

import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RAIZ / 'mundo' / 'tuberia')); import sector_formato   # noqa: E402
CIUDAD = RAIZ / 'mundo' / 'valle' / 'ciudad'
Z, PASO, MARGEN, CUARTO, TORRE = 11, 300, 12000, 125, 45.0
COLORES = ['#b86a44', '#cdb79a', '#e4e0d6', '#9aa3a8', '#c79a7a']   # ladrillo, centro, torre clara, bodega, mezcla baja
TIPO_COLOR = {'ladrillo': 0, 'centro': 1, 'concreto': 1, 'torres': 2, 'bodega': 3}


def mosaico(cache, lon0, lat0, lon1, lat1):
    n = 2 ** Z
    tx = lambda lon: int((lon + 180) / 360 * n)
    ty = lambda lat: int((1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n)
    xs, ys = range(tx(lon0), tx(lon1) + 1), range(ty(lat1), ty(lat0) + 1)
    os.makedirs(cache, exist_ok=True)
    M = np.zeros((len(ys) * 256, len(xs) * 256))
    for j, y in enumerate(ys):
        for i, x in enumerate(xs):
            f = os.path.join(cache, f'{Z}_{x}_{y}.png')
            if not os.path.exists(f):
                url = f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png'
                subprocess.run(['curl', '-sSf', '--retry', '3', '-o', f + '.tmp', url], check=True); os.replace(f + '.tmp', f)
            a = np.asarray(Image.open(f).convert('RGB')).astype(np.float64)
            M[j * 256:(j + 1) * 256, i * 256:(i + 1) * 256] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
    return M, xs[0], ys[0]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--cache', required=True); ap.add_argument('--comprobar', action='store_true'); a = ap.parse_args()
    indice = sector_formato.normalizar_indice(json.loads((CIUDAD / 'indice.json').read_text('utf-8')))
    marco, (X0, Z0, X1, Z1) = indice['marco'], indice['limites']
    lon = lambda x: marco['origen'][0] + x / marco['escala_m_por_grado'][0]
    lat = lambda z: marco['origen'][1] + z / marco['escala_m_por_grado'][1]
    x0, z0 = X0 - MARGEN, Z0 - MARGEN
    nx, nz = int((X1 + MARGEN - x0) // PASO) + 1, int((Z1 + MARGEN - z0) // PASO) + 1
    M, TX0, TY0 = mosaico(a.cache, lon(x0), lat(z0), lon(x0 + (nx - 1) * PASO), lat(z0 + (nz - 1) * PASO))

    # el relieve: bilineal sobre el mosaico, fila a fila de sur a norte
    X = x0 + np.arange(nx) * PASO; Zs = z0 + np.arange(nz) * PASO
    LON, LAT = np.meshgrid(np.array([lon(v) for v in X]), np.array([lat(v) for v in Zs]))
    n = 2 ** Z * 256; px = (LON + 180) / 360 * n - TX0 * 256; r = np.radians(LAT)
    py = (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * n - TY0 * 256
    i = np.clip(np.floor(px).astype(int), 0, M.shape[1] - 2); j = np.clip(np.floor(py).astype(int), 0, M.shape[0] - 2); fx, fy = px - i, py - j
    H = M[j, i] * (1 - fx) * (1 - fy) + M[j, i + 1] * fx * (1 - fy) + M[j + 1, i] * (1 - fx) * fy + M[j + 1, i + 1] * fx * fy
    alturas = [int(round(v)) for v in H.ravel()]

    # la ciudad: los cuartos de sector y las torres
    tip = json.loads((RAIZ / 'contenido' / 'run-city' / 'tipologias-medellin.json').read_text('utf-8'))['tipologias']
    familia = {t['id']: max(sorted(t['familias']), key=lambda f: t['familias'][f]) for t in tip}   # la familia que más pesa en la tipología
    cuartos, torres, celdas = {}, [], {}
    for s in indice['sectores']:
        f = CIUDAD / (s['id'] + '.json')
        if not f.exists(): continue
        sec = sector_formato.decodificar(json.loads(f.read_text('utf-8')))
        for o in sec.get('objetos', []):
            P = np.asarray([p[:2] for p in o['huella']], np.float64)
            if len(P) < 3: continue
            area = 0.5 * abs(np.dot(P[:, 0], np.roll(P[:, 1], -1)) - np.dot(P[:, 1], np.roll(P[:, 0], -1)))
            if area < 4: continue
            alto, base = float(o.get('altura_m') or 6), float(o.get('base_m') or 0)
            if alto >= TORRE:
                (xa, za), (xb, zb) = P.min(0), P.max(0)
                torres.append([round((xa + xb) / 2), round((za + zb) / 2), round(max(4, xb - xa)), round(max(4, zb - za)), round(alto), round(base), 2])
                g = (int(((xa + xb) / 2 - x0) / PASO + 0.5), int(((za + zb) / 2 - z0) / PASO + 0.5)); c = celdas.setdefault(g, {}); c[2] = c.get(2, 0) + area
                continue
            cx, cz = P.mean(0); k = (int(cx // CUARTO), int(cz // CUARTO))
            q = cuartos.setdefault(k, {'a': 0.0, 'ah': 0.0, 'ax': 0.0, 'az': 0.0, 'base': base, 'votos': {}})
            g = (int((cx - x0) / PASO + 0.5), int((cz - z0) / PASO + 0.5))   # el punto del relieve más cercano
            q['a'] += area; q['ah'] += area * alto; q['ax'] += area * cx; q['az'] += area * cz; q['base'] = min(q['base'], base)
            t = TIPO_COLOR.get(familia.get(o.get('tipologia') or '', ''), None)
            if t is None: t = 4 if alto < 12 else 1 if alto < 30 else 2
            q['votos'][t] = q['votos'].get(t, 0) + area
            c = celdas.setdefault(g, {}); c[t] = c.get(t, 0) + area
    bloques = []
    for k in sorted(cuartos):
        q = cuartos[k]
        alto = q['ah'] / q['a']
        if q['a'] < 1200 or alto < 14: continue      # lo bajo va en el color del suelo
        lado = min(CUARTO * 0.94, math.sqrt(q['a']) * 1.12)
        color = max(sorted(q['votos']), key=lambda c: q['votos'][c])
        bloques.append([round(q['ax'] / q['a']), round(q['az'] / q['a']), round(lado), round(lado), round(alto), round(q['base']), color])
    suelo = ['0'] * (nx * nz)
    for (gi, gj), c in celdas.items():
        if not (0 <= gi < nx and 0 <= gj < nz) or sum(c.values()) < 0.12 * PASO * PASO: continue
        t = max(sorted(c), key=lambda k: c[k])
        suelo[gj * nx + gi] = '1' if t in (0, 4) else str(1 + t)   # la mezcla baja (sin tipología) se ve de ladrillo
    bloques += sorted(torres)
    out = {'version': 1, 'fuente': 'Relieve SRTM (NASA) en AWS Terrain Tiles (terrarium z11); edificios de © colaboradores de OpenStreetMap (ODbL) vía Overture Maps Foundation y el relleno de rellenar.py. Lo escribe mundo/tuberia/valle/silueta.py.',
           'x0': x0, 'z0': z0, 'paso': PASO, 'nx': nx, 'nz': nz, 'colores': COLORES, 'cuarto_m': CUARTO, 'torre_m': TORRE,
           'suelo': ''.join(suelo), 'bloques_campos': ['x', 'z', 'ancho', 'largo', 'alto', 'base', 'color'], 'bloques': [v for b in bloques for v in b], 'alturas_m': alturas}
    texto = json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n'
    destino = CIUDAD / 'silueta.json'
    if a.comprobar:
        if not destino.exists() or destino.read_text('utf-8') != texto: sys.exit('✗ silueta.json no está al día: corre python3 -I mundo/tuberia/valle/silueta.py --cache DIR')
        print('✓ silueta.json al día'); return
    destino.write_text(texto, 'utf-8')
    print(f'✓ silueta.json: relieve {nx} × {nz} cada {PASO} m ({min(alturas)} a {max(alturas)} m), {sum(1 for v in suelo if v != "0")} puntos de ciudad, {len(bloques) - len(torres)} cuartos altos y {len(torres)} torres, {len(texto) // 1024} KB')


if __name__ == '__main__':
    main()
