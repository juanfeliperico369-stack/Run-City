#!/usr/bin/env node
/* Run City · prueba honesta (sin navegador) de la Agenda viva de los 8 Mentores de Orbe y logro #26:
   1. Catálogos agenda-mentores-orbe.json y mentores.json íntegros (4 eventos, 8 mentores, 0 marcas/IA).
   2. Horarios normales (6–11, 10–16, 14–19) y cruce de medianoche (19–5) + resumenAgenda().
   3. Montaje 3D de los 8 mentores en escena, guía con flecha 3D (sin teletransporte) y limpieza al llegar.
   4. Actividades jugables reales: reparto (3 puntos), saltos (4 saltos reales + aro) y vencimiento por reloj.
   5. Al completar los 8 mentores se dispara alLogroCompleto y se desbloquea el logro #26 mentores-orbe-agenda (★ +2). */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import * as THREE from '../../comun/three.js';
import { AgendaMentores, enHorario, eventoActual, resumenAgenda } from '../src/agenda-mentores.js';
import { logroDesbloqueado, resumenLogros } from '../src/logros.js';
import * as G from '../src/guardado.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const leer = rel => JSON.parse(fs.readFileSync(path.join(RAIZ, rel), 'utf8'));

const agenda = leer('contenido/run-city/agenda-mentores-orbe.json');
const mentores = leer('contenido/run-city/mentores.json');
const logrosCat = leer('contenido/run-city/logros-estrellas.json');

/* 1. Catálogos limpios y completos */
{
  const PROHIBIDOS = [/\bencicla\b/i, /\bmetro de medell[ií]n\b/i, /\bcoltejer\b/i, /\bbancolombia\b/i, /\bclaude\b/i, /\bgemini\b/i, /\bcodex\b/i, /\bantigravity\b/i, /\bopenai\b/i, /\banthropic\b/i, /\bchatgpt\b/i];
  const txt = JSON.stringify(agenda);
  for (const rx of PROHIBIDOS) assert.ok(!rx.test(txt), `texto prohibido en agenda-mentores-orbe.json: ${rx}`);
  assert.equal(agenda.eventos_horarios_orbe.length, 4, '4 eventos horarios');
  assert.equal(agenda.actividades_mentores.length, 8, '8 actividades de mentores');
  const idsM = new Set(mentores.mentores.map(m => m.id));
  for (const a of agenda.actividades_mentores) assert.ok(idsM.has(a.mentor_id), `mentor existente: ${a.mentor_id}`);
}

/* 2. Horarios y eventos del día de 24 minutos (incluido cruce de medianoche 19–5) */
{
  assert.equal(enHorario(7.5, { inicio_h: 6, fin_h: 11 }), true);
  assert.equal(enHorario(12, { inicio_h: 6, fin_h: 11 }), false);
  assert.equal(enHorario(22.5, { inicio_h: 19, fin_h: 5 }), true);
  assert.equal(enHorario(2.0, { inicio_h: 19, fin_h: 5 }), true);
  assert.equal(enHorario(12.0, { inicio_h: 19, fin_h: 5 }), false);
  assert.equal(eventoActual(agenda, 7.5).id, 'manana_pulso');
  assert.equal(eventoActual(agenda, 12).id, 'feria_del_libro');
  assert.equal(eventoActual(agenda, 16.5).id, 'mercado_de_pulgas');
  assert.equal(eventoActual(agenda, 23).id, 'edicion_nocturna');
  assert.equal(eventoActual(agenda, 3).id, 'edicion_nocturna');
}

