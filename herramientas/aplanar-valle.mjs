#!/usr/bin/env node
/* Run City · las calles aplanadas del valle (A1, 12‑dic‑2026; el autor: «falta aplanar las calles»; el pedido: «la calzada va plana
   de lado a lado; su rasante, suave, sin lomos ni hundimientos; el cruce, a una sola altura, y el relieve se corta o se rellena
   debajo»).
   El relieve del valle es una malla de 10 m (26 × 26 alturas por sector de 250 m) y las vías van por su rasante suave (la del
   craqueo, craquear.rasante_suave). Donde el relieve se asoma sobre la cinta de una vía, el juego la sube (MundoOrbe._aNivel: hasta
   1,5 m, en rampa de 12 cm por metro) y, en un cruce, sube el cruce entero (_alzaNodo). Eso es un lomo: medido el 12‑dic, el 5 % del
   largo de las vías (183 km) y el 10 % del de las ciclorrutas subían más de 0,3 m; 16 694 lomos de más de 0,3 m y 2 258 de más de
   1 m. El craqueo ya cortaba el relieve bajo las vías (craquear.corte_y_relleno), pero miraba la calzada sin los andenes, en el eje y
   a 0,4 m de sus bordes, y repartía la corrección con un promedio (Cimmino), que no siempre la termina.
   Aquí se corta el relieve donde se asoma, con las mismas muestras con que el juego decide subir una vía:
   - cada vía y cada ciclovía a nivel (nivel 0): sus puntos cada 4 m y donde cruzan una arista de la malla (densa y enLaMalla de
     juego/src/mundo.js), en el eje, a medio borde y en el borde de lo que se dibuja (con los andenes; en la ciclovía, su borde
     crema), con las tres direcciones de _aNivel; el relieve debe quedar dyMin − 3 cm por debajo de la vía, y 1 cm más. Y, entre
     una muestra y la siguiente, la huella entera de la cinta (13‑dic): donde una línea de la malla cruza el borde del trozo y los
     vértices de la malla que caen dentro, que es donde el relieve, plano en cada triángulo, queda más alto bajo la cinta plana;
   - cada cruce a nivel: el disco de RADIO_CRUCE m de _alzaNodo (el centro y ocho rumbos, a medio radio y al radio; y su borde en
     32 rumbos y los vértices de la malla que caen dentro), por debajo de la altura del nodo; los cruces donde llega un puente, un
     túnel o un deprimido no se miran, como en el juego;
   - cada muestra que se asoma pide bajar los tres vértices de su triángulo (el de _alturaEn: la diagonal de (i+1, j) a (i, j+1)) lo
     justo, en proporción a su peso (la corrección más pequeña), y cada vértice baja lo más que le pidan. Como bajar un vértice
     nunca sube otra muestra, una pasada las arregla todas; se repite por si un vértice compartido por dos sectores no casaba;
   - solo se corta, nunca se rellena: el relleno (la vía por encima del relieve) ya lo cierran los muros de contención del juego
     (juego/src/bordes.js), y subir un vértice puede tapar otra vía. Los edificios bajan su cimiento hasta el terreno solos
     (comun/modelos/arquitectura.js); las piezas con zócalo se revisan al final;
   - lo que se cortó de más vuelve a subir, sin pasar de la altura de antes y sin que ninguna muestra se asome (4b);
   - la casa junto al corte queda en su sitio, sobre su zócalo hasta el suelo nuevo (4c), como la cuentan validar.py y al_plano.py.
   Escribe solo el relieve de cada sector (relieve.alturas_cm, en el mismo formato 2) y el zócalo de esas casas, sin tocar nada más
   del archivo, y al final lo comprueba con las funciones del juego: con el relieve nuevo, _aNivel no sube ninguna vía y _alzaNodo no
   sube ningún cruce.
   En la tubería del valle va al final: después de craquear.py, canchas.py, verde.py, destinos.py, al_plano.py y ciclorrutas.py, y
   antes de lo que toma alturas del relieve: hitos-valle.mjs (las piezas se apoyan en él), cables-valle.mjs (el suelo de cada
   apoyo), bajada-palmas.mjs y rutas-buses.mjs (la altura de cada punto), y al último escanear-valle.mjs. Sale igual cada vez:
   sobre un valle ya a ras no cambia nada. Si se craquea otra vez o se corre un paso que mueva el relieve o las vías, se corre otra
   vez, y después esos cinco.
   Uso: node herramientas/aplanar-valle.mjs [--dir mundo/valle/ciudad] [--salida otra-carpeta] [--comprobar]
        --comprobar: no escribe; falla si alguna vía o algún cruce todavía sube (la CI, con juego/pruebas/calles-planas.mjs). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodificar } from '../comun/sector-formato.js';
import { alturasTramo } from '../juego/src/calzadas.js';
import { MundoOrbe, densa, enLaMalla, RADIO_CRUCE } from '../juego/src/mundo.js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? path.resolve(process.argv[i + 1]) : d; };
const DIR = arg('--dir', path.join(raiz, 'mundo/valle/ciudad')), SALIDA = arg('--salida', DIR), COMPROBAR = process.argv.includes('--comprobar');
const MARGEN = 0.01;   // m: lo que el relieve queda por debajo de lo justo (las alturas van al centímetro)
const T = 250;

/* 1. leer los sectores (el texto, para escribir solo su relieve, y decodificados) */
const textos = new Map(), sectores = new Map();
for (const f of fs.readdirSync(DIR).filter(f => /^V\d+_\d+\.json$/.test(f))) {
  const txt = fs.readFileSync(path.join(DIR, f), 'utf8'), s = decodificar(JSON.parse(txt));
  if (!s.relieve?.alturas_m || s.relieve.nx !== 26 || s.relieve.nz !== 26 || (s.tamano_m || T) !== T) throw Error(s.id + ': se esperaba un relieve de 26 × 26 en 250 m');
  textos.set(s.id, { f, txt }); sectores.set(s.id, s);
}
/* el mundo de juguete con las funciones del juego: los sectores, los nodos y los cruces fijos, como los deja cargar() */
function mundo(S) {
  const M = Object.create(MundoOrbe.prototype);
  M.datos = S; M.nodos = new Map(); M._nodosFijos = new Set(); M.interior = null;
  /* (14‑dic) solo el relieve: la ciclorruta que pasa por la cinta de una calle va encima de ella (MundoOrbe._viaEncima), y eso no es un lomo */
  M._soloRelieve = true;
  M.idx = { tamano: T, sectorEn: (x, z) => { const id = 'V' + Math.floor(x / T) + '_' + Math.floor(z / T); return S.has(id) ? { id } : null; } };
  for (const s of S.values()) { for (const n of s.nodos) M.nodos.set(n.id, n); for (const t of s.tramos) if (t.nivel) { M._nodosFijos.add(t.desde); M._nodosFijos.add(t.hasta); } }
  return M;
}
const M = mundo(sectores);

