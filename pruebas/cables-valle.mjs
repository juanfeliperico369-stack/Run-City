#!/usr/bin/env node
/* Run City · la prueba de los cables del valle (2‑dic): mundo/valle/ciudad/cables.json (herramientas/cables-valle.mjs) y el lazo
   de las cabinas (juego/src/cabinas.js).
   - Cada línea es de cable (H, J, K, L, M o P), con su color, y va de estación a estación: no queda un cable colgando en el borde
     del valle craqueado.
   - Ningún vano pasa de 230 m (200 m, más lo que se corre una torre para no caer sobre un edificio); las estaciones llevan el cable a 12 m del suelo y las torres a 22 m como mínimo.
   - Ningún edificio que el juego dibuja queda a menos de 4,5 m del cable en el corredor de las cabinas (los que ocupaban una
     estación o su llegada van en los despejes, y el juego no los dibuja).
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
import { PaseoCable } from '../juego/src/paseo-cable.js';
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

/* los edificios que el juego dibuja (sin los despejes de cables.json) que contienen el punto, de su sector y de los vecinos */
const despejes = new Set(C.despejes || []);
assert.ok(Array.isArray(C.despejes) && C.despejes.length === despejes.size, 'los despejes, sin repetir');
const dentro = (x, z, h) => { let c = false; for (let i = 0, j = h.length - 1; i < h.length; j = i++) { const [xi, zi] = h[i], [xj, zj] = h[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
function edificiosEn(x, z) {
  const out = [], vistos = new Set();
  for (const [dx, dz] of [[0, 0], [-40, 0], [40, 0], [0, -40], [0, 40]]) {
    const k = 'V' + Math.floor((x + dx) / T) + '_' + Math.floor((z + dz) / T); if (vistos.has(k)) continue; vistos.add(k);
    const s = sector(k); if (!s) continue;
    for (const o of s.objetos) if (!despejes.has(o.id) && dentro(x, z, o.huella)) out.push({ id: o.id, tope: o.base_m + o.altura_m });
  }
  return out;
}
let vanos = 0, km = 0, peorHolgura = Infinity, peorTecho = Infinity;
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
    assert.ok(d <= 230.5, `un vano de la línea ${L.id} mide ${d.toFixed(1)} m`);
    const m = Math.max(2, Math.ceil(d / 5));
    for (let s = 1; s < m; s++) {
      const t = s / m, g = suelo(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t); if (g == null) continue;
      const h = a.cable + (b.cable - a.cable) * t - g; peorHolgura = Math.min(peorHolgura, h);
      assert.ok(h >= 9.5, `el cable de la línea ${L.id} pasa a ${h.toFixed(1)} m del suelo`);
    }
  }
  /* los techos: en el corredor de las dos cabinas (3,4 m a cada lado del eje), ningún edificio que el juego dibuje llega a menos de
     4,5 m del cable (la cabina cuelga 3,55 m), ni en los vanos ni en las llegadas a las estaciones (lo que estorbaba ahí se despeja) */
  for (let i = 0; i + 1 < A.length; i++) {
    const a = A[i], b = A[i + 1], d = Math.hypot(b.x - a.x, b.z - a.z), vx = -(b.z - a.z) / d, vz = (b.x - a.x) / d, m = Math.max(2, Math.ceil(d / 3));
    for (let s = 0; s <= m; s++) {
      const t = s / m, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, c = a.cable + (b.cable - a.cable) * t;
      for (let w = -3.4; w <= 3.4; w += 1.7) for (const e of edificiosEn(x + vx * w, z + vz * w)) {
        const h = c - e.tope; peorTecho = Math.min(peorTecho, h);
        assert.ok(h >= 4.5, `el cable de la línea ${L.id} pasa a ${h.toFixed(1)} m del techo de ${e.id}`);
      }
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
/* el paseo en la cabina (paseo-cable.js), con el horario de las cabinas corriendo como en el juego: de cada estación a la
   siguiente y de vuelta, sale por el cable de su sentido, avanza sin saltos, llega junto a la estación de destino y dura lo de
   un viaje de juego (entre 8 s y 1 min de verdad) */
const cab = { listo: true, reloj: 137.5, acelerar: 1, ocultar: null, lineas: C.lineas.map(lazoDeLinea) };
let paseos = 0, durMin = Infinity, durMax = 0;
for (const L of C.lineas) {
  const E = V.estaciones.filter(e => e.cable && e.linea === L.id).sort((a, b) => a.orden - b.orden);
  for (let k = 0; k + 1 < E.length; k++) for (const [a, b] of [[E[k], E[k + 1]], [E[k + 1], E[k]]]) {
    const P = new PaseoCable({ cabinas: cab }); let llego = null; P.alTerminar = h => { llego = h; };
    assert.ok(P.iniciar(a, b, { position: { x: 0, y: 0, z: 0 }, getWorldDirection: v => v.set(0, 0, -1) }), `no hay paseo de ${a.nombre} a ${b.nombre}`);
    const ini = P.punto(); assert.ok(Math.hypot(ini.x - a.posicion[0], ini.z - a.posicion[1]) < 3.5, `el paseo de ${a.nombre} no sale de la estación`);
    let t = 0, antes = ini, maxPaso = 0;
    while (P.activo && !P.llegando && t < 600) { const dt = 1 / 30; cab.reloj += dt * cab.acelerar; P.paso(dt); t += dt; const q = P.punto(); maxPaso = Math.max(maxPaso, Math.hypot(q.x - antes.x, q.z - antes.z)); antes = q; }
    await Promise.resolve(); await Promise.resolve();
    assert.ok(!P.activo && llego === b, `el paseo de ${a.nombre} a ${b.nombre} no llegó`);
    const fin = antes; assert.ok(Math.hypot(fin.x - b.posicion[0], fin.z - b.posicion[1]) < 3.5, `el paseo no termina junto a ${b.nombre}`);
    assert.ok(maxPaso < 1.5, `la cabina salta ${maxPaso.toFixed(2)} m en un cuadro`);
    assert.ok(t > 8 && t < 60, `el paseo de ${a.nombre} a ${b.nombre} dura ${t.toFixed(0)} s`);
    assert.equal(cab.acelerar, 1); assert.equal(cab.ocultar, null);
    paseos++; durMin = Math.min(durMin, t); durMax = Math.max(durMax, t);
  }
}
/* con alLlegar (el juego), la cabina se queda en cada estación: se sigue o se devuelve desde ella (iniciar otra vez, sin bajarse),
   bajarse la termina con alTerminar en esa estación y soltar la cierra sin bajarse (el transbordo sigue en el tren) */
{
  const L = C.lineas.find(l => V.estaciones.filter(e => e.cable && e.linea === l.id).length >= 3);
  assert.ok(L, 'hay una línea de cable con tres estaciones o más');
  const E = V.estaciones.filter(e => e.cable && e.linea === L.id).sort((a, b) => a.orden - b.orden);
  const camara = { position: { x: 0, y: 0, z: 0 }, getWorldDirection: v => v.set(0, 0, -1) };
  const P = new PaseoCable({ cabinas: cab }), paradas = []; let bajo = null;
  const correr = () => { for (let t = 0; P.activo && !P.enEstacion && !P.llegando && t < 600; t += 1 / 30) { cab.reloj += cab.acelerar / 30; P.paso(1 / 30); } };
  const ir = (a, b) => { P.alLlegar = h => paradas.push(h); P.alTerminar = h => { bajo = h; }; assert.ok(P.iniciar(a, b, camara), `de ${a.nombre} a ${b.nombre} desde la cabina`); correr(); };
  ir(E[0], E[1]);
  assert.ok(P.activo && P.enEstacion && P.estado().enEstacion && paradas[0] === E[1], 'la cabina se queda en ' + E[1].nombre);
  assert.equal(cab.acelerar, 1, 'en la estación el horario vuelve a su paso');
  const q = P.punto(); assert.ok(Math.hypot(q.x - E[1].posicion[0], q.z - E[1].posicion[1]) < 3.5, 'espera junto a ' + E[1].nombre);
  P.paso(1); assert.ok(P.enEstacion && P.punto().x === q.x && P.punto().z === q.z, 'en la estación la cabina espera');
  ir(E[1], E[2]); assert.ok(P.enEstacion && paradas[1] === E[2], 'sigue a ' + E[2].nombre);
  ir(E[2], E[1]); assert.ok(P.enEstacion && paradas[2] === E[1], 'se devuelve a ' + E[1].nombre);
  assert.equal(bajo, null, 'seguir y devolverse no bajan al repartidor');
  P.bajarse(); await Promise.resolve(); await Promise.resolve();
  assert.ok(!P.activo && bajo === E[1] && cab.ocultar === null && cab.acelerar === 1, 'bajarse lo termina en ' + E[1].nombre);
  bajo = null; ir(E[1], E[0]); assert.ok(P.enEstacion);
  P.soltar(); await Promise.resolve(); await Promise.resolve();
  assert.ok(!P.activo && bajo === null && P.alTerminar === null && cab.ocultar === null, 'soltar lo cierra sin bajarse');
}
const acevedo = V.estaciones.find(e => e.nombre === 'Acevedo' && e.linea === 'A');
if (acevedo && C.lineas.some(l => l.apoyos[0].estacion === 'Acevedo')) assert.ok(V.esTransbordo(acevedo) && new Set(V.opciones(acevedo).map(o => o.linea)).has('A'), 'Acevedo no es transbordo');
console.log(`✓ cables del valle: ${C.lineas.map(l => l.id).join(', ')}; ${vanos} vanos en ${km.toFixed(2)} km, el cable a ${peorHolgura.toFixed(1)} m del suelo y a ${peorTecho.toFixed(1)} m de los techos como mínimo (${despejes.size} edificios despejados); las cabinas no se tocan y giran parejo; ${viajes} viajes en cable con su Crédito y su dato; ${paseos} paseos en la cabina de ${durMin.toFixed(0)} a ${durMax.toFixed(0)} s`);