/* 3–5. Montaje 3D, guía, actividades reales y desbloqueo del logro #26 */
{
  const escena = new THREE.Scene();
  const posMapa = new Map([
    ['n0', [1325, 1129]], ['n1', [1410, 1129]], ['n2', [1495, 1180]], ['n3', [1580, 1129]],
    ['n4', [750, 750]], ['n5', [840, 750]]
  ]);
  const mundo = { grafoVial: () => ({ pos: posMapa, ady: new Map() }), superficie: () => ({ h: 10 }), agua: () => false };
  const avisos = [], dialogos = [], misionesHud = [];
  const hud = { avisar: t => avisos.push(t), hablar: l => dialogos.push(l), mision: m => misionesHud.push(m) };
  const sonido = { tocar: () => {} };
  const guardado = G.cargar({ getItem: () => null });
  let logroCompletoDisparado = 0;

  const am = new AgendaMentores({
    escena, mundo, hud, sonido, guardado, agenda, mentores,
    alLogroCompleto: () => { logroCompletoDisparado++; guardado.logros.push('mentores-orbe-agenda'); guardado.estrellas += 2; }
  });

  /* Montaje y visibilidad de los 8 mentores 3D */
  am.pasoPasivo(0.05, { x: 1350, y: 10, z: 1085 }, 12, false);
  assert.equal(am.estado(12).mentoresVisibles, 8, 'los 8 mentores 3D visibles en Orbe');
  for (const a of agenda.actividades_mentores) {
    assert.ok(escena.getObjectByName('mentor-orbe:' + a.mentor_id), `malla 3D de ${a.mentor_id}`);
  }

  /* Guía con flecha 3D (sin teletransporte) y limpieza al llegar cerca */
  assert.equal(am.guiarHacia('act_correo_feria'), true);
  assert.equal(am.estado(12).guiando, 'act_correo_feria');
  assert.ok(escena.getObjectByName('agenda-flecha'), 'flecha guía 3D activa');
  am.pasoPasivo(0.05, { x: 1326, y: 10, z: 1128 }, 12, false);
  assert.equal(am.estado(12).guiando, null, 'guía se limpia al acercarse al mentor');
  assert.equal(escena.getObjectByName('agenda-flecha'), undefined);

  /* Detección de mentor cercano */
  assert.equal(am.mentorCerca({ x: 1326, z: 1128 })?.act.mentor_id, 'correo');
  assert.equal(am.mentorCerca({ x: 1350, z: 1085 }), null, 'no interfiere con el spawn del Kilómetro Cero');

  /* Actividad 1: reparto de Doña Correo (3 puntos reales) */
  assert.equal(am.iniciar('act_correo_feria', 12), true);
  assert.equal(am.estado(12).activa, true);
  assert.ok(escena.getObjectByName('agenda-aro'), 'aro 3D presente');
  let res = null;
  for (const pt of am.activa.puntos.slice()) {
    res = am.cuadro(0.05, { x: pt[0], y: 10, z: pt[1], enSuelo: true }, 12);
  }
  assert.equal(res?.resultado, 'completada');
  assert.equal(guardado.paginas, 55, '+55 páginas de Doña Correo');
  assert.equal(guardado.estrellas, 1, '★ +1 por primera vez');
  assert.equal(guardado.mentoresHechos.length, 1);
  assert.equal(escena.getObjectByName('agenda-aro'), undefined, 'aro limpiado tras completar');

  /* Rejugar la misma actividad da páginas pero NO duplica estrella ni mentoresHechos */
  am.iniciar('act_correo_feria', 12);
  for (const pt of am.activa.puntos.slice()) am.cuadro(0.05, { x: pt[0], y: 10, z: pt[1], enSuelo: true }, 12);
  assert.equal(guardado.paginas, 110);
  assert.equal(guardado.estrellas, 1, 'sin duplicar estrella de primera vez');
  assert.equal(guardado.mentoresHechos.length, 1);

  /* Actividad 2: saltos de Kiko Parkour (exige 4 saltos reales antes de aceptar el aro) */
  am.iniciar('act_kiko_andamios', 16);
  const metaKiko = am.activa.puntos[0];
  assert.equal(am.cuadro(0.05, { x: metaKiko[0], y: 10, z: metaKiko[1], enSuelo: true }, 16), null, 'sin los 4 saltos no completa');
  for (let s = 0; s < 4; s++) {
    am.cuadro(0.05, { x: 760, y: 11, z: 750, enSuelo: false }, 16);
    am.cuadro(0.05, { x: 762, y: 10, z: 750, enSuelo: true }, 16);
  }
  assert.equal(am.estado(16).saltos, 4, '4 saltos limpios contados');
  const resKiko = am.cuadro(0.05, { x: metaKiko[0], y: 10, z: metaKiko[1], enSuelo: true }, 16);
  assert.equal(resKiko?.resultado, 'completada');
  assert.equal(guardado.mentoresHechos.length, 2);

  /* Vencimiento por tiempo limpia mallas y lanza reintento */
  am.iniciar('act_gus_hemeroteca', 12);
  const resTiempo = am.cuadro(999, { x: 1315, y: 10, z: 1102, enSuelo: true }, 12);
  assert.equal(resTiempo?.resultado, 'tiempo');
  assert.equal(am.estado(12).activa, false);
  assert.equal(escena.getObjectByName('agenda-aro'), undefined);

  /* Completar las 6 actividades restantes desbloquea el logro #26 mentores-orbe-agenda (★ +2) */
  const faltan = agenda.actividades_mentores.filter(a => !guardado.mentoresHechos.includes(a.actividad_id));
  assert.equal(faltan.length, 6);
  for (const a of faltan) {
    am.iniciar(a.actividad_id, 12);
    if (am.activa.saltosMeta > 0) {
      for (let s = 0; s < am.activa.saltosMeta; s++) {
        am.cuadro(0.05, { x: 0, y: 11, z: 0, enSuelo: false }, 12);
        am.cuadro(0.05, { x: 0, y: 10, z: 0, enSuelo: true }, 12);
      }
    }
    for (const pt of am.activa.puntos.slice()) am.cuadro(0.05, { x: pt[0], y: 10, z: pt[1], enSuelo: true }, 12);
  }
  assert.equal(guardado.mentoresHechos.length, 8, '8 de 8 mentores completados');
  assert.equal(logroCompletoDisparado, 1, 'logro #26 mentores-orbe-agenda disparado al completar los 8');
  const def26 = logrosCat.logros.find(l => l.id === 'mentores-orbe-agenda');
  assert.equal(logroDesbloqueado(def26, guardado), true, 'logroDesbloqueado confirma #26');
  const resLogros = resumenLogros(logrosCat, guardado);
  assert.equal(resLogros.items.find(i => i.id === 'mentores-orbe-agenda')?.hecho, true);
  const resAg = resumenAgenda(agenda, mentores, guardado, 12);
  assert.equal(resAg.completadas, 8);
  assert.equal(resAg.total, 8);
}

console.log('✓ Agenda viva de los 8 Mentores de Orbe y logro #26 en verde');
