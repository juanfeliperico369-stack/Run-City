#!/usr/bin/env node
/* Run City · los buses del Transporte Público en el valle (16‑dic; el autor, 14‑dic: «todo el transporte del valle … todo sobre el
   Metro debe ir ahí»): el bus de carril exclusivo (sus líneas 1, 2 y O) y los alimentadores, con sus paradas.
   - La fuente es la red de El Metro (MetroZero/src/data/red.js): las paradas de cada línea y los puntos de su recorrido, en lat/lon.
     Con --traer se copia lo que hace falta a contenido/metro/red-buses.json, sin las marcas: las líneas se llaman «Bus · Línea 1» y
     «Alimentador C6-001 …», y de sus datos solo quedan los que no nombran a una empresa. Sin --traer se usa esa copia (la CI no
     tiene MetroZero).
   - Cada línea se traza con el GPS común del motor sobre la red de calles del valle (red-gps.json), de punto en punto de su
     recorrido y por sus paradas, sin calles peatonales; la cota de cada punto sale del relieve de los sectores.
   - Solo va la parte de cada línea que cae en el valle craqueado (la más larga, de parada en parada, con dos paradas como mínimo).
   - El formato es el de contenido/metro/rutas-buses.json (cada punto [x, z, altura, metros]), así que el tráfico vivo pone sus
     buses en ellas tal cual; el juego toma las paradas como estaciones (valle.js) y el camino para el paseo en bus (paseo-riel.js).
   Uso: node herramientas/transporte-valle.mjs [--traer [--desde ../MetroZero]] [--comprobar]   → mundo/valle/ciudad/buses.json */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RedGPS } from '../motor/src/mundo/gps.js';
import { decodificar, normalizarIndice } from '../comun/sector-formato.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const MUNDO = path.join(RAIZ, 'mundo/valle/ciudad'), FUENTE = path.join(RAIZ, 'contenido/metro/red-buses.json'), SALIDA = path.join(MUNDO, 'buses.json');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const leer = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const MARCAS = /metro|cívica|civica|encicla|byd|tarjeta/i;

/* las líneas de carril exclusivo, sin la marca: su nombre y sus datos */
const CARRIL = {
  MP1: { nombre: 'Bus · Línea 1', corto: 'Bus 1', hechos: ['Empezó a operar el 22 de diciembre de 2011 y cruza la ciudad de nororiente a occidente por su carril exclusivo.', 'Sus buses articulados andan a gas natural, y desde 2019 también con electricidad.', 'Su estación Industriales, junto a la línea A, abrió en octubre de 2014.'] },
  MP2: { nombre: 'Bus · Línea 2', corto: 'Bus 2', hechos: ['Comparte sus extremos con la línea 1, pero cruza el centro por la Avenida Oriental.', 'Desde julio de 2021 tiene 4,1 km de carril exclusivo y cinco ecoestaciones en la Oriental.', 'Todos sus buses son eléctricos, por un aire más limpio.'] },
  MPO: { nombre: 'Bus · Línea O', corto: 'Bus O', hechos: ['Empezó a operar el 2 de diciembre de 2019, con buses eléctricos, por la Avenida 80.', 'Enlaza la línea A en Caribe y la línea B en Floresta.', 'Va por el mismo corredor de la Avenida 80 donde se construye una línea de tren.'] }
};

