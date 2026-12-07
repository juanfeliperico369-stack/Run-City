#!/usr/bin/env node
/* Run City · EnCicla · Prueba honesta del panel 2D de Sala de Control («Monitoreo», Ronda 6-dic § 2.1):
   - Valida comun/ui/monitoreo-encicla.js (5 estados A-4 con forma distinta, escape XSS, filtros, deshabilitado sin recursos,
     contrato de acciones para conectar lógica).
   - Valida comun/ui/monitoreo-encicla.css (botones >= 44 px, diseño responsive 412×860 y 860×412, sin recursos externos).
   - Valida docs/arte/vitrina-monitoreo-encicla.html (offline, lang="es-CO", cero nombres de IA). */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import {
  ESTADOS_ESTACION,
  ZONAS_MONITOREO,
  ACCIONES_MONITOREO,
  estadoDemoMonitoreo,
  htmlPanelMonitoreo
} from '../comun/ui/monitoreo-encicla.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = rel => fs.readFileSync(path.join(RAIZ, rel), 'utf8');
const PROHIBIDOS_IA = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor)\b/i;

console.log('1. Verificando estados A-4 (forma distinta por estado) y contrato de acciones…');
const formas = new Set();
for (const [clave, meta] of Object.entries(ESTADOS_ESTACION)) {
  assert.equal(meta.id, clave, `Estado ${clave} con id inconsistente`);
  assert.ok(meta.forma && meta.etiqueta, `Estado ${clave} sin forma o etiqueta`);
  assert.ok(!formas.has(meta.forma), `Forma duplicada A-4 en estado ${clave}: ${meta.forma}`);
  formas.add(meta.forma);
  if (meta.accion) {
    assert.ok(ACCIONES_MONITOREO.includes(meta.accion), `Acción no declarada en ACCIONES_MONITOREO: ${meta.accion}`);
  }
}
assert.equal(formas.size, 5, 'Deben existir exactamente 5 formas distintas (ok, llena, vacia, falla, cerrada)');
assert.ok(ZONAS_MONITOREO.length >= 4, 'Deben existir al menos 4 zonas de filtro');
console.log(`   ✓ 5 estados A-4 con formas únicas (${[...formas].join(' ')}) y ${ACCIONES_MONITOREO.length} acciones`);

console.log('2. Verificando render HTML puro, filtros, escape XSS y control sin recursos…');
const demo = estadoDemoMonitoreo();
const html = htmlPanelMonitoreo(demo);
assert.ok(html.includes('Sala de control · Monitoreo'), 'Falta título del panel');
assert.ok(html.includes('aria-live="polite"'), 'Falta región viva aria-live para mensajes de Gómez');
assert.ok(html.includes('role="tablist"'), 'Falta tablist accesible para filtros de zona');
for (const meta of Object.values(ESTADOS_ESTACION)) {
  assert.ok(html.includes(meta.forma) && html.includes(meta.etiqueta), `Falta estado ${meta.etiqueta} en demo`);
}
assert.ok(!PROHIBIDOS_IA.test(html), 'El HTML visible del panel contiene un nombre de IA');

/* Filtrado por zona */
const soloCentro = htmlPanelMonitoreo({ ...demo, zonaActiva: 'centro' });
assert.ok(soloCentro.includes('Parque Berrío') && soloCentro.includes('Parques del Río'), 'Filtro centro debe mostrar sus estaciones');
assert.ok(!soloCentro.includes('Ciudad Universitaria'), 'Filtro centro no debe incluir estaciones de norte');

/* Sin camiones ni técnicos disponibles -> botones de balance y técnico deshabilitados */
const sinRecursos = htmlPanelMonitoreo({ ...demo, camionesLibres: 0, tecnicosLibres: 0 });
assert.ok(sinRecursos.includes('data-accion="despachar_balance" data-estacion="parque-berrio" disabled'), 'Sin camiones, balance debe estar disabled');
assert.ok(sinRecursos.includes('data-accion="enviar_tecnico" data-estacion="estadio" disabled'), 'Sin técnicos, técnico debe estar disabled');

/* Escape XSS */
const xss = htmlPanelMonitoreo({ ...demo, novedad: '<script>alert(1)</script>' });
assert.ok(!xss.includes('<script>alert(1)</script>'), 'Falta escape HTML en novedad');
console.log('   ✓ HTML puro, filtros, control de recursos, escape XSS y 0 nombres de IA en verde');

console.log('3. Verificando CSS accesible (>= 48 px, responsive) y vitrina offline…');
const css = leer('comun/ui/monitoreo-encicla.css');
assert.ok(/\.mon-btn-ico[\s\S]*?min-width:\s*48px[\s\S]*?min-height:\s*48px/.test(css), 'Botones de icono deben medir >= 48 px');
assert.ok(/\.mon-tab[\s\S]*?min-height:\s*48px/.test(css), 'Pestañas de filtro deben medir >= 48 px');
assert.ok(/\.mon-btn\s*\{[\s\S]*?min-height:\s*48px/.test(css), 'Botones de acción deben medir >= 48 px');
assert.ok(/@media\s*\(min-width:\s*720px\)/.test(css), 'Falta diseño horizontal para 860×412');
assert.ok(!/https?:\/\//i.test(css), 'El CSS no debe depender de recursos externos');

const vitrina = leer('docs/arte/vitrina-monitoreo-encicla.html');
assert.ok(/<html\s+lang="es-CO">/.test(vitrina), 'Vitrina sin lang="es-CO"');
assert.ok(!/https?:\/\//i.test(vitrina), 'Vitrina debe ser 100 % offline');
assert.ok(!PROHIBIDOS_IA.test(vitrina), 'Vitrina no debe mostrar nombres de IA');
console.log('   ✓ CSS táctil (>= 48 px), responsive horizontal y vitrina 100 % offline válidos');
console.log('OK · Panel 2D Monitoreo EnCicla validado.');
