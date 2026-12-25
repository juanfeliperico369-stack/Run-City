#!/usr/bin/env python3
"""Run City · la simulación del negocio gratis (25-dic-2026). Lee los niveles y precios del juego, cruza tres escenarios y 20 000
primeros años posibles, y escribe docs/negocio/cifras-simulacion.md (las tablas) y docs/negocio/simulacion-run-city.xlsx (con fórmulas:
se cambian los supuestos y todo se recalcula). Uso: python3 herramientas/simular-negocio.py   (pide numpy y openpyxl)
Es una hipótesis, no un pronóstico: los supuestos están abajo, con su razón."""
import json, math, os
import numpy as np
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
T = json.load(open(R + '/contenido/run-city/temporadas.json')); N = json.load(open(R + '/contenido/run-city/negocio.json'))
XP, USD, POR_MINUTO = T['xp'], N['todo']['usd'], 70   # experiencia por minuto jugado: estimada de juego/src/progreso/niveles.js
ESC = ['Conservador', 'Probable', 'Optimista']
# clave: (nombre, conservador, probable, optimista, por qué)
S = {
 'play': ('Instalaciones en Google Play', 2500, 10000, 100000, 'Un juego independiente sin pauta. Parte de la simulación del 15-dic (8 000 de mediana, 80 000 en el 10 % mejor)'),
 'ios': ('Instalaciones en App Store', 0, 1500, 20000, 'Sale después y con menos público en Latinoamérica; en el conservador no alcanza a salir'),
 'web': ('Jugadores en la Página Oficial', 3000, 12000, 120000, 'Se juega sin instalar; depende de los videos cortos y los portales'),
 'pc': ('Descargas gratis para PC', 300, 1500, 15000, 'Un octavo de los que juegan en la web'),
 'min': ('Minutos que juega cada persona en total (mediana)', 12, 18, 30, 'La retención mediana de los juegos móviles es 22 % al día 1 y 0,7 % al día 30'),
 'visto': ('Parte de los avisos que sí se muestran', .60, .75, .85, 'Sin conexión no hay anuncio: sale el clasificado propio, que no paga'),
 'ecpm': ('Pago por mil anuncios en el teléfono (US$)', 1.5, 2.5, 5, 'Intersticial: Latinoamérica 1,8 a 3,4; global 3,5 a 6; EE. UU. 10 a 16'),
 'ecpmw': ('Pago por mil anuncios en la web (US$)', 1, 2, 4, 'La web suele pagar menos que la app'),
 'todo': ('Compran la versión desbloqueada', .003, .008, .018, 'Sin dato público confiable para un arcade a 3 dólares: se usa un rango bajo'),
 'cosm': ('Compran algo suelto', .002, .005, .012, 'Compite con la versión completa, que vale lo mismo que tres piezas'),
 'ticket': ('Lo que gasta quien compra suelto (US$)', 1, 1.3, 1.8, 'Las piezas valen entre 0,49 y 0,99'),
 'dona': ('Donan', .0005, .001, .003, 'De todos los jugadores, incluida la web'),
 'donat': ('Lo que da quien dona (US$)', 2, 3, 4, 'Las tres opciones son 1, 3 y 10'),
 'steam': ('Copias en Steam', 60, 300, 6000, 'El juego de pago mediano de 2026 llevaba US$ 1.728 brutos; cerca de la mitad vende menos de 100 copias'),
 'epic': ('Copias en Epic Games', 10, 60, 1500, 'Público menor para un independiente'),
 'ms': ('Copias en Microsoft Store', 10, 50, 800, 'Igual'),
 'fire': ('Copias en tabletas Fire (Amazon)', 2, 10, 200, 'Es lo que queda de la tienda de Amazon para juegos'),
 'neto': ('Lo que queda del precio tras precios regionales, impuestos y devoluciones', .65, .75, .80, 'En PC'),
 'cuentas': ('Cuentas de tiendas y dominio (US$)', 240, 340, 340, 'Google 25 (una vez), Apple 99 al año, Steam 100, Epic 100, dominio 15'),
 'promo': ('Promoción, ferias y registro de marca (US$)', 300, 900, 4000, 'Casi todo orgánico; no incluye el tiempo del autor'),
}
COM = {'play': .15, 'ios': .15, 'steam': .30, 'epic': 0, 'ms': .12, 'fire': .30, 'pagos': .08}

