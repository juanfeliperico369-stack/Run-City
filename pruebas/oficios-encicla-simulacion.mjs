#!/usr/bin/env node
/* Pruebas honestas del simulador puro del Supervisor de EnCicla 3D (Relevo 8-dic, #155):
   juego/src/modos/supervisor-turno.js <-> comun/ui/supervisor-encicla.js.
   El Anfitrión, el Mecánico y la Bodega del #155 no se unieron: ya estaban jugables (8fe2535c, con sus pruebas en
   juego/pruebas/anfitrion.mjs, taller-mecanico.mjs y bodega.mjs), y el pedido del 7-dic dice que queda uno solo. */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SUPERVISOR, SupervisorTurno } from '../juego/src/modos/supervisor-turno.js';
import { htmlPanelSupervisor } from '../comun/ui/supervisor-encicla.js';

const RAIZ = path.resolve(new URL('..', import.meta.url).pathname);
const PROHIBIDOS_IA = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor)\b/i;

function validarHtml(nombre, html) {
  assert.ok(html.length > 300, `${nombre}: HTML demasiado corto`);
  assert.ok(!/\bNaN\b|\bundefined\b/.test(html), `${nombre}: contiene NaN o undefined`);
  assert.ok(!PROHIBIDOS_IA.test(html), `${nombre}: contiene nombre de IA prohibido`);
}

console.log('Probando SupervisorTurno (encadenado real, novedad del día y cierre de turno)…');
{
  const novedades = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/encicla/novedades.json'), 'utf8')).novedades;
  const lluvia = novedades.find(n => n.id === 'lluvia');
  const sim = new SupervisorTurno({ novedad: lluvia, real_s: 90, semilla: 44 });
  validarHtml('Supervisor inicial', htmlPanelSupervisor(sim.vista()));
  assert.ok(sim.vista().novedadDia.includes(lluvia.nombre), 'Debe reflejar la Novedad del día de novedades.json');

  // Modo encadenado (resolverDirecto: false: el juego abre el sub-panel y al volver llama registrarResultadoOficio)
  assert.equal(sim.accion({ tipo: 'abrir_siguiente_urgente' }, { resolverDirecto: false }), true);
  assert.equal(sim.oficioActivo, 'balance', 'Debe priorizar balance (el más bajo)');
  assert.equal(sim.registrarResultadoOficio('balance', 94), true);
  assert.equal(sim.oficioActivo, null);

  // Resolver los demás frentes pendientes y cerrar turno
  for (let i = 0; i < 4; i++) {
    sim.paso(0.5);
    sim.accion({ tipo: 'abrir_siguiente_urgente' });
  }
  assert.equal(sim.accion({ tipo: 'cerrar_turno' }), true, 'Debe permitir cerrar el turno al estabilizar todos los frentes');
  const res = sim.resumen();
  assert.equal(res.cumplio, true, `Supervisor debe cumplir al cerrar turno (${JSON.stringify(res)})`);
  assert.equal(res.turnosCompletados, 1);
  assert.ok(res.hojas >= SUPERVISOR.bonoCierreTurno + SUPERVISOR.bonoOficio * 3);
  validarHtml('Supervisor turno cerrado', htmlPanelSupervisor(sim.vista()));

  // Iniciar siguiente turno
  assert.equal(sim.accion({ tipo: 'nuevo_turno' }), true, 'Debe iniciar la siguiente jornada');
  assert.equal(sim.turnoCerrado, false);
  console.log(`   ✓ Supervisor activo: servicio ${res.indiceServicio}%, ${res.oficiosAtendidos} frentes atendidos, +${res.hojas} ❦`);
}

console.log('OK · El simulador puro del Supervisor de EnCicla 3D pasa sus pruebas.');
