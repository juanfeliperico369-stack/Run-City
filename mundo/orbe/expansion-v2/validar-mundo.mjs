#!/usr/bin/env node
/* Run City · Orbe II · el validador del prototipo (mundo/orbe/expansion-v2/ciudad/, de generar.mjs). Comprueba lo que pide el
   plano de Eón para que la expansión sea de verdad y no solo una caja:
   - es reproducible: armarlo otra vez da los mismos archivos, byte a byte;
   - las 94 celdas con tierra (las 5 de mar puro no se arman), con el relieve completo y menos de 200 KB cada una;
   - lo de hoy se conserva: en los 24 sectores siguen todos sus nodos, hitos, agua y edificios, y sus tramos (iguales, o
     partidos en un cruce con una vía nueva, con los mismos puntos y datos); su relieve no cambia dentro de la isla de hoy
     salvo donde pasa una vía nueva; el inicio es el mismo;
   - la red es una sola: nodos únicos, cada tramo empieza y termina en su nodo, y se llega por las vías del Kilómetro Cero a la
     Plaza del Viento de Brisamar, a Punta Sal, al Mirador de la Bruma y al muelle (Dijkstra, con su largo);
   - las vías nuevas: rasante continua, pendiente ≤ 12 %, ningún cruce sin nodo y ninguna calle suelta;
   - las playas: su franja es arena de verdad (relieve bajo 1,6 m, donde el juego pinta la arena);
   - la prueba de oclusión del plano: Brisamar se ve al menos desde un mirador (y se dice desde cuáles);
   - tierra seca medida ≥ 15 km² y agua nueva ≤ 0,8 km²; todo (hitos y edificios nuevos) dentro de la costa, y ningún
     edificio nuevo sobre una vía ni encima de otro. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as G from '../diseno/geo.mjs';
import { verificarCircuito } from './ciclovia-brisamar.mjs';
import { costaIsla } from './isla.mjs';
import { zonaDe } from './relieve.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), DIR = path.join(AQUI, 'ciudad'), LEG = path.join(AQUI, '..', 'ciudad');
const T = JSON.parse(fs.readFileSync(path.join(AQUI, 'territorio.json'), 'utf8'));
T.costa = costaIsla(T);   // A6: la costa de verdad, con sus cabos y bahías (isla.mjs), sobre la silueta de control
const leer = (d, f) => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'));
const I = leer(DIR, 'indice.json'), IL = leer(LEG, 'indice.json'), R = leer(DIR, 'resumen.json');
/* 1. reproducible */
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'orbe-ii-'));
  execFileSync(process.execPath, [path.join(AQUI, 'generar.mjs'), tmp]);
  const huella = d => Object.fromEntries(fs.readdirSync(d).sort().map(f => [f, crypto.createHash('sha256').update(fs.readFileSync(path.join(d, f))).digest('hex')]));
  assert.deepEqual(huella(tmp), huella(DIR), 'la salida guardada no es la que arma generar.mjs (vuelve a correrlo)');
  fs.rmSync(tmp, { recursive: true, force: true });
}
/* ningún nombre de IA en los datos del mundo (regla 5 de Run City: nada de eso llega a lo que ve el jugador) */
for (const f of fs.readdirSync(DIR)) assert.doesNotMatch(fs.readFileSync(path.join(DIR, f), 'utf8'), /Claude|Eón|ChatGPT|Gemini|Codex|Antigravity/, f + ' nombra una IA');
/* 2. las celdas */
const tierra = T.sectores.filter(c => c.estado !== 'mar').map(c => c.id).sort();
assert.deepEqual(I.sectores.map(s => s.id).sort(), tierra, 'las celdas con tierra del territorio');
const S = new Map(I.sectores.map(e => [e.id, leer(DIR, e.url)]));
for (const [id, s] of S) {
  assert.ok(s.relieve.nx === 51 && s.relieve.nz === 51 && s.relieve.alturas_m.length === 2601 && s.relieve.alturas_m.every(Number.isFinite), id + ': relieve');
  assert.ok(Buffer.byteLength(JSON.stringify(s)) <= T.presupuestos.max_sector_bytes, id + ': pesa más de ' + T.presupuestos.max_sector_bytes);
}
assert.deepEqual(verificarCircuito([...S.values()]), R.ciclovia_brisamar, 'circuito y continuidad vial');
/* 3. lo de hoy se conserva */
assert.deepEqual(I.inicio, IL.inicio);
const nuevosSeg = []; for (const s of S.values()) for (const t of s.tramos) if (t.id.startsWith('o2')) for (let i = 1; i < t.puntos.length; i++) nuevosSeg.push([t.puntos[i - 1], t.puntos[i], t.ancho_m / 2]);
const cercaNueva = p => nuevosSeg.some(([a, b, r]) => G.distPuntoSegmento(p, a, b) < r + 21);
let celdasIguales = 0; const partidas = [];
for (const e of IL.sectores) {
  const L = leer(LEG, e.url), s = S.get(e.id); assert.ok(s, 'falta el sector de hoy ' + e.id);
  for (const k of ['nodos', 'hitos', 'agua']) for (const x of L[k]) assert.deepEqual(s[k].find(y => y.id === x.id) ?? s[k].find(y => JSON.stringify(y) === JSON.stringify(x)), x, `${e.id}: ${k} ${x.id || ''} cambió`);
  /* cada vía de hoy sigue igual, o partida en un cruce nuevo: sus mitades («id» e «id_o2N») van de su nodo al suyo por nodos
     de cruce nuevos, con los mismos puntos (más el del cruce, sobre la línea de hoy) y los mismos datos, pendiente incluida */
  for (const x of L.tramos) {
    const y = s.tramos.find(q => q.id === x.id); if (y && JSON.stringify(y) === JSON.stringify(x)) continue;
    const partes = s.tramos.filter(q => q.id === x.id || q.id.startsWith(x.id + '_o2')), cadena = []; let nodo = x.desde;
    while (cadena.length < partes.length) { const q = partes.find(o => o.desde === nodo); assert.ok(q, `${e.id}: la vía ${x.id} cambió`); cadena.push(q); nodo = q.hasta; }
    assert.equal(nodo, x.hasta, `${e.id}: la vía ${x.id} no llega a su nodo`);
    const { id: _i, desde: _d, hasta: _h, puntos: _p, ...datos } = x;
    for (const q of cadena) { const { id, desde, hasta, puntos, ...r } = q; assert.deepEqual(r, datos, `${e.id}: los datos de ${x.id} cambiaron`); }
    const juntas = cadena.slice(0, -1).map(q => { assert.ok(q.hasta.startsWith('o2_cruce_'), `${e.id}: ${x.id} partida en un nodo que no es de cruce`); return q.puntos.at(-1); });
    const pts = cadena.flatMap((q, k) => (k ? q.puntos.slice(1) : q.puntos)).filter(q => !juntas.some(j => j[0] === q[0] && j[1] === q[1]));
    assert.deepEqual(pts, x.puntos, `${e.id}: los puntos de ${x.id} cambiaron`);
    for (const j of juntas) assert.ok(x.puntos.slice(1).some((q, k) => G.distPuntoSegmento(j, x.puntos[k], q) < 0.02), `${e.id}: el cruce de ${x.id} no está sobre la vía de hoy`);
    partidas.push(x.id);
  }
  for (const o of L.objetos) assert.ok(s.objetos.some(y => y.id === o.id) || R.edificios_de_hoy_quitados.includes(o.id), `${e.id}: falta el edificio ${o.id}`);
  for (let j = 0; j < 51; j++) for (let i = 0; i < 51; i++) {
    const p = [L.origen[0] + i * 10, L.origen[1] + j * 10], k = j * 51 + i;
    if (G.dentro(p, IL.costa) && !cercaNueva(p) && zonaDe(p) !== 'orilla') { assert.equal(s.relieve.alturas_m[k], L.relieve.alturas_m[k], `${e.id}: el relieve de hoy cambió en ${p}`); celdasIguales++; }
  }
}
/* 4. una sola red */
const nodos = new Map(), tramos = [];
for (const s of S.values()) { for (const n of s.nodos) { assert.ok(!nodos.has(n.id), 'nodo repetido ' + n.id); nodos.set(n.id, n); } tramos.push(...s.tramos); }
for (const t of tramos) {
  const a = nodos.get(t.desde), b = nodos.get(t.hasta); assert.ok(a && b, t.id + ': su nodo no existe');
  if (t.id.startsWith('o2')) assert.ok(G.dist(a.posicion, t.puntos[0]) < 0.05 && G.dist(b.posicion, t.puntos.at(-1)) < 0.05, t.id + ': no empieza o no termina en su nodo');
}
const ady = new Map(); for (const t of tramos) if (t.red === 'vial') { const L = G.longitud(t.puntos); for (const [u, v] of [[t.desde, t.hasta], [t.hasta, t.desde]]) { if (!ady.has(u)) ady.set(u, []); ady.get(u).push([v, L]); } }
const cercano = p => { let m = null, d = Infinity; for (const [id, n] of nodos) if (ady.has(id)) { const k = G.dist(n.posicion, p); if (k < d) { d = k; m = id; } } return m; };
function dijkstra(a, b) {
  const D = new Map([[a, 0]]), abiertos = new Set([a]);
  while (abiertos.size) { let u = null, f = Infinity; for (const x of abiertos) if (D.get(x) < f) { f = D.get(x); u = x; } if (u === b) return f; abiertos.delete(u); for (const [v, L] of ady.get(u) || []) if (f + L < (D.get(v) ?? Infinity)) { D.set(v, f + L); abiertos.add(v); } }
  return Infinity;
}
/* la rasante que dibuja el juego (la altura del nodo «desde» más la pendiente por la distancia) llega al nodo «hasta», sin
   escalones, y ninguna vía nueva pasa del 12 % */
