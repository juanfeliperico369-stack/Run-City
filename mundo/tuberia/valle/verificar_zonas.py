#!/usr/bin/env python3
"""Run City · la verificación del craqueo por zonas (lista del autor del 14‑dic, punto 6), primera pasada.

El autor pidió verificar el valle por zonas, con miles de fotos (calles, lugares, alturas, anchos, edificios y casas), y después
reconstruir. Esta pasada no usa fotos: lee los sectores craqueados y deja, barrio por barrio, qué está medido y qué es estimado,
lo que no cuadra con las reglas de una ciudad como Medellín y los puntos que hay que mirar primero en las fotos, cada uno con su
coordenada y sus enlaces para cotejar (el mapa abierto y las fotos a pie de calle). Las fotos solo se miran para comparar: ninguna
entra al juego.

Qué marca como «para cotejar»:
- edificio cuya altura no casa con sus pisos (menos de 2,4 m o más de 5 m por piso);
- edificio que se sale de su barrio: más de 30 m y más del triple de la mediana del barrio, sin altura medida;
- casa de más de 4 pisos o de más de 14 m, y casa con una huella de más de 600 m²;
- huella de menos de 12 m² (un kiosco o un error del trazo);
- vía cuyos carriles no caben en su calzada (menos de 2,5 m o más de 4,8 m por carril), calle local de más de 16 m de ancho o
  avenida con menos de 6 m de calzada;
- vía de más del 40 % de pendiente en 20 m o más.
Prioridad del barrio = puntos para cotejar por cada 100 piezas + la parte de las alturas que no son medidas (de 0 a 10).

Uso: python3 -B mundo/tuberia/valle/verificar_zonas.py [--dir mundo/valle/ciudad]
Escribe mundo/valle/fidelidad/verificacion-zonas.json y docs/VERIFICACION-VALLE.md.
"""
import json, math, statistics, sys
from collections import defaultdict
from datetime import date
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent))
from sector_formato import leer   # noqa: E402

RAIZ = AQUI.parent.parent.parent
carpeta = Path(sys.argv[sys.argv.index('--dir') + 1]) if '--dir' in sys.argv else RAIZ / 'mundo' / 'valle' / 'ciudad'
LON0, LATS, KX, KY = -75.7, 6.015, 110660.993, 110574.0   # el marco de mundo/valle/fidelidad/lugares.json


def latlon(x, z): return round(LATS + z / KY, 6), round(LON0 + x / KX, 6)


def enlaces(x, z):
    la, lo = latlon(x, z)
    return {'lat': la, 'lon': lo,
            'mapa': f'https://www.openstreetmap.org/?mlat={la}&mlon={lo}#map=19/{la}/{lo}',
            'fotos': f'https://www.mapillary.com/app/?lat={la}&lng={lo}&z=18'}


def area_centro(h):
    a = cx = cz = 0.0
    for (x0, z0), (x1, z1) in zip(h, h[1:] + h[:1]):
        c = x0 * z1 - x1 * z0; a += c; cx += (x0 + x1) * c; cz += (z0 + z1) * c
    if abs(a) < 1e-9: return 0.0, h[0][0], h[0][1]
    return abs(a) / 2, cx / (3 * a), cz / (3 * a)


def largo(p): return sum(math.dist(a, b) for a, b in zip(p, p[1:]))


barrios = defaultdict(lambda: {'edificios': 0, 'casas': 0, 'vias': 0, 'vias_km': 0.0, 'alturas': defaultdict(int),
                               'h': [], 'puntos': []})
