#!/usr/bin/env node
/* Run City · F3‑B1 · el craqueo (plan § 13) de las primeras zonas del valle, desde el Motor del Valle.
   Lee los datos ya armados que comparten Juega EnCicla y El Metro (BicicletasUno/src/data: valle.json, valle.bin, vias.bin y
   edificios-ligero.*, Motor del Valle 1.3.1) y los lleva al MISMO formato de sectores v1 de Orbe, para que el juego, la carga,
   la cámara y la carrera funcionen igual (§ 13: «Orbe usa el mismo formato de sectores y las mismas reglas de vías que el
   valle»). No toca motor-valle, que es la fuente de verdad del mapa: solo lee su salida.
   - El relieve: el SRTM del motor (una muestra cada 80 m, con el río «quemado» para que siempre baje), en altitud real.
   - Las vías: cada eje con su tipo (calle, carrera, avenida, autopista, peatonal, escalas, sendero) y su ancho real, partido en
     cada cruce con un nodo común (ningún cruce sin nodo, como en Orbe), con la rasante del terreno.
   - Los edificios: las huellas saneadas del motor (ninguna toca una vía ni el agua), con su ángulo, sus medidas y sus pisos.
   - El río Medellín en su cauce, los barrios oficiales y los parques con su nombre.
   - Zonas: «llegada» (la F3: el corredor de Las Palmas, de la Variante y el Alto, a 2500 m, hasta El Poblado, y la caja de 3 × 3 km
     del Centro, alrededor del Parque Berrío) y «centro» (solo la caja). El aeropuerto, cuando el motor traiga Rionegro.
   Uso: node mundo/valle/craquear.mjs [zona] [--datos ../BicicletasUno/src/data] [--salida carpeta] */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import * as G from '../orbe/diseno/geo.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '..', '..');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ZONAS = {
  /* la llegada de la F3: la bajada por Las Palmas (desde la Variante, que viene del aeropuerto de Rionegro, por el Alto, a 2500 m,
     hasta El Poblado) y el Centro. Un corredor de unos 500 m a cada lado del eje y la caja del Centro, en celdas de 500 m */
  llegada: { nombre: 'La llegada: Las Palmas y el Centro', barrio: 'Las Palmas', partes: [
    { tipo: 'caja', lat: 6.2508, lon: -75.5683, columnas: 6, filas: 6 },
    { tipo: 'corredor', ancho: 520, puntos: [[6.16972, -75.47939], [6.16009, -75.52363], [6.15575, -75.53242], [6.15392, -75.53840], [6.17103, -75.54622], [6.20187, -75.54412], [6.21155, -75.54654], [6.21566, -75.55212], [6.21754, -75.56441], [6.2290, -75.5672], [6.2373, -75.5683]] }
  ], puertas: [
    { id: 'alto_palmas', nombre: 'El Alto de Las Palmas · el bus del aeropuerto', lat: 6.15392, lon: -75.53840, nota: 'donde empieza la bajada: hasta aquí llega el bus del aeropuerto de Rionegro mientras el Motor del Valle no traiga Rionegro' },
    { id: 'parada_berrio', nombre: 'La parada de los buses al aeropuerto · Parque Berrío', lat: 6.24985, lon: -75.57035, nota: 'en Medellín, los buses al aeropuerto de Rionegro salen del Centro, a dos cuadras del Parque Berrío' }
  ], inicio: 'alto_palmas', escenas: [{ id: 'mirador_valle_despeje', lat: 6.20187, lon: -75.54412, radio: 90, nota: 'en la bajada, donde se abre la vista del valle: el Señor Lugares avisa de las últimas curvas' }] },
  centro: { nombre: 'El Centro', barrio: 'La Candelaria', partes: [{ tipo: 'caja', lat: 6.2508, lon: -75.5683, columnas: 6, filas: 6 }], puertas: [{ id: 'parada_berrio', nombre: 'La parada de los buses al aeropuerto · Parque Berrío', lat: 6.24985, lon: -75.57035 }], inicio: 'parada_berrio' }
};
const ZID = process.argv.slice(2).find(a => !a.startsWith('--') && ZONAS[a]) || 'llegada', Z = ZONAS[ZID];
const DATOS = path.resolve(RAIZ, arg('--datos', '../BicicletasUno/src/data'));
const SALIDA = path.resolve(RAIZ, arg('--salida', path.join('mundo', 'valle', ZID)));
const S = 500, N = 51, PASO = 10, { dist, r2, dentro, distPuntoSegmento } = G, r1 = v => Math.round(v * 10) / 10;
if (!fs.existsSync(path.join(DATOS, 'valle.json'))) { console.error('✗ no encuentro los datos del Motor del Valle en ' + DATOS + ' (clona BicicletasUno al lado de Run-City o pasa --datos)'); process.exit(2); }