/* 2. el relieve, por sector (Float64Array, como alturas_m) y su vértice en la malla de todo el valle (los del borde son de dos o
   cuatro sectores) */
const H = new Map(), base = new Map();
for (const s of sectores.values()) { H.set(s.id, Float64Array.from(s.relieve.alturas_m)); base.set(s.id, [Math.round(s.origen[0] / T) * 25, Math.round(s.origen[1] / T) * 25]); }
const llave = (gi, gj) => gi * 1048576 + gj;
/* el triángulo de (x, z) en su sector, como _alturaEn: [id, k1, w1, k2, w2, k3, w3] (k, el índice local). Si ahí no hay sector (el
   borde del valle), el juego toma el vértice más cercano del sector de la vía o del cruce (_suelo): ese, con peso 1 */
function triangulo(x, z, propio) {
  const id = 'V' + Math.floor(x / T) + '_' + Math.floor(z / T), s = sectores.get(id);
  if (!s) { const o = propio.origen, i = Math.max(0, Math.min(25, Math.round((x - o[0]) / 10))), j = Math.max(0, Math.min(25, Math.round((z - o[1]) / 10))); return [propio.id, j * 26 + i, 1, j * 26 + i, 0, j * 26 + i, 0]; }
  const u = (x - s.origen[0]) / 10, v = (z - s.origen[1]) / 10;
  const i = Math.max(0, Math.min(24, Math.floor(u))), j = Math.max(0, Math.min(24, Math.floor(v))), f = Math.min(1, Math.max(0, u - i)), g = Math.min(1, Math.max(0, v - j)), k = j * 26 + i;
  return f + g <= 1 ? [id, k, 1 - f - g, k + 1, f, k + 26, g] : [id, k + 27, f + g - 1, k + 26, 1 - f, k + 1, 1 - g];
}
/* 3. las muestras: cada una con su tope (la altura más alta que puede tener el relieve ahí) y el sector con que la mira el juego */
function muestras(cb) {
  const sectoresDe = new Map();   // cada cruce, con los sectores de las vías que llegan (el juego lo mira con el de la vía que arma)
  for (const s of sectores.values()) for (const t of s.tramos) {
    if (t.nivel) continue;
    for (const id of [t.desde, t.hasta]) { if (M._nodosFijos.has(id)) continue; let l = sectoresDe.get(id); if (!l) sectoresDe.set(id, l = new Set()); l.add(s); }
    if (!t.puntos || t.puntos.length < 2) continue;
    const n0 = M.nodos.get(t.desde); if (!n0) continue;
    const vial = t.red === 'vial', borde = vial ? t.ancho_m / 2 : t.ancho_m / 2 + 0.25, dyMin = vial ? 0.07 : 0.11;
    const q = enLaMalla(densa(alturasTramo(t, n0.altura_m), 4), 10), n = q.length;
    for (let i = 0; i < n; i++) {
      const p = q[i], tope = p[1] + dyMin - 0.03 - MARGEN;
      cb(p[0], p[2], tope, s);
      for (const [a, b] of [[q[Math.max(0, i - 1)], q[Math.min(n - 1, i + 1)]], [q[Math.max(0, i - 1)], p], [p, q[Math.min(n - 1, i + 1)]]]) {
        const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz); if (l < 1e-6) continue; const nx = -dz / l, nz = dx / l;
        for (const o of [-borde, borde, -borde / 2, borde / 2]) cb(p[0] + nx * o, p[2] + nz * o, tope, s);
      }
    }
    /* (13‑dic) y la huella entera de la cinta entre una muestra y la siguiente. El relieve es plano en cada triángulo de la malla y
       la cinta es plana en cada trozo (de lado a lado, y recta a lo largo), así que lo más alto del relieve sobre un trozo queda en
       un vértice de la malla que cae dentro o donde una línea de la malla (x, z o x + z, cada 10 m: los lados y la diagonal de los
       triángulos de _alturaEn) cruza el borde del trozo. Con las muestras del juego solas, entre una y la siguiente el relieve todavía
       se asomaba en el borde de algunas vías, hasta 0,64 m (juego/pruebas/ciclorrutas-continuas.mjs lo mide cada metro) */
    for (let k = 1; k < n; k++) {
      const a = q[k - 1], b = q[k], dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz); if (L < 1e-6) continue;
      const ux = dx / L, uz = dz / L, nx = -uz, nz = ux, tope = f => a[1] + (b[1] - a[1]) * f + dyMin - 0.03 - MARGEN;
      /* los cuatro lados del trozo: los dos bordes a lo largo y las dos puntas de lado a lado */
      for (const [x0, z0, ex, ez, f0, f1] of [[a[0] - nx * borde, a[2] - nz * borde, dx, dz, 0, 1], [a[0] + nx * borde, a[2] + nz * borde, dx, dz, 0, 1],
        [a[0] - nx * borde, a[2] - nz * borde, 2 * nx * borde, 2 * nz * borde, 0, 0], [b[0] - nx * borde, b[2] - nz * borde, 2 * nx * borde, 2 * nz * borde, 1, 1]])
        for (const [c0, dc] of [[x0, ex], [z0, ez], [x0 + z0, ex + ez]]) {
          if (Math.abs(dc) < 1e-9) continue;
          for (let m = Math.ceil(Math.min(c0, c0 + dc) / 10); m * 10 <= Math.max(c0, c0 + dc); m++) {
            const r = (m * 10 - c0) / dc; if (r < 0 || r > 1) continue;
            cb(x0 + ex * r, z0 + ez * r, tope(f0 + (f1 - f0) * r), s);
          }
        }
      /* los vértices de la malla que caen dentro del trozo */
      const xs = [a[0] - nx * borde, a[0] + nx * borde, b[0] - nx * borde, b[0] + nx * borde], zs = [a[2] - nz * borde, a[2] + nz * borde, b[2] - nz * borde, b[2] + nz * borde];
      for (let gx = Math.ceil(Math.min(...xs) / 10) * 10; gx <= Math.max(...xs); gx += 10) for (let gz = Math.ceil(Math.min(...zs) / 10) * 10; gz <= Math.max(...zs); gz += 10) {
        const f = ((gx - a[0]) * ux + (gz - a[2]) * uz) / L, w = (gx - a[0]) * nx + (gz - a[2]) * nz;
        if (f >= 0 && f <= 1 && Math.abs(w) <= borde) cb(gx, gz, tope(f), s);
      }
    }
  }
  for (const [id, propios] of sectoresDe) {
    const nd = M.nodos.get(id); if (!nd) continue;
    const [x, z] = nd.posicion, tope = nd.altura_m + 0.07 - 0.03 - MARGEN;
    for (const s of propios) {
      cb(x, z, tope, s);
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; for (const r of [RADIO_CRUCE / 2, RADIO_CRUCE]) cb(x + Math.cos(a) * r, z + Math.sin(a) * r, tope, s); }
      /* (13‑dic) y el disco entero: el borde en 32 rumbos y los vértices de la malla que caen dentro */
      for (let k = 0; k < 32; k++) { const a = (k + 0.5) / 32 * Math.PI * 2; cb(x + Math.cos(a) * RADIO_CRUCE, z + Math.sin(a) * RADIO_CRUCE, tope, s); }
      for (let gx = Math.ceil((x - RADIO_CRUCE) / 10) * 10; gx <= x + RADIO_CRUCE; gx += 10) for (let gz = Math.ceil((z - RADIO_CRUCE) / 10) * 10; gz <= z + RADIO_CRUCE; gz += 10)
        if (Math.hypot(gx - x, gz - z) <= RADIO_CRUCE) cb(gx, gz, tope, s);
    }
  }
}
/* 4. el corte: cada muestra que se asoma pide bajar sus vértices lo justo; cada vértice baja lo más que le pidan */
const bajado = new Map();   // llave global → metros que bajó
let pasadas = 0, asomadas0 = 0, peor0 = 0;
if (!COMPROBAR) for (; pasadas < 6; pasadas++) {
  const pide = new Map(); let asomadas = 0;
  muestras((x, z, tope, propio) => {
    const tr = triangulo(x, z, propio);
    const h = H.get(tr[0]), e = h[tr[1]] * tr[2] + h[tr[3]] * tr[4] + h[tr[5]] * tr[6] - tope;
    if (!Number.isFinite(e)) throw Error(`una muestra sin altura en ${tr[0]} (${x}, ${z})`);
    if (e <= 1e-6) return;   // (lo que sobra de las cuentas con decimales)
    asomadas++; if (!pasadas) { asomadas0++; peor0 = Math.max(peor0, e); }
    const w2 = tr[2] * tr[2] + tr[4] * tr[4] + tr[6] * tr[6], [bi, bj] = base.get(tr[0]);
    for (const [k, w] of [[tr[1], tr[2]], [tr[3], tr[4]], [tr[5], tr[6]]]) {
      if (w <= 1e-9) continue; const g = llave(bi + k % 26, bj + Math.floor(k / 26)), d = e * w / w2;
      if (!(pide.get(g) >= d)) pide.set(g, d);
    }
  });
  if (!asomadas) break;
  /* cada vértice baja al centímetro (lo que pide, redondeado hacia arriba), en todos los sectores que lo tienen. Lo que bajó se
     cuenta una vez por vértice: los del borde están en dos o cuatro sectores, y contarlos por sector los dejaba subir de más en 4b
     (lo encontró juego/pruebas/calles-planas.mjs) */
  const baja = new Map();
  for (const [g, d] of pide) { const c = Math.ceil(d * 100 - 1e-9); if (c > 0) { baja.set(g, c); bajado.set(g, Math.round((bajado.get(g) || 0) * 100 + c) / 100); } }
  for (const [id, h] of H) { const [bi, bj] = base.get(id); for (let k = 0; k < h.length; k++) { const c = baja.get(llave(bi + k % 26, bj + Math.floor(k / 26))); if (c) h[k] = (Math.round(h[k] * 100) - c) / 100; } }
  console.log(`pasada ${pasadas + 1}: ${asomadas} muestras se asomaban; ${pide.size} vértices bajan`);
}
/* 4b. lo que se cortó de más vuelve a subir (12‑dic): cada vértice baja lo más que le pida una muestra, y las demás muestras de su
   triángulo quedan con holgura. Cada vértice que bajó sube otra vez, sin pasar de su altura de antes, lo que deje la muestra más
   justa de las suyas (la holgura de cada muestra se reparte entre sus vértices que bajaron). Así el corte queda donde hace falta y
   no deja en el aire la vía de al lado */
