#!/usr/bin/env node
/* Run City · los cables del Transporte Público en el valle (2‑dic: lo más reconocible de Medellín, que faltaba).
   Trae de El Metro (MetroZero/src/data/red.js) las líneas de cable (H, J, K, L, M y P) con sus estaciones, y arma lo que el juego
   necesita para dibujarlas sin consultar el relieve de sectores que no están cargados:
   - los apoyos de cada línea, en orden: las estaciones y, entre cada par, torres repartidas cada 200 m como mucho (un cable va
     en tramos rectos entre estaciones, apoyado en torres). Una torre que cae sobre un edificio se corre a lo largo del vano hasta
     un sitio libre (30 m como mucho);
   - la cota del cable en cada apoyo, sacada del relieve de los sectores del valle (el formato 2, desarmado con
     comun/sector-formato.js): 12 m sobre el suelo en las estaciones y 22 m en las torres, y más alto donde el vano pasaría a menos
     de 10 m del suelo (en las laderas) o donde una cabina (que cuelga 3,55 m) pasaría a menos de 1,45 m de un techo: el cable va
     a 5 m de los techos como mínimo, en el corredor de las dos cabinas (3,6 m a cada lado del eje). Se suben las torres; si un
     vano entre dos estaciones no alcanza, se le pone una torre donde más falta;
   - los despejes: los edificios que ocupan una estación (su andén, sus columnas) o el corredor de los primeros 30 m de cada lado,
     donde el cable va bajo para llegar al andén. El juego no los dibuja ni choca con ellos, como lo que queda bajo el viaducto
     (en el sistema de verdad, las estaciones y sus llegadas reemplazaron esas casas). Los hitos no se despejan.
   Solo van las partes de cada línea que caen en sectores del valle (el relieve tiene que estar), de estación a estación. Sin la
   marca de la empresa: las líneas se llaman por su letra, como los rieles (craquear.NOMBRES_LINEA).
   Uso: node herramientas/cables-valle.mjs [--desde ../MetroZero]   → mundo/valle/ciudad/cables.json (se rehace con cada tanda) */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { decodificar, normalizarIndice } from '../comun/sector-formato.js';
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const METRO = path.resolve(RAIZ, arg('--desde') || '../MetroZero'), fuente = path.join(METRO, 'src', 'data', 'red.js');
if (!fs.existsSync(fuente)) { console.error('✗ no encuentro MetroZero en ' + METRO + ' (src/data/red.js). Clónalo al lado de Run-City o pasa --desde <ruta>.'); process.exit(1); }
const RED = JSON.parse(fs.readFileSync(fuente, 'utf8').match(/const RED = (\{[\s\S]*\});?\s*$/)[1]);
const MUNDO = path.join(RAIZ, 'mundo/valle/ciudad'), ind = normalizarIndice(JSON.parse(fs.readFileSync(path.join(MUNDO, 'indice.json'), 'utf8')));
const [LON0, LATS] = ind.marco.origen, [KX, KZ] = ind.marco.escala_m_por_grado, T = ind.tamano_m || 250;
const ESTACION = 12, TORRE = 22, HOLGURA = 10, TECHO = 5, VANO = 200, CORREDOR = 3.6, LLEGADA = 30, CORRER = 30;
/* la estación como la dibuja mundo.js: el techo de 12 × 7,5 m de medio lado y las columnas en (±10, ±6), con un margen */
const EST_LARGO = 12.5, EST_ANCHO = 8;

