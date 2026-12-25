#!/usr/bin/env python3
"""Run City · la banda sonora (25-dic-2026), escrita como partitura: trece temas originales, uno por temporada y por lugar, con ritmos de
Colombia. Escribe contenido/run-city/musica.json, que toca juego/src/musica.js. Uso: python3 herramientas/hacer-musica.py
Melodía: «paso:grado/largo» (el grado 0 es la tónica, 7 la octava; en los menores, el séptimo grado sube solo sobre el acorde de dominante).
Acorde: semitonos desde la tónica y su clase. Percusión: X fuerte, x normal, o suave, . silencio. pasos: 16 (4/4) o 12 (6/8 y 3/4)."""
import json, os
MAY, MEN = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]
CL = {'M': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'M7': [0, 4, 7, 11]}
def ac(t):   # «77»: la séptima sobre el quinto grado (7 semitonos)
    for c in ('m7', 'M7', 'M', 'm', '7'):
        if t.endswith(c) and t[:-len(c)].isdigit(): return [int(t[:-len(c)]), c]
    raise ValueError(t)
def mel(l):
    o = []
    for b in l: o.append([[int(a.split(':')[0]), int(a.split(':')[1].split('/')[0]), int(a.split('/')[1])] for a in b.split()])
    return o
def T(id, nombre, genero, bpm, pasos, tono, modo, A, Am, B, Bm, voz, acomp, bajo, perc, plena, giro=0): return dict(id=id, nombre=nombre, genero=genero, bpm=bpm, pasos=pasos, tono=tono, modo=modo, giro=giro,
    A=dict(acordes=[ac(x) for x in A.split()], voz=mel(Am)), B=dict(acordes=[ac(x) for x in B.split()], voz=mel(Bm)), voces=voz, acompana=acomp, bajo=bajo, percusion=perc, plena=plena)