rng = np.random.default_rng(2512)
CORTES = np.array([k * XP['base'] + XP['paso'] * k * (k + 1) / 2 for k in range(1, 100)])   # experiencia para estar en el nivel k+1
def avisos(mediana):
    """niveles que sube cada persona: el tiempo total de juego va con cola larga (unos pocos juegan muchísimo)"""
    m = np.exp(rng.normal(math.log(mediana), 1.5, 400000)); return float(np.searchsorted(CORTES, m * POR_MINUTO, 'right').mean())
MED = np.array([5, 10, 18, 30, 45, 60]); AV = np.array([avisos(m) for m in MED])

def cuenta(v):
    a = np.interp(v['min'], MED, AV); movil = v['play'] + v['ios']; g = {}
    g['Anuncios'] = a * v['visto'] * (movil * v['ecpm'] + v['web'] * v['ecpmw']) / 1000 * (1 - v['todo'])
    g['Versión desbloqueada (teléfono)'] = v['todo'] * USD * (v['play'] * (1 - COM['play']) + v['ios'] * (1 - COM['ios']))
    g['Piezas sueltas'] = v['cosm'] * v['ticket'] * movil * .85
    g['Donaciones'] = v['dona'] * v['donat'] * (movil * .85 + (v['web'] + v['pc']) * (1 - COM['pagos']))
    g['Tiendas de PC y Fire'] = USD * v['neto'] * (v['steam'] * .70 + v['epic'] + v['ms'] * .88 + v['fire'] * .70)
    c = v['cuentas'] + v['promo']; t = sum(g.values()); return g, t, c, t - c, a

esc = [{k: S[k][1 + i] for k in S} for i in range(3)]; res = [cuenta(v) for v in esc]
n = 20000; z = rng.normal(0, 1, n); m = {}
for k, (_, lo, me, hi, _) in S.items():
    if k in ('play', 'ios', 'web', 'pc', 'steam', 'epic', 'ms', 'fire'):   # el alcance: cola larga, y si le va bien en un lado le va mejor en los demás
        m[k] = me * np.exp((.75 * z + .66 * rng.normal(0, 1, n)) * math.log(hi / me) / 1.2816)
    else: m[k] = rng.triangular(lo, me, max(hi, me * 1.0001), n)
_, ti, tc, tn, _ = cuenta(m); P = lambda x: [float(np.percentile(x, q)) for q in (10, 50, 90)]
def con(**c):
    v = dict(m); v.update({k: m[k] * f for k, f in c.items()}); return float(np.median(cuenta(v)[3]))
base = float(np.median(tn)); alc = ('play', 'ios', 'web', 'pc', 'steam', 'epic', 'ms', 'fire')
SEN = [('El doble de alcance (comunidad antes de lanzar)', con(**{k: 2 for k in alc})), ('El doble de compradores de la versión desbloqueada', con(todo=2)), ('El doble de tiempo de juego', con(min=2)),
       ('El doble de pago por anuncio', con(ecpm=2, ecpmw=2)), ('El doble de copias en Steam', con(steam=2)), ('Sin anuncios', con(ecpm=0, ecpmw=0))]
f = lambda x: ('−' if x < -.5 else '') + 'US$ ' + f'{abs(x):,.0f}'.replace(',', '.')
g1, t1, c1, n1, a1 = res[1]; movil1 = esc[1]['play']; porInst = (t1 - g1['Tiendas de PC y Fire'] - g1['Donaciones']) / (esc[1]['play'] + esc[1]['ios'] + esc[1]['web'])
horas = CORTES[-1] / POR_MINUTO / 60
L = ['<!-- Lo escribe herramientas/simular-negocio.py. No se edita a mano. -->', '# Las cifras de la simulación', '', '## Tres escenarios del primer año', '',
     '| | ' + ' | '.join(ESC) + ' |', '|---|---:|---:|---:|']
