#!/usr/bin/env python3
"""Run City · el formato compacto de los sectores del valle (formato 2, 2‑dic) y el índice compacto.

Por qué: con el valle urbano (3 064 sectores) el mundo pesaba 166 MB en crudo y el APK subía unos 5 MB por tanda. Lo que más pesa
son las huellas de los edificios y los puntos de las vías, en metros absolutos con dos decimales (`[16501.6, 31502.45]`). El
formato 2 los guarda como enteros relativos al origen del sector y, desde el segundo punto, como diferencias. Comprimido, el
valle queda en un 71 % (medido sobre 300 sectores al azar).

Qué cambia (el sector sigue en `version: 1`, la del contrato de orbe.py, y lleva además `formato: 2`):
  - objetos[].huella      → huella_dm: [x0, z0, dx1, dz1, …] en decímetros desde el origen del sector. Un edificio al
                             decímetro no se nota; es lo que más ahorra. Si al redondearla la huella se vuelve inválida para
                             shapely o para orbe.py (se cruza, repite un vértice, deja un lado degenerado o cambia de área; cerca
                             del 0,7 % del valle), va en huella_cm, al centímetro;
  - tramos[].puntos       → p_cm: lo mismo en centímetros, SIN pérdida. Los extremos tienen que caer exactos en sus nodos
                             (orbe.py los compara a 1e‑8), así que las vías no se redondean más;
  - relieve.alturas_m     → alturas_cm: la primera en centímetros y las demás como diferencias, SIN pérdida. Así las costuras
                             entre sectores siguen iguales;
  - tramos[].alturas      → h_cm (8‑dic): la cota de cada punto de la vía, igual que el relieve (la primera en centímetros y las
                             demás como diferencias). Es opcional: un tramo sin ella va recto entre sus nodos, con su pendiente;
  - los nodos, el agua, los hitos y lo demás quedan como estaban.
Los nombres de los campos cambian a propósito: un lector que no desarme el formato 2 falla a la vista en vez de leer mal.

El índice compacto (`formato: 2`): cada sector va como {id, dependencias}; la url (`<id>.json`) y el centro salen del id
(`V<i>_<j>`, con el lado de `tamano_m`). normalizar_indice los rellena.

Uso: python3 mundo/tuberia/sector_formato.py --convertir mundo/valle/ciudad   (pasa una carpeta al formato 2, sin recraquear)
     python3 mundo/tuberia/sector_formato.py --volver mundo/valle/ciudad      (la pasa de nuevo al formato 1)"""
import json, re, sys
from pathlib import Path

FORMATO = 2
_ID = re.compile(r'^V(\d+)_(\d+)$')


def _plano(pts, ox, oz, k):
    q = [(int(round((x - ox) * k)), int(round((z - oz) * k))) for x, z, *_ in pts]
    return [q[0][0], q[0][1]] + [c for a, b in zip(q, q[1:]) for c in (b[0] - a[0], b[1] - a[1])]


def _desplano(v, ox, oz, k):
    x, z = v[0], v[1]; out = [[(ox * k + x) / k, (oz * k + z) / k]]
    for i in range(2, len(v), 2):
        x += v[i]; z += v[i + 1]; out.append([(ox * k + x) / k, (oz * k + z) / k])
    return out


def _huella(h, ox, oz):
    """al decímetro si la huella aguanta el redondeo (válida, sin vértices repetidos y con su área); si no, al centímetro"""
    from shapely.geometry import Polygon   # solo al escribir: los lectores no necesitan shapely
    from orbe import poligono_simple       # la misma revisión del validador de sectores (lados degenerados con 1e‑8)
    dm = _plano(h, ox, oz, 10); r = _desplano(dm, ox, oz, 10)
    if not any(r[i] == r[(i + 1) % len(r)] for i in range(len(r))) and poligono_simple(r):
        p, q = Polygon(r), Polygon([c[:2] for c in h])
        if p.is_valid and abs(p.area - q.area) <= 0.05 * q.area + 0.5: return {'huella_dm': dm}
    return {'huella_cm': _plano(h, ox, oz, 100)}


def _dif(v):
    q = [int(round(x * 100)) for x in v]
    return [q[0]] + [b - a for a, b in zip(q, q[1:])] if q else []


def _acum(v):
    a, x = [], 0
    for d in v: x += d; a.append(x / 100)
    return a


def codificar(s):
    """un sector de formato 1 (un dict) → uno de formato 2 (otro dict; el de entrada no cambia)"""
    if s.get('formato') == FORMATO: return s
    ox, oz = s['origen']; out = dict(s); out['formato'] = FORMATO
    out['objetos'] = [{**{k: v for k, v in o.items() if k != 'huella'}, **_huella(o['huella'], ox, oz)} for o in s.get('objetos', [])]
    out['tramos'] = [{**{k: v for k, v in t.items() if k not in ('puntos', 'alturas')}, 'p_cm': _plano(t['puntos'], ox, oz, 100),
                      **({'h_cm': _dif(t['alturas'])} if 'alturas' in t else {})} for t in s.get('tramos', [])]
    if isinstance(s.get('relieve'), dict) and 'alturas_m' in s['relieve']:
        q = [int(round(v * 100)) for v in s['relieve']['alturas_m']]
        out['relieve'] = {**{k: v for k, v in s['relieve'].items() if k != 'alturas_m'}, 'alturas_cm': [q[0]] + [b - a for a, b in zip(q, q[1:])] if q else []}
    return out


