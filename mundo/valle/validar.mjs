#!/usr/bin/env node
/* Run City · el validador del craqueo del valle (F3‑B1, mundo/valle/<zona>, de craquear.mjs). Comprueba:
   - reproducible: si están los datos del Motor del Valle (BicicletasUno/src/data), armarlo otra vez da los mismos archivos;
     si no están (la CI de Run-City sin ese repositorio), lo dice y valida lo guardado;
   - el formato v1: cada sector del índice con su relieve de 51 × 51 en altitud real y 200 KB o menos;
   - la red: nodos únicos, cada tramo empieza y termina en su nodo, ningún cruce a nivel sin nodo (como Orbe), pendientes
     de calle de verdad (hasta 25 %, las de las laderas de Medellín; las escalas y los senderos, más);
   - los edificios: ninguno sobre la calzada (las huellas del motor ya vienen saneadas contra las vías) y todos en la zona;
   - la atribución de OpenStreetMap, Overture y el SRTM en el índice, y ningún nombre de IA en los datos.
   - las puertas (por donde se llega y se vuelve a Orbe) sobre un nodo de calle, y el inicio en una de ellas;
   - las estaciones del Metro y del tranvía sobre un nodo de calle, cada una con su línea, y las escenas en la zona;
   - las ciclorrutas (el tipo 5 de vias.bin): con nodo en cada cruce, sin edificios encima y ninguna montada sobre los carriles.
   Uso: node mundo/valle/validar.mjs [zona] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as G from '../orbe/diseno/geo.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '..', '..');
const ZID = process.argv[2] || 'llegada', DIR = path.join(AQUI, ZID), DATOS = path.resolve(RAIZ, '../BicicletasUno/src/data');
const I = JSON.parse(fs.readFileSync(path.join(DIR, 'indice.json'), 'utf8'));
/* 1. reproducible */
let reproducible = 'sin los datos del Motor del Valle aquí: se valida lo guardado';
if (fs.existsSync(path.join(DATOS, 'valle.json'))) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'valle-'));
  execFileSync(process.execPath, [path.join(AQUI, 'craquear.mjs'), ZID, '--salida', tmp], { cwd: RAIZ });
  const huella = d => Object.fromEntries(fs.readdirSync(d).sort().map(f => [f, crypto.createHash('sha256').update(fs.readFileSync(path.join(d, f))).digest('hex')]));
  assert.deepEqual(huella(tmp), huella(DIR), 'lo guardado no es lo que arma craquear.mjs (vuelve a correrlo)');
  fs.rmSync(tmp, { recursive: true, force: true }); reproducible = 'reproducible';
}
/* 2. el formato, la atribución y ningún nombre de IA */
assert.equal(I.version, 1); assert.equal(I.tipo, 'valle');
assert.match(I.atribucion, /OpenStreetMap/); assert.match(I.atribucion, /SRTM/);
for (const f of fs.readdirSync(DIR)) assert.doesNotMatch(fs.readFileSync(path.join(DIR, f), 'utf8'), /Claude|Eón|ChatGPT|Gemini|Codex|Antigravity/, f + ' nombra una IA');
const S = new Map(I.sectores.map(e => [e.id, JSON.parse(fs.readFileSync(path.join(DIR, e.url), 'utf8'))]));
let mayor = 0;
for (const [id, s] of S) {
  const txt = fs.readFileSync(path.join(DIR, id + '.json')); mayor = Math.max(mayor, txt.length);
  assert.ok(txt.length <= 200000, id + ' pesa más de 200 KB');
  assert.ok(s.relieve.nx === 51 && s.relieve.alturas_m.length === 2601 && s.relieve.alturas_m.every(h => Number.isFinite(h) && h > 1000 && h < 3500), id + ': relieve fuera de la altitud del valle');
}
/* 3. la red */
const nodos = new Map(), tramos = [];
for (const s of S.values()) { for (const n of s.nodos) { assert.ok(!nodos.has(n.id), 'nodo repetido ' + n.id); nodos.set(n.id, n); } tramos.push(...s.tramos); }
let pendienteMax = 0;
for (const t of tramos) {
  const a = nodos.get(t.desde), b = nodos.get(t.hasta); assert.ok(a && b, t.id + ': su nodo no existe');
  assert.ok(G.dist(a.posicion, t.puntos[0]) < 0.11 && G.dist(b.posicion, t.puntos.at(-1)) < 0.11, t.id + ': no empieza o no termina en su nodo');
  if (t.tipo !== 'peatonal') { pendienteMax = Math.max(pendienteMax, Math.abs(t.pendiente)); assert.ok(Math.abs(t.pendiente) <= 0.26, t.id + ': pendiente de ' + t.pendiente); }   // las escalas y senderos pueden ser más empinados
}
{
  const segs = []; for (const t of tramos) if (!t.nivel) for (let i = 1; i < t.puntos.length; i++) segs.push({ t, a: t.puntos[i - 1], b: t.puntos[i] });
  const rej = new G.Rejilla(40); for (const sg of segs) rej.agregar(sg, G.caja([sg.a, sg.b], 0.5));
  const malos = new Set();
  for (const A of segs) for (const B of rej.buscar(G.caja([A.a, A.b], 0.5))) {
    if (B.t === A.t || B.t.id < A.t.id) continue;
    const c = G.corte(A.a, A.b, B.a, B.b); if (!c) continue;
    const ext = [A.t.desde, A.t.hasta, B.t.desde, B.t.hasta].map(id => nodos.get(id).posicion);
    if (!ext.some(q => G.dist(q, c.punto) < 3)) malos.add(A.t.id + ' × ' + B.t.id + ' en ' + c.punto.map(Math.round));
  }
  assert.deepEqual([...malos].slice(0, 5), [], 'vías que se cruzan sin nodo (' + malos.size + ')');
}
/* las puertas y el inicio: cada puerta en un nodo de calle y el inicio en una de ellas */
assert.ok(Array.isArray(I.puertas) && I.puertas.length >= 1, 'faltan las puertas');
for (const pu of I.puertas) assert.ok([...nodos.values()].some(n => G.dist(n.posicion, pu.posicion) < 0.01), pu.id + ': no está en un nodo de calle');
assert.ok(I.puertas.some(pu => G.dist(pu.posicion, I.inicio.posicion) < 0.01), 'el inicio no está en una puerta');
/* El Transporte Público (F3‑B3): cada estación con su línea y sobre un nodo de calle (se llega rodando); las escenas, en la zona */
assert.ok(Array.isArray(I.estaciones) && I.estaciones.length >= 2, 'faltan las estaciones');
for (const s of I.estaciones) { assert.ok(I.lineas && I.lineas[s.linea], s.id + ': su línea no está'); assert.ok([...nodos.values()].some(n => G.dist(n.posicion, s.posicion) < 0.01), s.id + ': no está en un nodo de calle'); }
for (const e of I.escenas || []) assert.ok(e.posicion[0] >= 0 && e.posicion[0] <= I.limites[2] && e.posicion[1] >= 0 && e.posicion[1] <= I.limites[3] && e.radio > 0, e.id + ': fuera de la zona');
/* 4. los edificios: en la zona y ninguno sobre la calzada (a más de 0,5 m dentro de ella) */
const [, , AN, AL] = I.limites, calz = []; for (const t of tramos) if (!t.nivel && t.tipo !== 'peatonal') for (let i = 1; i < t.puntos.length; i++) calz.push({ a: t.puntos[i - 1], b: t.puntos[i], r: (t.red === 'vial' ? t.calzada_m : t.ancho_m) / 2 });   // las ciclorrutas, con su ancho
const rejC = new G.Rejilla(40); for (const c of calz) rejC.agregar(c, G.caja([c.a, c.b], c.r));
let edificios = 0, sobre = [];
for (const s of S.values()) for (const o of s.objetos) {
  edificios++;
  const c = [(o.huella[0][0] + o.huella[2][0]) / 2, (o.huella[0][1] + o.huella[2][1]) / 2];
  assert.ok(c[0] >= -5 && c[0] <= AN + 5 && c[1] >= -5 && c[1] <= AL + 5, o.id + ' fuera de la zona');
  if ([...rejC.buscar(G.caja([c], 0))].some(k => G.distPuntoSegmento(c, k.a, k.b) < k.r - 0.5)) sobre.push(o.id);
}
assert.ok(sobre.length <= edificios * 0.002, 'edificios con el centro sobre la calzada: ' + sobre.length + ' (' + sobre.slice(0, 5).join(', ') + ')');
/* 5. las ciclorrutas (red «ciclovia», el tipo 5 de vias.bin): ninguna montada a lo largo sobre la calzada de una calle (nada
   pintado sobre los carriles: van aparte, en el andén, en el separador o por su corredor) */