/* ============ 1. Los datos del Motor del Valle ============ */
const M = JSON.parse(fs.readFileSync(path.join(DATOS, 'valle.json'), 'utf8'));
const TILE = M.tile, U = TILE / M.vq;                                   // las vías y las capas vienen en cuartos de casilla (2,5 m)
const KXm = M.kx * TILE, KYm = M.ky * TILE;                             // metros por grado
const aValle = (lat, lon) => [(lon - M.lon0) * KXm, (M.latN - lat) * KYm];   // x al oriente, y al sur (metros)
const aLatLon = (x, y) => ({ lat: Number((M.latN - y / KYm).toFixed(6)), lon: Number((M.lon0 + x / KXm).toFixed(6)) });   // al revés: para que lo del juego no dependa del marco
/* valle.bin: casillas (W × H), relieve (eH × eW, deltas por fila), municipios, comunas, barrios (u16), pisos y lotes */
const vb = zlib.inflateRawSync(fs.readFileSync(path.join(DATOS, 'valle.bin')));
const CODE = vb.subarray(0, M.W * M.H), AGUA_C = new Set([8, 9]), PUENTE_C = 11;   // GRASS…WATER=8, CANAL=9, BRIDGE=11 (build.py)
const codigoEn = (x, y) => { const i = Math.floor(x / TILE), j = Math.floor(y / TILE); return i < 0 || j < 0 || i >= M.W || j >= M.H ? 0 : CODE[j * M.W + i]; };
let o = M.W * M.H;
const EH = M.eH, EW = M.eW, E = new Float32Array(EH * EW);
for (let r = 0; r < EH; r++) { let acc = 0; for (let c = 0; c < EW; c++) { acc += vb.readInt16LE(o); o += 2; E[r * EW + c] = acc; } }
const MW = M.mW, MH = M.mH, MUNI = vb.subarray(o, o + MW * MH); o += MW * MH; o += MW * MH;   // municipios; comunas (no se usan)
const BAR = new Uint16Array(MW * MH); for (let i = 0; i < MW * MH; i++) { BAR[i] = vb.readUInt16LE(o); o += 2; }
const ES = Math.round(80 / TILE), CL = 8;
/* la altitud real (bilineal sobre la malla de 80 m) en metros del valle */
function altitud(x, y) {
  const fx = Math.max(0, Math.min(EW - 1.001, x / (ES * TILE))), fy = Math.max(0, Math.min(EH - 1.001, y / (ES * TILE))), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j;
  const h = (a, b) => E[b * EW + a];
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
}
const barrioV = (x, y) => { const i = Math.floor(x / (CL * TILE)), j = Math.floor(y / (CL * TILE)); if (i < 0 || j < 0 || i >= MW || j >= MH) return null; const b = BAR[j * MW + i]; return b ? M.barrios[b - 1] : null; };

/* ============ 2. La zona: un conjunto de celdas de 500 m (cajas y corredores) y su marco local ============ */
/* la rejilla del valle: la celda I, J cubre x de I·500 a (I+1)·500 al oriente e y de J·500 a (J+1)·500 al sur */
const celdasV = new Set();
for (const parte of Z.partes) {
  if (parte.tipo === 'caja') { const [cx, cy] = aValle(parte.lat, parte.lon), I0 = Math.round((cx - parte.columnas * S / 2) / S), J0 = Math.round((cy - parte.filas * S / 2) / S); for (let a = 0; a < parte.columnas; a++) for (let b = 0; b < parte.filas; b++) celdasV.add((I0 + a) + ',' + (J0 + b)); }
  else { const pl = parte.puntos.map(([la, lo]) => aValle(la, lo)), cj = G.caja(pl, parte.ancho + S); for (let I = Math.floor(cj[0] / S); I <= Math.floor(cj[2] / S); I++) for (let J = Math.floor(cj[1] / S); J <= Math.floor(cj[3] / S); J++) { const c = [(I + 0.5) * S, (J + 0.5) * S]; let d = Infinity; for (let k = 1; k < pl.length; k++) d = Math.min(d, distPuntoSegmento(c, pl[k - 1], pl[k])); if (d <= parte.ancho) celdasV.add(I + ',' + J); } }
}
const IJ = [...celdasV].map(k => k.split(',').map(Number)), Imin = Math.min(...IJ.map(c => c[0])), Imax = Math.max(...IJ.map(c => c[0])), Jmin = Math.min(...IJ.map(c => c[1])), Jmax = Math.max(...IJ.map(c => c[1]));
const ANCHO = (Imax - Imin + 1) * S, ALTO = (Jmax - Jmin + 1) * S, xa = Imin * S, yb = (Jmax + 1) * S;   // la esquina suroccidental, en metros del valle
const aLocal = (x, y) => [x - xa, yb - y], aValleL = (X, Zl) => [X + xa, yb - Zl];
const alturaL = (X, Zl) => altitud(...aValleL(X, Zl));
/* las celdas en el marco local (i al oriente, j al norte) */
const celdas = IJ.map(([I, J]) => [I - Imin, Jmax - J]).sort((a, b) => a[1] - b[1] || a[0] - b[0]), sel = new Set(celdas.map(c => c.join(',')));
const celdaL = p => [Math.floor(p[0] / S), Math.floor(p[1] / S)];
const enZona = p => sel.has(celdaL(p).join(','));
const dentroZona = (p, m = 0) => m >= 0 ? p[0] >= -m && p[0] <= ANCHO + m && p[1] >= -m && p[1] <= ALTO + m : enZona(p);   // m ≥ 0: la caja; m < 0: las celdas
/* la celda elegida de un punto (en el borde de dos celdas, la vecina que sí esté) */
const celdaSel = p => { const [i, j] = celdaL(p); for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1], [1, 0], [0, 1]]) if (sel.has((i + a) + ',' + (j + b))) return [i + a, j + b]; return null; };

/* ============ 3. Las vías: los ejes del motor recortados a la zona ============ */
/* el tipo 5 son las ciclorrutas: en el juego van como la red de ciclovías de Orbe (red «ciclovia», con su ancho real). Los
   «lanes» de valle.json no son ciclorrutas: son carriles de carros (trunk, primary y secondary en motor-valle/geo/build.py) */
const TIPOS = { 1: ['local', 'Calle'], 4: ['local', 'Carrera'], 2: ['avenida', 'Avenida'], 3: ['autopista', 'Autopista'], 5: ['ciclovia', 'Ciclorruta'], 6: ['peatonal', 'Peatonal'], 7: ['peatonal', 'Escalas'], 8: ['peatonal', 'Sendero'] };
const vbin = zlib.inflateRawSync(fs.readFileSync(path.join(DATOS, 'vias.bin')));
const ejes = []; { let p = 4; const n = vbin.readUInt32LE(0);
  for (let k = 0; k < n; k++) {
    const tipo = vbin.readUInt8(p), nom = vbin.readUInt16LE(p + 1), ofi = vbin.readUInt16LE(p + 3), ancho = vbin.readUInt8(p + 5) / 2, np = vbin.readUInt16LE(p + 6); p += 8;
    let qx = 0, qy = 0; const pts = [];
    for (let i = 0; i < np; i++) { qx += vbin.readInt16LE(p); qy += vbin.readInt16LE(p + 2); p += 4; pts.push(aLocal(qx * U, qy * U)); }
    if (!TIPOS[tipo] || !pts.some(q => dentroZona(q, 40))) continue;
    ejes.push({ tipo, nombre: M.calles[nom - 1] || M.calles[ofi - 1] || '', ancho, pts });
  }
}
/* recortar cada eje a las celdas de la zona (los pedazos de celdas vecinas se juntan en su nodo del borde) y quitar puntos
   repetidos */
