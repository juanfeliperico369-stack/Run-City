#!/usr/bin/env node
/* Run City · Orbe II · el prototipo jugable de la expansión de Eón (PR #35: docs/orbe/ORBE-II-PLANO.md y territorio.json),
   hecho por Claude B para que la expansión vaya más rápido y bien hecha (pedido del autor del 29‑nov). No es todavía el
   mundo del jugador: sale en mundo/orbe/expansion-v2/ciudad/ y el juego solo lo abre con ?mundo=orbe-ii.
   - Los 24 sectores de hoy se copian tal cual (vías, edificios, hitos y agua). Solo cambian donde la isla crece: lo que era
     mar al norte y al oriente se vuelve tierra (el relieve sube suave desde la vieja orilla), y donde pasan los corredores
     nuevos (su vía, el piso igualado debajo y, si hiciera falta, un edificio que estorbe, que se anota en el resumen).
   - Las 70 celdas nuevas con tierra (las 5 de mar puro no se arman): relieve por región (la Cordillera de la Bruma y la Sierra
     del Faro altas, los Lagos Altos con tres lagunas, la Marisma baja, los llanos, las fincas y las playas), con la costa de
     Eón y ruido suave; los 5 corredores (RC‑01 a RC‑05) como carreteras con rasante suavizada (pendiente ≤ 11 %, curvas
     verticales y llegadas casi planas a los cruces) que salen de nodos de hoy (n84 y n_loma_alta; el RC‑01 sale del RC‑02
     porque la Colina del Viento cae en acantilado al norte), con el terreno acomodado a la vía (valles y pasos, no zanjas);
     los cruces con su nodo (o un puente corto si la vía de hoy va a otra altura); el piloto de Brisamar (plaza, cuadrícula
     de calles, casas de 1 a 3 pisos con el deco tropical, mercado, Casa de la Radio, muelle de madera sobre el mar, faro y
     el Paseo de la Brisa); las playas de la Brisa y de Punta Sal (arena en el relieve); y los 16 hitos de Eón.
   - Determinista (la misma entrada da la misma salida). Coordenadas del sector: x al oriente, z al norte.
   Uso: node mundo/orbe/expansion-v2/generar.mjs [carpeta de salida] */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from '../diseno/geo.mjs';
import { incorporarCircuito } from './ciclovia-brisamar.mjs';
import { costaIsla } from './isla.mjs';
import { zonaDe, secoSinRampa, distOrillaVieja } from './relieve.mjs';
import { relieveBase, relieveSeco } from '../diseno/generar.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SALIDA = path.resolve(process.argv[2] || path.join(AQUI, 'ciudad'));
const T = JSON.parse(fs.readFileSync(path.join(AQUI, 'territorio.json'), 'utf8'));
/* A6 (pedido del autor del 7‑dic, § 3.4): la isla dibujada como un todo. La costa de territorio.json es el control; la de verdad,
   con sus cabos, bahías y caletas, la da isla.mjs */
T.costa = costaIsla(T);
const DIR_LEG = path.join(AQUI, '..', 'ciudad');
const IND_LEG = JSON.parse(fs.readFileSync(path.join(DIR_LEG, 'indice.json'), 'utf8'));
const S = 500, N = 51, PASO = 10, { dentro, distPoligono, distPuntoSegmento, dist, r2 } = G;
const LEG = new Map(IND_LEG.sectores.map(s => [s.id, JSON.parse(fs.readFileSync(path.join(DIR_LEG, s.url), 'utf8'))]));
const CELDAS = new Map(T.sectores.map(s => [s.columna + ',' + s.fila, s]));
/* la paleta de cada región: el índice de su zona en contenido/run-city/zonas.json (las 15 de Run Scooter). Sin nieve: la
   biblia de Eón dice que en Orbe no nieva, así que la cordillera usa el bosque (zona_09) y no la cumbre (zona_14) */
const ZONA = { V: 0, P: 7, A: 10, M: 12, N: 2, J: 9, R: 14, C: 8, L: 14, F: 9, S: 8, B: 11, T: 11, H: 8, MAR: 0 };
const celda = (x, z) => CELDAS.get(Math.floor(x / S) + ',' + Math.floor(z / S)) || null;