piezas = []
rutas = sorted(carpeta.glob('V*.json'))
for r in rutas:
    s = leer(r)
    b = barrios[s.get('barrio') or 'sin barrio']
    for o in s.get('objetos', []):
        uso, h = o.get('uso'), o.get('huella')
        if uso not in ('edificio', 'casa') or not h: continue
        a, cx, cz = area_centro(h)
        alt, pisos, fuente = o.get('altura_m') or 0, o.get('pisos') or 0, o.get('altura_fuente') or 'sin dato'
        b['edificios' if uso == 'edificio' else 'casas'] += 1; b['alturas'][fuente] += 1; b['h'].append(alt)
        piezas.append((b, uso, alt, pisos, fuente, a, cx, cz))
        motivo = None
        if pisos and not 2.4 <= alt / pisos <= 5: motivo = f'{alt:.0f} m en {pisos} pisos'
        elif uso == 'casa' and (pisos > 4 or alt > 14): motivo = f'casa de {pisos or "?"} pisos y {alt:.0f} m'
        elif uso == 'casa' and a > 600: motivo = f'casa de {a:.0f} m² de huella'
        elif a < 12: motivo = f'huella de {a:.1f} m²'
        if motivo: b['puntos'].append({'tipo': uso, 'motivo': motivo, 'sector': s['id'], **enlaces(cx, cz)})
    for t in s.get('tramos', []):
        if t.get('red') != 'vial' or t.get('nivel', 0) != 0: continue
        L = largo(t['puntos']); b['vias'] += 1; b['vias_km'] += L / 1000
        cal, car, an, tipo = t.get('calzada_m'), t.get('carriles'), t.get('ancho_m') or 0, t.get('tipo')
        motivo = None
        if cal and car and not 2.5 <= cal / car <= 4.8: motivo = f'{car} carriles en {cal:.1f} m de calzada'
        elif tipo == 'local' and an > 16: motivo = f'calle local de {an:.1f} m'
        elif tipo == 'avenida' and cal and cal < 6: motivo = f'avenida con {cal:.1f} m de calzada'
        elif abs(t.get('pendiente') or 0) > 0.40 and L >= 20: motivo = f'pendiente del {abs(t["pendiente"]) * 100:.0f} % en {L:.0f} m'
        if motivo:
            m = t['puntos'][len(t['puntos']) // 2]
            b['puntos'].append({'tipo': 'vía', 'nombre': t.get('nombre', ''), 'motivo': motivo, 'sector': s['id'], **enlaces(*m)})

# la segunda regla necesita la mediana del barrio: el edificio que se sale de su barrio
for b in barrios.values(): b['mediana'] = statistics.median(b['h']) if b['h'] else 0
for b, uso, alt, pisos, fuente, a, cx, cz in piezas:
    if uso == 'edificio' and fuente not in ('medida', 'catastro') and alt > 30 and alt > 3 * b['mediana']:
        b['puntos'].append({'tipo': 'edificio', 'motivo': f'{alt:.0f} m donde la mediana es {b["mediana"]:.0f} m ({fuente})',
                            'sector': '', **enlaces(cx, cz)})

filas = []
for nombre, b in barrios.items():
    n = b['edificios'] + b['casas'] + b['vias']
    if not n: continue
    tot = sum(b['alturas'].values()) or 1
    no_medida = 1 - (b['alturas'].get('medida', 0) + b['alturas'].get('pisos', 0) + b['alturas'].get('catastro', 0)) / tot
    prioridad = round(100 * len(b['puntos']) / n + 10 * no_medida, 2)
    filas.append({'barrio': nombre, 'prioridad': prioridad, 'edificios': b['edificios'], 'casas': b['casas'], 'vias': b['vias'],
                  'vias_km': round(b['vias_km'], 1), 'mediana_altura_m': round(b['mediana'], 1),
                  'alturas_por_fuente': dict(b['alturas']), 'para_cotejar': len(b['puntos']),
                  'puntos': sorted(b['puntos'], key=lambda p: p['tipo'])[:40]})
filas.sort(key=lambda f: -f['prioridad'])

total_alt = defaultdict(int)
for b in barrios.values():
    for k, v in b['alturas'].items(): total_alt[k] += v
resumen = {'sectores': len(rutas), 'barrios': len(filas), 'edificios': sum(f['edificios'] for f in filas),
           'casas': sum(f['casas'] for f in filas), 'vias': sum(f['vias'] for f in filas),
           'vias_km': round(sum(f['vias_km'] for f in filas), 1), 'alturas_por_fuente': dict(total_alt),
           'para_cotejar': sum(f['para_cotejar'] for f in filas)}
salida = RAIZ / 'mundo' / 'valle' / 'fidelidad' / 'verificacion-zonas.json'
salida.write_text(json.dumps({'version': 1, 'fecha': date.today().isoformat(), 'resumen': resumen,
                              'reglas': __doc__.split('Qué marca como «para cotejar»:')[1].split('Uso:')[0].strip(),
                              'barrios': filas}, ensure_ascii=False, indent=1) + '\n')

# el informe para la persona que coteja con fotos
tot = sum(total_alt.values()) or 1
pct = lambda k: f'{100 * total_alt.get(k, 0) / tot:.1f} %'
md = [f'# La verificación del valle por zonas (primera pasada, {date.today().isoformat()})', '',
      '> La hace `python3 -B mundo/tuberia/valle/verificar_zonas.py`; el detalle, con cada punto y sus enlaces, queda en '
      '`mundo/valle/fidelidad/verificacion-zonas.json`. Es el punto 6 de la lista del autor del 14‑dic: primero se sabe dónde '
      'mirar y después se coteja con las fotos y se reconstruye. Las fotos solo se miran para comparar: ninguna entra al juego.', '',
      '## Lo que hay', '',
      f'- {resumen["sectores"]} sectores, {resumen["barrios"]} barrios, {resumen["edificios"]:,} edificios, {resumen["casas"]:,} casas '
      f'y {resumen["vias"]:,} vías a nivel ({resumen["vias_km"]:,} km).'.replace(',', ' '),
      f'- **Las alturas:** del catastro de Medellín {pct("catastro")} (`alturas_catastro.py`), medidas {pct("medida")}, por sus pisos {pct("pisos")}, estimadas {pct("estimada")} y de relleno '
      f'{pct("relleno")}. Lo que no viene del catastro es calculado: eso es lo primero que se coteja con las fotos.',
      f'- **Para cotejar:** {resumen["para_cotejar"]:,} puntos que no cuadran con las reglas de arriba.'.replace(',', ' '), '',
      '## Los 25 barrios por donde empezar', '',
      '| # | Barrio | Prioridad | Edificios + casas | Vías (km) | Mediana de altura | Para cotejar | Primer punto |',
      '|---|---|---|---|---|---|---|---|']
for i, f in enumerate(filas[:25], 1):
    p = f['puntos'][0] if f['puntos'] else None
    primero = f'[{p["motivo"]}]({p["fotos"]})' if p else '—'
    md.append(f'| {i} | {f["barrio"]} | {f["prioridad"]} | {f["edificios"] + f["casas"]} | {f["vias_km"]} | '
              f'{f["mediana_altura_m"]} m | {f["para_cotejar"]} | {primero} |')
md += ['', '## Cómo se coteja', '',
       '1. Se toma un barrio de la tabla y se abren sus puntos del JSON (cada uno trae el enlace al mapa abierto y a las fotos a pie de calle).',
       '2. Se anota lo que se ve: la altura en pisos, el ancho de la calle, si es casa o edificio, lo que falta o sobra.',
       '3. Lo anotado va a `mundo/valle/fidelidad/cotejo/<barrio>.json` (el paso que lo aplica al reconstruir está por hacer: '
       'docs/PLAN-VIVO.md, Fase 1); se vuelve a correr esta verificación y el barrio baja en la tabla.', '']
(RAIZ / 'docs' / 'VERIFICACION-VALLE.md').write_text('\n'.join(md))
print(f'✓ verificación: {resumen["barrios"]} barrios, {resumen["para_cotejar"]} puntos para cotejar; '
      f'alturas del catastro {pct("catastro")}, medidas {pct("medida")}, estimadas {pct("estimada")}, de relleno {pct("relleno")}')