let subieron = 0;
if (!COMPROBAR && bajado.size) for (let r = 0; r < 12; r++) {
  const deja = new Map();
  muestras((x, z, tope, propio) => {
    const tr = triangulo(x, z, propio), h = H.get(tr[0]), [bi, bj] = base.get(tr[0]);
    const holgura = Math.max(0, tope - (h[tr[1]] * tr[2] + h[tr[3]] * tr[4] + h[tr[5]] * tr[6])), V = [];
    for (const [k, w] of [[tr[1], tr[2]], [tr[3], tr[4]], [tr[5], tr[6]]]) { if (w <= 1e-9) continue; const g = llave(bi + k % 26, bj + Math.floor(k / 26)); if (bajado.get(g) > 0) V.push([g, w]); }
    for (const [g, w] of V) { const a = holgura / (w * V.length); if (!(deja.get(g) <= a)) deja.set(g, a); }
  });
  const sube = new Map();
  for (const [g, b] of bajado) { if (!(b > 0)) continue; const a = deja.has(g) ? deja.get(g) : b, c = Math.min(Math.round(b * 100), Math.floor(a * 100 + 1e-9)); if (c > 0) sube.set(g, c); }
  if (!sube.size) break;
  for (const [id, h] of H) { const [bi, bj] = base.get(id); for (let k = 0; k < h.length; k++) { const c = sube.get(llave(bi + k % 26, bj + Math.floor(k / 26))); if (c) h[k] = (Math.round(h[k] * 100) + c) / 100; } }
  for (const [g, c] of sube) { bajado.set(g, Math.round(bajado.get(g) * 100 - c) / 100); subieron += c / 100; }
  console.log(`vuelta ${r + 1}: ${sube.size} vértices suben lo que se cortó de más`);
}
for (const [g, b] of bajado) if (!(b > 0)) bajado.delete(g);
/* 4d. el relleno (13‑dic; el pedido del 12‑dic: «el relieve se corta o se rellena debajo»). Donde una vía a nivel queda por encima del
   relieve (lo dejó así el corte, que baja también el vértice de al lado, a 10 m, o ya venía así del craqueo), la tierra sube hasta la
   vía, como un terraplén: cada muestra de las de 3 que queda más de RELLENO_MIN por debajo de su tope pide subir los vértices de su
   triángulo lo justo (el corte, al revés), y cada vértice sube lo más que le pidan, sin pasar nunca de la altura de la vía que lo pide.
   Nunca tapa nada: lo que no se puede tapar pone un tope, y cada tope reparte su holgura entre los vértices de su triángulo que suben,
   en proporción a lo que piden (así ninguna muestra pasa de su tope, aunque la pidan desde varios lados):
   - cada muestra de las vías, ciclovías y cruces a nivel (las de 3): ninguna se asoma, tampoco la de la vía de al lado;
   - la huella de cada construcción (su base, menos 5 cm): la casa no queda enterrada;
   - el río, en su ancho y 3 m más a cada lado (su lámina, menos 30 cm): la tierra no tapa el agua;
   - el tablero de cada puente, en su ancho y medio metro más (menos 30 cm): la tierra no se sube al puente ni tapa su empalme;
   - y lo que ya se apoya en el relieve con su altura puesta (las canchas, las UVA, las piezas y el corredor de los rieles: congelados,
     abajo) no se toca.
   Lo que el relleno no alcanza a cerrar lo siguen cerrando los muros de contención del juego (juego/src/bordes.js). Con --sin-relleno
   no se hace (para comparar). */
