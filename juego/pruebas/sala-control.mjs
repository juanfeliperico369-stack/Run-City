#!/usr/bin/env node
/* Run City · la Sala de Control de EnCicla 3D (7‑dic, juego/src/modos/sala-control.js y oficios.js), sin navegador.
   El «Monitoreo» del EnCicla original: un día de servicio de 5:30 a 22:00 en unos 4 minutos, con 16 estaciones del valle.
   1. Las zonas: el Parque Berrío en el Centro, Bello en el Norte, Envigado en el Sur y Laureles al occidente del río.
   2. Las 16 estaciones del turno: 4 por zona, cada zona con barrio y trabajo (o universidad), las mismas con la misma semilla.
   3. Un día entero con el reloj de verdad, en pasos de 0,1 s y sin saltos:
      - sin hacer nada, el servicio queda lejos de la meta;
      - con alguien que atiende una alerta cada 5 s, la pasa;
      - la misma semilla da el mismo día.
   4. Las órdenes:
      - solo se despacha a una estación en alerta, y una estación con alguien en camino no recibe otra orden;
      - sin camiones libres no sale ninguno;
      - la pausa detiene el reloj y «Sin prisa» lo estira;
      - dejar el turno a mitad no da bono.
   5. Las cuentas del final: las hojas, el bono y el porcentaje de la novedad del día.
   6. El guardado: la base trae el registro de la Sala, y un guardado de antes lo recibe en ceros. La novedad del día cambia con
      la fecha y es la misma para todos ese día. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { estacionesBicis } from '../src/modos/encicla-arcade.js';
import { SalaControl, SALA, zonaSala, escogerEstaciones, azarCon, efectoNovedad, salidas, llegadas } from '../src/modos/sala-control.js';
import { novedadDelDia } from '../src/modos/oficios.js';
import * as G from '../src/guardado.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const leer = f => JSON.parse(fs.readFileSync(path.join(RAIZ, f), 'utf8'));
const E = estacionesBicis(leer('contenido/run-city/hitos-valle.json').piezas);
const novedades = leer('contenido/encicla/novedades.json').novedades;
const por = n => E.find(e => e.nombre === n);

/* 1. las zonas */
assert.equal(zonaSala(por('Parque Berrío')), 'centro', 'el Parque Berrío está en el Centro');
assert.equal(zonaSala(por('Parque de Bello')), 'norte', 'Bello está en el Norte');
assert.equal(zonaSala(E.find(e => e.municipio === 'Envigado')), 'sur', 'Envigado está en el Sur');
assert.equal(zonaSala(por('Primer Parque de Laureles')), 'occidente', 'Laureles queda al occidente del río');
assert.equal(zonaSala(por('Parque del Poblado')), 'sur', 'El Poblado queda en el Sur');
for (const z of ['centro', 'sur', 'occidente', 'norte']) assert.ok(E.filter(e => zonaSala(e) === z).length >= 8, 'cada zona tiene estaciones de sobra: ' + z);

/* 2. las 16 del turno */
const el = escogerEstaciones(E, azarCon(1));
assert.equal(el.length, 16, '16 estaciones por turno');
for (const z of ['centro', 'sur', 'occidente', 'norte']) {
  const z4 = el.filter(e => e.zona === z);
  assert.equal(z4.length, 4, '4 en ' + z);
  assert.ok(z4.some(e => e.demanda === 'res'), 'un barrio en ' + z);
  assert.ok(z4.some(e => e.demanda === 'work' || e.demanda === 'uni'), 'un trabajo o una universidad en ' + z);
}
assert.deepEqual(escogerEstaciones(E, azarCon(1)).map(e => e.id), el.map(e => e.id), 'la misma semilla da las mismas estaciones');
assert.notDeepEqual(escogerEstaciones(E, azarCon(2)).map(e => e.id), el.map(e => e.id), 'otra semilla, otras estaciones');
/* las curvas del original: en la mañana salen de los barrios y llegan a los trabajos; en la tarde, al revés */
assert.ok(salidas('res', 450) > salidas('work', 450) && llegadas('work', 450) > llegadas('res', 450), 'el pico de la mañana va del barrio al trabajo');
assert.ok(salidas('work', 1080) > salidas('res', 1080) && llegadas('res', 1080) > llegadas('work', 1080), 'el pico de la tarde vuelve a casa');

