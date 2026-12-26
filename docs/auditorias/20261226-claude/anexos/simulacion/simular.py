#!/usr/bin/env python3
"""Auditoría 26-dic-2026 · simulación Monte Carlo del negocio de Run City (independiente de la del repositorio).
Uso: python3 simular.py   (pide numpy). Semilla fija. Todo lo marcado SUPUESTO no tiene fuente: cámbielo y vuelva a correr."""
import json, math, os
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))
TRM = 3386.60            # COP por US$, TRM del 26-dic-2026
SMMLV = 1_927_746        # salario mínimo 2027, Decreto 1985 de 2026
N = 40_000

def niveles(minutos):
    """niveles subidos según minutos jugados (curva del juego; 70 XP/min es el supuesto del repositorio)"""
    ruta = os.path.join(AQUI, '../../../../../contenido/run-city/temporadas.json')
    xp = json.load(open(ruta))['xp']
    cortes = np.array([k * xp['base'] + xp['paso'] * k * (k + 1) / 2 for k in range(1, 100)])
    return np.searchsorted(cortes, minutos * 70, 'right')

def tri(r, lo, mo, hi): return r.triangular(lo, mo, hi, N)
def logn(r, p50, p90): return p50 * np.exp(r.normal(0, 1, N) * math.log(p90 / p50) / 1.2816)

#  nombre: (tipo, a, b, c, explicación)   tri=mínimo/probable/máximo   log=mediana/percentil 90
V = {
 'jug_mes':  ('log', 500, 5000, None, 'Jugadores nuevos al mes, web+Android (SUPUESTO; la mediana de GameAnalytics para juegos con su SDK es 600-900)'),
 'deriva':   ('tri', .90, .96, 1.02, 'Cuánto se sostiene la llegada de un mes al siguiente (SUPUESTO)'),
 'minutos':  ('tri', 6, 15, 35, 'Minutos totales por persona, mediana (SUPUESTO, coherente con D1 22 % y D30 0,7 % de GameAnalytics)'),
 'mostrados':('tri', .4, .65, .85, 'Parte de los niveles que de verdad muestran un anuncio pagado (SUPUESTO)'),
 'ecpm':     ('tri', 0.8, 2.0, 3.5, 'US$ por mil anuncios, Latinoamérica Android (fuentes: 2-4 en video premiado; intersticial menor)'),
 'compra':   ('tri', .001, .005, .015, 'Parte que paga los US$ 3 de todo abierto (SUPUESTO)'),
 'steam':    ('log', 150, 2500, None, 'Copias en Steam en el primer año, a US$ 3 (SUPUESTO)'),
 'promo':    ('tri', 0, 300, 1500, 'Promoción al año, US$ (SUPUESTO)'),
 'legal':    ('tri', 150, 450, 900, 'Abogado (privacidad, términos) y registro de marca, una vez, US$ (SUPUESTO)'),
 'ia_mes':   ('tri', 20, 60, 200, 'Suscripciones de IA y herramientas al mes, US$ (SUPUESTO; el autor trabaja con varias)'),
 'impto':    ('tri', 0, .08, .20, 'Retenciones e impuestos sobre ingresos (SUPUESTO; lo define un contador)'),
}
def sortear(r, fijar=None):
    m = {}
    for k, (t, a, b, c, _) in V.items():
        m[k] = tri(r, a, b, c) if t == 'tri' else logn(r, a, b)
        if fijar and fijar[0] == k: m[k] = np.full(N, fijar[1])
    return m