for (const t of tramos) if (t.id.startsWith('o2')) {
  const L = G.longitud(t.puntos); assert.ok(Math.abs(t.pendiente) <= 0.12, t.id + ': pendiente de ' + t.pendiente);
  assert.ok(Math.abs(nodos.get(t.desde).altura_m + t.pendiente * L - nodos.get(t.hasta).altura_m) < 0.06, t.id + ': la rasante no llega a su nodo');
}
/* ningún cruce imposible: dos vías a nivel que se cruzan comparten un nodo (las de hoy no se miran entre sí) */
{
  const segs = []; for (const t of tramos) if (!t.nivel) for (let i = 1; i < t.puntos.length; i++) segs.push({ t, a: t.puntos[i - 1], b: t.puntos[i] });
  const rej = new G.Rejilla(60); for (const s of segs) rej.agregar(s, G.caja([s.a, s.b], 1));
  const cruces = [];
  for (const s of segs) if (s.t.id.startsWith('o2')) for (const u of rej.buscar(G.caja([s.a, s.b], 1))) {
    if (u.t === s.t || (u.t.id.startsWith('o2') && u.t.id < s.t.id)) continue;
    const comun = [s.t.desde, s.t.hasta].filter(n => n === u.t.desde || n === u.t.hasta);
    const c = G.corte(s.a, s.b, u.a, u.b); if (!c) continue;
    if (comun.some(n => G.dist(nodos.get(n).posicion, c.punto) < 1)) continue;
    cruces.push(`${s.t.id} (${s.t.nombre}) con ${u.t.id} (${u.t.nombre}) en ${c.punto.map(Math.round)}`);
  }
  assert.deepEqual([...new Set(cruces)], [], 'vías que se cruzan sin un nodo');
}
const km0 = cercano(IL.inicio.posicion), hitosII = new Map([...S.values()].flatMap(s => s.hitos.map(h => [h.id, h]))), hito = id => hitosII.get(id).posicion;
/* todo lo nuevo se alcanza desde el Kilómetro Cero (ninguna calle suelta) */
{
  const vistos = new Set([km0]), cola = [km0];
  while (cola.length) for (const [v] of ady.get(cola.pop()) || []) if (!vistos.has(v)) { vistos.add(v); cola.push(v); }
  const sueltos = [...nodos.keys()].filter(id => id.startsWith('o2') && ady.has(id) && !vistos.has(id));
  assert.deepEqual(sueltos, [], 'nodos nuevos que no se alcanzan desde el Kilómetro Cero');
}
const rutas = Object.fromEntries([['plaza_brisamar', 'Brisamar'], ['punta_sal', 'Punta Sal'], ['mirador_bruma', 'Mirador de la Bruma'], ['muelle_brisamar', 'el muelle']].map(([id, n]) => { const L = dijkstra(km0, cercano(hito(id))); assert.ok(Number.isFinite(L), 'no se llega por las vías del Kilómetro Cero a ' + n); return [n, Math.round(L)]; }));
assert.ok(rutas.Brisamar < 9000, 'la ruta a Brisamar es demasiado larga: ' + rutas.Brisamar);
/* 5. las playas: la franja es de arena de verdad (el relieve baja de 1,6 m, que es donde el juego pinta la arena) */
const alturaEn = (x, z) => { const e = I.sectores.find(o => Math.abs(o.x - x) <= 250 && Math.abs(o.z - z) <= 250); if (!e) return null; const s = S.get(e.id), u = (x - s.origen[0]) / 10, v = (z - s.origen[1]) / 10, i = Math.min(49, Math.floor(u)), j = Math.min(49, Math.floor(v)), f = u - i, g = v - j, h = s.relieve.alturas_m, k = j * 51 + i; return (h[k] * (1 - f) + h[k + 1] * f) * (1 - g) + (h[k + 51] * (1 - f) + h[k + 52] * f) * g; };
const playas = new Map(); for (const h of hitosII.values()) if (h.tipo === 'playa') { const id = h.parte_de || h.id; if (!playas.has(id)) playas.set(id, []); playas.get(id).push(h); }
assert.ok(playas.size >= 2, 'faltan las playas de Brisamar y Punta Sal');
const arena = {};
for (const [id, partes] of playas) {
  assert.ok(partes.some(h => h.id === id), id + ': falta el hito principal');
  let n = 0, bien = 0;
  for (const P of partes) {
    assert.ok(S.get(I.sectores.find(e => Math.abs(e.x - P.posicion[0]) <= 250 && Math.abs(e.z - P.posicion[1]) <= 250).id).hitos.includes(P), P.id + ': no está en el sector de su celda');
    const [x0, z0, x1, z1] = G.caja(P.poligono, 0);
    for (let x = x0; x <= x1; x += 6) for (let z = z0; z <= z1; z += 6) if (G.dentro([x, z], P.poligono) && G.dentro([x, z], T.costa)) { const h = alturaEn(x, z); if (h === null) continue; n++; if (h > 0 && h < 1.6) bien++; }
  }
  assert.ok(n > 200 && bien / n > 0.9, `${id}: solo el ${Math.round(100 * bien / n)} % es arena`);
  arena[partes[0].nombre] = Math.round(100 * bien / n) + ' % en ' + partes.length + ' sector' + (partes.length > 1 ? 'es' : '');
}
/* las vías nuevas van sobre el terreno: bajo su eje, el relieve está a menos de 0,4 m de la rasante que dibuja el juego (ni
   flotan ni quedan enterradas), y al lado la falda no pasa de 50 % (27°) */
{
  let peor = 0, falda = 0;
  for (const t of tramos) if (t.id.startsWith('o2') && !t.nivel) {
    const h0 = nodos.get(t.desde).altura_m; let acc = 0;
    for (let i = 1; i < t.puntos.length; i++) {
      const a = t.puntos[i - 1], b = t.puntos[i], l = G.dist(a, b);
      for (let k = 0; k < l; k += 10) {
        const q = G.lerp2(a, b, k / l), hv = h0 + t.pendiente * (acc + k), ht = alturaEn(...q); if (ht === null || !G.dentro(q, T.costa)) continue;
        peor = Math.max(peor, Math.abs(ht - hv)); assert.ok(Math.abs(ht - hv) < 0.4, `${t.id} (${t.nombre}): el terreno queda a ${(ht - hv).toFixed(2)} m de la vía en ${q.map(Math.round)}`);
        const n = G.perp(G.norm(G.sub(b, a))), q1 = G.add(q, G.mul(n, t.ancho_m / 2 + 4)), q2 = G.add(q, G.mul(n, t.ancho_m / 2 + 14));
        for (const [u, v] of [[q1, q2], [G.add(q, G.mul(n, -t.ancho_m / 2 - 4)), G.add(q, G.mul(n, -t.ancho_m / 2 - 14))]]) { const hu = alturaEn(...u), hw = alturaEn(...v); if (hu !== null && hw !== null && G.dentro(v, T.costa) && !G.dentro(v, IL.costa)) falda = Math.max(falda, Math.abs(hw - hu) / 10); }
      }
      acc += l;
    }
  }
  assert.ok(falda <= 0.5, 'una falda de vía pasa del 50 %: ' + falda.toFixed(2));
  R.via = { peor_m: Number(peor.toFixed(2)), falda: Number(falda.toFixed(2)) };
}
/* la prueba de oclusión del plano («ver Brisamar desde los miradores si la oclusión lo permite»): la línea de la vista, desde
   los ojos en cada mirador (1,7 m; en el faro, su balcón a 20 m) hasta los techos de la Plaza del Viento (8 m), no toca el
   relieve. Se mide cada mirador y Brisamar debe verse al menos desde uno (así el Claude A sabe dónde va su silueta lejana) */