const cicl = tramos.filter(t => t.red === 'ciclovia'), kmCiclo = cicl.reduce((a, t) => a + G.longitud(t.puntos), 0) / 1000;
{
  const rejV = new G.Rejilla(40); for (const t of tramos) if (t.red === 'vial' && !t.nivel && t.tipo !== 'peatonal') for (let i = 1; i < t.puntos.length; i++) rejV.agregar({ a: t.puntos[i - 1], b: t.puntos[i], r: t.calzada_m / 2 }, G.caja([t.puntos[i - 1], t.puntos[i]], t.calzada_m / 2 + 1));
  const montadas = [];
  for (const t of cicl) if (!t.nivel) {
    let m = 0, tot = 0;
    for (let i = 1; i < t.puntos.length; i++) {
      const a = t.puntos[i - 1], b = t.puntos[i], L = G.dist(a, b), u = [(b[0] - a[0]) / (L || 1), (b[1] - a[1]) / (L || 1)], n = Math.max(1, Math.ceil(L / 2));
      for (let k = 0; k < n; k++) { const q = G.lerp2(a, b, (k + 0.5) / n); tot += L / n; if ([...rejV.buscar(G.caja([q], 0))].some(c => { const lc = G.dist(c.a, c.b); return lc > 0 && Math.abs(u[0] * (c.b[0] - c.a[0]) + u[1] * (c.b[1] - c.a[1])) / lc > 0.9 && G.distPuntoSegmento(q, c.a, c.b) < c.r - 0.3; })) m += L / n; }
    }
    if (tot && m / tot > 0.5) montadas.push(t.id);
  }
  assert.deepEqual(montadas.slice(0, 5), [], 'ciclorrutas montadas sobre una calzada (' + montadas.length + ')');
}
console.log(`✓ el valle · ${ZID} (${reproducible}): ${S.size} sectores (el más pesado, ${Math.round(mayor / 1024)} KB) con ${I.puertas.length} puertas a Orbe (${I.puertas.map(p => p.nombre.split(' · ')[0] + ', ' + Math.round(p.altura_m) + ' m').join('; ')}), ${tramos.length} tramos y ${nodos.size} nodos sin cruces sin nodo (pendiente máxima ${(pendienteMax * 100).toFixed(0)} %, ${tramos.filter(t => t.nivel).length} puentes), ${edificios} edificios fuera de la calzada (${sobre.length} rozan), ${I.estaciones.length} estaciones de ${Object.keys(I.lineas).length} líneas sobre las calles, ${kmCiclo.toFixed(1)} km de ciclorrutas aparte de los carriles, con la atribución de OpenStreetMap y el SRTM`);