const RELLENO_MIN = 0.25, SIN_RELLENO = process.argv.includes('--sin-relleno');
/* el relieve en (x, z), como lo lee el juego */
const sueloEn = (x, z, propio) => { const tr = triangulo(x, z, propio), h = H.get(tr[0]); return h[tr[1]] * tr[2] + h[tr[3]] * tr[4] + h[tr[5]] * tr[6]; };
/* los puntos que miran un trozo recto de ancho 2·r (de a a b): sus bordes donde los cruza una línea de la malla, los vértices de la malla
   que caen dentro y sus puntas, cada uno con lo que lleva del trozo (f, de 0 a 1). El relieve es plano en cada triángulo: lo más alto
   bajo el trozo queda en uno de ellos (como en las muestras de las vías) */
function trozoPuntos(ax, az, bx, bz, r, cb) {
  const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (L < 1e-6) return;
  const ux = dx / L, uz = dz / L, nx = -uz, nz = ux;
  for (const o of [-r, 0, r]) { cb(ax + nx * o, az + nz * o, 0); cb(bx + nx * o, bz + nz * o, 1); }
  for (const [x0, z0, ex, ez, f0, f1] of [[ax - nx * r, az - nz * r, dx, dz, 0, 1], [ax + nx * r, az + nz * r, dx, dz, 0, 1],
    [ax - nx * r, az - nz * r, 2 * nx * r, 2 * nz * r, 0, 0], [bx - nx * r, bz - nz * r, 2 * nx * r, 2 * nz * r, 1, 1]])
    for (const [c0, dc] of [[x0, ex], [z0, ez], [x0 + z0, ex + ez]]) {
      if (Math.abs(dc) < 1e-9) continue;
      for (let m = Math.ceil(Math.min(c0, c0 + dc) / 10); m * 10 <= Math.max(c0, c0 + dc); m++) { const q = (m * 10 - c0) / dc; if (q >= 0 && q <= 1) cb(x0 + ex * q, z0 + ez * q, f0 + (f1 - f0) * q); }
    }
  const xs = [ax - nx * r, ax + nx * r, bx - nx * r, bx + nx * r], zs = [az - nz * r, az + nz * r, bz - nz * r, bz + nz * r];
  for (let gx = Math.ceil(Math.min(...xs) / 10) * 10; gx <= Math.max(...xs); gx += 10) for (let gz = Math.ceil(Math.min(...zs) / 10) * 10; gz <= Math.max(...zs); gz += 10) {
    const f = ((gx - ax) * ux + (gz - az) * uz) / L, w = (gx - ax) * nx + (gz - az) * nz;
    if (f >= 0 && f <= 1 && Math.abs(w) <= r) cb(gx, gz, f);
  }
}
/* los puntos que miran un polígono: sus vértices, sus lados donde los cruza una línea de la malla y los vértices de la malla que caen
   dentro */