function recortar(pts) {
  const out = [], cj = G.caja(pts, 0);
  for (let i = Math.max(0, Math.floor(cj[0] / S)); i <= Math.floor(cj[2] / S); i++) for (let j = Math.max(0, Math.floor(cj[1] / S)); j <= Math.floor(cj[3] / S); j++) {
    if (!sel.has(i + ',' + j)) continue;
    for (const parte of G.recortarPolilinea(pts, [i * S, j * S, (i + 1) * S, (j + 1) * S])) { const q = parte.filter((p, k) => k === 0 || dist(p, parte[k - 1]) > 0.3); if (q.length > 1 && G.longitud(q) > 0.5) out.push(q); }
  }
  return out;
}
const lineas = []; for (const e of ejes) for (const q of recortar(e.pts)) lineas.push({ ...e, pts: q });
/* las ciclorrutas montadas sobre la calzada de la vía de al lado: los datos simplificados y los anchos estimados dejan muchas a
   2–9 m del eje de la calle (La Playa, San Juan, la 65…). Se corren al borde, sobre el andén, como van en Medellín (aparte de los
   carros): la ciclorruta sigue entera, nada queda sobre los carriles y los cruces con las calles se arman después, como los de
   cualquier vía. Solo se corre lo que va paralelo a la calle; lo que la cruza se queda */
function simplificar(pl, tol) {
  if (pl.length < 3) return pl;
  const marca = new Uint8Array(pl.length); marca[0] = marca[pl.length - 1] = 1; const pila = [[0, pl.length - 1]];
  while (pila.length) { const [i, j] = pila.pop(); let m = -1, d = tol; for (let k = i + 1; k < j; k++) { const e = distPuntoSegmento(pl[k], pl[i], pl[j]); if (e > d) { d = e; m = k; } } if (m > 0) { marca[m] = 1; pila.push([i, m], [m, j]); } }
  return pl.filter((q, k) => marca[k]);
}
let ciclorrutasCorridas = 0;
{
  const rej = new G.Rejilla(40);
  for (const l of lineas) if (TIPOS[l.tipo][0] !== 'ciclovia' && TIPOS[l.tipo][0] !== 'peatonal') for (let i = 1; i < l.pts.length; i++) { const r = Math.max(3, l.ancho) / 2; rej.agregar({ a: l.pts[i - 1], b: l.pts[i], r }, G.caja([l.pts[i - 1], l.pts[i]], r + 4)); }
  for (const l of lineas) if (TIPOS[l.tipo][0] === 'ciclovia') {
    const anchoC = Math.min(4, Math.max(2.2, l.ancho)), densa = [l.pts[0]];
    for (let i = 1; i < l.pts.length; i++) { const a = l.pts[i - 1], b = l.pts[i], n = Math.max(1, Math.ceil(dist(a, b) / 4)); for (let k = 1; k <= n; k++) densa.push(G.lerp2(a, b, k / n)); }
    let lado = 0, movidos = 0;
    const out = densa.map((q, i) => {
      const a = densa[Math.max(0, i - 1)], b = densa[Math.min(densa.length - 1, i + 1)], L = dist(a, b) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      let mejor = null;
      for (const c of rej.buscar(G.caja([q], 0))) {
        const lc = dist(c.a, c.b); if (!lc) continue;
        const v = [(c.b[0] - c.a[0]) / lc, (c.b[1] - c.a[1]) / lc]; if (Math.abs(u[0] * v[0] + u[1] * v[1]) < 0.9) continue;
        const pr = G.proyectar(q, c.a, c.b), d = dist(q, pr.punto); if (d >= c.r + anchoC / 2) continue;   // ya va afuera de la calzada
        if (!mejor || d < mejor.d) mejor = { c, v, pr, d };
      }
      if (!mejor) return q;
      const n = [-mejor.v[1], mejor.v[0]], s2 = (q[0] - mejor.pr.punto[0]) * n[0] + (q[1] - mejor.pr.punto[1]) * n[1];
      const lado2 = Math.abs(s2) > 0.5 ? Math.sign(s2) : (lado || 1), off = mejor.c.r + anchoC / 2 + 0.3; lado = lado2; movidos++;
      return [mejor.pr.punto[0] + n[0] * off * lado2, mejor.pr.punto[1] + n[1] * off * lado2];
    });
    if (movidos) { ciclorrutasCorridas++; l.pts = simplificar(out, 0.3); }
  }
}

