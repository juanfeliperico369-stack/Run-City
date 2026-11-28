/* Run City · prueba de Orbe diseñada (mundo/orbe/ciudad):
   - es reproducible: generar de nuevo con la misma semilla da exactamente los mismos sectores;
   - es válida con las reglas del contrato versión 1 (las del validador de Codex) y las de Run City (agua, costa, pendientes);
   - tiene la lógica de una ciudad real que pide el plan: semáforos, cebras, bifurcaciones, ramales angostos, puentes,
     miles de edificios, ninguno de más de 200 KB por sector, y los hitos y las 7 pistas del Señor Lugares. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validar } from '../../mundo/orbe/diseno/validar.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), DIR = path.join(RAIZ, 'mundo', 'orbe', 'ciudad');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'orbe-'));
try {
  const r = spawnSync(process.execPath, [path.join(RAIZ, 'mundo', 'orbe', 'diseno', 'generar.mjs'), tmp], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of fs.readdirSync(DIR)) assert.equal(fs.readFileSync(path.join(tmp, f), 'utf8'), fs.readFileSync(path.join(DIR, f), 'utf8'), f + ' no coincide con el diseño: vuelve a generar con node mundo/orbe/diseno/generar.mjs');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
const v = validar(DIR);
assert.deepEqual(v.errores, [], 'Orbe no es válida:\n' + v.errores.slice(0, 20).join('\n'));
const R = JSON.parse(fs.readFileSync(path.join(DIR, 'resumen.json'), 'utf8'));
assert.equal(R.sectores, 24, '24 sectores de 500 m (6 × 4)');
assert.ok(R.semaforos >= 25 && R.cebras >= 40 && R.prioridad >= 100, 'cruces señalizados: ' + JSON.stringify({ s: R.semaforos, c: R.cebras, p: R.prioridad }));
assert.ok(R.bifurcaciones_ciclovia >= 10, 'bifurcaciones en la ciclovía: ' + R.bifurcaciones_ciclovia);
assert.ok(R.tramos_angostos >= 10, 'tramos de ciclovía que se angostan: ' + R.tramos_angostos);
assert.ok(R.puentes >= 6, 'puentes sobre el Río Mundo: ' + R.puentes);
assert.ok(R.edificios >= 1800, 'edificios: ' + R.edificios);
assert.ok(R.km_vias > 40 && R.km_ciclovias > 12, 'kilómetros de vías y ciclovías');
assert.ok(R.pendiente_max_vial <= 0.2, 'pendiente máxima de las vías: ' + R.pendiente_max_vial);
assert.ok(R.sector_mas_pesado_bytes <= 200000, 'el sector más pesado: ' + R.sector_mas_pesado_bytes + ' bytes');
const indice = JSON.parse(fs.readFileSync(path.join(DIR, 'indice.json'), 'utf8'));
const hitos = indice.sectores.flatMap(s => JSON.parse(fs.readFileSync(path.join(DIR, s.url), 'utf8')).hitos);
for (const id of ['sede_emsay', 'kilometro_cero', 'puente_rio_mundo', 'cine_aire', 'terminal_orbe', 'pista_aeropuerto', 'faro_este']) assert.ok(hitos.some(h => h.id === id), 'falta el hito ' + id);
assert.equal(hitos.filter(h => h.tipo === 'pista_senor_lugares').length, 7, 'las 7 pistas del Señor Lugares');
assert.equal(indice.barrios.length, 20, 'los barrios con su zona de Run Scooter');
/* las pistas están donde las puso Antigravity (pistas-senor-lugares.json), ajustadas a lo caminable; la del despacho «S. L.»
   está en el tercer piso de EMSAY y en el juego se encuentra en la puerta */
const C = path.join(RAIZ, 'contenido', 'run-city'), PS = JSON.parse(fs.readFileSync(path.join(C, 'pistas-senor-lugares.json'), 'utf8')).pistas;
for (const p of PS) {
  const h = hitos.find(x => x.id === p.id); assert.ok(h, 'falta en Orbe la pista ' + p.id);
  const d = Math.hypot(h.posicion[0] - p.posicion_m[0], h.posicion[1] - p.posicion_m[1]);
  assert.ok(d <= (p.id === 'orbe_pista_06' ? 90 : 15), p.id + ' queda a ' + d.toFixed(0) + ' m de donde la puso G‑0');
}
/* cada destino del prólogo se alcanza por una vía o una ciclovía (a menos de 12 m, el radio de entrega del juego) */
const tramos = indice.sectores.flatMap(s => JSON.parse(fs.readFileSync(path.join(DIR, s.url), 'utf8')).tramos);
const distSeg = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz; const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); };
const PR = JSON.parse(fs.readFileSync(path.join(C, 'prologo.json'), 'utf8'));
const aLaVia = d => { let m = Infinity; for (const t of tramos) for (let i = 1; i < t.puntos.length; i++) m = Math.min(m, distSeg(d, t.puntos[i - 1], t.puntos[i]) - t.ancho_m / 2); return m; };
for (const [nombre, d] of PR.misiones.flatMap(m => m.pasos.filter(s => s.destino).map(s => [m.id + ' ' + s.nombre, s.destino]))) {
  const m = aLaVia(d); assert.ok(m < 12, nombre + ' queda a ' + m.toFixed(1) + ' m de la vía más cercana');
}
/* las páginas perdidas se esconden (en plazas, parques y andenes), pero nunca dentro de un edificio ni en el agua */
const dentro = (p, pol) => { let r = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const a = pol[i], b = pol[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
const sectores = indice.sectores.map(s => JSON.parse(fs.readFileSync(path.join(DIR, s.url), 'utf8')));
const objetos = sectores.flatMap(s => s.objetos), lagunas = sectores.flatMap(s => (s.agua || []).filter(a => a.poligono).map(a => a.poligono));
for (const [nombre, pos] of [['el inicio', PR.inicio.posicion], ...PR.paginas_perdidas.map(p => ['la página perdida ' + p.n, p.posicion])]) {
  const o = objetos.find(o => dentro(pos, o.huella)); assert.ok(!o, nombre + ' cae dentro de ' + (o && (o.nombre || o.id)));
  assert.ok(!lagunas.some(l => dentro(pos, l)), nombre + ' cae en el agua');
  assert.ok(aLaVia(pos) < 40, nombre + ' queda lejos de todo camino');
}
assert.deepEqual(indice.inicio.posicion, PR.inicio.posicion, 'el inicio del índice de Orbe y el del prólogo son el mismo');
console.log(`✓ Orbe: reproducible y válida (${v.cuenta.tramos} tramos, ${v.cuenta.objetos} objetos), ${R.semaforos} semáforos, ${R.bifurcaciones_ciclovia} bifurcaciones, ${R.tramos_angostos} tramos angostos, ${R.puentes} puentes y ${R.edificios} edificios`);