CUMBIA = dict(bombo='X.......x..x....', llamador='....x.......x...', alegre='x.xo.xx.x.xo.xxo', guacharaca='X.oxX.oxX.oxX.ox')
L = [
 T('portada', 'La rotativa duerme', 'Canción de cuna para una imprenta', 78, 16, 60, MAY, '0M 7M 9m 5M', ['0:4/4 4:5/2 6:4/2 8:2/8', '0:6/4 4:8/2 6:6/2 8:4/8', '0:7/4 4:9/2 6:7/2 8:5/8', '0:7/6 8:5/4 12:4/4'],
   '5M 0M 77 0M', ['0:10/4 4:9/2 6:7/2 8:5/8', '0:9/4 4:8/2 6:7/2 8:4/8', '0:8/4 4:6/2 6:4/2 8:3/8', '0:2/12'], ['cuerda', 'flauta'], ['cuerda', '0...1...2...1.3.'], '0:0/8 8:2/8', dict(maracas='o...o...o...o.o.'), {}),
 T('rotativa', 'La rotativa en blanco', 'Cumbia de imprenta', 92, 16, 57, MEN, '0m 0m 77 0m', ['0:4/2 2:4/1 3:4/1 4:5/2 6:4/2 8:2/4 12:0/2 14:2/2', '0:4/6 8:4/2 10:5/2 12:4/2 14:2/2', '0:6/2 2:6/1 3:6/1 4:8/2 6:6/2 8:4/4 12:3/2 14:1/2', '0:0/6 8:2/2 10:1/2 12:0/4'],
   '5m 0m 77 0m', ['0:10/3 3:9/3 6:7/2 8:5/4 12:7/4', '0:9/3 3:7/3 6:4/2 8:2/6', '0:8/3 3:6/3 6:4/2 8:3/2 10:4/2 12:6/2 14:8/2', '0:7/8 12:4/2 14:4/2'], ['gaita', 'acordeon'], ['acordeon', '....a.......a...'], '0:0/6 8:1/3 12:2/3', CUMBIA, dict(platillo='..x...x...x...x.', campana='X...x...X...x...')),
 T('neon', 'Avenida Neón', 'Electro del Caribe', 114, 16, 52, MEN, '0m7 8M7 3M 10M', ['0:4/3 3:6/3 6:7/4 12:6/2 14:4/2', '0:4/6 8:2/3 11:4/3 14:5/2', '0:6/3 3:4/3 6:2/4 12:4/2 14:6/2', '0:8/6 8:6/4 12:3/4'],
   '0m7 8M7 3M 10M', ['0:11/2 2:9/2 4:7/2 6:9/2 8:11/4 12:9/2 14:7/2', '0:9/2 2:7/2 4:5/2 6:7/2 8:9/6', '0:11/2 2:9/2 4:6/2 6:9/2 8:11/4 12:13/4', '0:10/6 8:8/8'], ['neon', 'campanilla'], ['piano', '..a...a...a..a..'], '0:0/2 3:0/2 6:0/2 8:0/2 11:2/2 14:3/2', dict(bombo='X...X...X...X...', palma='....X.......X...', platillo='..x...x...x...x.'), dict(maracas='oxoxoxoxoxoxoxox', alegre='...x..x....x..x.')),
 T('cartas', 'Cartas sin dirección', 'Bambuco', 88, 12, 55, MAY, '0M 9m 2m 77', ['0:4/2 2:7/1 3:8/2 5:9/1 6:9/3 9:8/1 10:7/1 11:8/1', '0:9/2 2:7/1 3:5/3 6:7/2 8:9/1 9:11/3', '0:10/2 2:9/1 3:8/3 6:12/2 8:10/1 9:8/3', '0:8/2 2:6/1 3:4/3 6:6/1 7:8/1 8:10/1 9:8/3'],
   '5M 0M 77 0M', ['0:12/3 3:10/3 6:7/2 8:10/1 9:12/3', '0:11/3 3:9/3 6:7/2 8:9/1 9:11/3', '0:10/2 2:8/1 3:6/3 6:8/1 7:10/1 8:8/1 9:6/3', '0:7/9'], ['flauta', 'tiple'], ['tiple', '.aa.aa.aa.aa'], '2:0/3 5:1/1 8:2/3 11:0/1', dict(maracas='x.oxoox.oxoo', bombo='..x..x..x..x'), dict(redoblante='x.xx.xx.xx.x')),
 T('sabana', 'Sabana Dorada', 'Joropo', 126, 12, 50, MEN, '0m 5m 77 0m', ['0:7/1 1:9/1 2:11/1 3:9/1 4:7/1 5:4/1 6:7/2 8:9/1 9:11/3', '0:12/1 1:10/1 2:7/1 3:10/1 4:12/1 5:10/1 6:7/2 8:5/1 9:3/3', '0:4/1 1:6/1 2:8/1 3:10/1 4:8/1 5:6/1 6:8/2 8:10/1 9:11/3', '0:9/2 2:8/1 3:7/6'],
   '5m 0m 77 0m', ['0:10/3 3:12/3 6:14/3 9:12/3', '0:11/3 3:9/3 6:7/6', '0:8/3 3:10/3 6:11/3 9:13/3', '0:14/6 6:11/3 9:7/3'], ['cuerda', 'flauta'], ['tiple', 'a..a.aa..a.a'], '0:0/3 6:2/2 9:1/2', dict(maracas='XooxooXooxoo'), dict(bombo='X.....x..x..', palma='...x.....x..')),
 T('freno', 'El arte de frenar', 'Bolero de semáforo', 74, 16, 53, MAY, '0M7 9m7 2m7 77', ['2:9/3 6:8/1 7:7/1 8:9/6', '0:11/3 4:9/2 6:7/2 8:5/6', '2:8/3 6:10/2 8:12/5 14:10/2', '0:8/4 6:6/2 8:4/6'],
   '2m7 77 0M7 9m7', ['0:10/4 4:12/4 8:14/6', '0:13/4 4:11/4 8:8/6', '0:9/3 3:11/3 6:13/2 8:11/6', '0:9/4 4:7/4 8:5/8'], ['piano', 'flauta'], ['piano', 'a.....a...a.....'], '0:0/6 6:2/2 8:0/4 14:1/2', dict(bombo='X.....o.x.......', aro='....x.......x...', maracas='x.o.x.o.x.o.x.o.'), dict(platillo='x.x.x.x.x.x.x.x.'), .16),
 T('petalo', 'Barandas en flor', 'Pop de cuerdas', 100, 16, 52, MAY, '0M 7M 9m 5M', ['0:7/2 2:8/2 4:9/4 8:11/4 12:9/2 14:8/2', '0:8/6 8:4/4 12:8/4', '0:9/2 2:8/2 4:7/4 8:5/4 12:7/4', '0:7/8 10:8/2 12:9/2 14:8/2'],
   '5M 0M 7M 0M', ['0:12/4 4:11/2 6:9/2 8:7/6', '0:11/4 4:9/2 6:8/2 8:7/6', '0:8/4 4:9/2 6:8/2 8:4/6', '0:7/12'], ['tiple', 'campanilla'], ['cuerda', '0.1.2.1.3.2.1.2.'], '0:0/6 6:0/2 8:0/6 14:2/2', dict(bombo='X.....x.X.......', palma='....X.......X...', platillo='x.xxx.x.x.xxx.xx'), dict(maracas='o.o.o.o.o.o.o.o.')),
 T('ladrillo', 'EMSAY cruza el mar', 'Porro', 106, 16, 55, MAY, '0M 77 77 0M', ['0:4/1 1:4/1 2:7/2 4:9/3 8:9/2 10:8/1 11:9/1 12:7/4', '0:8/3 3:8/1 4:10/3 8:8/2 10:6/2 12:4/4', '0:4/1 1:4/1 2:6/2 4:8/3 8:10/2 10:9/1 11:10/1 12:8/4', '0:9/3 3:8/1 4:7/6 12:4/2 14:4/2'],
   '5M 0M 77 0M', ['0:12/3 3:12/3 6:10/2 8:7/6', '0:11/3 3:11/3 6:9/2 8:7/6', '0:10/3 3:10/3 6:8/2 8:6/2 10:8/2 12:10/2 14:8/2', '0:7/4 4:9/2 6:11/2 8:14/6'], ['metales', 'gaita'], ['metales', '......a.......a.'], '0:0/4 4:1/4 8:2/4 12:1/4', dict(bombo='X.......x...x...', redoblante='o.xoo.xoo.xoo.xo', platillo='..X...X...X...X.'), dict(campana='x.x.x.xxx.x.x.xx', alegre='..xo..xo..xo..xx')),
 T('zocalo', 'El cielo también se reparte', 'Currulao', 100, 12, 60, MAY, '0M 5M 77 0M', ['0:7/1 1:9/1 2:11/1 3:9/2 5:7/1 6:9/2 8:7/1 9:4/3', '0:5/1 1:7/1 2:10/1 3:12/2 5:10/1 6:7/2 8:5/1 9:7/3', '0:8/1 1:10/1 2:13/1 3:11/2 5:10/1 6:8/2 8:6/1 9:8/3', '0:9/2 2:8/1 3:7/6 10:7/1 11:8/1'],
   '5M 0M 77 0M', ['0:12/3 3:10/3 6:7/3 9:10/3', '0:11/3 3:9/3 6:7/6', '0:10/3 3:8/3 6:6/3 9:8/3', '0:7/9'], ['marimba', 'flauta'], ['marimba', '0.12.10.12.3'], '0:0/3 5:0/1 6:2/3 11:1/1', dict(bombo='X..x.oX..x.o', alegre='..xx.x..xx.x', maracas='xoxoxoxoxoxo'), dict(llamador='.x..x..x..x.', palma='...X.....X..')),
 T('trueno', 'El Relámpago de la Tinta', 'Persecución nocturna', 134, 16, 47, MEN, '0m 0m 8M 77', ['0:7/2 3:7/1 4:9/2 6:7/2 8:4/2 11:4/1 12:6/2 14:7/2', '0:7/2 3:7/1 4:9/2 6:11/2 8:9/4 12:8/2 14:7/2', '0:9/2 3:9/1 4:7/2 6:5/2 8:7/4 12:5/2 14:7/2', '0:8/2 3:8/1 4:6/2 6:4/2 8:6/4 12:8/2 14:10/2'],
   '8M 77 0m 77', ['0:12/4 4:11/2 6:9/2 8:7/6', '0:11/4 4:10/2 6:8/2 8:6/6', '0:9/3 3:11/3 6:14/2 8:11/6', '0:13/4 4:11/4 8:8/4 12:10/4'], ['neon', 'metales'], ['cuerda', 'a..a..a.a..a..a.'], '0:0/1 2:0/1 3:3/1 4:0/1 6:0/1 8:0/1 10:0/1 11:3/1 12:2/1 14:1/1', dict(bombo='X..x..X...x.X...', redoblante='....X.......X..o', platillo='xxxxxxxxxxxxxxxx'), dict(campana='X..x..x.X..x..x.', palma='....X.......X...')),
 T('domingo', 'La primera edición', 'Cumbia de portada', 98, 16, 60, MAY, '0M 77 9m 5M', ['0:4/2 2:4/1 3:4/1 4:5/2 6:4/2 8:2/4 12:0/2 14:2/2', '0:6/2 2:6/1 3:6/1 4:8/2 6:6/2 8:4/4 12:3/2 14:1/2', '0:7/2 2:7/1 3:7/1 4:9/2 6:7/2 8:5/4 12:4/2 14:5/2', '0:7/6 8:5/2 10:7/2 12:8/2 14:9/2'],
   '5M 0M 77 0M', ['0:12/3 3:10/3 6:7/2 8:10/4 12:12/4', '0:11/3 3:9/3 6:7/2 8:9/6', '0:8/3 3:10/3 6:13/2 8:11/4 12:10/2 14:8/2', '0:9/4 4:8/2 6:8/2 8:7/8'], ['acordeon', 'metales'], ['tiple', '....a.a.....a.aa'], '0:0/6 8:1/3 12:2/3', CUMBIA, dict(platillo='..X...X...X...X.', campana='X...x...X...x.x.', palma='....X.......X...')),
 T('valle', 'Loma arriba', 'Pasillo', 132, 12, 52, MEN, '0m 5m 77 0m', ['0:4/2 2:7/2 4:9/2 6:8/2 8:7/4', '0:10/2 2:9/2 4:7/2 6:5/2 8:3/4', '0:6/2 2:8/2 4:10/2 6:8/2 8:6/4', '0:7/8 10:4/2'],
   '5m 0m 77 0m', ['0:12/4 4:10/2 6:7/2 8:10/4', '0:11/4 4:9/2 6:7/2 8:9/4', '0:10/2 2:8/2 4:6/2 6:8/2 8:10/2 10:8/2', '0:7/10'], ['tiple', 'flauta'], ['cuerda', '..a..a..a..a'], '0:0/4 6:2/2 8:1/4', dict(maracas='x.o.o.x.o.o.', bombo='X.....x.....'), dict(redoblante='x.xo.ox.xo.o', palma='....x...x...')),
 T('guatape', 'Zócalos', 'Paseo de embalse', 90, 16, 53, MAY, '0M 5M 77 0M', ['0:4/2 2:7/2 4:9/2 6:9/2 8:8/2 10:7/2 12:9/4', '0:10/3 3:9/1 4:7/4 8:5/2 10:7/2 12:10/4', '0:8/3 3:9/1 4:10/4 8:8/2 10:6/2 12:4/4', '0:7/8 12:4/2 14:4/2'],
   '5M 0M 77 0M', ['0:12/2 2:12/2 4:10/2 6:12/2 8:10/2 10:7/2 12:5/4', '0:11/2 2:11/2 4:9/2 6:11/2 8:9/2 10:7/2 12:4/4', '0:10/2 2:10/2 4:8/2 6:10/2 8:11/2 10:10/2 12:8/4', '0:9/4 4:8/2 6:8/2 8:7/8'], ['acordeon', 'cuerda'], ['cuerda', '0..1..2.0..1.2..'], '0:0/3 6:1/2 8:2/3 12:1/3', dict(guacharaca='X.oxX.oxX.oxX.ox', bombo='X.....x.x.....x.'), dict(alegre='..xxo.xx..xxo.xx', platillo='....x.......x...')),
]
for p in L:   # la partitura se revisa sola: compases completos y melodía sobre los acordes
    for s in 'AB':
        ok = tot = 0
        for (r, c), m in zip(p[s]['acordes'], p[s]['voz']):
            tonos = {(r + x) % 12 for x in CL[c]}; sube = (r + 4) % 12 == 11 and p['modo'][6] == 10
            for a, g, l in m:
                assert 0 <= a < p['pasos'] and a + l <= p['pasos'], (p['id'], s, a, g, l)
                n = (p['modo'][g % 7] + (1 if sube and g % 7 == 6 else 0)) % 12
                if a in (0, p['pasos'] // 2): tot += 1; ok += n in tonos
        assert ok / tot >= .85, (p['id'], s, ok, tot)
    for d in (p['percusion'], p['plena']):
        for k, v in d.items(): assert len(v) == p['pasos'], (p['id'], k, len(v))
    assert len(p['acompana'][1]) == p['pasos'], p['id']; p['bajo'] = mel([p['bajo']])[0]
D = dict(version=1, descripcion='La banda sonora de Run City: trece temas originales. Se arma con herramientas/hacer-musica.py.', temporadas=['rotativa', 'neon', 'cartas', 'sabana', 'freno', 'petalo', 'ladrillo', 'zocalo', 'trueno', 'domingo'], temas=L)
json.dump(D, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../contenido/run-city/musica.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print(f'✓ {len(L)} temas')