if (process.argv.includes('--traer')) {
  const fuente = path.join(path.resolve(RAIZ, arg('--desde') || '../MetroZero'), 'src', 'data', 'red.js');
  if (!fs.existsSync(fuente)) { console.error('✗ no encuentro ' + fuente + ' (clona MetroZero al lado de Run-City o pasa --desde <ruta>)'); process.exit(1); }
  const RED = JSON.parse(fs.readFileSync(fuente, 'utf8').match(/const RED = (\{[\s\S]*\});?\s*$/)[1]);
  const lineas = RED.lines.filter(l => l.kind === 'brt' || l.kind === 'feeder').map(l => {
    const c = CARRIL[l.id], codigo = l.id.replace(/^AL-/, '');
    return {
      id: l.id, tipo: l.kind === 'brt' ? 'corredor' : 'alimentador', color: l.color,
      nombre: c ? c.nombre : l.name.replace(/\s*–\s*Estación\s+/, ' – '), corto: c ? c.corto : 'Alimentador ' + codigo,
      hechos: c ? c.hechos : (l.facts || []).filter(h => !MARCAS.test(h)),
      paradas: l.stations.map(([nombre, lat, lon]) => [nombre.replace(/^Estación\s+/, ''), lat, lon]), via: l.via || []
    };
  });
  for (const l of lineas) if (MARCAS.test(l.nombre + l.corto + l.hechos.join(' '))) throw new Error('la línea ' + l.id + ' todavía nombra una marca');
  fs.writeFileSync(FUENTE, JSON.stringify({ version: 1, fuente: 'MetroZero/src/data/red.js (las líneas de bus de carril exclusivo y los alimentadores, con sus paradas y su recorrido en lat/lon), sin las marcas', lineas }, null, 1) + '\n');
  console.log('✓ ' + path.relative(RAIZ, FUENTE) + ': ' + lineas.length + ' líneas');
}

const indice = normalizarIndice(leer(path.join(MUNDO, 'indice.json'))), T = indice.tamano_m || 250;
const [LON0, LATS] = indice.marco.origen, [KX, KZ] = indice.marco.escala_m_por_grado;
const aMundo = (lat, lon) => [(lon - LON0) * KX, (lat - LATS) * KZ];
const ids = new Set(indice.sectores.map(s => s.id)), idDe = (x, z) => 'V' + Math.floor(x / T) + '_' + Math.floor(z / T);
const cache = new Map();
function sector(x, z) {
  const id = idDe(x, z);
  if (!cache.has(id)) cache.set(id, ids.has(id) ? decodificar(leer(path.join(MUNDO, id + '.json'))) : null);
  return cache.get(id);
}
function altura(x, z) {
  const s = sector(x, z); if (!s?.relieve) return null;
  const R = s.relieve, n = R.nx, paso = T / (n - 1), u = Math.min(Math.max((x - s.origen[0]) / paso, 0), n - 1.000001), v = Math.min(Math.max((z - s.origen[1]) / paso, 0), R.nz - 1.000001);
  const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, A = R.alturas_m;
  return A[j * n + i] * (1 - fu) * (1 - fv) + A[j * n + i + 1] * fu * (1 - fv) + A[(j + 1) * n + i] * (1 - fu) * fv + A[(j + 1) * n + i + 1] * fu * fv;
}
const r1 = v => Math.round(v * 10) / 10, r3 = v => Math.round(v * 1000) / 1000, PASO = 15;
/* el camino sin los puntos de más (Douglas‑Peucker en planta y en altura): un punto se quita si queda a menos de 20 cm de la recta
   entre los que se quedan, y nunca quedan más de 60 m entre dos puntos. El bus sigue el mismo camino y el archivo pesa menos */
