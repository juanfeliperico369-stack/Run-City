"""La ruta de la bajada por Las Palmas (juego/src/bajada.js), sacada de las vías reales del valle.
   Sigue la calzada que baja de la Avenida de Las Palmas (el sentido desde → hasta de los tramos) y guarda un punto cada 4 m con su
   altura: contenido/run-city/bajada-palmas.json. Se corre otra vez si se rehace el mundo del valle, y
   después node herramientas/medir-bajada.mjs, que mide dónde hay asfalto.
   python3 herramientas/ruta-bajada.py            escribe el archivo
   python3 herramientas/ruta-bajada.py --comprobar   dice si el archivo sigue siendo el del mundo"""
import collections, glob, heapq, json, math, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
MUNDO, SALE = R / 'mundo/valle/ciudad', R / 'contenido/run-city/bajada-palmas.json'
INICIO, META, PASO = (16391, 22163), (15180, 22185), 4.0   # la recta que mira al valle y la recta que cae hacia El Poblado
T = []
for f in sorted(glob.glob(str(MUNDO / 'V*.json'))):
    d = json.loads(pathlib.Path(f).read_text('utf8')); ox, oz = d['origen'][:2]
    for t in d['tramos']:
        if 'Palmas' not in (t.get('nombre') or ''): continue
        H = t.get('h_cm')   # los puentes y los empalmes cortos no traen cota: va entre las de sus vecinos
        x = z = h = 0; P = []
        for i in range(0, len(t['p_cm']), 2):
            x += t['p_cm'][i]; z += t['p_cm'][i + 1]; h += H[i // 2] if H else 0
            P.append((ox + x / 100, oz + z / 100, h / 100 if H else None))
        T.append((t['desde'], t['hasta'], P, t['calzada_m']))
sale = collections.defaultdict(list); pos = {}
for i, (a, b, P, w) in enumerate(T):
    sale[a].append((b, sum(math.dist(P[k][:2], P[k + 1][:2]) for k in range(len(P) - 1)), i)); pos[a] = P[0]; pos[b] = P[-1]
def camino(a):
    D, pr, h = {a: 0}, {}, [(0, a)]
    while h:
        d, n = heapq.heappop(h)
        if d > D[n]: continue
        for m, L, i in sale[n]:
            if d + L < D.get(m, 1e18): D[m] = d + L; pr[m] = (n, i); heapq.heappush(h, (d + L, m))
    return D, pr
cerca = lambda q, n=16: sorted(pos, key=lambda k: math.dist(pos[k][:2], q))[:n]
mejor = None
for a in cerca(INICIO):
    D, pr = camino(a)
    for b in cerca(META):
        if b in D:
            c = D[b] + 6 * (math.dist(pos[a][:2], INICIO) + math.dist(pos[b][:2], META))
            if mejor is None or c < mejor[0]: mejor = (c, a, b, pr)
if not mejor: sys.exit('✗ no hay camino por la Avenida de Las Palmas entre el inicio y la meta')
_, a, n, pr = mejor; orden = []
while n != a: m, i = pr[n]; orden.append(i); n = m
P, W = [], []
for i in reversed(orden):
    if P and P[-1][2] is None: P[-1] = T[i][2][0]
    P += T[i][2][1 if P else 0:]; W += [T[i][3]] * (len(P) - len(W))
S = [0]
for k in range(1, len(P)): S.append(S[-1] + math.dist(P[k - 1][:2], P[k][:2]))
con = [k for k in range(len(P)) if P[k][2] is not None]
def cota(k):
    a = max((q for q in con if q <= k), default=con[0]); b = min((q for q in con if q >= k), default=con[-1])
    return P[a][2] if a == b else P[a][2] + (P[b][2] - P[a][2]) * (S[k] - S[a]) / ((S[b] - S[a]) or 1)
P = [(p[0], p[1], cota(k)) for k, p in enumerate(P)]
def en(s):
    k = 1
    while k < len(S) - 1 and S[k] < s: k += 1
    f = max(0, min(1, (s - S[k - 1]) / ((S[k] - S[k - 1]) or 1))); return [P[k - 1][j] + (P[k][j] - P[k - 1][j]) * f for j in range(3)]
Q = [en(k * PASO) for k in range(int(S[-1] / PASO) + 1)]
for _ in range(3): Q = [Q[0]] + [[(Q[k - 1][j] + 2 * Q[k][j] + Q[k + 1][j]) / 4 for j in range(3)] for k in range(1, len(Q) - 1)] + [Q[-1]]   # sin quiebres
A = [min(W[k] for k in range(len(P)) if abs(S[k] - q * PASO) <= 26 or (k and S[k - 1] <= q * PASO <= S[k])) for q in range(len(Q))]   # el angosto manda 26 m antes y después
anchos = [[0, A[0]]] + [[round(q * PASO), A[q]] for q in range(1, len(A)) if A[q] != A[q - 1]]
def difs(v): v = [round(x * 100) for x in v]; return [v[0]] + [v[k] - v[k - 1] for k in range(1, len(v))]
txt = json.dumps({'version': 1, 'nota': 'Generado por herramientas/ruta-bajada.py desde las vías del valle (© colaboradores de OpenStreetMap, ODbL): un punto cada paso_m; x, z y h en centímetros, el primero entero y los demás como diferencias; anchos: desde qué metro, cuánto mide la calzada.',
    'via': 'Avenida de Las Palmas', 'paso_m': PASO, 'anchos': anchos, 'x_cm': difs([q[0] for q in Q]), 'z_cm': difs([q[1] for q in Q]), 'h_cm': difs([q[2] for q in Q])}, ensure_ascii=False, separators=(',', ':')) + '\n'
g = lambda k: math.atan2(Q[k][0] - Q[k - 1][0], Q[k][1] - Q[k - 1][1])
r = min(PASO * 6 / max(1e-6, abs(math.remainder(g(k + 3) - g(k - 3), 2 * math.pi))) for k in range(4, len(Q) - 4))
print(f'{len(Q)} puntos, {S[-1]:.0f} m, de {Q[0][2]:.0f} a {Q[-1][2]:.0f} m de altura, anchos {anchos}, curva más cerrada {r:.0f} m')
def eje(x): x = json.loads(x); x.pop('lados_dm', None); return x   # los lados los pone medir-bajada.mjs
if '--comprobar' in sys.argv: sys.exit(0 if SALE.exists() and eje(SALE.read_text('utf8')) == eje(txt) else '✗ bajada-palmas.json no es la del mundo: corre herramientas/ruta-bajada.py')
SALE.write_text(txt, 'utf8')