/* ============ 4. La red: un nodo en cada extremo y en cada cruce (o «T» a menos de 2,5 m) ============ */
const cortes = lineas.map(() => []);   // por línea: [s a lo largo, punto]
{
  const rej = new G.Rejilla(40), segs = [];
  lineas.forEach((l, li) => { let acc = 0; for (let i = 1; i < l.pts.length; i++) { const a = l.pts[i - 1], b = l.pts[i], L = dist(a, b); const sg = { li, i, a, b, s0: acc, L }; segs.push(sg); rej.agregar(sg, G.caja([a, b], 3)); acc += L; } });
  const sDe = (sg, p) => sg.s0 + dist(sg.a, p);
  for (const A of segs) for (const B of rej.buscar(G.caja([A.a, A.b], 3))) {
    if (B.li <= A.li) continue;
    const c = G.corte(A.a, A.b, B.a, B.b);
    if (c) { cortes[A.li].push([sDe(A, c.punto), c.punto]); cortes[B.li].push([sDe(B, c.punto), c.punto]); continue; }
  }
  /* las «T»: el extremo de una línea que queda a menos de 2,5 m de otra (los datos se simplificaron y no siempre se tocan) */
  lineas.forEach((l, li) => { for (const ext of [l.pts[0], l.pts.at(-1)]) for (const B of rej.buscar(G.caja([ext], 3))) {
    if (B.li === li) continue; const q = G.proyectar(ext, B.a, B.b).punto, d = dist(ext, q);
    if (d < 2.5) { cortes[B.li].push([sDe(B, q), q]); cortes[li].push([ext === l.pts[0] ? 0 : G.longitud(l.pts), ext]); }
  } });
}
/* los nodos: los puntos de corte cercanos (1,2 m) son uno solo */
const nodos = new Map(), rejN = new G.Rejilla(10); let nN = 0;
function nodoEn(p) {
  for (const n of rejN.buscar(G.caja([p], 1.3))) if (dist(n.posicion, p) < 1.2) return n;
  const n = { id: 'vn' + (++nN), posicion: [r2(p[0]), r2(p[1])], altura_m: 0, cruce: 'ninguno', grado: 0 }; nodos.set(n.id, n); rejN.agregar(n, G.caja([p], 0)); return n;
}
const tramos = []; let nT = 0;
lineas.forEach((l, li) => {
  const L = G.longitud(l.pts), cs = [[0, l.pts[0]], [L, l.pts.at(-1)], ...cortes[li]].sort((a, b) => a[0] - b[0]);
  const puntos = [cs[0]]; for (const c of cs.slice(1)) if (c[0] - puntos.at(-1)[0] > 1.5) puntos.push(c); else if (c[0] === L) puntos[puntos.length - 1] = c;
  for (let k = 1; k < puntos.length; k++) {
    const [s0, p0] = puntos[k - 1], [s1, p1] = puntos[k];
    const tr = [p0]; let acc = 0; for (let i = 1; i < l.pts.length; i++) { const a = l.pts[i - 1], b = l.pts[i], d = dist(a, b); if (acc + d > s0 + 0.01 && acc < s1 - 0.01 && acc > s0) tr.push(a); acc += d; }
    tr.push(p1);
    const a = nodoEn(p0), b = nodoEn(p1); if (a === b || G.longitud(tr) < 1.5) continue;
    tr[0] = a.posicion; tr[tr.length - 1] = b.posicion;   // el tramo empieza y termina justo en su nodo (los cortes cercanos se juntaron en uno)
    a.grado++; b.grado++;
    const [clase, nombreTipo] = TIPOS[l.tipo], calzada = Math.max(3, l.ancho), anden = clase === 'autopista' ? 0.8 : clase === 'peatonal' ? 0 : l.ancho >= 12 ? 3 : 2;
    /* un tramo corto que cruza el agua (el río y sus canales) es un puente: se dibuja su tablero y se puede pasar */
    const sobreAgua = G.longitud(tr) < 160 && tr.some((q, i) => i && [0.25, 0.5, 0.75].some(f => { const c = codigoEn(...aValleL(...G.lerp2(tr[i - 1], q, f))); return AGUA_C.has(c) || c === PUENTE_C; }));
    if (clase === 'ciclovia') { tramos.push({ id: 'vt' + (++nT), red: 'ciclovia', desde: a.id, hasta: b.id, ancho_m: r1(Math.min(4, Math.max(2.2, l.ancho))), pendiente: 0, nivel: sobreAgua ? 1 : 0, ...(sobreAgua ? { puente: 'rio' } : {}), tipo: l.ancho >= 2.5 ? 'troncal' : 'angosto', nombre: l.nombre || nombreTipo, puntos: tr.map(q => [r1(q[0]), r1(q[1])]) }); continue; }
    tramos.push({ id: 'vt' + (++nT), red: 'vial', desde: a.id, hasta: b.id, ancho_m: r1(calzada + 2 * anden), calzada_m: r1(calzada), anden_m: anden, carriles: clase === 'peatonal' ? 0 : Math.max(1, Math.round(calzada / 3.3)), pendiente: 0, nivel: sobreAgua ? 1 : 0, ...(sobreAgua ? { puente: 'rio' } : {}), tipo: clase === 'autopista' ? 'avenida' : clase, nombre: l.nombre || nombreTipo, puntos: tr.map(q => [r1(q[0]), r1(q[1])]) });
  }
});
/* la pasada final: si al juntar los extremos en su nodo dos vías quedaron cruzadas sin nodo, se parten las dos en uno común */
for (let vuelta = 0; vuelta < 50; vuelta++) {
  const segs = []; for (const t of tramos) if (!t.nivel) for (let i = 1; i < t.puntos.length; i++) segs.push({ t, i, a: t.puntos[i - 1], b: t.puntos[i] });
  const rej = new G.Rejilla(40); for (const sg of segs) rej.agregar(sg, G.caja([sg.a, sg.b], 0.5));
  let hallado = null;
  busca: for (const A of segs) for (const B of rej.buscar(G.caja([A.a, A.b], 0.5))) {
    if (B.t === A.t || B.t.id < A.t.id) continue;
    const c = G.corte(A.a, A.b, B.a, B.b); if (!c) continue;
    const ext = [A.t.desde, A.t.hasta, B.t.desde, B.t.hasta].map(id => nodos.get(id).posicion);
    if (ext.some(q => dist(q, c.punto) < 3)) continue;
    hallado = { A, B, p: c.punto }; break busca;
  }
  if (!hallado) break;
  const n = nodoEn(hallado.p); n.grado += 2;
  for (const sg of [hallado.A, hallado.B]) {
    const t = sg.t, k = tramos.indexOf(t), p1 = [...t.puntos.slice(0, sg.i), n.posicion], p2 = [n.posicion, ...t.puntos.slice(sg.i)];
    tramos.splice(k, 1, { ...t, hasta: n.id, puntos: p1 }, { ...t, id: 'vt' + (++nT), desde: n.id, puntos: p2 });
  }
}
/* las ciclorrutas encima de una calzada: los datos simplificados dejan algunos pedazos montados sobre la vía de al lado (paralelos
   y a menos de media calzada). Esos pedazos se quitan: en el juego nada se pinta en el suelo y la ciclorruta va aparte, como en
   Medellín (en el andén, en el separador o por su propio corredor). Los cruces con las calles se quedan */