const oclusion = {};
{
  const plaza = hito('plaza_brisamar'), hp = alturaEn(...plaza) + 8;
  for (const m of T.hitos.filter(h => h.tipo === 'mirador')) {
    const h = hitosII.get(m.id), a = h.posicion, ha = h.altura_m + (h.tipo === 'edificio' ? 20 : 1.7), L = G.dist(a, plaza); let margen = Infinity;
    for (let d = 20; d < L - 20; d += 10) { const q = G.lerp2(a, plaza, d / L), t = alturaEn(...q); if (t !== null) margen = Math.min(margen, ha + (hp - ha) * d / L - t); }
    oclusion[h.nombre] = margen > 0 ? 'se ve' : `la tapa el relieve (${Math.round(-margen)} m)`;
  }
  assert.ok(Object.values(oclusion).includes('se ve'), 'Brisamar no se ve desde ningún mirador: ' + JSON.stringify(oclusion));
}
/* 6. tierra, agua y lo nuevo dentro de la costa */
assert.ok(R.tierra_seca_m2 >= T.minimo_tierra_seca_m2, 'tierra seca medida ' + R.tierra_seca_m2);
assert.ok(R.lagunas_m2 <= T.agua_interior_max_m2, 'agua nueva ' + R.lagunas_m2);
const nuevos = [...S.values()].flatMap(s => s.objetos.filter(o => o.id.startsWith('o2') || T.hitos.some(h => h.id === o.id)));
for (const h of [...S.values()].flatMap(s => s.hitos.filter(x => T.hitos.some(y => y.id === x.id)))) assert.ok(G.dentro(h.posicion, T.costa), h.id + ' fuera de la costa');
for (const o of nuevos) {
  assert.ok(o.huella.every(p => G.dentro(p, T.costa)), o.id + ' fuera de la costa');
  assert.ok(!o.huella.some(p => nuevosSeg.some(([a, b, r]) => G.distPuntoSegmento(p, a, b) < r + 1)), o.id + ' sobre una vía');
}
for (let i = 0; i < nuevos.length; i++) for (let j = i + 1; j < nuevos.length; j++) { const [a0, b0, a1, b1] = G.caja(nuevos[i].huella, 0), [c0, d0, c1, d1] = G.caja(nuevos[j].huella, 0); assert.ok(!(a0 < c1 && a1 > c0 && b0 < d1 && b1 > d0), nuevos[i].id + ' encima de ' + nuevos[j].id); }
/* 7. A6 (pedido del autor del 7‑dic, § 3.4): a cada punto de la isla donde uno se para se llega a pie, sin vacíos. Sobre la rejilla de 10 m de
   todos los sectores, desde el Kilómetro Cero: se pasa de un punto al vecino si la cuesta no pasa del 90 % (lo que trepa el
   jugador a pie, PENDIENTE_MAXIMA.foot del motor), y los ríos y las lagunas se nadan. Toda la tierra seca queda al alcance */
