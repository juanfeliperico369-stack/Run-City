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
console.log(`✓ Orbe: reproducible y válida (${v.cuenta.tramos} tramos, ${v.cuenta.objetos} objetos), ${R.semaforos} semáforos, ${R.bifurcaciones_ciclovia} bifurcaciones, ${R.tramos_angostos} tramos angostos, ${R.puentes} puentes y ${R.edificios} edificios`);