def decodificar(s):
    """un sector de formato 2 → el de formato 1 de siempre (sin la marca `formato`); uno de formato 1 sale tal cual"""
    if not isinstance(s, dict) or s.get('formato') != FORMATO: return s
    ox, oz = s['origen']; s = dict(s); s.pop('formato')
    s['objetos'] = [{**{k: v for k, v in o.items() if k not in ('huella_dm', 'huella_cm')},
                     'huella': _desplano(o['huella_dm'], ox, oz, 10) if 'huella_dm' in o else _desplano(o['huella_cm'], ox, oz, 100)} for o in s.get('objetos', [])]
    s['tramos'] = [{**{k: v for k, v in t.items() if k not in ('p_cm', 'h_cm')}, 'puntos': _desplano(t['p_cm'], ox, oz, 100),
                    **({'alturas': _acum(t['h_cm'])} if 'h_cm' in t else {})} for t in s.get('tramos', [])]
    R = s.get('relieve')
    if isinstance(R, dict) and 'alturas_cm' in R:
        a, v = [], 0
        for d in R['alturas_cm']: v += d; a.append(v / 100)
        s['relieve'] = {**{k: x for k, x in R.items() if k != 'alturas_cm'}, 'alturas_m': a}
    return s


def leer(ruta):
    return decodificar(json.loads(Path(ruta).read_text(encoding='utf-8')))


def centro(sid, tam=250):
    m = _ID.match(sid)
    return ((int(m.group(1)) + 0.5) * tam, (int(m.group(2)) + 0.5) * tam) if m else None


def normalizar_indice(ind):
    """el índice con cada sector completo (id, x, z, url y dependencias), venga compacto o no"""
    tam = ind.get('tamano_m', 250); out = []
    for e in ind.get('sectores', []):
        e = {'id': e} if isinstance(e, str) else dict(e)
        if 'x' not in e or 'z' not in e:
            c = centro(e['id'], tam)
            if c: e['x'], e['z'] = c
        e.setdefault('url', e['id'] + '.json'); e.setdefault('dependencias', []); out.append(e)
    return {**{k: v for k, v in ind.items() if k != 'formato'}, 'sectores': out}


def compactar_indice(ind):
    """el índice compacto: cada sector, solo su id y sus dependencias (lo demás sale del id)"""
    tam = ind.get('tamano_m', 250); out = []
    for e in ind['sectores']:
        c = centro(e['id'], tam)
        if c is None or e.get('url', e['id'] + '.json') != e['id'] + '.json' or (('x' in e) and (e['x'], e['z']) != c):
            out.append(e); continue   # un sector que no sigue la regla queda completo
        out.append({'id': e['id'], 'dependencias': e.get('dependencias', [])})
    return {**ind, 'formato': FORMATO, 'sectores': out}


def _escribir(ruta, d):
    Path(ruta).write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')


if __name__ == '__main__':
    if len(sys.argv) != 3 or sys.argv[1] not in ('--convertir', '--volver'): sys.exit(__doc__)
    carpeta = Path(sys.argv[2]); ida = sys.argv[1] == '--convertir'; antes = despues = 0
    for f in sorted(carpeta.glob('V*.json')):
        raw = f.read_bytes(); s = json.loads(raw); n = codificar(s) if ida else decodificar(s)
        _escribir(f, n); antes += len(raw); despues += f.stat().st_size
    fi = carpeta / 'indice.json'; ind = json.loads(fi.read_text(encoding='utf-8'))
    ind = compactar_indice(normalizar_indice(ind)) if ida else {k: v for k, v in normalizar_indice(ind).items() if k != 'formato'}
    _escribir(fi, ind)
    fr = carpeta / 'resumen.json'   # los pesos del resumen, con los del formato nuevo
    if fr.exists():
        r = json.loads(fr.read_text(encoding='utf-8')); pesos = [f.stat().st_size for f in carpeta.glob('V*.json')]
        if 'peso_max_kb' in r: r['peso_max_kb'] = round(max(pesos) / 1024, 1); r['peso_total_kb'] = round(sum(pesos) / 1024, 1)
        fr.write_text(json.dumps(r, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'✓ {carpeta}: los sectores pasaron de {antes / 1e6:.1f} MB a {despues / 1e6:.1f} MB (formato {FORMATO if ida else 1}); el índice, {fi.stat().st_size / 1e3:.0f} KB')