function poligonoPuntos(P, cb) {
  const n = P.length; let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n]; cb(a[0], a[1]);
    x0 = Math.min(x0, a[0]); z0 = Math.min(z0, a[1]); x1 = Math.max(x1, a[0]); z1 = Math.max(z1, a[1]);
    const ex = b[0] - a[0], ez = b[1] - a[1];
    for (const [c0, dc] of [[a[0], ex], [a[1], ez], [a[0] + a[1], ex + ez]]) {
      if (Math.abs(dc) < 1e-9) continue;
      for (let m = Math.ceil(Math.min(c0, c0 + dc) / 10); m * 10 <= Math.max(c0, c0 + dc); m++) { const q = (m * 10 - c0) / dc; if (q >= 0 && q <= 1) cb(a[0] + ex * q, a[1] + ez * q); }
    }
  }
  for (let gx = Math.ceil(x0 / 10) * 10; gx <= x1; gx += 10) for (let gz = Math.ceil(z0 / 10) * 10; gz <= z1; gz += 10) {
    let dentro = false; for (let i = 0, j = n - 1; i < n; j = i++) { const a = P[i], b = P[j]; if ((a[1] > gz) !== (b[1] > gz) && gx < (b[0] - a[0]) * (gz - a[1]) / (b[1] - a[1]) + a[0]) dentro = !dentro; }
    if (dentro) cb(gx, gz);
  }
}
const cuadro = (x, z, r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
const sectorEn = (x, z) => sectores.get('V' + Math.floor(x / T) + '_' + Math.floor(z / T));
/* lo que el relleno no toca (el relieve ahí queda como estaba): lo que se apoya en él con su altura ya puesta, que se movería o quedaría
   enterrado. Las canchas y las UVA en su terraza, los edificios de los hitos, las piezas (contenido/run-city/hitos-valle.json y las de
   juego/src/valle-compartido.js: miradores, estaciones, campus, estadios…) y el corredor de los rieles (el tablero del viaducto va a 8,2 m
   del suelo de cada punto: si el suelo sube, el tablero se ondula). Cada uno, en el cuadro que lo encierra (gire como gire) y un poco más */
const congelados = [];
for (const s of sectores.values()) for (const h of s.hitos || []) {
  if (h.tipo === 'cancha' && h.centro) congelados.push(cuadro(h.centro[0], h.centro[1], Math.hypot(h.largo || 40, h.ancho || 25) / 2 + 1.5));
  else if (h.tipo === 'uva' && h.centro) congelados.push(cuadro(h.centro[0], h.centro[1], (h.radio || 16) + 2));
  else if (h.huella && h.huella.length >= 3) congelados.push(h.huella);
}
{
  const leerJson = f => { try { return JSON.parse(fs.readFileSync(path.join(raiz, f), 'utf8')); } catch { return null; } };
  const piezas = [...(leerJson('contenido/run-city/hitos-valle.json')?.piezas || [])];
  /* las de valle-compartido.js, del texto (sin cargar el módulo del juego): las que traen centro, ancho, fondo y base_m */
  const txt = (() => { try { return fs.readFileSync(path.join(raiz, 'juego/src/valle-compartido.js'), 'utf8'); } catch { return ''; } })();
  for (const m of txt.matchAll(/centro: \[(-?[0-9.]+), (-?[0-9.]+)\][^}]*?ancho: ([0-9.]+), fondo: ([0-9.]+), base_m/g)) piezas.push({ centro: [+m[1], +m[2]], ancho: +m[3], fondo: +m[4] });
  for (const p of piezas) if (p.centro) congelados.push(cuadro(p.centro[0], p.centro[1], Math.hypot(p.ancho || 20, p.fondo || 20) / 2 + 1));
  const R = leerJson('mundo/valle/ciudad/rieles.json'), elevadas = R?.elevadas || ['A', 'B'];
  for (const [id, tramos] of Object.entries(R?.lineas || {})) for (const pts of tramos)
    for (let i = 1; i < pts.length; i++) congelados.push({ a: pts[i - 1], b: pts[i], r: elevadas.includes(id) ? 6.5 : 4 });
}
/* los topes que no son vías: las construcciones, el río, los puentes y lo que no se toca */
function topesExtra(cb, suelo0) {
  for (const s of sectores.values()) {
    for (const o of s.objetos || []) if (o.huella && o.huella.length >= 3 && Number.isFinite(o.base_m)) poligonoPuntos(o.huella, (x, z) => cb(x, z, o.base_m - 0.05, s));
    for (const w of s.agua || []) {
      if (w.tipo !== 'rio' || !w.puntos || w.puntos.length < 2) continue;
      for (let i = 1; i < w.puntos.length; i++) { const a = w.puntos[i - 1], b = w.puntos[i]; trozoPuntos(a[0], a[1], b[0], b[1], Math.max(a[3] || 0, b[3] || 0) / 2 + 3, (x, z, f) => cb(x, z, a[2] + (b[2] - a[2]) * f - 0.3, s)); }
    }
    for (const t of s.tramos) {
      if (!(t.nivel >= 1) || !t.puntos || t.puntos.length < 2) continue;
      const n0 = M.nodos.get(t.desde); if (!n0) continue;
      const q = enLaMalla(densa(alturasTramo(t, n0.altura_m), 4), 10);
      for (let k = 1; k < q.length; k++) { const a = q[k - 1], b = q[k]; trozoPuntos(a[0], a[2], b[0], b[2], t.ancho_m / 2 + 0.5, (x, z, f) => cb(x, z, a[1] + (b[1] - a[1]) * f - 0.3, s)); }
    }
  }
  const quieto = (x, z) => { const s = sectorEn(x, z); if (s) cb(x, z, suelo0(x, z, s), s); };
  for (const c of congelados) if (Array.isArray(c)) poligonoPuntos(c, quieto); else trozoPuntos(c.a[0], c.a[1], c.b[0], c.b[1], c.r, quieto);
}
/* cuántas vías a nivel quedan más de 1 m por encima del relieve (en alguna de sus muestras) */
function flotantes() {
  const f = new Set(); let tramo = 0;
  for (const s of sectores.values()) for (const t of s.tramos) {
    if (t.nivel || !t.puntos || t.puntos.length < 2) continue;
    const n0 = M.nodos.get(t.desde); if (!n0) continue; tramo++;
    const dyMin = t.red === 'vial' ? 0.07 : 0.11;
    for (const p of enLaMalla(densa(alturasTramo(t, n0.altura_m), 4), 10)) if (p[1] + dyMin - sueloEn(p[0], p[2], s) > 1) { f.add(t.id); break; }
  }
  return { tramos: tramo, flotan: f.size };
}
/* el relleno, por vueltas. Cada vuelta es la misma cuenta sobre el relieve que hay (sin nada guardado de la vuelta anterior), y se
   para cuando ninguno sube un centímetro: así otra corrida de la herramienta no cambia nada (juego/pruebas/calles-planas.mjs).
   a. los que piden: los vértices de cada muestra de las vías que queda más de RELLENO_MIN por debajo de su tope;
   b. cuánto podría subir cada uno solo (los demás quietos), lo que deje su tope más justo;
   c. lo que pide cada uno: lo justo para su muestra entre los vértices que todavía pueden subir (si uno ya no puede, los otros
      ponen su parte), sin pasar de lo que podría solo ni de la altura de la vía (ningún vértice queda por encima de la vía que lo pide);
   d. lo que deja cada tope si lo piden varios: su holgura, repartida en proporción a lo que pide cada uno;
   e. cada vértice sube al centímetro, hacia abajo (nunca pasa de un tope) */