function simplificar(P, tol = 0.2, hueco = 60) {
  const queda = new Uint8Array(P.length), pila = [[0, P.length - 1]]; queda[0] = queda[P.length - 1] = 1;
  while (pila.length) {
    const [a, b] = pila.pop(), A = P[a], B = P[b], dx = B[0] - A[0], dz = B[1] - A[1], dy = B[2] - A[2], L2 = dx * dx + dz * dz + dy * dy;
    let peor = -1, dmax = -1;
    for (let i = a + 1; i < b; i++) {
      const Q = P[i], t = L2 ? Math.max(0, Math.min(1, ((Q[0] - A[0]) * dx + (Q[1] - A[1]) * dz + (Q[2] - A[2]) * dy) / L2)) : 0;
      const d = Math.hypot(Q[0] - A[0] - dx * t, Q[1] - A[1] - dz * t, Q[2] - A[2] - dy * t); if (d > dmax) { dmax = d; peor = i; }
    }
    if (peor > 0 && (dmax > tol || B[3] - A[3] > hueco)) { queda[peor] = 1; pila.push([a, peor], [peor, b]); }
  }
  return P.filter((_, i) => queda[i]);
}
const red = RedGPS.desdeArchivo(leer(path.join(MUNDO, 'red-gps.json')));
const OPCIONES = { aPie: true, sinTipos: ['peatonal', 'escaleras', 'sendero', 'pista', 'rodaje', 'plataforma'], accesoMax: 120 };

/* el punto de la polilínea Q más cercano a p: su largo desde el principio */
function largoEn(Q, A, p) {
  let mejor = { s: 0, d: Infinity };
  for (let i = 1; i < Q.length; i++) {
    const a = Q[i - 1], b = Q[i], dx = b[0] - a[0], dz = b[1] - a[1], q = dx * dx + dz * dz || 1e-9, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / q));
    const d = Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); if (d < mejor.d) mejor = { s: A[i - 1] + t * Math.sqrt(q), d };
  }
  return mejor;
}
/* las paradas y los puntos del recorrido, en el orden de la línea: los del recorrido van entre las paradas por su largo sobre él */
function secuencia(paradas, via) {
  const P = paradas.map(p => ({ p: p.p, parada: p }));
  if (via.length < 2) return P;
  const A = [0]; for (let i = 1; i < via.length; i++) A.push(A[i - 1] + Math.hypot(via[i][0] - via[i - 1][0], via[i][1] - via[i - 1][1]));
  const s = paradas.map(p => largoEn(via, A, p.p));
  if (s.some(q => q.d > 150) || s.some((q, i) => i && q.s < s[i - 1].s)) return P;   // el recorrido no sigue las paradas: solo ellas
  const out = [];
  for (let k = 0; k < paradas.length; k++) {
    out.push(P[k]);
    if (k + 1 < paradas.length) for (let i = 0; i < via.length; i++) if (A[i] > s[k].s + 40 && A[i] < s[k + 1].s - 40) out.push({ p: via[i] });
  }
  return out;
}
function trazar(L) {
  const todas = L.paradas.map(([nombre, lat, lon], k) => ({ id: L.id.toLowerCase() + '_' + k, nombre, p: aMundo(lat, lon) }));
  const via = L.via.map(([lat, lon]) => aMundo(lat, lon)).filter(p => sector(...p));
  /* la parte más larga con relieve, de parada en parada */
  let partes = [], act = [];
  for (const q of todas) { if (sector(...q.p)) act.push(q); else { if (act.length) partes.push(act); act = []; } }
  if (act.length) partes.push(act);
  partes = partes.filter(p => p.length >= 2).sort((a, b) => b.length - a.length);
  if (!partes.length) return null;
  const paradas = partes[0], seq = secuencia(paradas, via), camino = [], marcas = new Map();
  for (let i = 0; i < seq.length; i++) {
    if (i === 0) { camino.push(seq[0].p); marcas.set(seq[0].parada, 0); continue; }
    const r = red.ruta(camino[camino.length - 1], seq[i].p, OPCIONES);
    if (r?.puntos?.length) for (const q of r.puntos) { const u = camino[camino.length - 1]; if (Math.hypot(q[0] - u[0], q[1] - u[1]) > 0.5) camino.push(q); }
    else if (seq[i].parada) camino.push(seq[i].p);   // sin calle (no debería pasar): derecho a la parada
    if (seq[i].parada) marcas.set(seq[i].parada, camino.length - 1);
  }
  /* cada 15 m como mucho, con la cota y el largo acumulado; cada parada en su punto (después, simplificar quita lo que sobra) */
  const fino = [camino[0]], idx = new Map([[0, 0]]);
  for (let i = 1; i < camino.length; i++) {
    const a = camino[i - 1], b = camino[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / PASO));
    for (let k = 1; k <= n; k++) fino.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
    idx.set(i, fino.length - 1);
  }
  let acum = 0, sinCota = 0;
  const puntos = fino.map((p, i) => { if (i) acum += Math.hypot(p[0] - fino[i - 1][0], p[1] - fino[i - 1][1]); let y = altura(...p); if (y == null) { sinCota++; y = altura(...fino[Math.max(0, i - 1)]) ?? 0; } return [r1(p[0]), r1(p[1]), r1(y), Math.round(acum)]; });
  const salida = paradas.map(q => {
    const j = idx.get(marcas.get(q)) ?? 0, pt = puntos[j], o = puntos[Math.max(0, j - 1)], d = puntos[Math.min(puntos.length - 1, j + 1)];
    return { id: q.id, nombre: q.nombre, p: [pt[0], pt[1]], y: pt[2], metros: pt[3], rumbo_rad: r3(Math.atan2(d[0] - o[0], d[1] - o[1])) };
  });
  /* dos paradas en el mismo punto del camino (el GPS las juntó) no sirven de viaje: se deja la primera */
  const paradasOk = salida.filter((q, k) => !k || q.metros - salida[k - 1].metros >= 60);
  if (paradasOk.length < 2) return null;
  return {
    id: L.id, codigo: L.corto, nombre: L.nombre, corto: L.corto, tipo: L.tipo, color: L.color,
    vmax_kmh: L.tipo === 'corredor' ? 50 : 40, modeloBus: L.tipo === 'corredor' ? 'corredor' : 'alimentador', modeloParadero: L.tipo === 'corredor' ? 'estacionCorredor' : 'paraderoAlimentador',
    hechos: L.hechos, metros: Math.round(acum), paradas: paradasOk, puntos: simplificar(puntos), _sinCota: sinCota, _fuera: todas.length - paradas.length
  };
}