for k in g1: L.append(f'| {k} | ' + ' | '.join(f(r[0][k]) for r in res) + ' |')
L += ['| **Ingresos, ya sin comisiones** | ' + ' | '.join(f'**{f(r[1])}**' for r in res) + ' |', '| Costos | ' + ' | '.join(f(r[2]) for r in res) + ' |', '| **Lo que queda** | ' + ' | '.join(f'**{f(r[3])}**' for r in res) + ' |',
      '| Avisos por persona, en promedio | ' + ' | '.join(f'{r[4]:.1f}'.replace('.', ',') for r in res) + ' |', '',
      '## Veinte mil primeros años posibles', '', '| | Uno de cada diez es peor que esto | La mitad | Uno de cada diez es mejor que esto |', '|---|---:|---:|---:|',
      '| Ingresos | ' + ' | '.join(f(x) for x in P(ti)) + ' |', '| Lo que queda | ' + ' | '.join(f(x) for x in P(tn)) + ' |', '', f'Probabilidad de que deje ganancia el primer año: **{100 * float((tn > 0).mean()):.0f} %**, sin contar el tiempo del autor.', '',
      '## Qué mueve más el resultado', '', f'La mitad de los años deja {f(base)} o más. Si solo cambia una cosa:', '', '| Cambio | Lo que queda (mediana) | Diferencia |', '|---|---:|---:|'] + [f'| {a} | {f(b)} | {"+" if b >= base else ""}{f(b - base)} |' for a, b in sorted(SEN, key=lambda s: -s[1])]
L += ['', '## Cuánto vale cada jugador', '', '| | |', '|---|---:|', f'| Quien llega al nivel 100 y ve sus 99 avisos (a US$ 2,5 por mil) | US$ {99 * 2.5 / 1000:.2f} |'.replace('0.', '0,'), f'| Quien compra la versión desbloqueada, ya sin comisión | US$ {USD * .85:.2f} |'.replace('.', ',').replace('US$ 2,55', 'US$ 2,55'),
      f'| Horas para llegar al nivel 100 (a {POR_MINUTO} de experiencia por minuto) | {horas:.0f} |', f'| Lo que deja en promedio cada jugador gratis en el escenario probable | US$ {porInst:.3f} |'.replace('0.', '0,'), f'| Jugadores nuevos al mes para ganar US$ 1.000 al mes solo con el juego gratis | {1000 / porInst:,.0f} |'.replace(',', '.'), '',
      '## Los supuestos', '', '| Supuesto | ' + ' | '.join(ESC) + ' | Por qué |', '|---|---:|---:|---:|---|']
def num(x): return (f'{x * 100:.2f}'.rstrip('0').rstrip('.') + ' %' if 0 < x < 1 else f'{x:,.0f}' if x >= 100 or x == int(x) else f'{x}').replace(',', 'X').replace('.', ',').replace('X', '.')
L += [f'| {a} | {num(x)} | {num(y)} | {num(w)} | {q} |' for a, x, y, w, q in S.values()]
os.makedirs(R + '/docs/negocio', exist_ok=True); open(R + '/docs/negocio/cifras-simulacion.md', 'w').write('\n'.join(L) + '\n')

# la hoja de cálculo, con fórmulas
w = Workbook(); h = w.active; h.title = 'Supuestos'; neg = Font(bold=True); azul = Font(color='1F4E9E'); cab = PatternFill('solid', fgColor='F6ECD6')
h.append(['Cambia las cifras azules: la hoja «Resultado» se recalcula sola.']); h['A1'].font = neg; h.append(['Supuesto', *ESC, 'Por qué'])
fila = {}
def pone(k, a, vals, q, fmt):
    h.append([a, *vals, q]); r = h.max_row; fila[k] = r
    for c in 'BCD': h[f'{c}{r}'].font = azul; h[f'{c}{r}'].number_format = fmt
    h[f'E{r}'].alignment = Alignment(wrap_text=True, vertical='top'); h[f'A{r}'].alignment = Alignment(wrap_text=True, vertical='top')