let ciclorrutasSobreCalzada = 0;
{
  const rej = new G.Rejilla(40); for (const t of tramos) if (t.red === 'vial' && !t.nivel && t.tipo !== 'peatonal') for (let i = 1; i < t.puntos.length; i++) rej.agregar({ a: t.puntos[i - 1], b: t.puntos[i], r: t.calzada_m / 2 }, G.caja([t.puntos[i - 1], t.puntos[i]], t.calzada_m / 2 + 1));
  const sobre = t => {
    let montado = 0, total = 0;
    for (let i = 1; i < t.puntos.length; i++) {
      const a = t.puntos[i - 1], b = t.puntos[i], L = dist(a, b), u = [(b[0] - a[0]) / (L || 1), (b[1] - a[1]) / (L || 1)];
      for (let k = 0; k < Math.max(1, Math.ceil(L / 2)); k++) {
        const q = G.lerp2(a, b, (k + 0.5) / Math.max(1, Math.ceil(L / 2))), paso = L / Math.max(1, Math.ceil(L / 2)); total += paso;
        for (const c of rej.buscar(G.caja([q], 0))) {
          const lc = dist(c.a, c.b), paralelo = lc > 0 && Math.abs(u[0] * (c.b[0] - c.a[0]) + u[1] * (c.b[1] - c.a[1])) / lc > 0.9;
          if (paralelo && distPuntoSegmento(q, c.a, c.b) < c.r - 0.3) { montado += paso; break; }
        }
      }
    }
    return total > 0 && montado / total > 0.5;
  };
  for (let k = tramos.length - 1; k >= 0; k--) { const t = tramos[k]; if (t.red === 'ciclovia' && !t.nivel && sobre(t)) { tramos.splice(k, 1); ciclorrutasSobreCalzada++; } }
  /* los nodos que quedaron sin tramos se van; el grado se cuenta otra vez */
  for (const n of nodos.values()) n.grado = 0;
  for (const t of tramos) { nodos.get(t.desde).grado++; nodos.get(t.hasta).grado++; }
  for (const [id, n] of [...nodos]) if (!n.grado) nodos.delete(id);
}
/* las alturas de los nodos (la rasante sobre el terreno) y la pendiente de cada tramo; los cruces de 3 vías o más, con cebra */
const gradoVial = new Map(); for (const t of tramos) if (t.red === 'vial') for (const id of [t.desde, t.hasta]) gradoVial.set(id, (gradoVial.get(id) || 0) + 1);   // la cebra la cuentan las calles (una ciclorruta no la pone)
for (const n of nodos.values()) { n.altura_m = r2(alturaL(...n.posicion) + 0.15); n.cruce = (gradoVial.get(n.id) || 0) >= 4 ? 'cebra' : 'ninguno'; }   // cebra en los cruces de 4 vías o más (en el Centro denso, las de 3 llenaban de líneas)
/* la relajación de la rasante: el relieve es de 80 m y en las laderas un tramo corto puede salir con una pendiente falsa (la vía
   va cortada en la loma, el SRTM mide la loma). Se acercan las alturas de los dos nodos de cada tramo que pase del 25 %
   (las calles más empinadas de las laderas de Medellín rondan ese valor), varias pasadas, hasta que ninguno pase */
for (let pasada = 0; pasada < 60; pasada++) {
  let cambios = 0;
  for (const t of tramos) {
    if (t.nivel || t.tipo === 'peatonal') continue;
    const a = nodos.get(t.desde), b = nodos.get(t.hasta), L = G.longitud(t.puntos), dh = b.altura_m - a.altura_m, tope = 0.25 * L;
    if (Math.abs(dh) <= tope) continue;
    const exceso = (Math.abs(dh) - tope) / 2 * Math.sign(dh);
    a.altura_m = r2(a.altura_m + exceso); b.altura_m = r2(b.altura_m - exceso); cambios++;
  }
  if (!cambios) break;
}
for (const t of tramos) t.pendiente = Number(((nodos.get(t.hasta).altura_m - nodos.get(t.desde).altura_m) / G.longitud(t.puntos)).toFixed(5));

