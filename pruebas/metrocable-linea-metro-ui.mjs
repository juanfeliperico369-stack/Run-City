#!/usr/bin/env node
/* Pruebas del panel 2D «Metrocable · Arma la línea» (El Metro · Ronda 6-dic § 2.2) */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ACCIONES_METROCABLE,
  CORREDORES_METROCABLE,
  ESTRUCTURAS_CABLE,
  estadoDemoMetrocable,
  evaluarLineaMetrocable,
  htmlPanelMetrocable
} from '../comun/ui/metrocable-linea-metro.js';

const RAIZ = path.resolve(new URL('..', import.meta.url).pathname);

console.log('1. Verificando 4 estructuras A-4, 3 corredores del valle y 7 acciones…');
const formas = Object.values(ESTRUCTURAS_CABLE).map(s => s.forma);
assert.equal(formas.length, 4, 'Deben existir exactamente 4 estructuras/opciones');
assert.equal(new Set(formas).size, 4, 'Cada estructura debe tener forma A-4 única (▲ ◆ ● ■)');
assert.equal(CORREDORES_METROCABLE.length, 3, 'Deben existir 3 corredores de ladera');
for (const acc of ['seleccionar_tramo', 'colocar_estructura', 'ajustar_cabinas', 'probar_linea', 'siguiente_corredor', 'pausar', 'cerrar']) {
  assert.ok(ACCIONES_METROCABLE.includes(acc), `Falta acción ${acc}`);
}
console.log('   ✓ 4 formas A-4 (▲ ◆ ● ■), 3 corredores y 7 acciones validadas');

console.log('2. Verificando física/evaluación honesta de vanos, presupuesto y capacidad…');
// Sin pilonas intermedias -> vano largo o roce, jamás lista para prueba
const vacio = evaluarLineaMetrocable({ ...estadoDemoMetrocable(0), tramos: [null, null, null, null] });
assert.equal(vacio.listaParaPrueba, false, 'Una línea sin pilonas intermedias no puede aprobarse');
assert.ok(vacio.tieneRoce || vacio.tieneVanoLargo, 'Debe reportar roce o vano demasiado largo');

// Línea bien armada en todos los corredores -> aprobable dentro de presupuesto
for (let i = 0; i < CORREDORES_METROCABLE.length; i++) {
  const base = estadoDemoMetrocable(i);
  const armado = evaluarLineaMetrocable({
    ...base,
    tramos: ['pilona_media', 'pilona_alta', 'pilona_media', 'pilona_media'],
    cabinas: 14
  });
  assert.equal(armado.tieneRoce, false, `Corredor ${base.corredor} no debe rozar con 4 pilonas`);
  assert.equal(armado.tieneVanoLargo, false, `Corredor ${base.corredor} no debe tener vano largo con 4 pilonas`);
  assert.equal(armado.sobrePresupuesto, false, `Corredor ${base.corredor} debe caber en presupuesto (${armado.costo}/${armado.presupuesto})`);
  assert.equal(armado.listaParaPrueba, true, `Corredor ${base.corredor} debe poder quedar listo para prueba inaugural`);
}

// Presupuesto excedido -> bloquea prueba
const caro = evaluarLineaMetrocable({
  ...estadoDemoMetrocable(0),
  tramos: ['estacion_intermedia', 'estacion_intermedia', 'estacion_intermedia', 'estacion_intermedia'],
  cabinas: 10
});
assert.equal(caro.sobrePresupuesto, true, '4 estaciones intermedias deben superar el presupuesto');
assert.equal(caro.listaParaPrueba, false, 'No puede aprobarse si excede el presupuesto');
console.log('   ✓ Evaluación de despeje, vanos, presupuesto y capacidad verificada en los 3 corredores');

console.log('3. Verificando render SVG, escape XSS, 0 nombres de IA y CSS táctil (>= 48 px)…');
const html = htmlPanelMetrocable({
  ...estadoDemoMetrocable(0),
  corredor: 'Ladera <script>alert(1)</script>',
  mensajeRosalba: 'Prueba segura con "comillas" y <etiquetas>'
});
assert.ok(html.includes('<svg class="mc-svg"'), 'Debe incluir el perfil topográfico SVG');
assert.ok(!html.includes('<script>alert(1)</script>'), 'Debe escapar etiquetas HTML (XSS)');
assert.ok(html.includes('&lt;script&gt;'), 'Debe mantener texto escapado');
assert.ok(!/(claude|codex|gemini|antigravity|chatgpt|openai)/i.test(html), 'Cero nombres de IA en el HTML visible');

const css = fs.readFileSync(path.join(RAIZ, 'comun/ui/metrocable-linea-metro.css'), 'utf8');
assert.ok(css.includes('min-height: 48px'), 'Debe garantizar botones táctiles >= 48 px');
assert.ok(css.includes('@media (min-width: 720px)'), 'Debe adaptarse a vista horizontal 860×412');
assert.ok(!/font:\s*[^;]*\binherit\b/.test(css), 'No usar font shorthand inválido con inherit');

const vitrina = fs.readFileSync(path.join(RAIZ, 'docs/arte/vitrina-metrocable-linea-metro.html'), 'utf8');
assert.ok(!/https?:\/\//i.test(vitrina), 'La vitrina debe ser 100 % offline sin enlaces externos');
assert.ok(!/(claude|codex|gemini|antigravity|chatgpt|openai)/i.test(vitrina), 'Cero nombres de IA en la vitrina');
console.log('   ✓ SVG, XSS, 0 nombres de IA, CSS táctil y vitrina 100 % offline en verde');

console.log('OK · Panel 2D Metrocable Arma la línea validado.');
