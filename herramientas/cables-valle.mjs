#!/usr/bin/env node
/* Run City · los cables del Transporte Público en el valle (2‑dic: lo más reconocible de Medellín, que faltaba).
   Trae de El Metro (MetroZero/src/data/red.js) las líneas de cable (H, J, K, L, M y P) con sus estaciones, y arma lo que el juego
   necesita para dibujarlas sin consultar el relieve de sectores que no están cargados:
   - los apoyos de cada línea, en orden: las estaciones y, entre cada par, torres repartidas cada 200 m como mucho (un cable va
     en tramos rectos entre estaciones, apoyado en torres);
   - la cota del cable en cada apoyo, sacada del relieve de los sectores del valle (el formato 2, desarmado con
     comun/sector-formato.js): 12 m sobre el suelo en las estaciones y 22 m en las torres, y más alto donde el vano pasaría a menos
     de 10 m del suelo (en las laderas). Si un vano entre dos estaciones no alcanza, se le pone una torre donde el suelo sube más.
   Solo van las partes de cada línea que caen en sectores del valle (el relieve tiene que estar), de estación a estación. Sin la marca de la empresa: las
   líneas se llaman por su letra, como los rieles (craquear.NOMBRES_LINEA).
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
const ESTACION = 12, TORRE = 22, HOLGURA = 10, VANO = 200;

/* el suelo en (x, z): bilineal sobre el relieve del sector (10 m), o null si el sector no está */
const ids = new Set(ind.sectores.map(s => s.id)), cache = new Map();
function relieve(id) {
  if (!cache.has(id)) cache.set(id, ids.has(id) ? decodificar(JSON.parse(fs.readFileSync(path.join(MUNDO, id + '.json'), 'utf8'))) : null);
  return cache.get(id);
}
function suelo(x, z) {
  const s = relieve('V' + Math.floor(x / T) + '_' + Math.floor(z / T)); if (!s) return null;
  const R = s.relieve, n = R.nx, paso = T / (n - 1), u = Math.min(Math.max((x - s.origen[0]) / paso, 0), n - 1.000001), v = Math.min(Math.max((z - s.origen[1]) / paso, 0), R.nz - 1.000001);
  const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, A = R.alturas_m;
  return A[j * n + i] * (1 - fu) * (1 - fv) + A[j * n + i + 1] * fu * (1 - fv) + A[(j + 1) * n + i] * (1 - fu) * fv + A[(j + 1) * n + i + 1] * fu * fv;
}
const r1 = v => Math.round(v * 10) / 10;

const lineas = [];
for (const L of RED.lines.filter(l => l.kind === 'cable')) {
  const est = L.stations.map(([nombre, lat, lon]) => ({ nombre, x: (lon - LON0) * KX, z: (lat - LATS) * KZ }));
  /* los apoyos: las estaciones y las torres repartidas entre ellas */
  let apoyos = [];
  for (let k = 0; k < est.length; k++) {
    const e = est[k]; apoyos.push({ tipo: 'estacion', nombre: e.nombre, x: e.x, z: e.z });
    if (k === est.length - 1) break;
    const f = est[k + 1], d = Math.hypot(f.x - e.x, f.z - e.z), n = Math.max(1, Math.ceil(d / VANO));
    for (let t = 1; t < n; t++) apoyos.push({ tipo: 'torre', x: e.x + (f.x - e.x) * t / n, z: e.z + (f.z - e.z) * t / n });
  }
  for (const a of apoyos) { a.suelo = suelo(a.x, a.z); a.cable = a.suelo == null ? null : a.suelo + (a.tipo === 'estacion' ? ESTACION : TORRE); }
  /* las partes con relieve (dos apoyos seguidos como mínimo) */
  const partes = []; let actual = null;
  for (const a of apoyos) { if (a.suelo == null) { actual = null; continue; } if (!actual) partes.push(actual = []); actual.push(a); }
  /* cada parte empieza y termina en una estación (un cable no queda colgando en el borde del valle craqueado) */
  const recortar = p => { const i = p.findIndex(a => a.tipo === 'estacion'), j = p.findLastIndex(a => a.tipo === 'estacion'); return i >= 0 && j > i ? p.slice(i, j + 1) : []; };
  for (const P of partes.map(recortar).filter(p => p.length >= 2)) {
    /* la holgura: ningún vano a menos de HOLGURA del suelo; se suben las torres (o se pone una torre nueva entre dos estaciones) */
    for (let vuelta = 0; vuelta < 40; vuelta++) {
      let cambio = false;
      for (let i = 0; i + 1 < P.length; i++) {
        const a = P[i], b = P[i + 1], d = Math.hypot(b.x - a.x, b.z - a.z), m = Math.max(2, Math.ceil(d / 2.5)); let peor = Infinity, tPeor = 0.5;
        for (let s = 1; s < m; s++) { const t = s / m, g = suelo(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t); if (g == null) continue; const h = a.cable + (b.cable - a.cable) * t - g; if (h < peor) { peor = h; tPeor = t; } }
        if (peor >= HOLGURA) continue;
        const falta = HOLGURA - peor + 0.5;
        if (a.tipo === 'torre' || b.tipo === 'torre') { for (const q of [a, b]) if (q.tipo === 'torre') q.cable += falta; }
        else { const x = a.x + (b.x - a.x) * tPeor, z = a.z + (b.z - a.z) * tPeor, g = suelo(x, z); P.splice(i + 1, 0, { tipo: 'torre', x, z, suelo: g, cable: g + TORRE }); }
        cambio = true;
      }
      if (!cambio) break;
    }
    lineas.push({ id: L.id, nombre: 'Línea ' + L.id, color: L.color, desde: L.from, hasta: L.to,
      apoyos: P.map(a => a.tipo === 'estacion' ? { estacion: a.nombre, x: r1(a.x), z: r1(a.z), suelo: r1(a.suelo), cable: r1(a.cable) } : { x: r1(a.x), z: r1(a.z), suelo: r1(a.suelo), cable: r1(a.cable) }) });
  }
}
const salida = { version: 1, fuente: 'MetroZero/src/data/red.js (las estaciones de las líneas de cable); las torres y las cotas, de herramientas/cables-valle.mjs sobre el relieve del valle',
  nota: 'cada línea: sus apoyos en orden (las estaciones y las torres), con el suelo y la cota del cable en m', lineas };
const destino = path.join(MUNDO, 'cables.json');
fs.writeFileSync(destino, JSON.stringify(salida) + '\n');
const km = l => l.apoyos.reduce((s, a, i) => i ? s + Math.hypot(a.x - l.apoyos[i - 1].x, a.z - l.apoyos[i - 1].z) : 0, 0) / 1000;
console.log('✓ cables del valle: ' + lineas.map(l => `${l.id} ${km(l).toFixed(2)} km (${l.apoyos.filter(a => a.estacion).length} estaciones y ${l.apoyos.filter(a => !a.estacion).length} torres)`).join(', ') + ' → ' + path.relative(RAIZ, destino));
