#!/usr/bin/env node
/* Run City · la prueba de los cables del valle (2‑dic): mundo/valle/ciudad/cables.json (herramientas/cables-valle.mjs) y el lazo
   de las cabinas (juego/src/cabinas.js).
   - Cada línea es de cable (H, J, K, L, M o P), con su color, y va de estación a estación: no queda un cable colgando en el borde
     del valle craqueado.
   - Ningún vano pasa de 200 m; las estaciones llevan el cable a 12 m del suelo y las torres a 22 m como mínimo.
   - El cable, recto entre dos apoyos, no baja de 10 m sobre el relieve del valle en ningún punto (medido cada 5 m con los sectores
     de verdad, desarmados del formato 2), así que el piso de las cabinas (3,55 m bajo el cable) va siempre a más de 6 m.
   - Las cabinas: el lazo es continuo (pedazos de 2 m como mucho), dos cabinas nunca se tocan (más de 3 m entre centros), giran
     parejo (menos de 30 °/s) y en el andén van despacio.
   - Tomar el cable (juego/src/valle.js): sus estaciones se suman a las del sistema sin tocar el índice, el botón dice «🚡 Cable a
     …», el viaje da un Crédito y el Señor Lugares cuenta el dato de la línea; Acevedo es transbordo con la línea A.
   - Sin marcas ni nombres de IA en lo que se escribe. */
import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict'; import { fileURLToPath } from 'node:url';
import { decodificar, normalizarIndice } from '../comun/sector-formato.js';
import { lazoDeLinea, enLazo } from '../juego/src/cabinas.js';
import { Valle } from '../juego/src/valle.js';
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), MUNDO = path.join(RAIZ, 'mundo/valle/ciudad');
const archivo = path.join(MUNDO, 'cables.json');
assert.ok(fs.existsSync(archivo), 'falta mundo/valle/ciudad/cables.json (node herramientas/cables-valle.mjs)');
const texto = fs.readFileSync(archivo, 'utf8'), C = JSON.parse(texto);
assert.equal(C.version, 1);
assert.ok(Array.isArray(C.lineas) && C.lineas.length >= 1, 'sin líneas de cable');
for (const prohibido of ['metrocable', 'metro de medellín', 'encicla', 'claude', 'gemini', 'codex', 'chatgpt', 'openai', 'anthropic', 'antigravity'])
  assert.ok(!texto.toLowerCase().includes(prohibido), 'cables.json nombra «' + prohibido + '»');

const ind = normalizarIndice(JSON.parse(fs.readFileSync(path.join(MUNDO, 'indice.json'), 'utf8'))), T = ind.tamano_m || 250;
const ids = new Set(ind.sectores.map(s => s.id)), cache = new Map();
const sector = id => { if (!cache.has(id)) cache.set(id, ids.has(id) ? decodificar(JSON.parse(fs.readFileSync(path.join(MUNDO, id + '.json'), 'utf8'))) : null); return cache.get(id); };
function suelo(x, z) {
  const s = sector('V' + Math.floor(x / T) + '_' + Math.floor(z / T)); if (!s) return null;
  const R = s.relieve, n = R.nx, paso = T / (n - 1), u = Math.min(Math.max((x - s.origen[0]) / paso, 0), n - 1.000001), v = Math.min(Math.max((z - s.origen[1]) / paso, 0), R.nz - 1.000001);
  const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, A = R.alturas_m;
  return A[j * n + i] * (1 - fu) * (1 - fv) + A[j * n + i + 1] * fu * (1 - fv) + A[(j + 1) * n + i] * (1 - fu) * fv + A[(j + 1) * n + i + 1] * fu * fv;
}