/* ============ 5. Los edificios (edificios-ligero.bin: uno o dos rectángulos por huella, ya saneados contra las vías) ============ */
const EM = JSON.parse(fs.readFileSync(path.join(DATOS, 'edificios-ligero.json'), 'utf8'));
const eb = zlib.inflateRawSync(fs.readFileSync(path.join(DATOS, 'edificios-ligero.bin')));
const objetos = []; let nE = 0;
{
  const nR = EM.nx * EM.ny, cnt = new Int32Array(nR), p0 = new Int32Array(nR), d0 = new Int32Array(nR), i0 = new Int32Array(nR); let ob = 0, ci = 0, cp = 0, cd = 0;
  const uv = () => { let v = 0, sh = 0, c; do { c = eb[ob++]; v += (c & 127) * 2 ** sh; sh += 7; } while (c & 128); return v; };
  for (let r = 0; r < nR; r++) { cnt[r] = uv(); const pb = uv(), db = uv(); i0[r] = ci; p0[r] = cp; d0[r] = cd; ci += cnt[r]; cp += pb; cd += db; }
  const Lb = EM.len, oPos = Lb[0], oDim = oPos + Lb[1], oAng = oDim + Lb[2], oPis = oAng + Lb[3], oKin = oPis + Lb[4];
  const R = EM.R, QP = EM.Q, QD = EM.Qd || EM.Q;
  const USO = { casa: 'casa', techo: 'casa', rural: 'casa', tanque: 'casa', nave: 'bodega', invernadero: 'bodega', transporte: 'bodega', parqueadero: 'bodega' };
  const [vx0, vy0] = aValleL(0, ALTO), [vx1, vy1] = aValleL(ANCHO, 0);
  for (let cy = Math.max(0, Math.floor(vy0 / R) - 1); cy <= Math.min(EM.ny - 1, Math.floor(vy1 / R) + 1); cy++) for (let cx = Math.max(0, Math.floor(vx0 / R) - 1); cx <= Math.min(EM.nx - 1, Math.floor(vx1 / R) + 1); cx++) {
    const r = cy * EM.nx + cx; let op = oPos + p0[r], od = oDim + d0[r], px = 0, py = 0, pa = 0, previo = null;
    const sv = () => { let v = 0, sh = 0, c; do { c = eb[op++]; v += (c & 127) * 2 ** sh; sh += 7; } while (c & 128); return v % 2 ? -(v + 1) / 2 : v / 2; };
    const ud = () => { let v = 0, sh = 0, c; do { c = eb[od++]; v += (c & 127) * 2 ** sh; sh += 7; } while (c & 128); return v; };
    for (let j = 0; j < cnt[r]; j++) {
      const i = i0[r] + j; px += sv(); py += sv(); pa = (pa + eb[oAng + i]) % 128;
      const dA = ud(), dB = ud(), kf = eb[oKin + i], sigue = kf & 16, pisos = eb[oPis + i];
      const x = cx * R + px / QP, y = cy * R + py / QP, hw = Math.max(0.5, dA / QD), hd = Math.max(0.5, dB / QD);
      const an = (pa + 0.5) * Math.PI / 128, ux = Math.cos(an), uy = Math.sin(an), nx = -uy, ny = ux;
      const esq = [[x - ux * hw - nx * hd, y - uy * hw - ny * hd], [x + ux * hw - nx * hd, y + uy * hw - ny * hd], [x + ux * hw + nx * hd, y + uy * hw + ny * hd], [x - ux * hw + nx * hd, y - uy * hw + ny * hd]].map(q => aLocal(...q));
      const tipo = EM.kinds[kf & 15] || 'casa';
      const f = sigue && previo ? previo.pisos : pisos || (tipo === 'casa' ? 2 : tipo === 'torre' ? 12 : 3);
      const id = sigue && previo ? previo.id + 'b' : 'e' + (++nE).toString(36);   // corto: los sectores del Centro van llenos (tope de 200 KB)
      const huella = (esq[0][0] * esq[1][1] - esq[1][0] * esq[0][1] + esq[1][0] * esq[2][1] - esq[2][0] * esq[1][1] + esq[2][0] * esq[3][1] - esq[3][0] * esq[2][1] + esq[3][0] * esq[0][1] - esq[0][0] * esq[3][1]) < 0 ? [...esq].reverse() : esq;
      const o2 = { id, huella: huella.map(q => [r1(q[0]), r1(q[1])]), pisos: f, altura_m: r1(f * 3.1 + (tipo === 'casa' ? 0.6 : 1.2)), base_m: 0, uso: USO[tipo] || (f <= 2 && tipo === 'comercio' ? 'casa' : 'edificio'), tipo_motor: tipo };
      if (!sigue) previo = o2;
      const c0 = [(huella[0][0] + huella[2][0]) / 2, (huella[0][1] + huella[2][1]) / 2];
      if (!enZona(c0)) continue;
      objetos.push(o2);
    }
  }
}

/* ============ 6. El relieve: la altitud real, con el piso igualado bajo las vías (como en Orbe) ============ */
const segmentos = []; for (const t of tramos) if (!t.nivel) { const h0 = nodos.get(t.desde).altura_m; let acc = 0; for (let i = 1; i < t.puntos.length; i++) { const l = dist(t.puntos[i - 1], t.puntos[i]); segmentos.push({ a: t.puntos[i - 1], b: t.puntos[i], r: t.ancho_m / 2, ha: h0 + t.pendiente * acc, hb: h0 + t.pendiente * (acc + l) }); acc += l; } }
const rejS = new G.Rejilla(40); for (const sg of segmentos) rejS.agregar(sg, G.caja([sg.a, sg.b], sg.r + 20));
const suave = (a, b, t) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
function alturaFinal(X, Zl) {
  let h = alturaL(X, Zl), mejor = null;
  for (const sg of rejS.buscar(G.caja([[X, Zl]], 0))) {
    const d = distPuntoSegmento([X, Zl], sg.a, sg.b); if (d > sg.r + 20) continue;
    const dx = sg.b[0] - sg.a[0], dz = sg.b[1] - sg.a[1], l2 = dx * dx + dz * dz, t = l2 ? Math.max(0, Math.min(1, ((X - sg.a[0]) * dx + (Zl - sg.a[1]) * dz) / l2)) : 0, w = 1 - suave(sg.r + 11.5, sg.r + 20, d);
    if (w > 0 && (!mejor || d - sg.r < mejor.d)) mejor = { h: sg.ha + (sg.hb - sg.ha) * t - 0.08, w, d: d - sg.r };
  }
  return mejor ? h * (1 - mejor.w) + mejor.h * mejor.w : h;
}
for (const o2 of objetos) o2.base_m = r1(Math.min(...o2.huella.map(q => alturaFinal(...q))));