/* 3. un día entero, con el reloj de verdad (0,1 s por paso) */
const dia = (semilla, cada = 0, novedad = null) => {
  const s = new SalaControl(E, { semilla, novedad }); let t = 0, prox = cada, pasos = 0, maxSalto = 0;
  while (!s.terminado) {
    const antes = s.reloj; s.paso(0.1); t += 0.1; pasos++; maxSalto = Math.max(maxSalto, s.reloj - antes);
    if (cada && t >= prox) { prox = t + cada; s.bot(); }
    assert.ok(pasos < 5000, 'el día termina');
  }
  return { r: s.resultado, t, maxSalto, s };
};
for (const semilla of [1, 2, 3]) {
  const quieto = dia(semilla), atento = dia(semilla, 5);
  assert.equal(quieto.r.motivo, 'fin');
  assert.ok(Math.abs(quieto.t - SALA.real_s) < 0.5, `el día dura ${SALA.real_s} s de verdad (${quieto.t.toFixed(1)})`);
  assert.ok(quieto.maxSalto <= (SALA.cierre - SALA.inicio) / SALA.real_s * 0.1 + 1e-6, 'el reloj nunca salta');
  assert.ok(quieto.r.servicio < SALA.objetivo - 10 && !quieto.r.cumplio, `sin hacer nada no se llega a la meta (${quieto.r.servicio} %)`);
  assert.ok(quieto.r.sinBici + quieto.r.sinAnclaje > 50, 'sin balance, la gente se queda sin bici o sin anclaje');
  assert.ok(atento.r.servicio >= SALA.objetivo + 5 && atento.r.cumplio, `atendiendo cada 5 s se pasa la meta (${atento.r.servicio} %)`);
  assert.ok(atento.r.movidas > 100 && atento.r.abiertas === SALA.cerradas, 'se movieron bicis y se abrieron las cerradas');
  assert.ok(atento.r.hojas >= 45 && atento.r.hojas <= 400, `un buen día paga como un encargo o algo más (${atento.r.hojas} ❦)`);
  assert.ok(atento.r.viajes > 300, 'la gente viaja todo el día');
}
assert.deepEqual(dia(5, 5).r, dia(5, 5).r, 'la misma semilla da el mismo día');
/* cada novedad cambia el día y se puede jugar */
for (const n of novedades) {
  assert.ok(efectoNovedad(n.id).texto, 'la Sala sabe qué cambia con ' + n.id);
  const d = dia(1, 5, n);
  assert.ok(d.r.servicio >= SALA.objetivo, `con ${n.id} se puede pasar la meta (${d.r.servicio} %)`);
  assert.equal(d.r.pct, n.que_cambia?.bono_hojas_pct || 0, 'el bono de la novedad');
}
const sinCarro = dia(1, 5, novedades.find(n => n.id === 'dia_sin_carro')), lluvia = dia(1, 5, novedades.find(n => n.id === 'lluvia'));
assert.ok(sinCarro.r.viajes > dia(1, 5).r.viajes * 1.2 && lluvia.r.viajes < sinCarro.r.viajes, 'el día sin carro hay más viajes que con aguacero');

/* 4. las órdenes */
{
  const s = new SalaControl(E, { semilla: 7 });
  const cerrada = s.st.find(q => s.estadoDe(q) === 'cerrada');
  assert.equal(s.st.filter(q => !q.abierta).length, SALA.cerradas, `${SALA.cerradas} estaciones empiezan cerradas`);
  assert.equal(s.accion({ tipo: 'despachar_balance', estacionId: cerrada.id }), false, 'a una cerrada no va el camión');
  assert.equal(s.accion({ tipo: 'abrir_estacion', estacionId: cerrada.id }), true, 'se manda a abrir');
  assert.equal(s.accion({ tipo: 'abrir_estacion', estacionId: cerrada.id }), false, 'no dos veces');
  const ok = s.st.find(q => s.estadoDe(q) === 'ok');
  assert.equal(s.accion({ tipo: 'despachar_balance', estacionId: ok.id }), false, 'a una estación estable no se despacha');
  assert.equal(s.accion({ tipo: 'enviar_tecnico', estacionId: ok.id }), false, 'ni se manda técnico');
  /* dos alertas forzadas, como las del pico: una vacía y una llena */
  const [a, b, c] = s.st.filter(q => q.abierta && !q.tarea);
  a.bicis = 0; b.bicis = b.cap; c.bicis = 0;
  assert.equal(s.estadoDe(a), 'vacia'); assert.equal(s.estadoDe(b), 'llena');
  assert.ok(s.accion({ tipo: 'despachar_balance', estacionId: a.id }) && s.accion({ tipo: 'despachar_balance', estacionId: b.id }), 'salen los dos camiones');
  assert.equal(s.vista().camionesLibres, 0);
  assert.equal(s.accion({ tipo: 'despachar_balance', estacionId: c.id }), false, 'sin camiones libres no sale ninguno');
  const vc = s.vista().estaciones.find(q => q.id === a.id);
  assert.match(vc.enCamino, /Camión \d lleva \d+ · llega \d\d:\d\d/, 'el panel dice qué va en camino y a qué hora llega');
  /* los camiones llegan con el tiempo: la vacía queda a la mitad y la llena también */
  for (let i = 0; i < 400 && (a.tarea || b.tarea); i++) s.paso(0.1);
  assert.ok(!a.tarea && !b.tarea, 'los camiones terminan');
  assert.ok(a.bicis >= Math.round(a.cap / 2) - 3 && b.bicis <= Math.round(b.cap / 2) + 3, 'las dos quedan cerca de la mitad');
  assert.ok(s.movidas > 0 && s.hojas > 0, 'el balance da hojas');
  /* la pausa */
  s.accion({ tipo: 'pausar' }); const r0 = s.reloj; s.paso(1); assert.equal(s.reloj, r0, 'en pausa el reloj no corre');
  s.accion({ tipo: 'pausar' }); s.paso(1); assert.ok(s.reloj > r0, 'sin pausa, corre');
  /* «Sin prisa» (A‑8): el mismo segundo avanza la mitad */
  const r1 = s.reloj; s.paso(1); const normal = s.reloj - r1;
  s.escalar(2); const r2 = s.reloj; s.paso(1); assert.ok(Math.abs((s.reloj - r2) - normal / 2) < 1e-6, 'con Sin prisa el día dura el doble');
  s.escalar(0.5);
  /* dejar el turno a mitad */
  const r = s.terminar('salir');
  assert.equal(r.motivo, 'salir'); assert.equal(r.bono, 0); assert.equal(r.pct, 0); assert.equal(r.cumplio, false);
  assert.equal(s.accion({ tipo: 'despachar_balance', estacionId: c.id }), false, 'con el turno cerrado no se despacha');
}

