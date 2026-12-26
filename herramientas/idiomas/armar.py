"""Arma contenido/idiomas/<id>.json con lo de esta carpeta:
   interfaz.txt   una fila por grupo de textos, separados por |, en el mismo orden en todos los idiomas (el primero, español, es la clave);
   historia-<id>.txt   «etiqueta: traducción», donde la etiqueta dice de qué texto del contenido es (t1.reto, g12…), y si el español
                  cambia, la clave cambia sola; lo suelto va como «= español => traducción». Lo que falte sale en inglés.
   Revisa que ningún idioma tenga una fila de más o de menos ni pierda un {0}. python3 herramientas/idiomas/armar.py"""
import json, re, pathlib
A = pathlib.Path(__file__).parent; S = A.parent.parent / 'contenido' / 'idiomas'; S.mkdir(exist_ok=True)
R = A.parent.parent / 'contenido' / 'run-city'; leer = lambda f: json.loads((R / f).read_text('utf8'))
def claves():
    C = {}
    T = leer('temporadas.json')
    for t in T['temporadas']:
        for c in ('titulo', 'lugar', 'entrada', 'reto', 'cierre'): C[f"t{t['n']}.{c}"] = t[c]
    for e in T['ediciones']: C[e['id']] = e['nombre']
    for l, f in (('a', 'guion-acto1-valle'), ('b', 'guion-actos-2-3-valle'), ('c', 'guion-valle-guatape-extendido')):
        for i, x in enumerate(leer(f + '.json')['lineas']): C[f'{l}{i}'] = x['texto']
    for i, x in enumerate(leer('guion.json')): C[f'g{i}'] = x['texto']
    for i, m in enumerate(leer('misiones-prologo.json')['misiones']): C[f'mn{i}'] = m['nombre']
    for i, m in enumerate(leer('prologo.json')['misiones']):
        for j, x in enumerate(m['pasos']): C[f'mp{i}.{j}'] = x['texto']
    d = leer('acto1-llegada.json'); act = leer('actos-2-3-valle.json')['actos']
    for l, o in (('pa', d), ('pb', act[0]), ('pc', act[1])):
        for i, x in enumerate(o['pasos']): C[f'{l}{i}'] = x['texto']
        C[l + '.cierre'] = o['cierre']['texto']
    for i, m in enumerate(leer('racha-editorial.json')['mejoras']): C[f'r{i}'] = m['nombre']; C[f'r{i}.efecto'] = m['efecto']
    for x in leer('vestuario-temporadas.json')['items']: C[x['id']] = x['nombre']; C[x['id'] + '.c'] = x['causa']
    return C
CLAVES = claves()
B, k = {}, None
for l in (A / 'interfaz.txt').read_text('utf8').splitlines():
    if l.startswith('## '): k = l[3:].strip(); B[k] = []
    elif l.strip(): B[k].append(l.split('|'))
es = B.pop('es'); mal = 0
for k, filas in B.items():
    if len(filas) != len(es): print('✗', k, 'tiene', len(filas), 'filas y son', len(es)); mal += 1
    d = {}
    for i, (a, b) in enumerate(zip(es, filas)):
        if len(a) != len(b): print('✗', k, 'fila', i + 1, len(b), 'de', len(a), b[0]); mal += 1; continue
        for x, y in zip(a, b):
            if sorted(re.findall(r'\{\d\}', x)) != sorted(re.findall(r'\{\d\}', y)): print('✗', k, 'pierde un número:', x, '→', y); mal += 1
            d[x] = y
    h = A / f'historia-{k}.txt'
    for n, l in enumerate(h.read_text('utf8').splitlines() if h.exists() else []):
        if l.startswith('= '): x, y = l[2:].split(' => ')
        elif l.strip():
            t, y = l.split(': ', 1); x = CLAVES.get(t)
            if x is None: print('✗', k, 'línea', n + 1, 'no existe:', t); mal += 1; continue
        else: continue
        if sorted(re.findall(r'\{\d\}', x)) != sorted(re.findall(r'\{\d\}', y)): print('✗', k, 'pierde un número:', x); mal += 1
        d[x.strip()] = y.strip()
    # (25-dic) lo que se tradujo directo en el JSON (la historia y las páginas en inglés) se conserva: aquí solo se agrega o se corrige
    f = S / f'{k}.json'; ya = json.loads(f.read_text('utf8')) if f.exists() else {}; d = {**ya, **d}
    (S / f'{k}.json').write_text(json.dumps(d, ensure_ascii=False, indent=0) + '\n', 'utf8'); print('✓', k, len(d))
raise SystemExit(1 if mal else 0)