/* ============ 7. El río, los parques y los barrios ============ */
const agua = [], hitos = [];
{
  /* el cauce: en cada fila de 50 m, la franja de agua o canal más ancha (de 15 m o más) da el centro y el ancho; los centros
     seguidos forman el eje, partido en trozos de 300 m con su nivel (el agua baja con el río) */
  const filas = [];
  for (let Zl = 25; Zl < ALTO; Zl += 50) {
    let mejor = null, ini = null;
    for (let X = 0; X <= ANCHO; X += 5) {
      const w = AGUA_C.has(codigoEn(...aValleL(X, Zl))) || codigoEn(...aValleL(X, Zl)) === PUENTE_C;
      if (w && ini === null) ini = X;
      if ((!w || X === ANCHO) && ini !== null) { const fin = w ? X : X - 5; if (fin - ini >= 15 && (!mejor || fin - ini > mejor[1] - mejor[0])) mejor = [ini, fin]; ini = null; }
    }
    filas.push(mejor ? { p: [(mejor[0] + mejor[1]) / 2, Zl], ancho: mejor[1] - mejor[0] } : null);
  }
  let k = 0, cur = [];
  const cerrar = () => { if (cur.length >= 2) for (let a = 0; a < cur.length - 1; a += 6) { const tro = cur.slice(a, a + 7); if (tro.length < 2) continue; if (!enZona(tro[Math.floor(tro.length / 2)].p)) continue; agua.push({ id: 'rio_medellin_' + (++k), tipo: 'canal', nombre: 'Río Medellín', ancho_m: r1(Math.min(60, tro.reduce((x, f) => x + f.ancho, 0) / tro.length)), nivel_m: r2(Math.min(...tro.map(f => alturaL(...f.p))) - 1.5), puntos: tro.map(f => [r1(f.p[0]), r1(f.p[1])]) }); } cur = []; };
  for (const f of filas) { if (f && (!cur.length || Math.abs(f.p[0] - cur.at(-1).p[0]) < 60)) cur.push(f); else { cerrar(); if (f) cur.push(f); } }
  cerrar();
  for (const [nombre, x4, y4] of M.parques) { const p = aLocal(x4 * U, y4 * U); if (enZona(p)) hitos.push({ id: 'parque_' + hitos.length, nombre, posicion: [r2(p[0]), r2(p[1])], altura_m: r2(alturaL(...p)), tipo: 'punto' }); }
}
const barrioDe = (X, Zl) => barrioV(...aValleL(X, Zl));

/* ============ 8. Los sectores, el índice y la salida ============ */
const idDe = (i, j) => 'V' + i + '-' + j, celdaDe = p => celdaSel(p) || celdaL(p);
const dueño = new Map(); for (const n of nodos.values()) dueño.set(n.id, idDe(...celdaDe(n.posicion)));
const sectores = [];
for (const [i, j] of celdas) {
  const id = idDe(i, j), origen = [i * S, j * S], alt = [];
  for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) alt.push(r2(alturaFinal(origen[0] + a * PASO, origen[1] + b * PASO)));
  const cuenta = new Map(); for (let b = 0; b < 10; b++) for (let a = 0; a < 10; a++) { const n = barrioDe(origen[0] + a * 50 + 25, origen[1] + b * 50 + 25); if (n) cuenta.set(n, (cuenta.get(n) || 0) + 1); }
  const barrio = [...cuenta].sort((x, y) => y[1] - x[1])[0]?.[0] || Z.barrio;
  const s = { id, version: 1, unidad: 'm', origen, tamano_m: S, nombre: 'El valle · ' + Z.nombre, barrio, zona: 'zona_01', fuente: 'Craqueo del Motor del Valle 1.3.1 (mundo/valle/craquear.mjs). ' + M.src, nodos: [], tramos: [], objetos: [], hitos: [], agua: [], relieve: { nx: N, nz: N, alturas_m: alt, fuente: 'SRTM (NASA, AWS Terrain Tiles) del Motor del Valle, cada 80 m e interpolado cada 10 m, con el piso igualado bajo las vías; altitud real en metros' } };
  for (const n of nodos.values()) if (dueño.get(n.id) === id) { const { grado, ...resto } = n; s.nodos.push(resto); }
  for (const t of tramos) if (idDe(...celdaDe(t.puntos[Math.floor(t.puntos.length / 2)])) === id) s.tramos.push(t);
  for (const o2 of objetos) { const c = [(o2.huella[0][0] + o2.huella[2][0]) / 2, (o2.huella[0][1] + o2.huella[2][1]) / 2]; if (idDe(...celdaDe(c)) === id) { const { tipo_motor, pisos, uso, ...resto } = o2; s.objetos.push(uso === 'edificio' ? resto : { ...resto, uso }); } }   // el juego lee uso || 'edificio' y la altura (los pisos salen de ella)
  for (const h of hitos) if (idDe(...celdaDe(h.posicion)) === id) s.hitos.push(h);
  for (const w of agua) if (idDe(...celdaDe(w.puntos[Math.floor(w.puntos.length / 2)])) === id) s.agua.push(w);
  sectores.push(s);
}
/* las puertas (por donde se llega y se vuelve a Orbe) y el inicio: cada una en el nodo de calle (no peatonal ni puente) más
   cercano a su punto, para llegar sobre la vía y no dentro de una manzana */
const nodoCalle = p => { let m = null, d = Infinity; for (const t of tramos) if (!t.nivel && t.red === 'vial' && t.tipo !== 'peatonal') for (const id of [t.desde, t.hasta]) { const n = nodos.get(id), k = dist(n.posicion, p); if (k < d) { d = k; m = n; } } return m; };
const puertas = Z.puertas.map(pu => { const n = nodoCalle(aLocal(...aValle(pu.lat, pu.lon))); return { id: pu.id, nombre: pu.nombre, posicion: n.posicion, altura_m: n.altura_m, ...aLatLon(...aValleL(...n.posicion)), ...(pu.nota ? { nota: pu.nota } : {}) }; });
const pInicio = puertas.find(pu => pu.id === Z.inicio) || puertas[0], inicio = pInicio.posicion;
/* El Transporte Público: las estaciones del Metro y el tranvía (líneas A, B y T del Motor del Valle) que caen en la zona, cada
   una en su nodo de calle más cercano (la estación va elevada sobre la calle) y con su dato (red_metro.json, de El Metro), y los
   hechos de cada línea: los cuenta el Señor Lugares al llegar */