/* el sector (desarmado), su relieve y sus edificios con su caja, o null si el sector no está */
const ids = new Set(ind.sectores.map(s => s.id)), cache = new Map();
function sector(id) {
  if (!cache.has(id)) {
    const s = ids.has(id) ? decodificar(JSON.parse(fs.readFileSync(path.join(MUNDO, id + '.json'), 'utf8'))) : null;
    if (s) s._ed = s.objetos.map(o => { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const [x, z] of o.huella) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { id: o.id, huella: o.huella, tope: o.base_m + o.altura_m, caja: [x0, z0, x1, z1], hito: !!o.hito }; });
    cache.set(id, s);
  }
  return cache.get(id);
}
const idDe = (x, z) => 'V' + Math.floor(x / T) + '_' + Math.floor(z / T);
function suelo(x, z) {
  const s = sector(idDe(x, z)); if (!s) return null;
  const R = s.relieve, n = R.nx, paso = T / (n - 1), u = Math.min(Math.max((x - s.origen[0]) / paso, 0), n - 1.000001), v = Math.min(Math.max((z - s.origen[1]) / paso, 0), R.nz - 1.000001);
  const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, A = R.alturas_m;
  return A[j * n + i] * (1 - fu) * (1 - fv) + A[j * n + i + 1] * fu * (1 - fv) + A[(j + 1) * n + i] * (1 - fu) * fv + A[(j + 1) * n + i + 1] * fu * fv;
}
const dentro = (x, z, h) => { let c = false; for (let i = 0, j = h.length - 1; i < h.length; j = i++) { const [xi, zi] = h[i], [xj, zj] = h[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
/* los edificios que contienen el punto (de su sector y de los vecinos: una huella puede pasarse del borde) */
function edificiosEn(x, z) {
  const out = [], vistos = new Set();
  for (const [dx, dz] of [[0, 0], [-40, 0], [40, 0], [0, -40], [0, 40]]) {
    const k = idDe(x + dx, z + dz); if (vistos.has(k)) continue; vistos.add(k);
    const s = sector(k); if (!s) continue;
    for (const e of s._ed) if (x >= e.caja[0] && x <= e.caja[2] && z >= e.caja[1] && z <= e.caja[3] && dentro(x, z, e.huella)) out.push(e);
  }
  return out;
}
const r1 = v => Math.round(v * 10) / 10;

/* una torre entre a y b, en la fracción t del vano: si cae sobre un edificio, se corre a lo largo del vano (hasta CORRER m y sin
   acercarse a menos de 25 m de los extremos) hasta el primer sitio donde su base de 3,2 m queda libre */
function torreLibre(a, b, t) {
  const L = Math.hypot(b.x - a.x, b.z - a.z) || 1, ux = (b.x - a.x) / L, uz = (b.z - a.z) / L;
  const libre = (x, z) => { for (const [s, w] of [[0, 0], [1.6, 1.6], [1.6, -1.6], [-1.6, 1.6], [-1.6, -1.6]]) if (edificiosEn(x + ux * s - uz * w, z + uz * s + ux * w).length) return false; return true; };
  const s0 = t * L;
  for (let k = 0; k <= CORRER; k += 1.5) for (const sg of k ? [1, -1] : [1]) {
    const s = s0 + sg * k; if (s < 25 || s > L - 25) continue;
    const x = a.x + ux * s, z = a.z + uz * s; if (libre(x, z)) return { tipo: 'torre', x, z };
  }
  return { tipo: 'torre', x: a.x + ux * s0, z: a.z + uz * s0 };
}
/* el polígono P (puntos [s, w]) recortado al semiplano sg · (p[k] − lim) ≥ 0 (Sutherland–Hodgman) */
function recortar(P, k, lim, sg) {
  const out = [];
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length], dp = sg * (p[k] - lim), dq = sg * (q[k] - lim);
    if (dp >= 0) out.push(p);
    if ((dp >= 0) !== (dq >= 0)) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return out;
}
/* los edificios del corredor del vano a–b entre s0 y s1 m desde a (y a CORREDOR m de cada lado del eje), con el tramo [smin, smax]
   que ocupan en él. Es exacto, no por muestras (5‑dic: con muestras cada 2,5 m quedaba un hueco entre el final de la llegada y el
   primer punto del vano, y una casa del relleno de la línea P, a 34 m de la estación, quedaba a 4,3 m del cable). El cable es recto,
   así que su punto más bajo sobre un edificio está en smin o en smax. Se miran también los sectores vecinos (una huella puede
   pasarse del borde del suyo). */
function enCorredor(a, b, s0, s1) {
  const d = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / d, uz = (b.z - a.z) / d, out = [], vistos = new Set();
  const m = CORREDOR + 1, x0 = Math.min(a.x, b.x) - m, x1 = Math.max(a.x, b.x) + m, z0 = Math.min(a.z, b.z) - m, z1 = Math.max(a.z, b.z) + m;
  for (let i = Math.floor((x0 - 40) / T); i <= Math.floor((x1 + 40) / T); i++) for (let j = Math.floor((z0 - 40) / T); j <= Math.floor((z1 + 40) / T); j++) {
    const s = sector('V' + i + '_' + j); if (!s) continue;
    for (const e of s._ed) {
      if (vistos.has(e.id) || e.caja[2] < x0 || e.caja[0] > x1 || e.caja[3] < z0 || e.caja[1] > z1) continue;
      let P = e.huella.map(([x, z]) => [(x - a.x) * ux + (z - a.z) * uz, -(x - a.x) * uz + (z - a.z) * ux]);
      for (const [k, lim, sg] of [[0, s0, 1], [0, s1, -1], [1, -CORREDOR, 1], [1, CORREDOR, -1]]) P = recortar(P, k, lim, sg);
      if (!P.length) continue;
      vistos.add(e.id);
      let smin = Infinity, smax = -Infinity; for (const [sv] of P) { smin = Math.min(smin, sv); smax = Math.max(smax, sv); }
      out.push({ e, smin, smax });
    }
  }
  return out;
}
/* la cota del cable del vano a–b a s m de a (con d = 1, s es la fracción) */
const cableEn = (a, b, d, s) => a.cable + (b.cable - a.cable) * s / d;
/* lo que más le falta al cable del vano a–b (en m) y dónde (la fracción t): el suelo a HOLGURA (por muestras: el relieve es suave)
   y los techos del corredor a TECHO (exacto), sin contar los LLEGADA m junto a cada estación (sus edificios se despejan) */
function peorDelVano(a, b) {
  const d = Math.hypot(b.x - a.x, b.z - a.z), m = Math.max(2, Math.ceil(d / 2.5));
  let falta = -Infinity, tPeor = 0.5;
  for (let s = 1; s < m; s++) {
    const t = s / m, g = suelo(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t);
    if (g == null) continue;
    const f = HOLGURA - (cableEn(a, b, 1, t) - g);
    if (f > falta) { falta = f; tPeor = t; }
  }
  const s0 = a.tipo === 'estacion' ? LLEGADA : 0, s1 = d - (b.tipo === 'estacion' ? LLEGADA : 0);
  if (s1 > s0) for (const { e, smin, smax } of enCorredor(a, b, s0, s1)) for (const s of [smin, smax]) {
    const f = TECHO - (cableEn(a, b, d, s) - e.tope);
    if (f > falta) { falta = f; tPeor = Math.min(Math.max(s / d, 0.05), 0.95); }
  }
  return { falta, t: tPeor };
}

const lineas = [], despejes = new Set();
for (const L of RED.lines.filter(l => l.kind === 'cable')) {
  const est = L.stations.map(([nombre, lat, lon]) => ({ nombre, x: (lon - LON0) * KX, z: (lat - LATS) * KZ }));
  /* los apoyos: las estaciones y las torres repartidas entre ellas, corridas fuera de los edificios */
  const apoyos = [];
  for (let k = 0; k < est.length; k++) {
    const e = est[k]; apoyos.push({ tipo: 'estacion', nombre: e.nombre, x: e.x, z: e.z });
    if (k === est.length - 1) break;
    const f = est[k + 1], d = Math.hypot(f.x - e.x, f.z - e.z), n = Math.max(1, Math.ceil(d / VANO));
    for (let t = 1; t < n; t++) apoyos.push(torreLibre(e, f, t / n));
  }
  for (const a of apoyos) { a.suelo = suelo(a.x, a.z); a.cable = a.suelo == null ? null : a.suelo + (a.tipo === 'estacion' ? ESTACION : TORRE); }
  /* las partes con relieve (dos apoyos seguidos como mínimo) */
  const partes = []; let actual = null;
  for (const a of apoyos) { if (a.suelo == null) { actual = null; continue; } if (!actual) partes.push(actual = []); actual.push(a); }
  /* cada parte empieza y termina en una estación (un cable no queda colgando en el borde del valle craqueado) */
  const recortar = p => { const i = p.findIndex(a => a.tipo === 'estacion'), j = p.findLastIndex(a => a.tipo === 'estacion'); return i >= 0 && j > i ? p.slice(i, j + 1) : []; };
  for (const P of partes.map(recortar).filter(p => p.length >= 2)) {
    /* la holgura: ni el suelo a menos de HOLGURA, ni un techo a menos de TECHO en el corredor (fuera de las llegadas a las
       estaciones, donde los edificios se despejan); se suben las torres o se pone una torre nueva entre dos estaciones */
    for (let vuelta = 0; vuelta < 60; vuelta++) {
      let cambio = false;
      for (let i = 0; i + 1 < P.length; i++) {
        const a = P[i], b = P[i + 1], { falta, t } = peorDelVano(a, b);
        if (falta <= 0) continue;
        if (a.tipo === 'torre' || b.tipo === 'torre') { for (const q of [a, b]) if (q.tipo === 'torre') q.cable += falta + 0.5; }
        else { const q = torreLibre(a, b, t); q.suelo = suelo(q.x, q.z); q.cable = q.suelo + TORRE; P.splice(i + 1, 0, q); }
        cambio = true;
      }
      if (!cambio) break;
    }
    /* los despejes: lo que ocupa cada estación y el corredor de sus llegadas, con el cable ya en su cota */
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; if (p.tipo !== 'estacion') continue;
      const o = P[Math.max(0, i - 1)], q = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(q.x - o.x, q.z - o.z) || 1, ux = (q.x - o.x) / l, uz = (q.z - o.z) / l;
      for (let s = -EST_LARGO; s <= EST_LARGO; s += 1.5) for (let w = -EST_ANCHO; w <= EST_ANCHO; w += 1.5)
        for (const e of edificiosEn(p.x + ux * s - uz * w, p.z + uz * s + ux * w)) if (!e.hito && e.tope > p.suelo + 2.5) despejes.add(e.id);
      for (const j of [i - 1, i + 1]) {
        if (j < 0 || j >= P.length) continue;
        const b = P[j], d = Math.hypot(b.x - p.x, b.z - p.z);
        for (const { e, smin, smax } of enCorredor(p, b, 0, Math.min(LLEGADA, d)))
          if (!e.hito && Math.min(cableEn(p, b, d, smin), cableEn(p, b, d, smax)) - e.tope < TECHO) despejes.add(e.id);
      }
    }
    lineas.push({ id: L.id, nombre: 'Línea ' + L.id, color: L.color, desde: L.from, hasta: L.to,
      apoyos: P.map(a => a.tipo === 'estacion' ? { estacion: a.nombre, x: r1(a.x), z: r1(a.z), suelo: r1(a.suelo), cable: r1(a.cable) } : { x: r1(a.x), z: r1(a.z), suelo: r1(a.suelo), cable: r1(a.cable) }) });
  }
}

const salida = { version: 1, fuente: 'MetroZero/src/data/red.js (las estaciones de las líneas de cable); las torres, las cotas y los despejes, de herramientas/cables-valle.mjs sobre el relieve y los edificios del valle',
  nota: 'cada línea: sus apoyos en orden (las estaciones y las torres), con el suelo y la cota del cable en m; despejes: los edificios que ocupan una estación o la llegada a ella (el juego no los dibuja)', lineas, despejes: [...despejes].sort() };
const destino = path.join(MUNDO, 'cables.json');
fs.writeFileSync(destino, JSON.stringify(salida) + '\n');
const km = l => l.apoyos.reduce((s, a, i) => i ? s + Math.hypot(a.x - l.apoyos[i - 1].x, a.z - l.apoyos[i - 1].z) : 0, 0) / 1000;
console.log('✓ cables del valle: ' + lineas.map(l => `${l.id} ${km(l).toFixed(2)} km (${l.apoyos.filter(a => a.estacion).length} estaciones y ${l.apoyos.filter(a => !a.estacion).length} torres)`).join(', ') + `; ${despejes.size} edificios despejados en las estaciones y sus llegadas → ` + path.relative(RAIZ, destino));
