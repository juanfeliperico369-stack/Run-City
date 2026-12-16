#!/usr/bin/env node
/* Run City · los buses del valle (mundo/valle/ciudad/buses.json, de herramientas/transporte-valle.mjs), sin navegador:
   1. el archivo está al día con su herramienta (desde contenido/metro/red-buses.json) y no nombra ninguna marca;
   2. las tres líneas del carril exclusivo y los alimentadores, cada una con sus paradas en orden a lo largo de su camino, con cota en
      cada punto, y de un largo de ciudad;
   3. en el juego (valle.js), las paradas son estaciones: el botón dice «🚌 Bus a …» y en las paradas que comparten nombre con el
      Metro (Industriales, Hospital, Cisneros…) se transborda;
   4. el paseo en bus (paseo-riel.js con mundo.buses): sale de una parada y llega a la siguiente por la calle, por la derecha de la
      marcha, a 2,5 m del suelo y sin pasar de su velocidad. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { normalizarIndice } from '../comun/sector-formato.js';
import { Valle } from '../juego/src/valle.js';
import { PaseoRiel } from '../juego/src/paseo-riel.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), M = path.join(RAIZ, 'mundo/valle/ciudad');
execFileSync(process.execPath, [path.join(RAIZ, 'herramientas/transporte-valle.mjs'), '--comprobar'], { stdio: 'inherit' });
const B = JSON.parse(fs.readFileSync(path.join(M, 'buses.json'), 'utf8')), L = B.lineas;
const MARCAS = /metro(?!s\b)|metroplús|cívica|encicla|byd/i;

/* 2. los datos */
assert.ok(L.length >= 15, 'las líneas del valle: ' + L.length);
assert.equal(L.filter(l => l.tipo === 'corredor').length, 3, 'las tres líneas del carril exclusivo');
for (const l of L) {
  assert.ok(!MARCAS.test(JSON.stringify({ n: l.nombre, c: l.corto, h: l.hechos, p: l.paradas.map(q => q.nombre) })), 'una marca en la línea ' + l.id);
  assert.ok(l.paradas.length >= 2, l.corto + ' tiene dos paradas o más');
  assert.ok(l.metros > 1000 && l.metros < 16000, `${l.corto} mide ${l.metros} m`);
  let m = -1;
  for (const q of l.puntos) { assert.ok(q.length === 4 && q.every(Number.isFinite), 'un punto sin cota en ' + l.corto); assert.ok(q[3] >= m, 'los metros no avanzan en ' + l.corto); m = q[3]; }
  for (let k = 0; k < l.paradas.length; k++) {
    /* el camino viene simplificado (un punto cada 60 m como mucho): la parada cae sobre el tramo que contiene sus metros */
    const q = l.paradas[k], i = Math.max(1, l.puntos.findIndex(o => o[3] >= q.metros)), a = l.puntos[i - 1], b = l.puntos[i];
    const t = b && b[3] > a[3] ? (q.metros - a[3]) / (b[3] - a[3]) : 0, pt = b && [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    assert.ok(pt && Math.hypot(pt[0] - q.p[0], pt[1] - q.p[1]) < 2, `la parada ${q.nombre} de ${l.corto} no está en su camino`);
    if (k) assert.ok(q.metros - l.paradas[k - 1].metros >= 60, `dos paradas juntas en ${l.corto}`);
  }
}
const km = L.reduce((s, l) => s + l.metros, 0) / 1000, paradas = L.reduce((s, l) => s + l.paradas.length, 0);

/* 3. las paradas en el juego */
const ind = normalizarIndice(JSON.parse(fs.readFileSync(path.join(M, 'indice.json'), 'utf8')));
const g = { acto1: { paso: 0, estaciones: [], terminado: false, carrera: 0 }, valleVistos: [], creditos: 0 };
const V = new Valle({ indice: ind, guardado: g, hud: { hablar() {}, avisar() {}, mision() {} } });
const antes = V.estaciones.length; V.sumarBuses(L);
assert.equal(V.estaciones.length - antes, paradas, 'cada parada es una estación');
const uno = L.find(l => l.id === 'MP1'), solo = V.estaciones.find(e => e.bus && e.linea === 'MP1' && !V.esTransbordo(e));
assert.ok(solo && /^🚌 Bus a /.test(V.textoAccion(solo)), 'el botón de una parada: ' + (solo && V.textoAccion(solo)));
const ind_ = V.estaciones.find(e => e.nombre === 'Industriales' && e.linea === 'A');
const ops = V.opciones(ind_).map(o => o.texto);
assert.ok(ops.some(t => /^🚌 Bus 1 → /.test(t)) && ops.some(t => /^🚌 Bus 2 → /.test(t)) && ops.some(t => /^Línea A → /.test(t)), 'en Industriales se transborda del Metro al bus: ' + ops.join(' · '));
V.llegarA(solo); assert.equal(g.creditos, 1, 'llegar en bus da su Crédito');

/* 4. el paseo en bus */
const buses = L.map(l => ({ id: l.id, bus: true, mano: -1, vmax: l.tipo === 'corredor' ? 18 : 15, pts: l.puntos.map(q => [q[0], q[1]]) }));
const mundo = { rieles: [], buses, datos: new Map(), idSector: () => null, altura: () => 0 };
const cam = { position: { x: 0, y: 0, z: 0 }, getWorldDirection: v => v.set(0, 0, -1) };
const E = V.estaciones.filter(e => e.linea === 'MP1').sort((a, b) => a.orden - b.orden);
let tramos = 0;
for (const [a, b] of [[E[0], E[1]], [E[1], E[0]], [E[5], E[6]]]) {
  const P = new PaseoRiel({ mundo }); let llego = null; P.alTerminar = h => { llego = h; };
  assert.ok(P.iniciar(a, b, cam), `hay paseo en bus de ${a.nombre} a ${b.nombre}`);
  const ini = P.punto(); assert.ok(Math.hypot(ini.x - a.posicion[0], ini.z - a.posicion[1]) < 6, 'sale de ' + a.nombre);
  assert.equal(ini.y, 2.5, 'la vista a 2,5 m de la calle');
  let t = 0, vMax = 0, derecha = 0, n = 0, prev = ini;
  while (P.activo && !P.llegando && t < 400) {
    P.paso(1 / 30); t += 1 / 30; vMax = Math.max(vMax, P.v); const q = P.punto();
    /* el lado: el punto contra el eje de la línea, mirando hacia donde va */
    const dx = q.x - prev.x, dz = q.z - prev.z, l = Math.hypot(dx, dz);
    if (l > 0.3) { let mejor = null; for (let i = 1; i < P.P.L.pts.length; i++) { const p0 = P.P.L.pts[i - 1], p1 = P.P.L.pts[i], ux = p1[0] - p0[0], uz = p1[1] - p0[1], q2 = ux * ux + uz * uz || 1, f = Math.max(0, Math.min(1, ((q.x - p0[0]) * ux + (q.z - p0[1]) * uz) / q2)), d = Math.hypot(q.x - p0[0] - f * ux, q.z - p0[1] - f * uz); if (!mejor || d < mejor.d) mejor = { d, cx: p0[0] + f * ux, cz: p0[1] + f * uz }; } if (mejor.d > 1) { n++; if ((q.x - mejor.cx) * dz - (q.z - mejor.cz) * dx > 0) derecha++; } prev = q; }
  }
  await Promise.resolve(); await Promise.resolve();
  assert.ok(!P.activo && llego === b, `el bus de ${a.nombre} llegó a ${b.nombre}`);
  assert.ok(Math.hypot(prev.x - b.posicion[0], prev.z - b.posicion[1]) < 8, 'termina junto a ' + b.nombre);
  assert.ok(vMax <= 18.0001, `el bus va a ${vMax.toFixed(1)} m/s como mucho`);
  assert.ok(n > 10 && derecha / n > 0.9, `va por la derecha de la marcha (${derecha} de ${n})`);
  tramos++;
}
assert.ok(uno.paradas.length >= 15, 'la línea 1 trae sus paradas');
console.log(`✓ buses del valle: ${L.length} líneas (3 de carril exclusivo y ${L.length - 3} alimentadores), ${km.toFixed(1)} km y ${paradas} paradas, sin marcas; en el juego, «🚌 Bus a …», el transbordo en Industriales y ${tramos} paseos en bus por la derecha`);