/* 5. las cuentas del final */
{
  const n = novedades.find(q => q.que_cambia?.bono_hojas_pct);
  const d = dia(3, 5, n);
  assert.equal(d.r.bono, Math.max(0, Math.round(d.r.servicio - 60)), 'el bono es lo que el servicio pasa del 60 %');
  assert.equal(d.r.hojas, Math.round((d.s.hojas + d.r.bono) * (1 + d.r.pct / 100)), 'las hojas del día: lo ganado, el bono y la novedad');
  assert.equal(d.r.novedad, n.nombre);
}

/* 6. el guardado y la novedad del día */
{
  const mem = new Map(), alm = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  G.ranura('encicla');
  const g0 = G.cargar(alm);
  assert.deepEqual(g0.edicionProg.modos.monitoreo, { turnos: 0, mejor: 0, cumplidos: 0, movidas: 0, reparadas: 0 }, 'la base trae el registro de la Sala');
  const viejo = JSON.parse(JSON.stringify(g0)); delete viejo.edicionProg.modos.monitoreo; viejo.edicionProg.modos.prestamo.mejor = 77;
  alm.setItem('runcity.v1.encicla', JSON.stringify(viejo));
  const g1 = G.cargar(alm);
  assert.equal(g1.edicionProg.modos.prestamo.mejor, 77, 'lo de antes se conserva');
  assert.equal(g1.edicionProg.modos.monitoreo.turnos, 0, 'un guardado de antes recibe la Sala en ceros');
  g1.edicionProg.modos.monitoreo = { turnos: 3, mejor: 88.4, cumplidos: 2, movidas: 410, reparadas: 5 };
  G.guardar(g1, alm);
  assert.deepEqual(G.cargar(alm).edicionProg.modos.monitoreo, { turnos: 3, mejor: 88.4, cumplidos: 2, movidas: 410, reparadas: 5 }, 'el récord de la Sala sobrevive a guardar y cargar');
  G.ranura('');
  const hoy = novedadDelDia(novedades, new Date(2026, 11, 7)), igual = novedadDelDia(novedades, new Date(2026, 11, 7, 23, 50)), manana = novedadDelDia(novedades, new Date(2026, 11, 8));
  assert.ok(hoy && hoy === igual, 'todo el día es la misma novedad');
  assert.notEqual(hoy.id, manana.id, 'al otro día cambia');
  const semana = new Set(Array.from({ length: novedades.length }, (_, i) => novedadDelDia(novedades, new Date(2026, 11, 7 + i)).id));
  assert.equal(semana.size, novedades.length, 'en ' + novedades.length + ' días salen todas');
  assert.equal(novedadDelDia([], new Date()), null);
}
console.log(`✓ Sala de Control: 4 zonas, 16 estaciones, un día de ${SALA.real_s} s sin saltos, la meta del ${SALA.objetivo} %, ${novedades.length} novedades, las órdenes y el guardado`);
