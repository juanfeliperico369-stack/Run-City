#!/usr/bin/env node
/* Pruebas honestas de los 4 simuladores puros de oficios de EnCicla 3D (Relevo 8-dic):
   - juego/src/modos/anfitrion-estacion.js  <-> comun/ui/anfitrion-encicla.js
   - juego/src/modos/taller-mecanico.js     <-> comun/ui/mecanico-encicla.js
   - juego/src/modos/bodega-repuestos.js    <-> comun/ui/bodega-encicla.js
   - juego/src/modos/supervisor-turno.js    <-> comun/ui/supervisor-encicla.js */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ANFITRION, AnfitrionEstacion } from '../juego/src/modos/anfitrion-estacion.js';
import { MECANICO, TallerMecanico } from '../juego/src/modos/taller-mecanico.js';
import { BODEGA, BodegaRepuestos } from '../juego/src/modos/bodega-repuestos.js';
import { SUPERVISOR, SupervisorTurno } from '../juego/src/modos/supervisor-turno.js';
import { TIPOS_SOLICITUD, htmlPanelAnfitrion } from '../comun/ui/anfitrion-encicla.js';
import { htmlPanelMecanico } from '../comun/ui/mecanico-encicla.js';
import { htmlPanelBodega } from '../comun/ui/bodega-encicla.js';
import { htmlPanelSupervisor } from '../comun/ui/supervisor-encicla.js';

const RAIZ = path.resolve(new URL('..', import.meta.url).pathname);
const PROHIBIDOS_IA = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor)\b/i;

function validarHtml(nombre, html) {
  assert.ok(html.length > 300, `${nombre}: HTML demasiado corto`);
  assert.ok(!/\bNaN\b|\bundefined\b/.test(html), `${nombre}: contiene NaN o undefined`);
  assert.ok(!PROHIBIDOS_IA.test(html), `${nombre}: contiene nombre de IA prohibido`);
}

console.log('1. Probando AnfitrionEstacion (juego activo, pausa, balance y jugador quieto)…');
{
  const sim = new AnfitrionEstacion({ real_s: 60, semilla: 11 });
  validarHtml('Anfitrión inicial', htmlPanelAnfitrion(sim.vista()));

  // Pausa congela el reloj
  const tAntes = sim.restante_s;
  sim.accion({ tipo: 'pausar' });
  sim.paso(0.5);
  assert.equal(sim.restante_s, tAntes, 'La pausa debe congelar el reloj en Anfitrión');
  sim.accion({ tipo: 'pausar' });

  // Estación vacía -> bloquea entregar_bici y pedir_balance la reequilibra en 5 s
  sim.bicis = 0;
  const prest = sim.vista().fila.find(u => u.tipo === 'prestamo');
  assert.equal(sim.accion({ tipo: 'entregar_bici', usuarioId: prest.id }), false, 'No debe entregar bici con estación vacía');
  assert.equal(sim.accion({ tipo: 'pedir_balance' }), true, 'Debe aceptar pedir_balance');
  for (let i = 0; i < 12; i++) sim.paso(0.5);
  assert.equal(sim.bicis, Math.round(ANFITRION.capacidad / 2), 'El camión de balance debe dejar la estación al 50 %');

  // Jugar activamente el resto del turno
  while (!sim.terminado) {
    const v = sim.vista();
    const u = [...v.fila].sort((a, b) => a.pacienciaPct - b.pacienciaPct)[0];
    if (u) {
      const meta = TIPOS_SOLICITUD[u.tipo];
      if (!sim.accion({ tipo: meta.accion, usuarioId: u.id }) && (v.bicis === 0 || v.bicis === v.capacidad)) {
        sim.accion({ tipo: 'pedir_balance' });
      }
    }
    sim.paso(0.5);
  }
  const res = sim.resumen();
  assert.equal(res.cumplio, true, `Anfitrión activo debe cumplir la meta (${JSON.stringify(res)})`);
  assert.ok(res.hojas >= 100, `Debe premiar Hojas (${res.hojas})`);
  validarHtml('Anfitrión cierre', htmlPanelAnfitrion(sim.vista()));

  // Jugador quieto pierde usuarios y no cumple
  const quieto = new AnfitrionEstacion({ real_s: 40, semilla: 11 });
  while (!quieto.terminado) quieto.paso(0.5);
  assert.equal(quieto.resumen().cumplio, false, 'Jugador quieto en Anfitrión no debe cumplir');
  assert.ok(quieto.perdidos > 0, 'Jugador quieto debe perder usuarios por paciencia');
  console.log(`   ✓ Anfitrión activo: ${res.atendidos} atendidos, ${res.satisfaccion}% servicio, +${res.hojas} ❦`);
}

