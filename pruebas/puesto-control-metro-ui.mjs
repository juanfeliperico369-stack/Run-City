#!/usr/bin/env node
/* Run City · El Metro · Prueba honesta del panel 2D «Puesto de Control (agujas)» (Ronda 6-dic § 2.2):
   - Valida comun/ui/puesto-control-metro.js (formas A-4 únicas para señales y agujas, 3 líneas A/B/T, escape XSS,
     contrato de acciones para conectar lógica ferroviaria).
   - Valida comun/ui/puesto-control-metro.css (botones >= 48 px, responsive 412×860 y 860×412, sin URLs externas).
   - Valida docs/arte/vitrina-puesto-control-metro.html (offline, lang="es-CO", cero nombres de IA). */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import {
  ASPECTOS_SENAL,
  POSICIONES_AGUJA,
  LINEAS_CONTROL,
  ACCIONES_PUESTO_CONTROL,
  estadoDemoPuestoControl,
  htmlPanelPuestoControl
} from '../comun/ui/puesto-control-metro.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = rel => fs.readFileSync(path.join(RAIZ, rel), 'utf8');
const PROHIBIDOS_IA = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor)\b/i;

console.log('1. Verificando formas A-4 (señales y agujas), líneas A/B/T y contrato de acciones…');
const formasSenal = new Set(Object.values(ASPECTOS_SENAL).map(a => a.forma));
const formasAguja = new Set(Object.values(POSICIONES_AGUJA).map(p => p.forma));
assert.equal(formasSenal.size, 3, 'Las 3 señales (verde, ámbar, rojo) deben tener formas únicas');
assert.equal(formasAguja.size, 2, 'Las 2 posiciones de aguja (recto, desvío) deben tener formas únicas');
assert.deepEqual(LINEAS_CONTROL.map(l => l.id), ['A', 'B', 'T'], 'Deben cubrirse las líneas A, B y T');
assert.equal(ACCIONES_PUESTO_CONTROL.length, 6, 'Deben existir las 6 acciones de contrato');
console.log(`   ✓ Señales (${[...formasSenal].join(' ')}) y agujas (${[...formasAguja].join(' ')}) A-4 únicas en líneas A, B y T`);

console.log('2. Verificando render HTML, cambio de línea, escape XSS y cero nombres de IA…');
const demo = estadoDemoPuestoControl();
const htmlA = htmlPanelPuestoControl(demo);
assert.ok(htmlA.includes('Puesto de Control · Agujas'), 'Falta título del panel');
assert.ok(htmlA.includes('aria-live="polite"'), 'Falta región viva aria-live para Rosalba');
assert.ok(htmlA.includes('role="tablist"'), 'Falta tablist accesible de líneas');
assert.ok(htmlA.includes('Aguja San Antonio') && htmlA.includes('Tren A-04'), 'Línea A debe mostrar sus agujas y trenes');
assert.ok(!htmlA.includes('Cruce Miraflores'), 'Línea A no debe mezclar agujas de Tranvía T');
assert.ok(!PROHIBIDOS_IA.test(htmlA), 'El HTML visible no debe contener nombres de IA');

const htmlT = htmlPanelPuestoControl({ ...demo, lineaActiva: 'T' });
assert.ok(htmlT.includes('Cruce Miraflores') && htmlT.includes('Tren T-03'), 'Tranvía T debe mostrar sus agujas y trenes');
assert.ok(htmlT.includes('■') && htmlT.includes('Alto'), 'Debe renderizar forma ■ para señal en Alto');

const xss = htmlPanelPuestoControl({ ...demo, mensajeRosalba: '<img src=x onerror=alert(1)>' });
assert.ok(!xss.includes('<img src=x onerror=alert(1)>'), 'Falta escape HTML en mensaje de Rosalba');
console.log('   ✓ HTML puro, líneas A/B/T, escape XSS y 0 nombres de IA en verde');

console.log('3. Verificando CSS táctil (>= 48 px, responsive) y vitrina offline…');
const css = leer('comun/ui/puesto-control-metro.css');
assert.ok(/\.pc-btn-ico[\s\S]*?min-width:\s*48px[\s\S]*?min-height:\s*48px/.test(css), 'Botones de icono >= 48 px');
assert.ok(/\.pc-tab\s*\{[\s\S]*?min-height:\s*48px/.test(css), 'Pestañas de línea >= 48 px');
assert.ok(/\.pc-btn\s*\{[\s\S]*?min-height:\s*48px/.test(css), 'Botones de aguja/señal/despacho >= 48 px');
assert.ok(/@media\s*\(min-width:\s*720px\)/.test(css), 'Falta diseño horizontal 860×412');
assert.ok(!/https?:\/\//i.test(css), 'El CSS no debe depender de recursos externos');

const vitrina = leer('docs/arte/vitrina-puesto-control-metro.html');
assert.ok(/<html\s+lang="es-CO">/.test(vitrina), 'Vitrina sin lang="es-CO"');
assert.ok(!/https?:\/\//i.test(vitrina), 'Vitrina debe ser 100 % offline');
assert.ok(!PROHIBIDOS_IA.test(vitrina), 'Vitrina sin nombres de IA');
console.log('   ✓ CSS táctil (>= 48 px), responsive y vitrina 100 % offline válidos');
console.log('OK · Panel 2D Puesto de Control El Metro validado.');