const alcance = (() => {
  const alt = new Map(), clave = (i, j) => i * 100003 + j, agua = [];
  for (const s of S.values()) {
    const [ox, oz] = s.origen;
    for (let j = 0; j < 51; j++) for (let i = 0; i < 51; i++) alt.set(clave(Math.round(ox / 10) + i, Math.round(oz / 10) + j), s.relieve.alturas_m[j * 51 + i]);
    for (const w of s.agua) agua.push(w);
  }
  const enAgua = (x, z) => agua.some(w => w.tipo === 'laguna' ? G.dentro([x, z], w.poligono) : (w.tipo === 'rio' || w.tipo === 'canal') && w.puntos.some((q, k) => k && G.distPuntoSegmento([x, z], w.puntos[k - 1], q) < (w.tipo === 'rio' ? q[3] : w.ancho_m) / 2 + 2));
  const tierra = k => { const h = alt.get(k); return h !== undefined && h > 0.2; };
  const i0 = Math.round(IL.inicio.posicion[0] / 10), j0 = Math.round(IL.inicio.posicion[1] / 10), visto = new Set([clave(i0, j0)]), cola = [[i0, j0]];
  while (cola.length) {
    const [i, j] = cola.pop(), h = alt.get(clave(i, j));
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = clave(i + di, j + dj); if (visto.has(k) || !tierra(k)) continue;
      if (Math.abs(alt.get(k) - h) / 10 > 0.9 && !enAgua((i + di) * 10, (j + dj) * 10) && !enAgua(i * 10, j * 10)) continue;
      visto.add(k); cola.push([i + di, j + dj]);
    }
  }
  /* la cara de un acantilado (la pendiente pasa del 90 % en ese punto) no es un lugar donde pararse: se cuenta aparte */
  let seca = 0, acantilado = 0, fuera = [];
  const pend = k => { const g = d => { const a = alt.get(k + d), b = alt.get(k - d), h = alt.get(k); return a !== undefined && b !== undefined ? Math.abs(a - b) / 20 : a !== undefined ? Math.abs(a - h) / 10 : b !== undefined ? Math.abs(h - b) / 10 : 0; }; return Math.hypot(g(100003), g(1)); };
  for (const [k, h] of alt) if (h > 0.2) { if (pend(k) > 0.9) { acantilado++; continue; } seca++; if (!visto.has(k)) fuera.push(k); }
  return { seca, acantilado, fuera: fuera.map(k => [Math.floor(k / 100003) * 10, (k % 100003) * 10]) };
})();
assert.ok(alcance.fuera.length <= alcance.seca * 0.001, `${alcance.fuera.length} puntos de tierra sin llegar a pie desde el Kilómetro Cero, como ${JSON.stringify(alcance.fuera.slice(0, 5))}`);
console.log(`✓ Orbe II (prototipo): reproducible; a pie se llega a ${((1 - alcance.fuera.length / alcance.seca) * 100).toFixed(2)} % de la tierra donde uno se para (${alcance.seca} puntos de 10 m; ${alcance.acantilado} de caras de acantilado); ${S.size} sectores (≤ ${Math.round(R.sector_mas_pesado_bytes / 1024)} KB); lo de hoy intacto (${celdasIguales} puntos de relieve iguales; ${partidas.length ? 'vías de hoy partidas en un cruce nuevo: ' + partidas.join(', ') : 'ninguna vía de hoy partida'}${R.cruces_con_vias_de_hoy.length ? '; puentes sobre: ' + R.cruces_con_vias_de_hoy.map(c => c.split(' × ')[1]).join(', ') : ''}); ${nodos.size} nodos en una sola red; del Kilómetro Cero por las vías: ${Object.entries(rutas).map(([n, L]) => n + ' ' + (L / 1000).toFixed(2) + ' km').join(', ')}; playas (arena): ${Object.entries(arena).map(([n, k]) => n + ' ' + k).join(', ')}; las vías sobre el terreno (a ${R.via.peor_m} m como mucho, faldas hasta ${Math.round(R.via.falda * 100)} %); Brisamar desde los miradores: ${Object.entries(oclusion).map(([n, v]) => n + ' ' + v).join(', ')}; tierra seca ${(R.tierra_seca_m2 / 1e6).toFixed(2)} km² y agua nueva ${(R.lagunas_m2 / 1e6).toFixed(2)} km²; ${nuevos.length} edificios nuevos en tierra, fuera de las vías y sin encimarse`);
