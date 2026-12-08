#!/usr/bin/env node
/* Run City · EnCicla · Prueba honesta del panel 2D «Anfitrión» (Ronda 6-dic § 2.1):
   - Valida comun/ui/anfitrion-encicla.js (4 tipos de solicitud con formas A-4 únicas, panorama SVG,
     deshabilitado cuando no hay bicis o anclajes + botón de balance de rescate, escape XSS y contrato PanelOficio).
   - Valida comun/ui/anfitrion-encicla.css (botones >= 48 px, responsive 412×860 y 860×412, cero URLs externas).
   - Valida docs/arte/vitrina-anfitrion-encicla.html (offline, lang="es-CO", cero nombres de IA). */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import {
  TIPOS_SOLICITUD,
  ACCIONES_ANFITRION,
  estadoDemoAnfitrion,
  htmlPanelAnfitrion
} from '../comun/ui/anfitrion-encicla.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = rel => fs.readFileSync(path.join(RAIZ, rel), 'utf8');
const PROHIBIDOS_IA = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor)\b/i;

console.log('1. Verificando 4 tipos de solicitud A-4 y contrato de acciones…');
const formas = new Set(Object.values(TIPOS_SOLICITUD).map(t => t.forma));
assert.equal(formas.size, 4, 'Los 4 tipos de solicitud deben tener formas A-4 distintas');
assert.equal(ACCIONES_ANFITRION.length, 7, 'Deben existir las 7 acciones de contrato');
for (const t of Object.values(TIPOS_SOLICITUD)) {
  assert.ok(ACCIONES_ANFITRION.includes(t.accion), `Acción no declarada: ${t.accion}`);
}
console.log(`   ✓ 4 formas A-4 (${[...formas].join(' ')}) y 7 acciones validadas`);

console.log('2. Verificando render panorámico, estación vacía/llena (balance), escape XSS y 0 IA…');
const demo = estadoDemoAnfitrion();
const html = htmlPanelAnfitrion(demo);
assert.ok(html.includes('Anfitrión · Estación Estadio'), 'Falta título de estación');
assert.ok(html.includes('<svg class="anf-svg"'), 'Falta vista panorámica SVG de la estación');
assert.ok(html.includes('aria-live="polite"'), 'Falta región viva aria-live de Gómez');
assert.ok(!html.includes('data-accion="pedir_balance"'), 'Con anclajes equilibrados no debe pedir balance');
assert.ok(!PROHIBIDOS_IA.test(html), 'El HTML visible no debe contener nombres de IA');

/* Estación vacía: deshabilita entregar_bici y ofrece botón pedir_balance */
const htmlVacia = htmlPanelAnfitrion({ ...demo, bicis: 0 });
assert.ok(htmlVacia.includes('data-accion="entregar_bici" data-usuario="u-01" disabled'), 'Sin bicis, entregar_bici debe deshabilitarse');
assert.ok(htmlVacia.includes('data-accion="pedir_balance"'), 'Sin bicis debe ofrecer botón pedir_balance');

/* Estación llena: deshabilita recibir_bici y ofrece pedir_balance */
const htmlLlena = htmlPanelAnfitrion({ ...demo, bicis: 12, capacidad: 12 });
assert.ok(htmlLlena.includes('data-accion="recibir_bici" data-usuario="u-02" disabled'), 'Sin anclajes libres, recibir_bici debe deshabilitarse');
assert.ok(htmlLlena.includes('data-accion="pedir_balance"'), 'Estación llena debe ofrecer botón pedir_balance');

/* Escape XSS */
const xss = htmlPanelAnfitrion({ ...demo, estacion: '<script>x()</script>' });
assert.ok(!xss.includes('<script>x()</script>'), 'Falta escape HTML en estacion');
console.log('   ✓ Panorama SVG, control vacía/llena con balance, escape XSS y 0 nombres de IA en verde');

console.log('3. Verificando CSS táctil (>= 48 px, responsive) y vitrina offline…');
const css = leer('comun/ui/anfitrion-encicla.css');
assert.ok(/\.anf-btn-ico[\s\S]*?min-width:\s*48px[\s\S]*?min-height:\s*48px/.test(css), 'Botones de icono >= 48 px');
assert.ok(/\.anf-btn\s*\{[\s\S]*?min-height:\s*48px/.test(css), 'Botones de atención >= 48 px');
assert.ok(/\.anf-btn-balance[\s\S]*?min-height:\s*48px/.test(css), 'Botón de balance >= 48 px');
assert.ok(/@media\s*\(min-width:\s*720px\)/.test(css), 'Falta diseño horizontal 860×412');
assert.ok(!/https?:\/\//i.test(css), 'El CSS no debe depender de recursos externos');

const vitrina = leer('docs/arte/vitrina-anfitrion-encicla.html');
assert.ok(/<html\s+lang="es-CO">/.test(vitrina), 'Vitrina sin lang="es-CO"');
assert.ok(!/https?:\/\//i.test(vitrina), 'Vitrina debe ser 100 % offline');
assert.ok(!PROHIBIDOS_IA.test(vitrina), 'Vitrina sin nombres de IA');
console.log('   ✓ CSS táctil (>= 48 px), responsive horizontal y vitrina 100 % offline válidos');
console.log('OK · Panel 2D Anfitrión EnCicla validado.');