/* ============ 1. El relieve ============ */
/* la altura de cada región (m), del plano de Eón: la sierra objetivo es de 180 a 260 m; las playas y la marisma, bajas */
const ALTO = { V: 6, P: 5, A: 9, M: 3, N: 20, J: 38, R: 28, C: 215, L: 135, F: 62, S: 160, B: 11, T: 3.5, H: 88, MAR: -8 };
const hashR = (i, j) => { let h = (i * 374761393 + j * 668265263) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function ruido(x, z, c) { const i = Math.floor(x / c), j = Math.floor(z / c), u = x / c - i, v = z / c - j, s = t => t * t * (3 - 2 * t); const a = hashR(i, j), b = hashR(i + 1, j), d = hashR(i, j + 1), e = hashR(i + 1, j + 1); return (a + (b - a) * s(u)) * (1 - s(v)) + (d + (e - d) * s(u)) * s(v) - 0.5; }
/* la altura de la región, interpolada entre los centros de las celdas (así no hay escalones entre regiones) */
function alturaRegion0(x, z) {
  const fx = Math.max(0, Math.min(9.999, x / S - 0.5)), fz = Math.max(0, Math.min(7.999, z / S - 0.5)), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
  const h = (c, f) => ALTO[(CELDAS.get(c + ',' + f) || { zona: 'MAR' }).zona] ?? 0;
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
}
/* A6: la región se lee con el dominio torcido (hasta ±260 m, con un ruido de 620 m), para que las montañas y los llanos no
   sigan la cuadrícula de las celdas: sin rombos ni círculos */
function alturaRegion(x, z) { return alturaRegion0(x + ruido(x + 911, z, 620) * 520, z + ruido(x, z - 377, 620) * 520); }
const suave = (a, b, t) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
/* A6: el ruido en cresta (0 en la cañada, 1 en el filo), para las crestas y las cañadas de la montaña */
const cresta = (x, z, c) => { const n = 1 - Math.abs(2 * ruido(x, z, c)); return n * n; };
/* las tres lagunas de los Lagos Altos (≈ 0,14 km² de agua, bajo el tope de 0,8 km² de Eón) */
const LAGUNAS = [[1000, 3350, 140, 105], [1255, 3480, 110, 85], [1120, 3610, 90, 70]].map(([x, z, a, b], k) => ({ id: 'laguna_alta_' + (k + 1), c: [x, z], a, b, poligono: Array.from({ length: 18 }, (_, i) => [r2(x + Math.cos(i / 18 * Math.PI * 2) * a), r2(z + Math.sin(i / 18 * Math.PI * 2) * b)]) }));
for (const L of LAGUNAS) L.nivel = null;   // se calcula abajo, con alturaNueva ya definida
function alturaNueva(x, z) {
  const p = [x, z];
  if (!dentro(p, T.costa)) return -1.5 - Math.min(distPoligono(p, T.costa), 300) * 0.03;
  const hb0 = alturaRegion(x, z), d = distPoligono(p, T.costa), amp = 1.2 + Math.max(0, hb0) * 0.07;
  /* A6: donde el terreno ya es alto, crestas y cañadas (de 380, 170 y 90 m); los llanos y la costa quedan suaves */
  const monte = suave(35, 170, hb0), hb = hb0 + (monte ? hb0 * monte * (0.24 * (cresta(x, z, 380) - 0.42) + 0.1 * (cresta(x + 170, z - 90, 170) - 0.42) + 0.04 * (cresta(x - 60, z + 220, 90) - 0.42)) : 0);
  return 0.5 + (hb - 0.5) * suave(0, 220, d) + (ruido(x, z, 95) * 1.4 + ruido(x, z, 37) * 0.6) * amp * suave(0, 60, d);
}
/* el relieve de hoy en un punto (bilineal sobre su sector), o null fuera de los 24 sectores */
function alturaLegado(x, z) {
  const id = IND_LEG.sectores.find(s => Math.abs(s.x - x) <= S / 2 && Math.abs(s.z - z) <= S / 2)?.id; if (!id) return null;
  const s = LEG.get(id), r = s.relieve, u = (x - s.origen[0]) / PASO, v = (z - s.origen[1]) / PASO;
  const i = Math.max(0, Math.min(r.nx - 2, Math.floor(u))), j = Math.max(0, Math.min(r.nz - 2, Math.floor(v))), f = Math.min(1, Math.max(0, u - i)), g = Math.min(1, Math.max(0, v - j)), h = r.alturas_m, k = j * r.nx + i;
  return (h[k] * (1 - f) + h[k + 1] * f) * (1 - g) + (h[k + r.nx] * (1 - f) + h[k + r.nx + 1] * f) * g;
}
/* ============ 1 bis. Las playas (O2‑B3): la Playa de la Brisa en la bahía de Brisamar y la de Punta Sal ============ */
/* el pedazo de costa entre los puntos del contorno más cercanos a «a» y a «b», por el lado más corto */
function tramoDeCosta(pol, a, b) {
  const proy = p => { let m = { d: Infinity }; for (let i = 0; i < pol.length; i++) { const q = G.proyectar(p, pol[i], pol[(i + 1) % pol.length]), d = dist(p, q.punto); if (d < m.d) m = { d, i, punto: q.punto }; } return m; };
  const A = proy(a), B = proy(b), n = pol.length, ida = [A.punto], vuelta = [A.punto];
  for (let i = A.i; i !== B.i; i = (i + 1) % n) ida.push(pol[(i + 1) % n]);
  for (let i = A.i; i !== B.i; i = (i - 1 + n) % n) vuelta.push(pol[i]);
  ida.push(B.punto); vuelta.push(B.punto);
  return G.longitud(ida) <= G.longitud(vuelta) ? ida : vuelta;
}
/* cada playa es una franja de arena de «ancho» m junto al agua: baja de 1,5 m (donde empieza el paseo) a 0,2 m en la orilla
   y sigue suave bajo el agua; tierra adentro, el terreno vuelve a su altura en 90 m (una berma, sin escalones). La arena la
   pinta el juego por la altura (menos de 1,6 m), así que no hay nada pintado encima: es el relieve. «adentro» es el lado de
   la isla (+1 a la izquierda del sentido de la línea, −1 a la derecha) */
const PLAYAS = [
  { id: 'playa_brisa', nombre: 'Playa de la Brisa', desde: [5280, 3600], hasta: [4560, 4170], ancho: 60 },
  { id: 'playa_punta_sal', nombre: 'Playa de Punta Sal', desde: [5000, 750], hasta: [5290, 1220], ancho: 55 }
].map(P => {
  const base = tramoDeCosta(T.costa, P.desde, P.hasta), linea = densificar(base, 10), mitad = G.enPolilinea(linea, G.longitud(linea) / 2);
  const adentro = dentro(G.add(mitad.punto, G.mul(G.perp(mitad.dir), 30)), T.costa) ? 1 : -1;
  return { ...P, base, linea, adentro, caja: G.caja(linea, P.ancho + 95) };
});
function enPlaya(p) {
  let m = null;
  for (const P of PLAYAS) {
    if (p[0] < P.caja[0] || p[0] > P.caja[2] || p[1] < P.caja[1] || p[1] > P.caja[3]) continue;
    let d = Infinity; for (let i = 1; i < P.linea.length; i++) d = Math.min(d, distPuntoSegmento(p, P.linea[i - 1], P.linea[i]));
    if (d < P.ancho + 90 && (!m || d < m.d)) m = { P, d };
  }
  return m;
}
function conPlaya(p, h) {
  const b = enPlaya(p); if (!b) return h;
  const { P, d } = b;
  if (!dentro(p, T.costa)) return Math.max(h, 0.2 - d * 0.04);
  if (d <= P.ancho) return 0.2 + 1.3 * d / P.ancho;
  return 1.5 + (h - 1.5) * suave(P.ancho, P.ancho + 90, d);
}
/* la altura de Orbe II: dentro de la isla de hoy, la de hoy; en lo que era mar y ahora es tierra, sube suave desde la vieja
   orilla (una franja baja de 140 m, como una antigua llanura costera); en las celdas nuevas, la de su región */
/* A6: la orilla vieja (los 70 m de la ciudad de hoy junto a sus antiguos acantilados del norte y del oriente, que ya quedan
   tierra adentro) pierde su rampa al mar, como en el relieve v2 (relieve.mjs); el río, los canales y las lagunas de hoy siguen
   recortando lo suyo. Así la ciudad no queda como un rectángulo con su playa vieja alrededor */
function orillaVieja(p) { const base = relieveBase(p), seco = relieveSeco(p); return Math.min(secoSinRampa(p), base < seco - 1e-6 ? base : Infinity); }
function alturaBase(x, z) {
  const p = [x, z], hl = alturaLegado(x, z);
  if (hl !== null && dentro(p, IND_LEG.costa)) return zonaDe(p) === 'orilla' ? orillaVieja(p) : hl;
  const hn = alturaNueva(x, z);
  /* A6: la tierra nueva nace del relieve seco de hoy en la antigua orilla y se funde con el de Orbe II en 450 m (antes era una
     franja baja de 140 m pegada a la ciudad); junto a la costa nueva, el seco también baja al mar */
  if (dentro(p, T.costa)) {
    const s = suave(0, 450, distOrillaVieja(p));
    if (s < 1) { const seco = 0.5 + (secoSinRampa(p) - 0.5) * suave(0, 220, distPoligono(p, T.costa)); return conPlaya(p, seco * (1 - s) + hn * s); }
  } else if (hl !== null) return Math.min(hl, hn);   // el mar junto a la ciudad de hoy
  /* las lagunas: el fondo baja hasta 4 m bajo su nivel y la orilla sube suave (35 % del radio) hasta el terreno */
  for (const L of LAGUNAS) { const k = Math.hypot((x - L.c[0]) / L.a, (z - L.c[1]) / L.b); if (k < 1) return L.nivel - 0.4 - (1 - k) * 4; if (k < 1.35) return L.nivel + 0.3 + (hn - L.nivel - 0.3) * suave(1, 1.35, k); }
  return conPlaya(p, hn);
}

for (const L of LAGUNAS) L.nivel = r2(alturaNueva(L.c[0], L.c[1]) - 0.8);

/* ============ 1 ter. Los ríos (A6: «montañas, valles y ríos») ============ */
/* Cada río se dibuja con su trazado (de la montaña al mar, por los valles de las regiones), se le pone un meandro suave y se
   cava su cauce: el nivel del agua nunca sube y queda 0,9 m o más bajo el terreno; el cauce, 1,6 m bajo el agua, y las
   orillas suben al 45 % hasta el terreno (un valle, no una zanja). El ancho crece hacia la boca. Donde una vía nueva lo cruza,
   la vía pasa en un puente (abajo, 2 bis). */
const RIOS = [
  { id: 'rio_lagos', nombre: 'Río de los Lagos', ancho: [5, 12], de: 'laguna_alta_1', puntos: [[862, 3330], [760, 3300], [640, 3330], [520, 3285], [420, 3230], [330, 3185], [200, 3170]] },
  { id: 'quebrada_bruma', nombre: 'Quebrada de la Bruma', ancho: [3, 8], puntos: [[2120, 3640], [2170, 3740], [2240, 3840], [2300, 3920], [2345, 4000], [2360, 4090]] },
  { id: 'rio_fincas', nombre: 'Río de las Fincas', ancho: [5, 18], puntos: [[3330, 3010], [3480, 2820], [3660, 2580], [3800, 2380], [3950, 2200], [4150, 2110], [4400, 2150], [4650, 2250], [4850, 2330], [5040, 2380], [5180, 2395]] }
].map(R => {
  /* el trazado cada 10 m, con un meandro de hasta 22 m que se apaga en las puntas */
  const base = densificar(R.puntos, 10), L = G.longitud(base), pts = [];
  let acc = 0;
  for (let i = 0; i < base.length; i++) {
    if (i) acc += dist(base[i - 1], base[i]);
    const a = base[Math.max(0, i - 1)], b = base[Math.min(base.length - 1, i + 1)], n = G.perp(G.norm(G.sub(b, a))), k = suave(0, 120, acc) * suave(0, 120, L - acc);
    pts.push(G.add(base[i], G.mul(n, ruido(acc, R.id.length * 97, 140) * 44 * k)));
  }
  const S0 = [0]; for (let i = 1; i < pts.length; i++) S0.push(S0[i - 1] + dist(pts[i - 1], pts[i]));
  const lago = LAGUNAS.find(Lg => Lg.id === R.de);
  let nivel = lago ? lago.nivel : Infinity;
  const q = pts.map((p, i) => {
    const t = alturaBase(p[0], p[1]);
    nivel = Math.max(0.05, Math.min(nivel - (i ? 0.002 * (S0[i] - S0[i - 1]) : 0), t - 0.9));
    return [r2(p[0]), r2(p[1]), r2(nivel), r2(R.ancho[0] + (R.ancho[1] - R.ancho[0]) * S0[i] / S0.at(-1))];
  });
  return { ...R, q, caja: G.caja(q, 60) };
});
const rioRej = new G.Rejilla(60);
for (const R of RIOS) for (let i = 1; i < R.q.length; i++) rioRej.agregar({ R, a: R.q[i - 1], b: R.q[i] }, G.caja([R.q[i - 1], R.q[i]], R.q[i][3] / 2 + 160));
/* el terreno que quiere el río en p (o null): el cauce bajo el agua y las orillas al 45 %, que a más de 30 m del agua se
   empinan (un cañón en la montaña) hasta encontrar el terreno antes de 160 m: sin bordes cuadrados */
function cauceRio(p) {
  let m = null;
  for (const sg of rioRej.buscar(G.caja([p], 0))) {
    const pr = G.proyectar(p, sg.a, sg.b), d = dist(p, pr.punto), t = pr.t, nv = sg.a[2] + (sg.b[2] - sg.a[2]) * t, w = sg.a[3] + (sg.b[3] - sg.a[3]) * t;
    const e = Math.max(0, d - w / 2), h = d < w / 2 ? nv - 1.6 + 1.2 * (2 * d / w) ** 2 : nv + 0.4 + e * 0.45 + Math.max(0, e - 30) ** 2 * 0.02;
    if (!m || h < m) m = h;
  }
  return m;
}

/* ============ 2. Las vías: el piloto de Brisamar y los corredores ============ */
const nodos = new Map(), tramos = [], objetos = [], hitos = [], quitados = [];
const nodoLegado = id => { for (const s of LEG.values()) { const n = s.nodos.find(m => m.id === id); if (n) return n; } return null; };
const nuevoNodo = (id, p, h, cruce = 'prioridad') => { const n = { id, posicion: [r2(p[0]), r2(p[1])], altura_m: r2(h), cruce }; nodos.set(id, n); return n; };
const TIPOS = { carretera: { ancho_m: 10, calzada_m: 7, anden_m: 1.5, carriles: 2 }, local: { ancho_m: 10.4, calzada_m: 6, anden_m: 2.2, carriles: 2 } };
let nT = 0;
function agregarTramo(desde, hasta, pts, tipo, nombre, extra = {}) {
  const L = G.longitud(pts); if (L < 1) return null;
  const t = { id: 'o2v' + (++nT), red: 'vial', desde: desde.id, hasta: hasta.id, ...TIPOS[tipo], pendiente: Number(((hasta.altura_m - desde.altura_m) / L).toFixed(5)), nivel: 0, tipo, nombre, puntos: pts.map(p => [r2(p[0]), r2(p[1])]), ...extra };
  tramos.push(t); return t;
}
/* el piloto de Brisamar: una cuadrícula de 60 m alrededor de la Plaza del Viento (la manzana del centro es la plaza); solo
   las calles en tierra firme (dentro de la costa y a más de 1,4 m sobre el mar: la playa queda libre) */
const PLAZA = T.hitos.find(h => h.id === 'plaza_brisamar').posicion, XS = [-150, -90, -30, 30, 90, 150, 210].map(d => PLAZA[0] + d), ZS = [-150, -90, -30, 30, 90, 150].map(d => PLAZA[1] + d);
const firme = p => dentro(p, T.costa) && alturaBase(p[0], p[1]) > 1.4;
const rejilla = new Map(), clave = (i, j) => i + ',' + j;
XS.forEach((x, i) => ZS.forEach((z, j) => { if (firme([x, z])) rejilla.set(clave(i, j), nuevoNodo(`o2_br_${i}_${j}`, [x, z], alturaBase(x, z), 'cebra')); }));
const tramoRecto = (a, b, tipo, nombre) => { if (![0.25, 0.5, 0.75].every(t => firme([a.posicion[0] + (b.posicion[0] - a.posicion[0]) * t, a.posicion[1] + (b.posicion[1] - a.posicion[1]) * t]))) return null; return agregarTramo(a, b, [a.posicion, b.posicion], tipo, nombre); };
XS.forEach((_, i) => ZS.forEach((_, j) => {
  const a = rejilla.get(clave(i, j)); if (!a) return;
  const e = rejilla.get(clave(i + 1, j)), n = rejilla.get(clave(i, j + 1));
  if (e) tramoRecto(a, e, 'local', 'Calle de la Brisa ' + (j + 1));
  if (n) tramoRecto(a, n, 'local', 'Carrera del Muelle ' + (i + 1));
}));
const nodoBrisamarCercano = p => { let m = null, d = Infinity; for (const n of rejilla.values()) { const k = dist(n.posicion, p); if (k < d && tramos.some(t => t.desde === n.id || t.hasta === n.id)) { d = k; m = n; } } return m; };
/* un corredor: densificado cada 12 m, rasante suavizada (media móvil y pendiente ≤ 11 %), cortado en tramos de unos 50 m (así
   la rasante, que el juego dibuja recta entre nodos, sigue la curva vertical sin quiebres bruscos) */
const corredores = [];
function rasante(pts, h0, h1, m = 0.11) {
  const n = pts.length, sa = [0]; for (let i = 1; i < n; i++) sa.push(sa[i - 1] + dist(pts[i - 1], pts[i]));
  const L = sa[n - 1], h = pts.map(p => alturaBase(p[0], p[1]) + 0.15);
  for (let pasada = 0; pasada < 3; pasada++) { const g = h.slice(); for (let i = 1; i < n - 1; i++) { let a = 0, c = 0; for (let k = -5; k <= 5; k++) { const j = i + k; if (j >= 0 && j < n) { a += g[j]; c++; } } h[i] = a / c; } }
  if (h0 !== null) h[0] = h0; if (h1 !== null) h[n - 1] = h1;
  /* la pendiente ≤ m en todo el recorrido (≤ 3 % en los 30 m de llegada a cada cruce de los extremos, para que las vías que
     se encuentran en un nodo lleguen casi planas y no se pisen a distinta altura) y los dos extremos exactos: cada punto
     queda en el cono que se alcanza desde los dos nodos (si el terreno baja más rápido, la vía va en terraplén; si sube
     más rápido, en corte) */
  const mi = i => (sa[i] <= 30 || L - sa[i - 1] <= 30 ? 0.03 : m), sube = [0]; for (let i = 1; i < n; i++) sube.push(sube[i - 1] + mi(i) * (sa[i] - sa[i - 1]));
  const resta = i => sube[n - 1] - sube[i];
  if (h0 !== null && h1 !== null && Math.abs(h1 - h0) > sube[n - 1] + 1e-6) throw new Error('rasante imposible: ' + (h1 - h0).toFixed(1) + ' m en ' + Math.round(L) + ' m');
  const lo = i => Math.max(h0 !== null ? h0 - sube[i] : -Infinity, h1 !== null ? h1 - resta(i) : -Infinity);
  const hi = i => Math.min(h0 !== null ? h0 + sube[i] : Infinity, h1 !== null ? h1 + resta(i) : Infinity);
  const acotar = () => { for (let i = 1; i < n; i++) { const d = mi(i) * (sa[i] - sa[i - 1]); h[i] = Math.min(hi(i), Math.max(lo(i), Math.min(h[i - 1] + d, Math.max(h[i - 1] - d, h[i])))); } };
  acotar();
  /* las curvas verticales: donde la vía pasa de subir a bajar (o al revés) se redondea (media de ±48 m) y se vuelve a acotar,
     para que no haya picos ni hundidas bruscas en los nodos */
  for (let pasada = 0; pasada < 2; pasada++) { const g = h.slice(); for (let i = 1; i < n - 1; i++) { let a = 0, c = 0; for (let k = -4; k <= 4; k++) { const j = i + k; if (j >= 0 && j < n) { a += g[j]; c++; } } h[i] = a / c; } }
  acotar();
  return h;
}
function densificar(pl, paso = 12) { const out = [pl[0]]; for (let i = 1; i < pl.length; i++) { const a = pl[i - 1], b = pl[i], n = Math.max(1, Math.ceil(dist(a, b) / paso)); for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return out; }
function construirCorredor(c, nodoIni, nodoFin, pts, tipo = 'carretera') {
  const d = densificar(pts), h = rasante(d, nodoIni.altura_m, nodoFin.altura_m);
  const info = { id: c.id, nombre: c.nombre, pts: d, h, nodos: [] };
  let ini = 0, prev = nodoIni, acc = 0;
  for (let i = 1; i < d.length; i++) {
    acc += dist(d[i - 1], d[i]);
    const ultimo = i === d.length - 1;
    if (acc >= 50 || ultimo) {
      const n = ultimo ? nodoFin : nuevoNodo(`o2_${c.id.toLowerCase().replace('-', '')}_${info.nodos.length + 1}`, d[i], h[i]);
      if (!ultimo) info.nodos.push({ n, i });
      agregarTramo(prev, n, d.slice(ini, i + 1), tipo, c.nombre);
      prev = n; ini = i; acc = 0;
    }
  }
  corredores.push(info); return info;
}
const C = id => T.caminos.find(c => c.id === id);
const nodoDeLegado = id => { const n = nodoLegado(id); if (!n) throw new Error('no existe el nodo de hoy ' + id); nodos.set(n.id, n); return n; };
/* RC‑02, el Corredor Costero Oriental: de n84 por el valle del oriente (donde la isla de hoy baja suave) a Brisamar */
const rc02 = C('RC-02'), pFin2 = nodoBrisamarCercano(rc02.puntos[rc02.puntos.length - 2]);
/* sale de n84 hacia el nororiente y no derecho al norte: así no corta dos veces la cola en gancho de la Ciclovía de las Lomas,
   que termina a 4 m del nodo */
const i02 = construirCorredor(rc02, nodoDeLegado(rc02.origen_nodo), pFin2, [rc02.puntos[0], [2585, 1478], ...rc02.puntos.slice(1, -1), pFin2.posicion]);
/* RC‑01, la Carretera de la República, a Brisamar por el Mirador de la Bruma (donde llega el RC‑03). En el plano sale de la
   Colina del Viento (n_colina_v, a 112 m), pero al norte la colina cae en acantilado hasta la vieja costa (100 m en 100 m):
   ninguna vía baja ahí sin horquillas. El prototipo la saca del RC‑02 en el valle del oriente, a la altura de su segundo punto,
   y sigue el trazado de Eón desde los llanos del norte. La bajada de la colina queda como propuesta (horquillas o un sendero) */
const rc01 = C('RC-01'), iMir = rc01.puntos.findIndex(p => p[0] === 3070 && p[1] === 3070);
const nMirador = nuevoNodo('o2_mirador_bruma', [3070, 3070], 0, 'prioridad');
const pFin = nodoBrisamarCercano(rc01.puntos[rc01.puntos.length - 2]);
const sale01 = i02.nodos.reduce((m, o) => (dist(o.n.posicion, [2690, 1900]) < dist(m.n.posicion, [2690, 1900]) ? o : m)).n;
const tramo01 = [sale01.posicion, ...rc01.puntos.slice(3, iMir + 1)];
nMirador.altura_m = r2(rasante(densificar(tramo01), sale01.altura_m, null).at(-1));
construirCorredor(rc01, sale01, nMirador, tramo01);
construirCorredor({ id: 'RC-01b', nombre: rc01.nombre }, nMirador, pFin, [...rc01.puntos.slice(iMir, -1), pFin.posicion]);
const rc04 = C('RC-04'); let unir = i02.nodos[0].n, dm = Infinity; for (const { n } of i02.nodos) { const k = dist(n.posicion, rc04.puntos[0]); if (k < dm) { dm = k; unir = n; } }
const nPunta = nuevoNodo('o2_punta_sal', rc04.puntos.at(-1), alturaBase(...rc04.puntos.at(-1)) + 0.15);
construirCorredor(rc04, unir, nPunta, [unir.posicion, ...rc04.puntos.slice(1)]);
/* RC‑03 de Loma Alta por los Lagos Altos al Mirador de la Bruma */
const rc03 = C('RC-03'); construirCorredor(rc03, nodoDeLegado(rc03.origen_nodo), nMirador, [...rc03.puntos.slice(0, -1), nMirador.posicion]);
/* RC‑05, el circuito de Brisamar: sale del borde oriental de la cuadrícula, rodea el pueblo por el oriente y el sur (cruza la
   Bajada al Muelle y el RC‑02 en cruces de verdad) y vuelve por el borde sur; no atraviesa las manzanas en diagonal */
const rc05 = C('RC-05'), a5 = nodoBrisamarCercano(rc05.puntos[2]), b5 = nodoBrisamarCercano(rc05.puntos[5]);
construirCorredor(rc05, a5, b5, [a5.posicion, ...rc05.puntos.slice(2, 6), b5.posicion]);
/* el muelle de madera: de la orilla al mar, sobre pilotes (nivel 1, a 2,6 m) */
const muelle = {};
{
  /* el camino de la cuadrícula hasta la orilla (donde el terreno baja de 1,2 m) y de ahí el muelle, 55 m mar adentro */
  const m = T.hitos.find(h => h.id === 'muelle_brisamar').posicion, tierra = nodoBrisamarCercano(m), dir = G.norm(G.sub(m, tierra.posicion));
  let orilla = tierra.posicion; for (let k = 5; k < 600; k += 5) { const q = G.add(tierra.posicion, G.mul(dir, k)); if (!dentro(q, T.costa) || alturaBase(q[0], q[1]) < 1.2) break; orilla = q; }
  const fin = G.add(orilla, G.mul(dir, 55)), nOrilla = nuevoNodo('o2_muelle_orilla', orilla, alturaBase(orilla[0], orilla[1]) + 0.15), nPunta2 = nuevoNodo('o2_muelle_punta', fin, 2.6);
  if (dist(tierra.posicion, orilla) > 2) agregarTramo(tierra, nOrilla, densificar([tierra.posicion, orilla], 12), 'local', 'Bajada al Muelle');
  agregarTramo(dist(tierra.posicion, orilla) > 2 ? nOrilla : tierra, nPunta2, [orilla, fin], 'local', 'Muelle de la Sal', { nivel: 1, puente: 'mar' });
  muelle.orilla = nOrilla;
}
/* el Paseo de la Brisa (O2‑B3): sale de la orilla del muelle y corre detrás de la Playa de la Brisa, a 7 m de la arena, con
   las casas de colores mirando al mar; dos bajadas lo unen a la cuadrícula de Brisamar */
const paseos = [];
{
  const P = PLAYAS[0], ctrl = G.desplazar(P.base, P.adentro * (P.ancho + 7)), curva = G.curva(ctrl, 12);
  const pb = construirCorredor({ id: 'PB', nombre: 'Paseo de la Brisa' }, muelle.orilla, nuevoNodo('o2_paseo_fin', curva.at(-1), alturaBase(...curva.at(-1)) + 0.15), [muelle.orilla.posicion, ...curva], 'local');
  paseos.push(pb);
  const nodoPaseo = p => pb.nodos.reduce((m, o) => (dist(o.n.posicion, p) < dist(m.n.posicion, p) ? o : m)).n;
  for (const [desde, nombre] of [[[4760, 3800], 'Bajada de la Bahía'], [[4520, 3800], 'Bajada de la Playa']]) {
    const a = nodoBrisamarCercano(desde), b = nombre === 'Bajada de la Playa' ? nodos.get('o2_paseo_fin') : nodoPaseo([desde[0], desde[1] + 190]);
    construirCorredor({ id: nombre === 'Bajada de la Playa' ? 'BP' : 'BB', nombre }, a, b, [a.posicion, b.posicion], 'local');
  }
}
/* la bajada a la Playa de Punta Sal: del final del ramal RC‑04 a la orilla de arriba de la playa */
{
  const P = PLAYAS[1], mitad = G.enPolilinea(P.linea, G.longitud(P.linea) / 2), arriba = G.add(mitad.punto, G.mul(G.perp(mitad.dir), P.adentro * (P.ancho + 6)));
  const fin = nuevoNodo('o2_playa_punta_sal', arriba, alturaBase(...arriba) + 0.15);
  construirCorredor({ id: 'PS', nombre: 'Bajada a Punta Sal' }, nPunta, fin, [nPunta.posicion, arriba], 'local');
}

/* ============ 2 bis. Los cruces ============ */
/* donde una vía nueva a nivel corta otra (nueva o de hoy, vía o ciclovía), las dos se parten en un nodo común: un cruce de
   verdad (cebra), como en la isla de hoy, que no tiene ni un cruce sin nodo. Una vía de hoy partida conserva sus puntos, su
   nombre y su pendiente (su rasante no cambia) y el nodo queda a su altura; la vía nueva toma esa altura y recalcula la
   pendiente de sus dos mitades. Dos vías nuevas se encuentran a la altura media */
const hNodo = id => (nodos.get(id) || nodoLegado(id)).altura_m;
const legPartes = new Map();   // id de una vía de hoy → sus partes (se aplican al copiar su sector)
const legVivos = () => [...LEG.values()].flatMap(s2 => s2.tramos.flatMap(t => legPartes.get(t.id) || [t]));
const largoHasta = (t, i, punto) => { let acc = 0; for (let k = 1; k < i; k++) acc += dist(t.puntos[k - 1], t.puntos[k]); return acc + dist(t.puntos[i - 1], punto); };
const partir = (t, i, punto) => [[...t.puntos.slice(0, i), punto], [punto, ...t.puntos.slice(i)]];
const cajaNueva = G.caja(tramos.flatMap(t => t.puntos), 30);
let nCruce = 0; const cruces = [];
for (let vuelta = 0; vuelta < 200; vuelta++) {
  const nuevos = [], todos = [];
  for (const t of tramos) if (!t.nivel) for (let i = 1; i < t.puntos.length; i++) nuevos.push({ t, i, a: t.puntos[i - 1], b: t.puntos[i] });
  for (const t of legVivos()) if (!t.nivel) for (let i = 1; i < t.puntos.length; i++) { const a = t.puntos[i - 1], b = t.puntos[i]; if (Math.max(a[0], b[0]) >= cajaNueva[0] && Math.min(a[0], b[0]) <= cajaNueva[2] && Math.max(a[1], b[1]) >= cajaNueva[1] && Math.min(a[1], b[1]) <= cajaNueva[3]) todos.push({ t, i, a, b, leg: true }); }
  for (const sg of nuevos) todos.push(sg);
  const rej = new G.Rejilla(50); for (const sg of todos) rej.agregar(sg, G.caja([sg.a, sg.b], 0.5));
  let hallado = null;
  busca: for (const A of nuevos) for (const B of rej.buscar(G.caja([A.a, A.b], 0.5))) {
    if (B.t === A.t || (!B.leg && B.t.id < A.t.id)) continue;
    const c = G.corte(A.a, A.b, B.a, B.b); if (!c) continue;
    const ext = [A.t.desde, A.t.hasta, B.t.desde, B.t.hasta].map(id => (nodos.get(id) || nodoLegado(id)).posicion);
    if (ext.some(q => dist(q, c.punto) < 3)) continue;   // se tocan en su nodo (o a 3 m de él): no es un cruce nuevo
    hallado = { A, B, punto: [r2(c.punto[0]), r2(c.punto[1])] }; break busca;
  }
  if (!hallado) break;
  const { A, B, punto } = hallado;
  const sA = largoHasta(A.t, A.i, punto), hA = hNodo(A.t.desde) + A.t.pendiente * sA, hB = hNodo(B.t.desde) + B.t.pendiente * largoHasta(B.t, B.i, punto);
  /* con una vía de hoy a otra altura no hay cruce a nivel: si la nueva va 3,2 m o más por encima, pasa en un puente corto (24 m,
     con su misma rasante: dos nodos sobre ella y el tramo del medio en el nivel 1); si va por debajo, el trazado está mal */
  if (B.leg && Math.abs(hA - hB) > 1.2) {
    if (hA - hB < 3.2) throw new Error(`cruce imposible de ${A.t.nombre} con ${B.t.nombre} en ${punto} (${hA.toFixed(1)} m contra ${hB.toFixed(1)} m)`);
    const L = G.longitud(A.t.puntos), cortes = [sA - 12, sA + 12].filter(x => x > 0.5 && x < L - 0.5);
    let t = A.t, hecho = 0;
    for (const x of cortes) {
      const q = G.enPolilinea(t.puntos, x - hecho), k = tramos.indexOf(t), [p1, p2] = partir(t, q.i, [r2(q.punto[0]), r2(q.punto[1])]);
      const n = nuevoNodo('o2_puente_' + (++nCruce), p1.at(-1), hNodo(t.desde) + t.pendiente * (x - hecho), 'ninguno');
      const t1 = { ...t, hasta: n.id, puntos: p1 }, t2 = { ...t, id: 'o2v' + (++nT), desde: n.id, puntos: p2 };
      tramos.splice(k, 1, t1, t2); t = t2; hecho = x;
    }
    /* el tramo del puente: el que contiene el cruce */
    const puente = tramos.find(u => u.nombre === A.t.nombre && u.puntos.some((q, i) => i && G.distPuntoSegmento(punto, u.puntos[i - 1], q) < 0.05));
    puente.nivel = 1; puente.puente = 'paso';
    cruces.push({ id: 'puente', punto, vias: [A.t.nombre, B.t.nombre], de_hoy: true, puente: true, altura_libre_m: r2(hA - hB - 0.6) });
    continue;
  }
  const n = nuevoNodo('o2_cruce_' + (++nCruce), punto, B.leg ? hB : (hA + hB) / 2, 'cebra');
  cruces.push({ id: n.id, punto, vias: [A.t.nombre, B.t.nombre], de_hoy: !!B.leg });
  /* la vía nueva: dos mitades con su pendiente nueva */
  const nuevaPartida = (t, i) => {
    const [p1, p2] = partir(t, i, punto), k = tramos.indexOf(t);
    const t1 = { ...t, hasta: n.id, puntos: p1, pendiente: Number(((n.altura_m - hNodo(t.desde)) / G.longitud(p1)).toFixed(5)) };
    const t2 = { ...t, id: 'o2v' + (++nT), desde: n.id, puntos: p2, pendiente: Number(((hNodo(t.hasta) - n.altura_m) / G.longitud(p2)).toFixed(5)) };
    tramos.splice(k, 1, t1, t2);
  };
  nuevaPartida(A.t, A.i);
  if (B.leg) {
    /* la vía de hoy: las mismas puntos y la misma pendiente, partida en el nodo del cruce (mitades «id» e «id_o2N») */
    const orig = B.t.orig || B.t.id, partes = legPartes.get(orig) || [B.t], k = partes.indexOf(B.t), [p1, p2] = partir(B.t, B.i, punto);
    partes.splice(k, 1, { ...B.t, hasta: n.id, puntos: p1, orig }, { ...B.t, id: orig + '_o2' + nCruce, desde: n.id, puntos: p2, orig });
    legPartes.set(orig, partes);
  } else nuevaPartida(B.t, B.i);
}

/* ============ 2 ter. Los puentes sobre los ríos (A6) ============ */
/* donde una vía nueva cruza un río, se parte en dos nodos a lado y lado del cauce (con su misma rasante) y el tramo del medio
   va en el nivel 1, como un puente: el río sigue por debajo con su cauce, y el piso de la vía no lo tapa */
const puentesRio = [];
for (const R of RIOS) for (let vuelta = 0; vuelta < 60; vuelta++) {
  let hallado = null;
  busca: for (const t of tramos) { if (t.nivel) continue; for (let i = 1; i < t.puntos.length; i++) for (let k = 1; k < R.q.length; k++) { const c = G.corte(t.puntos[i - 1], t.puntos[i], R.q[k - 1], R.q[k]); if (c) { hallado = { t, i, punto: c.punto, w: R.q[k][3] }; break busca; } } }
  if (!hallado) break;
  const { i, punto, w } = hallado, sA = largoHasta(hallado.t, i, punto), medio = w / 2 + hallado.t.ancho_m / 2 + 11.5 + 8, nid = puentesRio.length + 1;
  /* parte el tramo t a x m de su inicio con un nodo nuevo (a la altura de su rasante) y devuelve sus dos mitades */
  const cortar = (t, x, lado) => {
    const q = G.enPolilinea(t.puntos, x), k = tramos.indexOf(t), [p1, p2] = partir(t, q.i, [r2(q.punto[0]), r2(q.punto[1])]);
    const n = nuevoNodo('o2_puente_rio_' + nid + '_' + lado, p1.at(-1), hNodo(t.desde) + t.pendiente * x, 'ninguno');
    const t1 = { ...t, hasta: n.id, puntos: p1 }, t2 = { ...t, id: 'o2v' + (++nT), desde: n.id, puntos: p2 };
    tramos.splice(k, 1, t1, t2); return [t1, t2];
  };
  const vecino = (t, sale) => tramos.find(u => u !== t && !u.nivel && u.nombre === t.nombre && (sale ? u.desde === t.hasta : u.hasta === t.desde));
  /* el puente va de sA − medio a sA + medio; si pasa del tramo, sigue en el vecino (la vía es una cadena de tramos de 50 m) */
  const L0 = G.longitud(hallado.t.puntos), puente = [];
  let t = hallado.t;
  if (sA - medio > 0.5) t = cortar(t, sA - medio, 'a')[1];
  else { const u = vecino(t, false), x = G.longitud(u?.puntos || [[0, 0]]) + (sA - medio); if (u && x > 0.5) puente.push(cortar(u, x, 'a')[1]); else if (u) puente.push(u); }
  const resto = sA + medio - Math.max(0, sA - medio);   // lo que le falta al puente desde el inicio de t
  if (resto < G.longitud(t.puntos) - 0.5) puente.push(cortar(t, resto, 'b')[0]);
  else { puente.push(t); const u = vecino(t, true), x = sA + medio - L0; if (u && x < G.longitud(u.puntos) - 0.5) puente.push(cortar(u, x, 'b')[0]); else if (u) puente.push(u); }
  for (const u of puente) { u.nivel = 1; u.puente = 'rio'; }
  puentesRio.push({ rio: R.nombre, via: hallado.t.nombre, punto: [r2(punto[0]), r2(punto[1])], largo_m: Math.round(puente.reduce((a, u) => a + G.longitud(u.puntos), 0)) });
}

/* ============ 3. Los edificios: Brisamar, los hitos y lo que estorba a los corredores ============ */
const alturaNodo = id => (nodos.get(id) || nodoLegado(id)).altura_m;
const segmentos = []; for (const t of tramos) { let acc = 0; const h0 = alturaNodo(t.desde); for (let i = 1; i < t.puntos.length; i++) { const l = dist(t.puntos[i - 1], t.puntos[i]); segmentos.push({ a: t.puntos[i - 1], b: t.puntos[i], r: t.ancho_m / 2, ha: h0 + t.pendiente * acc, hb: h0 + t.pendiente * (acc + l), nivel: t.nivel }); acc += l; } }
const cercaDeVia = (p, m) => segmentos.some(s => distPuntoSegmento(p, s.a, s.b) < s.r + m);
/* el piso bajo las vías nuevas: encima de la vía, su rasante; alrededor, una falda que vuelve al terreno. La falda crece con
   el corte o el terraplén (8,5 m más 2,2 veces su altura, hasta 260 m): así una vía que cruza la cordillera pasa por un
   valle o un paso de montaña, y no por una zanja. Dentro de la isla de hoy la falda es siempre de 8,5 m (lo de hoy no se
   toca a más de 20 m de la vía) */
for (const sg of segmentos) { let dmax = 0; for (const t of [0, 0.25, 0.5, 0.75, 1]) { const p = G.lerp2(sg.a, sg.b, t); dmax = Math.max(dmax, Math.abs(alturaBase(p[0], p[1]) - (sg.ha + (sg.hb - sg.ha) * t))); } sg.falda = Math.min(260, 8.5 + 2.2 * dmax); }
/* PLANO: el piso queda a la altura de la vía hasta 11,5 m del borde (una celda del relieve más), para que el terreno, que el
   juego arma con una rejilla de 10 m, no asome por encima de la vía en una ladera */
const PLANO = 11.5;
/* (25‑dic) donde la vía se vuelve puente sobre un río, el piso plano se mete PLANO metros bajo el tablero. Si el puente baja desde ahí,
   ese piso quedaba por encima y la calzada, que se pega al relieve, daba un salto de 1,6 m (la salida oriental del Río de las Fincas).
   Bajo el tablero, el piso sigue la pendiente del puente */
const puntasRio = new Set(tramos.filter(t => t.puente === 'rio').flatMap(t => [t.puntos[0], t.puntos.at(-1)]).map(String));
for (const sg of segmentos) if (!sg.nivel) { sg.rioA = puntasRio.has(String(sg.a)); sg.rioB = puntasRio.has(String(sg.b)); }
const segRej = new G.Rejilla(40); for (const sg of segmentos) if (!sg.nivel) segRej.agregar(sg, G.caja([sg.a, sg.b], sg.r + PLANO + 0.5 + sg.falda));
function pisoVia(p) {
  const legado = dentro(p, IND_LEG.costa); let mejor = null;
  for (const sg of segRej.buscar(G.caja([p], 0))) {
    const falda = legado ? 8.5 : sg.falda, d = distPuntoSegmento(p, sg.a, sg.b); if (d > sg.r + PLANO + falda) continue;
    const dx = sg.b[0] - sg.a[0], dz = sg.b[1] - sg.a[1], l2 = dx * dx + dz * dz, tt = l2 ? ((p[0] - sg.a[0]) * dx + (p[1] - sg.a[1]) * dz) / l2 : 0, t = Math.max(0, Math.min(1, tt)), w = 1 - suave(sg.r + PLANO, sg.r + PLANO + falda, d);
    if (w > 0 && (!mejor || d - sg.r < mejor.d)) mejor = { h: sg.ha + (sg.hb - sg.ha) * t - 0.08 + ((tt < 0 && sg.rioA) || (tt > 1 && sg.rioB) ? Math.min(0, (sg.hb - sg.ha) * (tt - t)) : 0), w, d: d - sg.r };   // manda la vía más cercana (en un cruce, la suya)
  }
  return mejor;
}
/* la altura final del terreno: la de base con el piso de las vías y el fondo de las lagunas */
function alturaFinal(x, z, h = alturaBase(x, z)) {
  const v = pisoVia([x, z]); if (v && dentro([x, z], T.costa)) h = h * (1 - v.w) + v.h * v.w;
  /* A6: el río cava su cauce y su valle, salvo en el piso plano de una vía (en sus puentes el río pasa por debajo) */
  if (!v || v.w < 0.999) { const c = cauceRio([x, z]); if (c !== null && c < h) h = c; }
  for (const L of LAGUNAS) if (dentro([x, z], L.poligono)) h = Math.min(h, L.nivel - 1.2);
  return h;
}

const centroDe = h => [h.reduce((a, p) => a + p[0], 0) / h.length, h.reduce((a, p) => a + p[1], 0) / h.length];
const estorba = h => { const c = centroDe(h), rb = Math.max(...h.map(p => dist(c, p))); return h.some(p => cercaDeVia(p, 0.5)) || cercaDeVia(c, rb * 0.75); };
const libres = [], seSolapan = (h, m) => libres.some(o => { const [x0, z0, x1, z1] = G.caja(o, m), [a0, b0, a1, b1] = G.caja(h, 0); return a0 < x1 && a1 > x0 && b0 < z1 && b1 > z0; });
const LADO = 60, plazaPol = [[PLAZA[0] - 28, PLAZA[1] - 28], [PLAZA[0] + 28, PLAZA[1] - 28], [PLAZA[0] + 28, PLAZA[1] + 28], [PLAZA[0] - 28, PLAZA[1] + 28]];
let nO = 0; const azar = G.azar(2911);
function ponerEdificio(huella, alto, uso, extra = {}) {
  if (!huella.every(p => firme(p)) || huella.some(p => cercaDeVia(p, 1.4)) || estorba(huella) || seSolapan(huella, 1.2) || huella.some(p => dentro(p, plazaPol))) return null;
  const hs = huella.map(p => alturaFinal(p[0], p[1])); if (Math.max(...hs) - Math.min(...hs) > 3.5) return null;
  const o = { id: extra.id || 'o2e' + (++nO), huella: huella.map(p => [r2(p[0]), r2(p[1])]), pisos: Math.max(1, Math.round(alto / 3.1)), altura_m: r2(alto), base_m: r2(Math.min(...hs)), uso, ...extra };
  objetos.push(o); libres.push(huella); return o;
}
/* las casas de Brisamar: a lado y lado de cada calle de la cuadrícula, de 1 a 3 pisos, con su retiro (andén y antejardín) */
for (const t of tramos.filter(t => t.tipo === 'local' && !t.nivel && (t.nombre.startsWith('C') || t.nombre === 'Paseo de la Brisa'))) {
  const [a, b] = [t.puntos[0], t.puntos.at(-1)], L = dist(a, b), dir = G.norm(G.sub(b, a)), nrm = G.perp(dir);
  for (const lado of [1, -1]) for (let s = 4; s < L - 10; s += 0) {
    const w = 8 + azar() * 5, fondo = 8 + azar() * 4, ret = t.ancho_m / 2 + 2.2;
    const c = G.add(G.add(a, G.mul(dir, s + w / 2)), G.mul(nrm, lado * (ret + fondo / 2)));
    const h = [G.add(c, G.add(G.mul(dir, -w / 2), G.mul(nrm, -fondo / 2))), G.add(c, G.add(G.mul(dir, w / 2), G.mul(nrm, -fondo / 2))), G.add(c, G.add(G.mul(dir, w / 2), G.mul(nrm, fondo / 2))), G.add(c, G.add(G.mul(dir, -w / 2), G.mul(nrm, fondo / 2)))];
    const r = azar(), alto = r < 0.45 ? 3.6 + azar() * 1.2 : r < 0.85 ? 6.6 + azar() * 0.6 : 9.2 + azar() * 0.6;
    /* el deco tropical de Brisamar (O2‑B3): en el paseo y en la mitad de las casas del pueblo, colores pastel y azotea con
       pretil (lo pinta el juego por el campo «estilo»); las demás conservan el tejado de barro */
    const deco = t.nombre === 'Paseo de la Brisa' || azar() < 0.5;
    ponerEdificio(h, alto, alto < 7.2 && !deco ? 'casa' : 'edificio', { nombre: t.nombre === 'Paseo de la Brisa' ? 'Paseo de la Brisa' : 'Brisamar', ...(deco ? { estilo: 'deco_tropical' } : {}) });
    s += w + 2 + azar() * 3;
  }
}
/* los hitos de Eón: los edificios con huella (mercado, radio, faro, estación, casa de la república…), los parques con su
   polígono (la plaza, la reserva de los lagos y el jardín) y los puntos (miradores, muelles y la playa) */
const EDIF = { mercado_brisamar: [24, 14, 6], casa_radio: [12, 10, 9.5], faro_mayor: [5, 5, 22], estacion_corredor: [18, 12, 7], nueva_rotativa: [22, 14, 9], mercado_fincas: [22, 14, 6], casa_nacion: [26, 18, 12], observatorio: [10, 10, 9] };
const PARQUE = { plaza_brisamar: 28, reserva_lagos: 90, jardin_viento: 80 };
for (const h of T.hitos) {
  const [x, z] = h.posicion, base = { id: h.id, nombre: h.nombre, posicion: [x, z], altura_m: r2(alturaFinal(x, z)) };
  if (EDIF[h.id]) {
    const [w, f, alto] = EDIF[h.id]; let o = null;
    for (let k = 0; k < 12 && !o; k++) { const cx = x + (k ? Math.cos(k * 2.4) * k * 6 : 0), cz = z + (k ? Math.sin(k * 2.4) * k * 6 : 0); o = ponerEdificio([[cx - w / 2, cz - f / 2], [cx + w / 2, cz - f / 2], [cx + w / 2, cz + f / 2], [cx - w / 2, cz + f / 2]], alto, 'edificio', { id: h.id, nombre: h.nombre, hito: true }); }
    hitos.push(o ? { ...base, tipo: 'edificio', posicion: [r2((o.huella[0][0] + o.huella[2][0]) / 2), r2((o.huella[0][1] + o.huella[2][1]) / 2)], huella: o.huella } : { ...base, tipo: 'punto' });
  } else if (PARQUE[h.id]) { const r = PARQUE[h.id]; hitos.push({ ...base, tipo: 'parque', poligono: [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]] }); }
  else if (h.id === 'muelle_brisamar') hitos.push({ ...base, tipo: 'punto', posicion: muelle.orilla.posicion, altura_m: muelle.orilla.altura_m, nota: 'en el territorio quedaba a 300 m del agua; el prototipo lo pone en la orilla, donde arranca el muelle' });
  else if (h.id === 'punta_sal') { const n = nodos.get('o2_playa_punta_sal'); hitos.push({ ...base, tipo: 'punto', posicion: n.posicion, altura_m: n.altura_m, nota: 'en el territorio quedaba a 320 m del agua; el prototipo lo pone arriba de la playa' }); }
  else hitos.push({ ...base, tipo: 'punto' });
}
/* las playas como hitos con su polígono (la franja de arena): el juego pone ahí las palmeras, las sombrillas y las duchas.
   Como cada sector viste solo lo suyo, la playa va partida por celdas: la celda de su centro lleva el hito «id» y las otras
   un pedazo «id__celda» (parte_de: id), cada uno con su polígono recortado a la celda */
for (const P of PLAYAS) {
  const borde = G.desplazar(P.linea, P.adentro * P.ancho), mitad = G.enPolilinea(P.linea, G.longitud(P.linea) / 2), c = G.add(mitad.punto, G.mul(G.perp(mitad.dir), P.adentro * P.ancho * 0.5));
  const pol = [...P.linea, ...borde.reverse()].map(p => [r2(p[0]), r2(p[1])]), principal = celda(...c).id, [x0, z0, x1, z1] = G.caja(pol, 0);
  for (let i = Math.floor(x0 / S); i <= Math.floor(x1 / S); i++) for (let j = Math.floor(z0 / S); j <= Math.floor(z1 / S); j++) {
    const cel = CELDAS.get(i + ',' + j); if (!cel || cel.estado === 'mar') continue;
    const parte = G.recortarPoligono(pol, [i * S, j * S, (i + 1) * S, (j + 1) * S]); if (parte.length < 3 || Math.abs(G.area(parte)) < 400) continue;
    const esta = cel.id === principal, cc = esta ? c : [parte.reduce((a, p) => a + p[0], 0) / parte.length, parte.reduce((a, p) => a + p[1], 0) / parte.length];
    hitos.push({ id: esta ? P.id : P.id + '__' + cel.id, nombre: P.nombre, tipo: 'playa', ...(esta ? {} : { parte_de: P.id }), posicion: [r2(cc[0]), r2(cc[1])], altura_m: r2(alturaFinal(...cc)), ancho_m: P.ancho, poligono: parte.map(p => [r2(p[0]), r2(p[1])]) });
  }
}

/* ============ 4. Los sectores ============ */
const sectores = [], resumen = { celdas_tierra: 0, celdas_mar: 0, tramos_nuevos: tramos.length, nodos_nuevos: nodos.size, edificios_nuevos: objetos.length, hitos: hitos.length, lagunas_m2: Math.round(LAGUNAS.reduce((s, L) => s + Math.abs(G.area(L.poligono)), 0)), edificios_de_hoy_quitados: [], tierra_seca_m2: 0 };
const dueño = new Map(); const sectorDe = p => { const c = celda(p[0], p[1]); return c && c.estado !== 'mar' ? c.id : null; };
for (const n of nodos.values()) { if (!n.id.startsWith('o2_') && nodoLegado(n.id)) continue; const t = tramos.find(q => q.desde === n.id || q.hasta === n.id); dueño.set(n.id, sectorDe(n.posicion) || (t && sectorDe(t.puntos[Math.floor(t.puntos.length / 2)]))); }
for (const c of T.sectores) {
  if (c.estado === 'mar') { resumen.celdas_mar++; continue; }
  resumen.celdas_tierra++;
  const leg = LEG.get(c.id), s = leg ? JSON.parse(JSON.stringify({ ...leg, tramos: leg.tramos.flatMap(t => (legPartes.get(t.id) || [t]).map(({ orig, ...r }) => r)) })) : { id: c.id, version: 1, unidad: 'm', origen: c.origen, tamano_m: S, nombre: 'Orbe II', barrio: T.zonas_propuestas[c.zona] || c.zona, zona: 'zona_' + String(ZONA[c.zona] + 1).padStart(2, '0'), fuente: 'Prototipo de Orbe II (mundo/orbe/expansion-v2/generar.mjs) sobre su territorio (territorio.json y docs/orbe/ORBE-II-PLANO.md); no es geografía medida', nodos: [], tramos: [], objetos: [], hitos: [], agua: [], relieve: null };
  /* el relieve: el de hoy donde ya había isla; el nuevo donde crece; el piso igualado bajo las vías nuevas */
  const alt = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = c.origen[0] + i * PASO, z = c.origen[1] + j * PASO, h = alturaFinal(x, z, leg && dentro([x, z], IND_LEG.costa) && zonaDe([x, z]) !== 'orilla' ? leg.relieve.alturas_m[j * N + i] : alturaBase(x, z));
    alt.push(r2(h)); if (i < N - 1 && j < N - 1 && h > 0.2 && dentro([x + 5, z + 5], T.costa) && !LAGUNAS.some(L => dentro([x + 5, z + 5], L.poligono))) resumen.tierra_seca_m2 += PASO * PASO;
  }
  s.relieve = { nx: N, nz: N, alturas_m: alt, fuente: leg ? leg.relieve.fuente + '; Orbe II: tierra nueva al norte y al oriente y el piso igualado bajo los corredores (expansion-v2/generar.mjs)' : 'Relieve diseñado de Orbe II por región (expansion-v2/generar.mjs, sobre territorio.json), con el piso igualado bajo las vías; no es geografía medida' };
  /* lo nuevo que cae en esta celda: nodos, tramos (por su punto medio), edificios, hitos y lagunas */
  for (const [id, sid] of dueño) if (sid === c.id) s.nodos.push(nodos.get(id));
  for (const t of tramos) if (sectorDe(t.puntos[Math.floor(t.puntos.length / 2)]) === c.id) s.tramos.push(t);
  for (const o of objetos) if (sectorDe(o.huella[0]) === c.id) s.objetos.push(o);
  for (const h of hitos) if (sectorDe(h.posicion) === c.id) s.hitos.push(h);
  for (const L of LAGUNAS) if (sectorDe(L.c) === c.id) s.agua.push({ id: L.id, tipo: 'laguna', nivel_m: r2(L.nivel), poligono: L.poligono });
  /* A6: los ríos, en pedazos: cada sector lleva los tramos del río cuyo punto medio cae en él (sin dibujarlos dos veces) */
  for (const R of RIOS) {
    const [x0, z0] = c.origen, aqui = (a, b) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return m[0] >= x0 && m[0] < x0 + S && m[1] >= z0 && m[1] < z0 + S; };
    let pieza = null, k = 0;
    for (let i = 1; i < R.q.length; i++) {
      if (aqui(R.q[i - 1], R.q[i])) { if (!pieza) pieza = [R.q[i - 1]]; pieza.push(R.q[i]); }
      else if (pieza) { s.agua.push({ id: R.id + (k++ ? '_' + k : ''), nombre: R.nombre, tipo: 'rio', puntos: pieza }); pieza = null; }
    }
    if (pieza) s.agua.push({ id: R.id + (k++ ? '_' + k : ''), nombre: R.nombre, tipo: 'rio', puntos: pieza });
  }
  /* si un corredor nuevo pasa por un edificio de hoy, ese edificio sale (y se anota) */
  if (leg) s.objetos = s.objetos.filter(o => { if (o.id.startsWith('o2') || o.hito || !estorba(o.huella)) return true; resumen.edificios_de_hoy_quitados.push(o.id); return false; });
  sectores.push(s);
}
resumen.ciclovia_brisamar = incorporarCircuito(sectores);
/* ============ 5. El índice, el resumen y la salida ============ */
const vecinos = c => T.sectores.filter(o => o.estado !== 'mar' && Math.abs(o.columna - c.columna) <= 1 && Math.abs(o.fila - c.fila) <= 1 && o.id !== c.id).map(o => o.id);
const indice = {
  version: 1, tamano_m: S, nombre: 'Orbe II (prototipo)', estado: 'prototipo: no es todavía el mundo del jugador; se abre con ?mundo=orbe-ii',
  descripcion: 'La República Insular de Orbe (docs/orbe/ORBE-II-PLANO.md) armada como un mundo que se puede recorrer: los 24 sectores de hoy más las celdas nuevas, los corredores y el piloto de Brisamar.',
  limites: T.limites, costa: T.costa, inicio: IND_LEG.inicio,
  barrios: [...IND_LEG.barrios, ...T.sectores.filter(c => c.estado === 'propuesto').map(c => ({ id: 'o2_' + c.id.toLowerCase().replace('-', '_'), nombre: c.zona === 'B' ? 'Brisamar' : T.zonas_propuestas[c.zona], zona: ZONA[c.zona], rural: !['B', 'N'].includes(c.zona), poligono: [[c.origen[0], c.origen[1]], [c.origen[0] + S, c.origen[1]], [c.origen[0] + S, c.origen[1] + S], [c.origen[0], c.origen[1] + S]] }))],
  sectores: sectores.map(s => { const c = T.sectores.find(o => o.id === s.id), dep = new Set(vecinos(c)); for (const t of s.tramos) for (const n of [t.desde, t.hasta]) { const d = dueño.get(n) || [...LEG.values()].find(L => L.nodos.some(m => m.id === n))?.id; if (d && d !== s.id) dep.add(d); } return { id: s.id, url: s.id + '.json', x: c.origen[0] + S / 2, z: c.origen[1] + S / 2, dependencias: [...dep].sort() }; })
};
/* la base del mapa la pinta la tubería (mundo/tuberia/mapa_base.py), no este diseño: se lee de la ciudad guardada antes de
   borrarla y se vuelve a poner, con su imagen, para que la salida siga siendo la misma */
