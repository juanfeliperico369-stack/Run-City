#!/usr/bin/env node
/* Pruebas del panel 2D «Supervisor» (EnCicla · Ronda 6-dic § 2.1) */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ACCIONES_SUPERVISOR,
  OFICIOS_SUPERVISOR,
  estadoDemoSupervisor,
  evaluarTurnoSupervisor,
  htmlPanelSupervisor
} from '../comun/ui/supervisor-encicla.js';

const RAIZ = path.resolve(new URL('..', import.meta.url).pathname);

console.log('1. Verificando 5 frentes A-4 encadenados y 6 acciones del contrato…');
assert.equal(OFICIOS_SUPERVISOR.length, 5, 'Supervisor debe encadenar exactamente 5 frentes de EnCicla');
const formas = OFICIOS_SUPERVISOR.map(o => o.forma);
assert.equal(new Set(formas).size, 5, 'Cada frente debe tener forma A-4 única (● ▲ ◆ ■ ★)');
for (const id of ['anfitrion', 'mecanico', 'bodega', 'monitoreo', 'balance']) {
  assert.ok(OFICIOS_SUPERVISOR.some(o => o.id === id), `Falta frente ${id}`);
}
for (const acc of ['abrir_oficio', 'abrir_siguiente_urgente', 'cerrar_turno', 'nuevo_turno', 'pausar', 'cerrar']) {
  assert.ok(ACCIONES_SUPERVISOR.includes(acc), `Falta acción ${acc}`);
}
console.log('   ✓ 5 formas A-4 (● ▲ ◆ ■ ★) y 6 acciones validadas');

console.log('2. Verificando evaluación de prioridades, urgencias y cierre de turno…');
const inicial = evaluarTurnoSupervisor(estadoDemoSupervisor());
assert.equal(inicial.urgentes, 2, 'El demo inicial debe arrancar con 2 frentes urgentes (balance y anfitrion)');
assert.equal(inicial.oficioPrioritario.id, 'balance', 'El frente más urgente debe ser balance (36 %)');
assert.equal(inicial.turnoListoParaCierre, false, 'No puede cerrarse el turno con urgentes pendientes');

const listo = evaluarTurnoSupervisor({
  frentes: {
    anfitrion: { saludPct: 92, cumplido: true },
    mecanico: { saludPct: 90, cumplido: true },
    bodega: { saludPct: 88, cumplido: true },
    monitoreo: { saludPct: 91, cumplido: true },
    balance: { saludPct: 86, cumplido: true }
  }
});
assert.equal(listo.urgentes, 0, 'Sin frentes urgentes al completar todos');
assert.equal(listo.cumplidos, 5, 'Los 5 frentes deben figurar cumplidos');
assert.equal(listo.turnoListoParaCierre, true, 'Turno listo para cierre al estabilizar todos los frentes');
console.log('   ✓ Priorización de urgencias y cierre de turno verificados');

console.log('3. Verificando sinóptico SVG, escape XSS, 0 nombres de IA y CSS táctil (>= 48 px)…');
const html = htmlPanelSupervisor({
  ...estadoDemoSupervisor(),
  jornada: 'Turno <script>alert(1)</script>',
  novedadDia: 'Evento <img src=x onerror=alert(1)>'
});
assert.ok(html.includes('<svg class="sup-svg"'), 'Debe incluir el sinóptico SVG de los 5 frentes');
assert.ok(!html.includes('<script>alert(1)</script>'), 'Debe escapar etiquetas HTML (XSS)');
assert.ok(html.includes('&lt;script&gt;'), 'Debe mantener texto escapado');
assert.ok(!/(claude|codex|gemini|antigravity|chatgpt|openai)/i.test(html), 'Cero nombres de IA en el HTML visible');

const css = fs.readFileSync(path.join(RAIZ, 'comun/ui/supervisor-encicla.css'), 'utf8');
assert.ok(css.includes('min-height: 48px'), 'Debe garantizar botones táctiles >= 48 px');
assert.ok(css.includes('@media (min-width: 720px)'), 'Debe adaptarse a horizontal 860×412');
assert.ok(!/font:\s*[^;]*\binherit\b/.test(css), 'No usar font shorthand inválido con inherit');

const vitrina = fs.readFileSync(path.join(RAIZ, 'docs/arte/vitrina-supervisor-encicla.html'), 'utf8');
assert.ok(!/https?:\/\//i.test(vitrina), 'La vitrina debe ser 100 % offline sin enlaces externos');
assert.ok(!/(claude|codex|gemini|antigravity|chatgpt|openai)/i.test(vitrina), 'Cero nombres de IA en la vitrina');
console.log('   ✓ Sinóptico SVG, XSS, 0 nombres de IA, CSS táctil y vitrina 100 % offline en verde');

console.log('OK · Panel 2D Supervisor EnCicla validado.');