def correr(meses, fijar=None, comunidad=1.0, semilla=261226):
    r = np.random.default_rng(semilla); m = sortear(r, fijar)
    disp = np.exp(r.normal(-1.2 ** 2 / 2, 1.2, (400, 1)))        # cola larga del tiempo de juego (media 1 en el factor)
    base = np.linspace(2, 80, 60)
    niv = np.array([niveles(np.minimum(b * np.exp(np.random.default_rng(7).normal(0, 1.5, 20000)), 3000)).mean() for b in base])
    niv_p = np.interp(m['minutos'], base, niv)
    ing_mes = np.zeros((meses, N))
    for t in range(meses):
        nuevos = m['jug_mes'] * comunidad * m['deriva'] ** t * np.exp(r.normal(-.125, .5, N))
        ads = nuevos * niv_p * m['mostrados'] * m['ecpm'] / 1000
        ventas = nuevos * m['compra'] * 3 * 0.85
        steam = m['steam'] * comunidad * 3 * 0.75 * 0.70 * (0.40 if t == 0 else 0.60 / 11 if t < 12 else 0.015)
        ing_mes[t] = (ads + ventas + steam) * (1 - m['impto'])
    costos = 25 + 100 + m['legal'] + m['promo'] * meses / 12 + (m['ia_mes'] + 2) * meses + 15 * meses / 12
    tiempo = 0.5 * SMMLV / TRM * meses                             # medio tiempo del autor, a salario mínimo (SUPUESTO)
    ing = ing_mes.sum(0)
    ult = ing_mes[-12:].mean(0) - (costos / meses)
    return ing, costos, ing - costos, ing - costos - tiempo, ult

def p(x): return [float(np.percentile(x, q)) for q in (10, 50, 90)]
def usd(x): return ('-' if x < -0.5 else '') + 'US$ ' + f'{abs(x):,.0f}'.replace(',', '.')
def cop(x): return ('-' if x < -0.0005 else '') + '$ ' + f'{abs(x) * TRM / 1e6:,.1f}'.replace(',', 'X').replace('.', ',').replace('X', '.') + ' M'
L = ['# Resultados de la simulación', '', f'{N} corridas, semilla fija. TRM 3.386,60 (26-dic-2026). Salario mínimo 2027: $ 1.927.746 COP = {usd(SMMLV / TRM)}.', '']
for titulo, com in (('Lanzando como está (con anuncios y venta ya conectados)', 1.0), ('Con comunidad armada antes (el triple de alcance, SUPUESTO)', 3.0)):
    L += [f'## {titulo}', '', '| Horizonte | Medida | P10 (mal) | Mediana | P90 (bien) |', '|---|---|---:|---:|---:|']
    for meses in (12, 36):
        ing, cos, neto, neto_t, ult = correr(meses, comunidad=com)
        for nom, x in (('Ingresos', ing), ('Costos en dinero', cos), ('Queda, sin contar su tiempo', neto), ('Queda, contando medio tiempo suyo', neto_t)):
            L.append(f'| {meses} meses | {nom} | ' + ' | '.join(f'{usd(v)} ({cop(v)})' for v in p(x)) + ' |')
        L.append(f'| {meses} meses | **Probabilidad de perder dinero** (sin su tiempo / con su tiempo) | {100*(neto<0).mean():.0f} % | {100*(neto_t<0).mean():.0f} % | |')
        L.append(f'| {meses} meses | **Probabilidad de ganar un salario mínimo al mes** (promedio de los últimos 12, ya sin costos) | {100*(ult>=SMMLV/TRM).mean():.1f} % | | |')
    L.append('')
L += ['## Qué pesa más (12 meses, lo que queda sin contar el tiempo; cada variable en su extremo bajo y alto)', '', '| Variable | Mediana con valor bajo | Mediana con valor alto | Diferencia |', '|---|---:|---:|---:|']
sens = []
for k, (t, a, b, c, _) in V.items():
    lo, hi = (a, c) if t == 'tri' else (a * a / b, b)
    x, y = (float(np.median(correr(12, (k, v))[2])) for v in (lo, hi)); sens.append((abs(y - x), k, x, y))
for d, k, x, y in sorted(sens, reverse=True): L.append(f'| {k} | {usd(x)} | {usd(y)} | {usd(d)} |')
L += ['', '## Supuestos', '', '| Variable | Forma | Valores | Qué es |', '|---|---|---|---|'] + [f'| {k} | {"triangular mín/probable/máx" if t=="tri" else "log-normal mediana/P90"} | {a} / {b}' + (f' / {c}' if c is not None else '') + f' | {e} |' for k, (t, a, b, c, e) in V.items()]
open(os.path.join(AQUI, 'resultados.md'), 'w').write('\n'.join(L) + '\n'); print('\n'.join(L))