for k, (a, x, y, o, q) in S.items(): pone(k, a, (x, y, o), q, '0.00%' if 0 < y < 1 else '#,##0.0' if y < 10 else '#,##0')
pone('avisos', 'Avisos (niveles subidos) por persona, en promedio', [round(r[4], 2) for r in res], 'Sale de los minutos de juego y de los 100 niveles del juego (herramientas/simular-negocio.py)', '0.0')
pone('usd', 'Precio de la versión desbloqueada (US$)', [USD] * 3, 'El que pidió el autor', '0.00')
for k, a, q in [('play', 'Comisión de Google Play', '15 % hasta el primer millón al año; en EE. UU., Europa y Reino Unido cambió en 2026'), ('ios', 'Comisión de App Store', '15 % con el programa para pequeños negocios'), ('steam', 'Comisión de Steam', '30 %'), ('epic', 'Comisión de Epic Games', '0 % del primer millón por producto y año'), ('ms', 'Comisión de Microsoft Store', '12 % en juegos'), ('fire', 'Comisión de Amazon', '30 % por prudencia'), ('pagos', 'Comisión del medio de donación', 'Depende del que elija el autor')]: pone('c_' + k, a, [COM[k]] * 3, q, '0%')
for c in 'ABCDE': h[f'{c}2'].font = neg; h[f'{c}2'].fill = cab
h.column_dimensions['A'].width = 52; h.column_dimensions['E'].width = 78
for c in 'BCD': h.column_dimensions[c].width = 14
h.freeze_panes = 'B3'; r2 = w.create_sheet('Resultado', 0); r2.append(['Run City · el primer año, en dólares', *ESC])
def F(t, c):
    import re; return '=' + re.sub(r'\{(\w+)\}', lambda x: f"Supuestos!{c}{fila[x.group(1)]}", t)
FO = [('Anuncios', '{avisos}*{visto}*(({play}+{ios})*{ecpm}+{web}*{ecpmw})/1000*(1-{todo})'), ('Versión desbloqueada (teléfono)', '{todo}*{usd}*({play}*(1-{c_play})+{ios}*(1-{c_ios}))'), ('Piezas sueltas', '{cosm}*{ticket}*({play}*(1-{c_play})+{ios}*(1-{c_ios}))'),
      ('Donaciones', '{dona}*{donat}*({play}*(1-{c_play})+{ios}*(1-{c_ios})+({web}+{pc})*(1-{c_pagos}))'), ('Tiendas de PC y Fire', '{usd}*{neto}*({steam}*(1-{c_steam})+{epic}*(1-{c_epic})+{ms}*(1-{c_ms})+{fire}*(1-{c_fire}))')]
for a, t in FO: r2.append([a] + [F(t, c) for c in 'BCD'])
r2.append(['Ingresos, ya sin comisiones'] + [f'=SUM({c}2:{c}6)' for c in 'BCD']); r2.append(['Costos'] + [F('{cuentas}+{promo}', c) for c in 'BCD']); r2.append(['Lo que queda'] + [f'={c}7-{c}8' for c in 'BCD'])
for c in 'ABCD':
    r2[f'{c}1'].font = neg; r2[f'{c}1'].fill = cab
    for i in (7, 9): r2[f'{c}{i}'].font = neg
    for i in range(2, 10): r2[f'{c}{i}'].number_format = '#,##0;-#,##0'
r2['A11'] = 'No incluye el tiempo del autor ni los impuestos de Colombia (los calcula un contador).'; r2['A12'] = 'Es una hipótesis para decidir, no un pronóstico.'
r2.column_dimensions['A'].width = 46
for c in 'BCD': r2.column_dimensions[c].width = 16
w.save(R + '/docs/negocio/simulacion-run-city.xlsx'); print('\n'.join(L[:52]))
