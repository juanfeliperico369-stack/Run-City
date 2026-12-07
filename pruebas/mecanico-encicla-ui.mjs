#!/usr/bin/env node
/* Run City · EnCicla · Prueba honesta del minijuego 2D «Mecánico» (vista lateral · Ronda 6-dic § 2.1):
   - Valida comun/ui/mecanico-encicla.js (3 estados A-4 con forma distinta, 4 herramientas, plano SVG lateral,
     escape XSS, botón de entrega al reparar todas las piezas y contrato de acciones para Codex).
   - Valida comun/ui/mecanico-encicla.css (botones >= 48 px, diseño horizontal 860×412, sin recursos externos).
   - Valida docs/arte/vitrina-mecanico-encicla.html (offline, lang="es-CO", cero nombres de IA). */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import {
  ESTADOS_PIEZA,
  HERRAMIENTAS_TALLER,
  ACCIONES_MECANICO,
  estadoDemoMecanico,
  htmlPanelMecanico
} from '../comun/ui/mecanico-encicla.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = rel => fs.readFileSync(path.join(RAIZ, rel), 'utf8');
const PROHIBIDOS_IA = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor)\b/i;

console.log('1. Verificando estados A-4, herramientas y contrato de acciones…');
const formas = new Set(Object.values(ESTADOS_PIEZA).map(e => e.forma));
assert.equal(formas.size, 3, 'Los 3 estados de pieza (ok, averia, desgaste) deben tener formas distintas');
assert.equal(HERRAMIENTAS_TALLER.length, 4, 'Deben existir 4 herramientas de taller');
assert.equal(ACCIONES_MECANICO.length, 5, 'Deben declararse las 5 acciones de contrato');
console.log(`   ✓ 3 formas A-4 (${[...formas].join(' ')}), 4 herramientas y 5 acciones validadas`);

console.log('2. Verificando render SVG lateral, finalización, escape XSS y cero nombres de IA…');
const demo = estadoDemoMecanico();
const html = htmlPanelMecanico(demo);
assert.ok(html.includes('Taller · Mecánico'), 'Falta título del taller');
assert.ok(html.includes('<svg class="mec-svg"'), 'Falta plano lateral SVG de la bicicleta');
assert.ok(html.includes('role="radiogroup"'), 'Falta radiogroup accesible de herramientas');
assert.ok(html.includes('aria-live="polite"'), 'Falta región aria-live de Gómez');
assert.ok(html.includes('▲') && html.includes('◆') && html.includes('●'), 'Faltan formas A-4 en el render');
assert.ok(!html.includes('data-accion="siguiente_bici"'), 'No debe mostrar entrega mientras haya piezas dañadas');
assert.ok(!PROHIBIDOS_IA.test(html), 'El HTML visible no debe incluir nombres de IA');

/* Al quedar todas las piezas en ok, aparece el botón siguiente_bici */
const reparada = { ...demo, piezas: demo.piezas.map(p => ({ ...p, estado: 'ok' })) };
const htmlOk = htmlPanelMecanico(reparada);
assert.ok(htmlOk.includes('data-accion="siguiente_bici"'), 'Debe mostrar el botón de entrega al reparar todas las piezas');

/* Escape XSS */
const xss = htmlPanelMecanico({ ...demo, biciCodigo: '<script>x()</script>' });
assert.ok(!xss.includes('<script>x()</script>'), 'Falta escape HTML en biciCodigo');
console.log('   ✓ Plano lateral SVG, entrega al completar, escape XSS y 0 nombres de IA en verde');

console.log('3. Verificando CSS táctil (>= 48 px, responsive) y vitrina offline…');
const css = leer('comun/ui/mecanico-encicla.css');
assert.ok(/\.mec-btn-ico[\s\S]*?min-width:\s*48px[\s\S]*?min-height:\s*48px/.test(css), 'Botones de icono >= 48 px');
assert.ok(/\.mec-herr\s*\{[\s\S]*?min-height:\s*48px/.test(css), 'Botones de herramientas >= 48 px');
assert.ok(/\.mec-btn\s*\{[\s\S]*?min-height:\s*48px/.test(css), 'Botones de piezas >= 48 px');
assert.ok(/@media\s*\(min-width:\s*720px\)/.test(css), 'Falta diseño horizontal 860×412');
assert.ok(!/https?:\/\//i.test(css), 'El CSS no debe usar recursos externos');

const vitrina = leer('docs/arte/vitrina-mecanico-encicla.html');
assert.ok(/<html\s+lang="es-CO">/.test(vitrina), 'Vitrina sin lang="es-CO"');
assert.ok(!/https?:\/\//i.test(vitrina), 'Vitrina debe ser 100 % offline');
assert.ok(!PROHIBIDOS_IA.test(vitrina), 'Vitrina sin nombres de IA');
console.log('   ✓ CSS táctil (>= 48 px), responsive horizontal y vitrina 100 % offline válidos');
console.log('OK · Panel 2D Mecánico EnCicla validado.');
