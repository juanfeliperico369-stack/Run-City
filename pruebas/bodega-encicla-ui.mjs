#!/usr/bin/env node
/* Run City · EnCicla · Prueba honesta del minijuego 2D «Bodega» (Clasificar repuestos · Ronda 6-dic § 2.1):
   - Valida comun/ui/bodega-encicla.js (4 cajas con formas A-4 únicas, SVG de repuestos, estado apto vs dañado,
     escape XSS, deshabilitado sin pieza actual y contrato compatible con PanelOficio).
   - Valida comun/ui/bodega-encicla.css (botones >= 48 px, horizontal 860×412, cero URLs externas).
   - Valida docs/arte/vitrina-bodega-encicla.html (offline, lang="es-CO", cero nombres de IA). */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import {
  CAJAS_BODEGA,
  ACCIONES_BODEGA,
  estadoDemoBodega,
  htmlPanelBodega
} from '../comun/ui/bodega-encicla.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = rel => fs.readFileSync(path.join(RAIZ, rel), 'utf8');
const PROHIBIDOS_IA = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor)\b/i;

console.log('1. Verificando 4 cajas A-4 con formas únicas y contrato de acciones…');
const formas = new Set(CAJAS_BODEGA.map(c => c.forma));
assert.equal(CAJAS_BODEGA.length, 4, 'Deben existir 4 cajas de clasificación');
assert.equal(formas.size, 4, 'Las 4 cajas deben tener formas geométricas distintas (A-4)');
assert.equal(ACCIONES_BODEGA.length, 4, 'Deben declararse las 4 acciones de contrato');
console.log(`   ✓ 4 cajas A-4 únicas (${[...formas].join(' ')}) y 4 acciones validadas`);

console.log('2. Verificando render HTML, pieza dañada, banda vacía, escape XSS y 0 nombres de IA…');
const demo = estadoDemoBodega();
const html = htmlPanelBodega(demo);
assert.ok(html.includes('Bodega · Repuestos'), 'Falta título de Bodega');
assert.ok(html.includes('<svg class="bod-svg"'), 'Falta ilustración SVG del repuesto');
assert.ok(html.includes('aria-live="polite"'), 'Falta región viva aria-live de Gómez');
assert.ok(html.includes('data-accion="descartar_pieza"'), 'Falta botón de descarte/reciclaje');
for (const c of CAJAS_BODEGA) {
  assert.ok(html.includes(c.forma) && html.includes(c.nombre), `Falta caja ${c.nombre}`);
}
assert.ok(!PROHIBIDOS_IA.test(html), 'El HTML visible no debe contener nombres de IA');

/* Pieza dañada marca ✕ Dañado */
const htmlDanada = htmlPanelBodega({ ...demo, piezaActual: { id: 'd1', nombre: 'Guaya rota', categoria: 'frenos', icono: 'freno', danado: true } });
assert.ok(htmlDanada.includes('✕ Dañado'), 'La pieza dañada debe marcarse con ✕ Dañado');

/* Banda vacía deshabilita cajas y descarte */
const htmlVacia = htmlPanelBodega({ ...demo, piezaActual: null, proximas: [] });
assert.ok(htmlVacia.includes('Banda al día') && htmlVacia.includes('data-accion="descartar_pieza" data-repuesto="" disabled'), 'Sin pieza actual debe deshabilitar botones');

/* Escape XSS */
const xss = htmlPanelBodega({ ...demo, mensajeGomez: '<script>evil()</script>' });
assert.ok(!xss.includes('<script>evil()</script>'), 'Falta escape HTML en mensaje de Gómez');
console.log('   ✓ HTML, SVG de repuestos, pieza dañada, banda vacía, escape XSS y 0 nombres de IA en verde');

console.log('3. Verificando CSS táctil (>= 48 px, responsive) y vitrina offline…');
const css = leer('comun/ui/bodega-encicla.css');
assert.ok(/\.bod-btn-ico[\s\S]*?min-width:\s*48px[\s\S]*?min-height:\s*48px/.test(css), 'Botones de icono >= 48 px');
assert.ok(/\.bod-caja\s*\{[\s\S]*?min-height:\s*76px/.test(css), 'Botones de caja >= 48 px');
assert.ok(/\.bod-descarte\s*\{[\s\S]*?min-height:\s*52px/.test(css), 'Botón de descarte >= 48 px');
assert.ok(/@media\s*\(min-width:\s*720px\)/.test(css), 'Falta diseño horizontal 860×412');
assert.ok(!/https?:\/\//i.test(css), 'El CSS no debe depender de recursos externos');

const vitrina = leer('docs/arte/vitrina-bodega-encicla.html');
assert.ok(/<html\s+lang="es-CO">/.test(vitrina), 'Vitrina sin lang="es-CO"');
assert.ok(!/https?:\/\//i.test(vitrina), 'Vitrina debe ser 100 % offline');
assert.ok(!PROHIBIDOS_IA.test(vitrina), 'Vitrina sin nombres de IA');
console.log('   ✓ CSS táctil (>= 48 px), responsive horizontal y vitrina 100 % offline válidos');
console.log('OK · Panel 2D Bodega EnCicla validado.');
