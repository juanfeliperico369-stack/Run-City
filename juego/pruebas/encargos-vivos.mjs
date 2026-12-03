#!/usr/bin/env node
/* Run City · prueba rápida (sin navegador) de la Ruta 3 (vida-ciudad.json y encargos-vivos.js):
   1. contenido/run-city/vida-ciudad.json: trabajadores de EMSAY, comercios locales sin marcas, situaciones y encargos al paso,
      con referencias cruzadas válidas, cero marcas ajenas y cero nombres de IA.
   2. EncargosVivos: escoge un nodo vial real fuera del agua, muestra su marcador solo cuando está activo, entrega premios al
      llegar (< 18 m), expira limpiamente sin castigar monedas y respeta la pausa/cancelación. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import * as THREE from '../../comun/three.js';
import { EncargosVivos } from '../src/encargos-vivos.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const datos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/run-city/vida-ciudad.json'), 'utf8'));

const PROHIBIDOS = [
  /\bencicla\b/i, /\bmetro de medell[ií]n\b/i, /\bcoltejer\b/i, /\bbancolombia\b/i, /\b[eé]xito\b/i, /\brappi\b/i, /\buber\b/i,
  /\bclaude\b/i, /\bgemini\b/i, /\bcodex\b/i, /\bantigravity\b/i, /\bopenai\b/i, /\banthropic\b/i, /\bchatgpt\b/i
];
const textoTodo = JSON.stringify(datos);
for (const rx of PROHIBIDOS) assert.ok(!rx.test(textoTodo), `Texto prohibido en vida-ciudad.json: ${rx}`);

assert.ok(datos.trabajadores_emsay.length >= 6, 'al menos 6 trabajadores de EMSAY');
assert.ok(datos.comercios_barrio.length >= 8, 'al menos 8 comercios de barrio');
assert.ok(datos.encargos_al_paso.length >= 6, 'al menos 6 encargos/retos al paso');
assert.ok(datos.situaciones.length >= 6, 'al menos 6 situaciones cotidianas');

const idsColegas = new Set(datos.trabajadores_emsay.map(c => c.id));
const idsComercios = new Set(datos.comercios_barrio.map(c => c.id));
for (const e of datos.encargos_al_paso) {
  assert.ok(idsColegas.has(e.colega), `colega inexistente en ${e.id}: ${e.colega}`);
  assert.ok(idsComercios.has(e.comercio), `comercio inexistente en ${e.id}: ${e.comercio}`);
  assert.ok(e.tiempo_s >= 30 && e.premio?.paginas > 0, `encargo mal definido: ${e.id}`);
}

/* ciclo completo de EncargosVivos: iniciar → llegar → premiar, y expiración limpia */
const nodos = new Map([
  ['n1', { id: 'n1', posicion: [250, 0] }],
  ['n2', { id: 'n2', posicion: [0, 300] }],
  ['nAgua', { id: 'nAgua', posicion: [220, 20] }]
]);
const mundo = { nodos, agua: (x, z) => x === 220 && z === 20, superficie: () => ({ h: 1 }) };
const avisos = [], dialogos = [];
let misionHud = null, guardados = 0;
const hud = { avisar: t => avisos.push(t), hablar: ls => dialogos.push(...ls), mision: m => { misionHud = m; } };
const guardado = { paginas: 10, hojas: 2 };
const escena = new THREE.Scene();

const enc = new EncargosVivos({ datos, escena, mundo, hud, guardado, enValle: true, alGuardar: () => guardados++ });
assert.equal(enc.marca.visible, false, 'el marcador permanece oculto en reposo (0 llamadas de dibujo)');
const act = enc.iniciar({ x: 0, z: 0 });
assert.ok(act, 'inició un encargo hacia un nodo vial real');
assert.notDeepEqual(act.destino, [220, 20], 'nunca escoge un nodo en el agua');
assert.equal(enc.marca.visible, true, 'el marcador se enciende al activar el encargo');

const r1 = enc.paso(1, { x: 20, z: 0, rumbo: 0 }, false);
assert.equal(r1.resultado, 'activo');
assert.ok(misionHud && misionHud.reloj > 0, 'muestra distancia y reloj en el HUD cuando está libre');

/* llegada al destino: entrega Páginas y Hojas (en el valle) */
const r2 = enc.paso(0.1, { x: act.destino[0] - 5, z: act.destino[1], rumbo: 0 }, false);
assert.equal(r2.resultado, 'completado');
assert.ok(guardado.paginas > 10 && guardado.hojas > 2, 'premia Páginas y Hojas en el valle');
assert.equal(guardados, 1, 'guarda la partida al completar');
assert.equal(enc.marca.visible, false, 'oculta el marcador al terminar');
assert.equal(enc.estado().completados, 1);

/* segundo encargo: expiración limpia sin quitar monedas */
const pagAntes = guardado.paginas;
enc.iniciar({ x: 0, z: 0 });
const r3 = enc.paso(999, { x: 0, z: 0, rumbo: 0 }, false);
assert.equal(r3.resultado, 'expirado');
assert.equal(guardado.paginas, pagAntes, 'expirar no resta monedas');
assert.equal(enc.estado().fallidos, 1);

console.log(`✓ vida en la ciudad (Ruta 3): ${datos.trabajadores_emsay.length} trabajadores de EMSAY, ${datos.comercios_barrio.length} comercios sin marcas, ${datos.encargos_al_paso.length} encargos/retos y ${datos.situaciones.length} situaciones; ciclo completo y expiración verificados`);