console.log('2. Probando TallerMecanico (herramienta errónea, reparación completa y Sin prisa)…');
{
  const sim = new TallerMecanico({ real_s: 60, factorPlazo: 2, semilla: 22 });
  assert.equal(sim.duracion_s, 120, 'factorPlazo=2 (Sin prisa) debe duplicar el turno');
  validarHtml('Mecánico inicial', htmlPanelMecanico(sim.vista()));

  // Herramienta equivocada registra error sin romper
  const mala = sim.vista().piezas.find(p => p.estado !== 'ok');
  const herrMala = mala.herramientaIdeal === 'parche' ? 'llave' : 'parche';
  sim.accion({ tipo: 'seleccionar_herramienta', herramientaId: herrMala });
  sim.accion({ tipo: 'aplicar_en_pieza', piezaId: mala.id, herramientaId: herrMala });
  assert.equal(sim.errores, 1, 'Herramienta incorrecta debe contabilizar error');
  assert.equal(sim.biciLista(), false, 'La bici no debe quedar lista con herramienta equivocada');

  // Reparar 3 bicicletas completas
  for (let b = 0; b < MECANICO.metaBicis; b++) {
    for (const p of sim.vista().piezas) {
      if (p.estado !== 'ok') {
        sim.accion({ tipo: 'seleccionar_herramienta', herramientaId: p.herramientaIdeal });
        assert.equal(sim.accion({ tipo: 'aplicar_en_pieza', piezaId: p.id, herramientaId: p.herramientaIdeal }), true);
      }
    }
    assert.equal(sim.biciLista(), true, 'Todas las piezas deben quedar en ok');
    assert.equal(sim.accion({ tipo: 'siguiente_bici' }), true, 'Debe entregar la bici lista');
    sim.paso(0.5);
  }
  const res = sim.resumen();
  assert.equal(res.cumplio, true, `Mecánico debe cumplir con ${MECANICO.metaBicis} bicis`);
  assert.ok(res.hojas > 100, `Debe otorgar Hojas por piezas y entregas (${res.hojas})`);
  validarHtml('Mecánico tras entregas', htmlPanelMecanico(sim.vista()));
  console.log(`   ✓ Mecánico activo: ${res.bicisEntregadas} bicis entregadas, ${res.reparaciones} reparaciones, +${res.hojas} ❦`);
}

console.log('3. Probando BodegaRepuestos (clasificación, descarte de dañadas, combos y errores)…');
{
  const sim = new BodegaRepuestos({ real_s: 60, semilla: 33 });
  validarHtml('Bodega inicial', htmlPanelBodega(sim.vista()));

  // Clasificar correctamente 15 piezas seguidas (incluyendo descartes de dañadas)
  for (let i = 0; i < 15; i++) {
    const p = sim.vista().piezaActual;
    if (p.danado) {
      assert.equal(sim.accion({ tipo: 'descartar_pieza', piezaId: p.id }), true);
    } else {
      assert.equal(sim.accion({ tipo: 'clasificar_en_caja', cajaId: p.categoria, piezaId: p.id }), true);
    }
    sim.paso(0.5);
  }
  assert.equal(sim.comboActual(), 4, 'Con racha >= 9 el combo debe alcanzar ×4');
  const res = sim.resumen();
  assert.equal(res.cumplio, true, `Bodega debe cumplir con 15 aciertos al 100 % (${JSON.stringify(res)})`);
  assert.ok(res.descartesAcertados >= 1, 'Debe haber al menos un descarte de pieza dañada en la secuencia');
  validarHtml('Bodega tras 15 piezas', htmlPanelBodega(sim.vista()));

  // Error rompe la racha
  const mal = new BodegaRepuestos({ real_s: 60, semilla: 33 });
  const p0 = mal.vista().piezaActual;
  const cajaMala = p0.categoria === 'rodaje' ? 'frenos' : 'rodaje';
  mal.accion({ tipo: 'clasificar_en_caja', cajaId: cajaMala, piezaId: p0.id });
  assert.equal(mal.racha, 0, 'Equivocarse debe reiniciar la racha');
  assert.equal(mal.precisionPct(), 0, 'Un error sobre 1 pieza da 0 % de precisión');
  console.log(`   ✓ Bodega activa: ${res.aciertos}/${res.total} (${res.precision}%), ${res.descartesAcertados} descartes, +${res.hojas} ❦`);
}

console.log('4. Probando SupervisorTurno (encadenado real, novedad del día y cierre de turno)…');
{
  const novedades = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/encicla/novedades.json'), 'utf8')).novedades;
  const lluvia = novedades.find(n => n.id === 'lluvia');
  const sim = new SupervisorTurno({ novedad: lluvia, real_s: 90, semilla: 44 });
  validarHtml('Supervisor inicial', htmlPanelSupervisor(sim.vista()));
  assert.ok(sim.vista().novedadDia.includes(lluvia.nombre), 'Debe reflejar la Novedad del día de novedades.json');

  // Modo encadenado (resolverDirecto: false -> Claude B abre el sub-panel y al volver llama registrarResultadoOficio)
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

console.log('OK · Los 4 simuladores puros de oficios de EnCicla 3D pasan todas las pruebas.');