const CANON = path.join(AQUI, 'ciudad'), BASE = (() => { try { const m = JSON.parse(fs.readFileSync(path.join(CANON, 'indice.json'), 'utf8')).mapa_base; return m ? { m, img: fs.readFileSync(path.join(CANON, m.imagen)) } : null; } catch { return null; } })();
if (BASE) indice.mapa_base = BASE.m;
fs.rmSync(SALIDA, { recursive: true, force: true }); fs.mkdirSync(SALIDA, { recursive: true });
if (BASE) fs.writeFileSync(path.join(SALIDA, BASE.m.imagen), BASE.img);
let mayor = 0; for (const s of sectores) { const txt = JSON.stringify(s) + '\n'; mayor = Math.max(mayor, Buffer.byteLength(txt)); fs.writeFileSync(path.join(SALIDA, s.id + '.json'), txt); }
fs.writeFileSync(path.join(SALIDA, 'indice.json'), JSON.stringify(indice, null, 1) + '\n');
fs.writeFileSync(path.join(SALIDA, 'resumen.json'), JSON.stringify({ ...resumen, sector_mas_pesado_bytes: mayor, cruces: cruces.length, cruces_con_vias_de_hoy: cruces.filter(c => c.de_hoy).map(c => c.vias.join(' × ')), playas: PLAYAS.map(P => ({ id: P.id, largo_m: Math.round(G.longitud(P.linea)), ancho_m: P.ancho })), rios: RIOS.map(R => ({ id: R.id, nombre: R.nombre, largo_m: Math.round(G.longitud(R.q)), agua_m2: Math.round(G.longitud(R.q) * (R.ancho[0] + R.ancho[1]) / 2) })), puentes_rio: puentesRio, corredores: corredores.map(c => ({ id: c.id, largo_m: Math.round(G.longitud(c.pts)), terraplen_max_m: r2(Math.max(...c.pts.map((p, i) => c.h[i] - 0.15 - alturaBase(p[0], p[1])))), corte_max_m: r2(Math.max(...c.pts.map((p, i) => alturaBase(p[0], p[1]) - c.h[i] + 0.15))), altura_max_m: Math.round(Math.max(...c.h)), pendiente_max: Number(Math.max(...c.h.slice(1).map((h, i) => Math.abs(h - c.h[i]) / dist(c.pts[i], c.pts[i + 1]))).toFixed(3)) })) }, null, 1) + '\n');
console.log('✓ Orbe II armado en ' + path.relative(process.cwd(), SALIDA) + ': ' + sectores.length + ' sectores (' + resumen.celdas_mar + ' celdas de mar sin armar), ' + tramos.length + ' tramos y ' + objetos.length + ' edificios nuevos, tierra seca ' + (resumen.tierra_seca_m2 / 1e6).toFixed(2) + ' km², sector más pesado ' + Math.round(mayor / 1024) + ' KB');