const antesRelleno = COMPROBAR || SIN_RELLENO ? null : flotantes();
const subido = new Map();   // llave global → centímetros que subió con el relleno (solo para contarlo)
let vueltasRelleno = 0, sinTerminar = false;
if (antesRelleno) {
  const H0 = new Map([...H].map(([id, h]) => [id, Float64Array.from(h)]));
  const suelo0 = (x, z, propio) => { const tr = triangulo(x, z, propio), h = H0.get(tr[0]); return h[tr[1]] * tr[2] + h[tr[3]] * tr[4] + h[tr[5]] * tr[6]; };
  /* cada muestra en su triángulo: los vértices con peso (llave, peso, altura), y su altura */
  const verts = (tr) => { const h = H.get(tr[0]), [bi, bj] = base.get(tr[0]), V = []; for (const [k, w] of [[tr[1], tr[2]], [tr[3], tr[4]], [tr[5], tr[6]]]) if (w > 1e-9) V.push([llave(bi + k % 26, bj + Math.floor(k / 26)), w, h[k]]); return V; };
  const alturaDe = V => V.reduce((a, [, w, h]) => a + w * h, 0);
  const todos = cb => { muestras(cb); topesExtra(cb, suelo0); };
  for (; vueltasRelleno < 60; vueltasRelleno++) {
    /* a */
    const piden = new Set();
    muestras((x, z, tope, propio) => { const V = verts(triangulo(x, z, propio)); if (tope - alturaDe(V) > RELLENO_MIN) for (const [g] of V) piden.add(g); });
    if (!piden.size) break;
    /* b */
    const solo = new Map();
    todos((x, z, tope, propio) => {
      const V = verts(triangulo(x, z, propio)); let toca = false; for (const [g] of V) if (piden.has(g)) { toca = true; break; } if (!toca) return;
      const holgura = Math.max(0, tope - alturaDe(V));
      for (const [g, w] of V) if (piden.has(g)) { const a = holgura / w; if (!(solo.get(g) <= a)) solo.set(g, a); }
    });
    /* c */
    const pide = new Map();
    muestras((x, z, tope, propio) => {
      const V = verts(triangulo(x, z, propio)), e = tope - alturaDe(V); if (!(e > RELLENO_MIN)) return;
      const R = V.filter(([g]) => solo.get(g) >= 0.01); if (!R.length) return;
      const w2 = R.reduce((a, [, w]) => a + w * w, 0);
      for (const [g, w, h] of R) { const d = Math.min(e * w / w2, solo.get(g), tope - h); if (d > 0 && !(pide.get(g) >= d)) pide.set(g, d); }
    });
    if (!pide.size) break;
    /* d */
    const deja = new Map();
    todos((x, z, tope, propio) => {
      const V = verts(triangulo(x, z, propio)), Q = []; let sube = 0;
      for (const [g, w] of V) { const d = pide.get(g); if (d > 0) { Q.push([g, d]); sube += w * d; } }
      if (!Q.length) return;
      const holgura = Math.max(0, tope - alturaDe(V)); if (sube <= holgura + 1e-9) return;
      const f = holgura / sube; for (const [g, d] of Q) if (!(deja.get(g) <= f * d)) deja.set(g, f * d);
    });
    /* e */
    const sube = new Map();
    for (const [g, d] of pide) { const c = Math.floor(Math.min(d, deja.has(g) ? deja.get(g) : d) * 100 + 1e-9); if (c > 0) sube.set(g, c); }
    if (!sube.size) break;
    for (const [id, h] of H) { const [bi, bj] = base.get(id); for (let k = 0; k < h.length; k++) { const c = sube.get(llave(bi + k % 26, bj + Math.floor(k / 26))); if (c) h[k] = (Math.round(h[k] * 100) + c) / 100; } }
    for (const [g, c] of sube) subido.set(g, (subido.get(g) || 0) + c);
    console.log(`relleno, vuelta ${vueltasRelleno + 1}: ${sube.size} vértices suben`);
  }
  if (vueltasRelleno >= 60) { sinTerminar = true; console.warn('⚠ el relleno no terminó en 60 vueltas: otra corrida todavía lo cambiaría'); }
  const v = [...subido.values()].map(c => c / 100).sort((a, b) => a - b), q = p => v.length ? v[Math.min(v.length - 1, Math.floor(p * v.length))].toFixed(2) : '0';
  const despues = flotantes();
  console.log(`el relleno: ${v.length} vértices suben (mediana ${q(0.5)} m, p90 ${q(0.9)} m, p99 ${q(0.99)} m, máximo ${q(1)} m) en ${vueltasRelleno} vuelta(s); las vías a nivel más de 1 m por encima del relieve pasan de ${antesRelleno.flotan} a ${despues.flotan} (de ${despues.tramos})`);
}
/* 4c. la casa junto al corte queda en su sitio, sobre su zócalo de concreto hasta el nuevo suelo (como canchas.py: zocalo_m, que el
   juego dibuja con el cimiento hasta el terreno, arquitectura.js, y que validar.py cuenta). Donde su base queda más de 0,5 m por
   encima de lo más bajo bajo su huella (leído como el juego, en triángulos, y como validar.py, bilineal), su zócalo llega hasta ahí */
