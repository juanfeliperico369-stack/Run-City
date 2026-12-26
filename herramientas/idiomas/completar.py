"""Pone en contenido/idiomas/<id>.json lo que falte de herramientas/idiomas/completar/<id>.json (la historia, las misiones, los objetivos y los
   avisos; español -> traducción). Nunca cambia lo que ya está traducido, así que se puede correr las veces que haga falta y después de unir
   cualquier rama. python3 herramientas/idiomas/completar.py"""
import json, pathlib
A = pathlib.Path(__file__).parent; S = A.parent.parent / 'contenido' / 'idiomas'
en = json.loads((S / 'en.json').read_text('utf8'))
for f in sorted((A / 'completar').glob('*.json')):
    d, g = json.loads((S / f.name).read_text('utf8')), json.loads(f.read_text('utf8')); n = 0
    for k, v in g.items():
        if k in en and k not in d: d[k] = v; n += 1
    (S / f.name).write_text(json.dumps(d, ensure_ascii=False, indent=0) + '\n', 'utf8'); print('✓', f.stem, '+' + str(n), 'faltan', sum(k not in d for k in en))