const FUENTES = leer(FUENTE).lineas, brutas = FUENTES.map(trazar).filter(Boolean);
const lineas = brutas.map(({ _sinCota, _fuera, ...l }) => l);
const texto = JSON.stringify({ version: 1, fuente: 'herramientas/transporte-valle.mjs, desde contenido/metro/red-buses.json (la red de El Metro), con el GPS del motor sobre red-gps.json y el relieve de los sectores del valle', nota: 'cada línea: sus paradas en orden (p en metros del valle, metros a lo largo del camino) y su camino [x, z, altura_m, metros]; z al norte', lineas }).replace(/\],\[/g, '],\n[') + '\n';
if (process.argv.includes('--comprobar')) {
  const viejo = fs.existsSync(SALIDA) ? fs.readFileSync(SALIDA, 'utf8') : '';
  if (viejo !== texto) { console.error('✗ mundo/valle/ciudad/buses.json no está al día: corre node herramientas/transporte-valle.mjs'); process.exit(1); }
  console.log('✓ buses.json al día (' + lineas.length + ' líneas)');
} else {
  fs.writeFileSync(SALIDA, texto);
  console.log('✓ buses del valle: ' + lineas.length + ' de ' + FUENTES.length + ' líneas, ' + Math.round(Buffer.byteLength(texto) / 1024) + ' KB');
  for (const l of brutas) console.log(`  ${l.corto} · ${(l.metros / 1000).toFixed(1)} km · ${l.paradas.length} paradas${l._fuera ? ' (' + l._fuera + ' fuera del valle)' : ''}${l._sinCota ? ' · ' + l._sinCota + ' puntos sin cota' : ''}`);
  for (const L of FUENTES) if (!brutas.some(b => b.id === L.id)) console.log('  ' + L.corto + ': fuera del valle craqueado');
}
