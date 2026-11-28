import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const temporal = fs.mkdtempSync(path.join(os.tmpdir(), 'sectores cli '));
const entrada = path.join(temporal, 'entrada');
const ordenes = path.join(temporal, 'operaciones.json');
const salida = path.join(temporal, 'salida');
fs.mkdirSync(entrada);
const original = fs.readFileSync(path.join(raiz, 'pruebas/fixtures/sectores/ejemplo.json'));
fs.writeFileSync(path.join(entrada, 'ejemplo.json'), original);
function ejecutar(operaciones, destino = salida) {
  fs.writeFileSync(ordenes, JSON.stringify(operaciones));
  return spawnSync(process.execPath, [path.join(raiz, 'mundo/tuberia/editar-orbe.mjs'), entrada, ordenes, destino], {
    cwd: temporal, encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
  });
}
function intacto() {
  assert.deepEqual(fs.readFileSync(path.join(entrada, 'ejemplo.json')), original);
  assert.equal(fs.readdirSync(temporal).filter(n => n.startsWith('.sectores-')).length, 0);
}
try {
  let r = ejecutar([{ tipo: 'ancho', id: 'calle', ancho_m: 7 }]);
  assert.equal(r.status, 0, r.stderr);
  const editado = fs.readFileSync(path.join(salida, 'ejemplo.json'));
  assert.equal(JSON.parse(editado).tramos[0].ancho_m, 7);
  const indice = JSON.parse(fs.readFileSync(path.join(salida, 'indice.json')));
  assert.deepEqual(indice.sectores, [{ id: 'ejemplo', url: 'ejemplo.json', x: 125, z: 125, dependencias: [] }]);
  intacto();
  console.log('OK: CLI valida, edita y genera índice desde otro directorio con espacios');

  r = ejecutar([{ tipo: 'ancho', id: 'calle', ancho_m: 8 }]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /ya existe/);
  assert.deepEqual(fs.readFileSync(path.join(salida, 'ejemplo.json')), editado);
  r = ejecutar([{ tipo: 'ancho', id: 'calle', ancho_m: 8 }], entrada);
  assert.equal(r.status, 1);
  intacto();
  console.log('OK: no sobrescribe entrada ni salida existente');

  for (const ancho of [0, 100]) {
    const rechazada = path.join(temporal, `rechazada-${ancho}`);
    r = ejecutar([{ tipo: 'ancho', id: 'calle', ancho_m: ancho }], rechazada);
    assert.equal(r.status, 1);
    assert.match(r.stderr, ancho === 0 ? /ancho inválido/ : /invade/);
    assert.equal(fs.existsSync(rechazada), false);
    intacto();
  }
  console.log('OK: rechaza operación inválida y colisión geométrica sin dejar salida parcial');
} finally {
  fs.rmSync(temporal, { recursive: true, force: true });
}