const zocalos = new Map();   // id del sector → [[id del objeto, zócalo nuevo]…]
function alturaNueva(x, z, bilineal) {
  const id = 'V' + Math.floor(x / T) + '_' + Math.floor(z / T), s = sectores.get(id); if (!s) return null;
  const h = H.get(id), u = (x - s.origen[0]) / 10, v = (z - s.origen[1]) / 10;
  const i = Math.max(0, Math.min(24, Math.floor(u))), j = Math.max(0, Math.min(24, Math.floor(v))), f = Math.min(1, Math.max(0, u - i)), g = Math.min(1, Math.max(0, v - j)), k = j * 26 + i;
  if (bilineal) return h[k] * (1 - f) * (1 - g) + h[k + 1] * f * (1 - g) + h[k + 26] * (1 - f) * g + h[k + 27] * f * g;
  return f + g <= 1 ? h[k] * (1 - f - g) + h[k + 1] * f + h[k + 26] * g : h[k + 27] * (f + g - 1) + h[k + 26] * (1 - f) + h[k + 1] * (1 - g);
}
let asentadas = 0, zocaloMax = 0;
if (!COMPROBAR && bajado.size) for (const s of sectores.values()) for (const o of s.objetos || []) {
  if (!o.huella || !Number.isFinite(o.base_m)) continue;
  const hs = o.huella.map(([x, z]) => { const a = alturaNueva(x, z, false), b = alturaNueva(x, z, true); return a === null || b === null ? null : Math.min(a, b); }).filter(v => v !== null);
  if (!hs.length) continue; const lo = Math.min(...hs);
  if (o.base_m - (o.zocalo_m || 0) <= lo + 0.5) continue;
  const z = Math.ceil((o.base_m - lo) * 100 - 1e-9) / 100; let l = zocalos.get(s.id); if (!l) zocalos.set(s.id, l = []); l.push([o.id, z]); asentadas++; zocaloMax = Math.max(zocaloMax, z);
}
if (asentadas) console.log(`${asentadas} construcciones junto a un corte quedan sobre su zócalo (el más alto, ${zocaloMax.toFixed(2)} m)`);
/* el zócalo de un objeto en el texto del sector, sin tocar lo demás: se cambia el que tiene o se pone después de su base */
function ponerZocalo(txt, id, z) {
  const a = txt.indexOf('{"id":"' + id + '"'); if (a < 0 || txt.indexOf('{"id":"' + id + '"', a + 1) >= 0) throw Error('no encuentro un solo objeto ' + id);
  let b = a, prof = 0, enTexto = false;
  for (; b < txt.length; b++) { const c = txt[b]; if (enTexto) { if (c === '\\') b++; else if (c === '"') enTexto = false; continue; } if (c === '"') enTexto = true; else if (c === '{' || c === '[') prof++; else if (c === '}' || c === ']') { prof--; if (!prof) break; } }
  const obj = txt.slice(a, b + 1), num = Number.isInteger(z) ? z.toFixed(1) : String(z);
  let nuevo;
  if (/"zocalo_m":-?[0-9.eE+-]+/.test(obj)) nuevo = obj.replace(/"zocalo_m":-?[0-9.eE+-]+/, '"zocalo_m":' + num);
  else { const m = obj.match(/"base_m":-?[0-9.eE+-]+/); if (!m) throw Error('el objeto ' + id + ' no tiene base_m'); nuevo = obj.replace(m[0], m[0] + ',"zocalo_m":' + num); }
  return txt.slice(0, a) + nuevo + txt.slice(b + 1);
}
/* 5. escribir el relieve de cada sector que cambió (solo relieve.alturas_cm: la primera en centímetros y las demás como diferencias) */
let escritos = 0;
if (!COMPROBAR) {
  fs.mkdirSync(SALIDA, { recursive: true });
  for (const [id, h] of H) {
    const viejo = sectores.get(id).relieve.alturas_m; let cambia = false;
    for (let k = 0; k < h.length && !cambia; k++) if (Math.round(h[k] * 100) !== Math.round(viejo[k] * 100)) cambia = true;
    if (!cambia && !zocalos.has(id) && SALIDA === DIR) continue;
    const c = new Array(h.length); let ant = 0; for (let k = 0; k < h.length; k++) { const v = Math.round(h[k] * 100); c[k] = v - ant; ant = v; }
    const { f, txt } = textos.get(id), re = /"alturas_cm":\[[^\]]*\]/g;
    if ((txt.match(re) || []).length !== 1) throw Error(id + ': no encuentro un solo relieve.alturas_cm');
    let nuevo = txt.replace(re, '"alturas_cm":' + JSON.stringify(c));
    for (const [oid, z] of zocalos.get(id) || []) nuevo = ponerZocalo(nuevo, oid, z);
    fs.writeFileSync(path.join(SALIDA, f), nuevo);
    if (cambia) escritos++;
  }
}
/* 6. la comprobación, con el juego: se leen otra vez los sectores (los escritos) y ninguna vía ni ningún cruce sube */
const S2 = new Map();
for (const { f } of textos.values()) { const p = path.join(COMPROBAR ? DIR : SALIDA, f); if (!fs.existsSync(p)) continue; const s = decodificar(JSON.parse(fs.readFileSync(p, 'utf8'))); S2.set(s.id, s); }
const M2 = mundo(S2);
let tramos = 0, suben = 0, peor = 0, dondePeor = null, nodos = 0, nodosSuben = 0;
const cruces = new Set();
for (const s of S2.values()) for (const t of s.tramos) {
  if (t.nivel || !t.puntos || t.puntos.length < 2) continue;
  const n0 = M2.nodos.get(t.desde); if (!n0) continue;
  tramos++;
  const p3 = alturasTramo(t, n0.altura_m), r = M2._aNivel(t, p3, s);
  for (const id of [t.desde, t.hasta]) { const nd = M2.nodos.get(id); if (!nd || cruces.has(id) || M2._nodosFijos.has(id)) continue; cruces.add(id); nodos++; if (M2._alzaNodo(s, nd) > 0) nodosSuben++; }
  if (!r) continue; suben++;
  /* lo que sube: contra la misma polilínea sin subir */
  const q0 = enLaMalla(densa(p3, 4), 10);
  for (let i = 0; i < r.q.length; i++) if (r.sube[i]) { const d = r.q[i][1] - q0[i][1]; if (d > peor) { peor = d; dondePeor = [s.id, t.id, Math.round(r.q[i][0]), Math.round(r.q[i][2])]; } }
}
/* lo que se cortó */
if (!COMPROBAR) {
  const v = [...bajado.values()].sort((a, b) => a - b), q = p => v.length ? v[Math.min(v.length - 1, Math.floor(p * v.length))].toFixed(2) : '0';
  console.log(`${asomadas0} muestras se asomaban (la peor, ${peor0.toFixed(2)} m); ${pasadas} pasada(s); ${subieron.toFixed(0)} m devueltos; ${v.length} vértices bajaron (mediana ${q(0.5)} m, p90 ${q(0.9)} m, p99 ${q(0.99)} m, máximo ${q(1)} m); ${escritos} sectores escritos`);
}
console.log(`${tramos} vías y ciclovías a nivel: ${suben} suben con _aNivel${suben ? ` (la peor, ${peor.toFixed(2)} m en ${dondePeor.join(' · ')})` : ''}; ${nodos} cruces: ${nodosSuben} suben con _alzaNodo`);
if (suben || nodosSuben) { console.error('✗ todavía hay vías o cruces que suben sobre el relieve'); process.exit(1); }
console.log('✓ las calles del valle van a ras: ninguna vía, ciclovía ni cruce sube sobre el relieve');