let vanos = 0, km = 0, peorHolgura = Infinity;
for (const L of C.lineas) {
  assert.ok(['H', 'J', 'K', 'L', 'M', 'P'].includes(L.id), 'línea desconocida ' + L.id);
  assert.match(L.color, /^#[0-9A-Fa-f]{6}$/);
  assert.equal(L.nombre, 'Línea ' + L.id);
  const A = L.apoyos;
  assert.ok(A.length >= 2 && A[0].estacion && A[A.length - 1].estacion, `la línea ${L.id} no va de estación a estación`);
  for (const a of A) {
    assert.ok(Number.isFinite(a.x) && Number.isFinite(a.z) && Number.isFinite(a.suelo) && Number.isFinite(a.cable));
    const g = suelo(a.x, a.z); assert.ok(g != null, `un apoyo de la línea ${L.id} cae fuera de los sectores del valle`);
    assert.ok(Math.abs(g - a.suelo) < 0.2, `el suelo del apoyo de la línea ${L.id} no es el del relieve (${a.suelo} frente a ${g.toFixed(2)})`);
    assert.ok(a.cable - a.suelo >= (a.estacion ? 11.9 : 21.9), `un apoyo de la línea ${L.id} lleva el cable muy bajo`);
  }
  for (let i = 0; i + 1 < A.length; i++) {
    const a = A[i], b = A[i + 1], d = Math.hypot(b.x - a.x, b.z - a.z); vanos++; km += d / 1000;
    assert.ok(d <= 200.5, `un vano de la línea ${L.id} mide ${d.toFixed(1)} m`);
    const m = Math.max(2, Math.ceil(d / 5));
    for (let s = 1; s < m; s++) {
      const t = s / m, g = suelo(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t); if (g == null) continue;
      const h = a.cable + (b.cable - a.cable) * t - g; peorHolgura = Math.min(peorHolgura, h);
      assert.ok(h >= 9.5, `el cable de la línea ${L.id} pasa a ${h.toFixed(1)} m del suelo`);
    }
  }
  /* las cabinas */
  const l = lazoDeLinea(L); assert.ok(l && l.vuelta > 0);
  for (let i = 0; i < l.pts.length; i++) { const p = l.pts[i], q = l.pts[(i + 1) % l.pts.length]; assert.ok(Math.hypot(q[0] - p[0], q[2] - p[2]) <= 2.01, 'el lazo salta'); }
  const n = Math.max(2, Math.round(l.vuelta / 12));
  for (let t = 0; t < l.vuelta; t += l.vuelta / 23) {
    const P = []; for (let k = 0; k < n; k++) P.push(enLazo(l, t + l.vuelta * k / n));
    for (let k = 0; k < n; k++) for (let j = k + 1; j < n; j++) assert.ok(Math.hypot(P[k].x - P[j].x, P[k].z - P[j].z, P[k].y - P[j].y) > 3, `dos cabinas de la línea ${L.id} se tocan`);
  }
  let antes = null;
  for (let t = 0; t < l.vuelta; t += 0.5) {
    const q = enLazo(l, t);
    if (antes) { let d = Math.abs(q.rumbo - antes.rumbo); if (d > Math.PI) d = 2 * Math.PI - d; assert.ok(d / 0.5 < 30 * Math.PI / 180, `una cabina de la línea ${L.id} gira de golpe`); }
    for (const e of A.filter(a => a.estacion)) if (Math.hypot(q.x - e.x, q.z - e.z) < 8) assert.ok(q.vel < 0.5, `una cabina de la línea ${L.id} pasa rápido por ${e.estacion}`);
    antes = q;
  }
}
/* tomar el cable, con la lógica del juego */
const g = { acto1: { paso: 0, estaciones: [], terminado: false, carrera: 0 }, valleVistos: [], creditos: 0 }, dichos = [];
const V = new Valle({ indice: ind, guardado: g, hud: { hablar(ls) { for (const l of ls) dichos.push(l.texto); }, avisar() {}, mision() {} } });
const enIndice = ind.estaciones.length; V.sumarCables(C.lineas);
assert.equal(V.estaciones.length, enIndice + C.lineas.reduce((n, l) => n + l.apoyos.filter(a => a.estacion).length, 0));
assert.equal(ind.estaciones.length, enIndice, 'sumar los cables cambió el índice');
let viajes = 0;
for (const L of C.lineas) {
  const E = V.estaciones.filter(e => e.cable && e.linea === L.id).sort((a, b) => a.orden - b.orden);
  for (const e of E) {
    const cerca = V.estacionCerca(e.posicion[0] + 3, e.posicion[1] - 3); assert.ok(cerca && cerca.nombre === e.nombre, `junto a ${e.nombre} no aparece la estación`);
    if (V.esTransbordo(cerca)) { assert.ok(V.opciones(cerca).some(o => o.linea === L.id && o.texto.startsWith('🚡 Línea ' + L.id + ' → ')), `la taquilla de ${e.nombre} no ofrece la línea ${L.id}`); continue; }
    assert.ok(V.textoAccion(cerca).startsWith('🚡 Cable a '), `el botón de ${e.nombre} dice «${V.textoAccion(cerca)}»`);
    const antes = g.creditos, dest = V.siguiente(cerca, true); assert.ok(dest && dest.linea === L.id && dest.cable);
    V.llegarA(dest); viajes++;
    assert.equal(g.creditos, antes + 1);
    const dicho = dichos.at(-1), inicio = dest.nombre + ': la línea ' + L.id;
    assert.ok(dicho.startsWith(inicio) && !/[A-Za-z]/.test(dicho[inicio.length] || ''), 'el Señor Lugares no cuenta el dato del cable: ' + dicho);
  }
}
const acevedo = V.estaciones.find(e => e.nombre === 'Acevedo' && e.linea === 'A');
if (acevedo && C.lineas.some(l => l.apoyos[0].estacion === 'Acevedo')) assert.ok(V.esTransbordo(acevedo) && new Set(V.opciones(acevedo).map(o => o.linea)).has('A'), 'Acevedo no es transbordo');
console.log(`✓ cables del valle: ${C.lineas.map(l => l.id).join(', ')}; ${vanos} vanos en ${km.toFixed(2)} km, el cable a ${peorHolgura.toFixed(1)} m del suelo como mínimo; las cabinas no se tocan y giran parejo; ${viajes} viajes en cable con su Crédito y su dato`);