const RM = fs.existsSync(path.join(DATOS, 'red_metro.json')) ? JSON.parse(fs.readFileSync(path.join(DATOS, 'red_metro.json'), 'utf8')) : { datos: {}, hechos: {} };
const NOMBRES_LINEA = { A: 'Línea A del Metro', B: 'Línea B del Metro', T: 'Tranvía de Ayacucho (Línea T)' };
const estaciones = [];
for (const [linea, L] of Object.entries(M.metro || {})) (L.st || []).forEach(([nombre, x4, y4], orden) => {
  const p = aLocal(x4 * U, y4 * U); if (!enZona(p)) return;
  const n = nodoCalle(p); if (!n || dist(n.posicion, p) > 160) return;
  estaciones.push({ id: 'metro_' + linea.toLowerCase() + '_' + orden, nombre, linea, orden, posicion: n.posicion, altura_m: n.altura_m, ...aLatLon(x4 * U, y4 * U), ...(RM.datos[nombre] ? { dato: RM.datos[nombre] } : {}) });
});
const lineasMetro = Object.fromEntries(Object.keys(M.metro || {}).filter(l => estaciones.some(e => e.linea === l)).map(l => [l, { nombre: NOMBRES_LINEA[l] || 'Línea ' + l, hechos: (RM.hechos && RM.hechos[l]) || [] }]));
const escenas = (Z.escenas || []).map(e => { const p = aLocal(...aValle(e.lat, e.lon)); return { id: e.id, posicion: [r1(p[0]), r1(p[1])], lat: e.lat, lon: e.lon, radio: e.radio, nota: e.nota }; });
const indice = {
  version: 1, tamano_m: S, tipo: 'valle', nombre: 'El valle · ' + Z.nombre + ' (craqueo de prueba, F3)', estado: 'prueba: se abre con ?mundo=valle',
  descripcion: 'Las primeras zonas del Valle de Aburrá en el formato de sectores de Orbe, craqueadas del Motor del Valle (vías con su ancho real, relieve, huellas con sus pisos y barrios oficiales).',
  atribucion: M.src + ' ' + EM.src + ' Relieve: SRTM (NASA, AWS Terrain Tiles).' + (RM.fuente ? ' Estaciones y datos: ' + RM.fuente + '.' : ''),
  marco: { zona: ZID, origen_valle_m: [xa, yb], lon0: M.lon0, latN: M.latN, m_por_grado: [r1(KXm), r1(KYm)], nota: 'x al oriente y z al norte desde la esquina suroccidental de la zona; lon = lon0 + (x + origen[0]) / m_por_grado[0]; lat = latN − (origen[1] − z) / m_por_grado[1]' },
  limites: [0, 0, ANCHO, ALTO], costa: [[0, 0], [ANCHO, 0], [ANCHO, ALTO], [0, ALTO]],
  inicio: { posicion: [r2(inicio[0]), r2(inicio[1])], rumbo_grados: 0, nota: pInicio.nombre + (pInicio.nota ? ': ' + pInicio.nota : '') },
  puertas, estaciones, lineas: lineasMetro, escenas,
  barrios: sectores.map((s, k) => ({ id: 'v_' + s.id.toLowerCase(), nombre: s.barrio, zona: 0, rural: false, poligono: [[s.origen[0], s.origen[1]], [s.origen[0] + S, s.origen[1]], [s.origen[0] + S, s.origen[1] + S], [s.origen[0], s.origen[1] + S]] })),
  sectores: sectores.map(s => { const [i, j] = s.id.slice(1).split('-').map(Number), dep = new Set(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((a || b) && sel.has((i + a) + ',' + (j + b))) dep.add(idDe(i + a, j + b)); for (const t of s.tramos) for (const n of [t.desde, t.hasta]) { const d = dueño.get(n); if (d && d !== s.id) dep.add(d); } return { id: s.id, url: s.id + '.json', x: s.origen[0] + S / 2, z: s.origen[1] + S / 2, dependencias: [...dep].sort() }; })
};
fs.rmSync(SALIDA, { recursive: true, force: true }); fs.mkdirSync(SALIDA, { recursive: true });
let mayor = 0; for (const s of sectores) { const txt = JSON.stringify(s) + '\n'; mayor = Math.max(mayor, Buffer.byteLength(txt)); fs.writeFileSync(path.join(SALIDA, s.id + '.json'), txt); }
fs.writeFileSync(path.join(SALIDA, 'indice.json'), JSON.stringify(indice, null, 1) + '\n');
const alturas = sectores.flatMap(s => s.relieve.alturas_m);
const cicloTramos = tramos.filter(t => t.red === 'ciclovia');
const resumen = { zona: ZID, sectores: sectores.length, vias_del_motor: ejes.length, tramos: tramos.length, nodos: nodos.size, ciclorrutas: { tramos: cicloTramos.length, km: Number((cicloTramos.reduce((a, t) => a + G.longitud(t.puntos), 0) / 1000).toFixed(2)), corridas_al_anden: ciclorrutasCorridas, pedazos_quitados_sobre_calzada: ciclorrutasSobreCalzada }, cruces_con_cebra: [...nodos.values()].filter(n => n.cruce === 'cebra').length, edificios: objetos.length, parques: hitos.length, rio_trozos: agua.length, estaciones: estaciones.map(e => e.linea + ' ' + e.nombre), puentes: tramos.filter(t => t.nivel).length, altitud_m: [Math.round(alturas.reduce((a, b) => Math.min(a, b), Infinity)), Math.round(alturas.reduce((a, b) => Math.max(a, b), -Infinity))], sector_mas_pesado_bytes: mayor, barrios: [...new Set(sectores.map(s => s.barrio))] };
fs.writeFileSync(path.join(SALIDA, 'resumen.json'), JSON.stringify(resumen, null, 1) + '\n');
console.log(`✓ ${Z.nombre} craqueado en ${path.relative(RAIZ, SALIDA)}: ${sectores.length} sectores, ${tramos.length} tramos y ${nodos.size} nodos (de ${ejes.length} ejes del motor), ${objetos.length} edificios, ${resumen.ciclorrutas.km} km de ciclorrutas (${ciclorrutasCorridas} corridas al andén, ${ciclorrutasSobreCalzada} pedazos quitados), ${hitos.length} parques, el río en ${agua.length} trozos; altitud ${resumen.altitud_m.join(' a ')} m; sector más pesado ${Math.round(mayor / 1024)} KB`);
