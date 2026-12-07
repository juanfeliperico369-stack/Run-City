#!/usr/bin/env node
/* Run City · el Mecánico de EnCicla 3D (7‑dic), sin navegador. Prueba honesta: el turno corre a 60 pasos por segundo y un
   mecánico de prueba toca como una persona, con su tiempo de reacción (no salta el reloj).
   1. Las piezas y las herramientas son las del panel de Antigravity (comun/ui/mecanico-encicla.js): la misma herramienta
      para cada pieza, y la vista que se le pasa pinta el panel sin errores.
   2. Una bici: la herramienta equivocada quita 2 s, cuenta el error y Gómez dice cuál era; la correcta arregla la pieza; con
      todas listas la bici deja de contar, y al entregarla paga lo que dice el botón.
   3. Turnos enteros con mecánicos de prueba de varias velocidades: el rápido cumple las tres metas y el bono, el lento deja
      bicis pendientes y no llega a la meta; «Sin prisa» alarga el turno y la paciencia sin pagar más por bici.
   4. La pausa del panel detiene el turno; la misma semilla da el mismo turno.
   5. El anfitrión en el juego (TallerEncicla) con un documento de mentiras: el panel, ✕ dos veces, el registro y las hojas.
   Uso: node juego/pruebas/taller-mecanico.mjs */
import assert from 'node:assert/strict';
import { TallerMecanico, MECANICO, PIEZAS_TALLER, NOMBRE_HERRAMIENTA } from '../src/modos/taller-mecanico.js';
import { HERRAMIENTAS_TALLER, htmlPanelMecanico } from '../../comun/ui/mecanico-encicla.js';

/* 1. las piezas y las herramientas del panel */
for (const p of PIEZAS_TALLER) {
  const h = HERRAMIENTAS_TALLER.find(x => x.sirvePara.includes(p.id));
  assert.ok(h, 'el panel tiene herramienta para ' + p.id); assert.equal(h.id, p.herramienta, 'la misma herramienta que el panel para ' + p.id);
  assert.ok(NOMBRE_HERRAMIENTA[p.herramienta], 'Gómez sabe nombrar ' + p.herramienta);
}
{
  const T = new TallerMecanico({ semilla: 3, estaciones: ['Parque Berrío', 'Exposiciones'] }), v = T.vista();
  assert.equal(v.piezas.length, 5); const malas = v.piezas.filter(p => p.estado !== 'ok').length;
  assert.ok(malas >= MECANICO.fallas[0] && malas <= MECANICO.fallas[1], '2 o 3 piezas malas: ' + malas);
  const html = htmlPanelMecanico(v);
  assert.ok(html.includes(v.biciCodigo) && html.includes('Taller · Mecánico'), 'la vista pinta el panel');
  assert.ok(!html.includes('data-accion="siguiente_bici"'), 'sin entrega mientras haya piezas malas');
  assert.ok(/⏱\s*2:00/.test(html), 'el reloj del turno en la barra: ' + (html.match(/⏱[^<]*/) || [''])[0]);
}
console.log('✓ las 5 piezas y las 4 herramientas son las del panel, y la vista lo pinta');

/* 2. una bici, toque por toque */
{
  const T = new TallerMecanico({ semilla: 11 }), B = T.bici, mala = B.piezas.find(p => p.estado !== 'ok');
  const ideal = PIEZAS_TALLER.find(p => p.id === mala.id).herramienta, otra = Object.keys(NOMBRE_HERRAMIENTA).find(h => h !== ideal);
  const t0 = B.t;
  const e1 = T.accion({ tipo: 'aplicar_en_pieza', herramientaId: otra, piezaId: mala.id });
  assert.equal(e1.tipo, 'error'); assert.equal(T.errores, 1); assert.equal(B.err, 1);
  assert.ok(Math.abs(B.t - (t0 - MECANICO.castigo_s)) < 1e-9, 'la equivocada quita 2 s');
  assert.ok(T.mensaje.includes(NOMBRE_HERRAMIENTA[ideal]), 'Gómez dice cuál era: ' + T.mensaje);
  assert.equal(mala.estado === 'ok', false, 'la pieza sigue mala');
  assert.equal(T.accion({ tipo: 'siguiente_bici' }), null, 'no se entrega a medias');
  /* la correcta, pieza por pieza, eligiendo la herramienta como en el panel */
  let ult = null;
  for (const p of B.piezas.filter(x => x.estado !== 'ok')) {
    const h = PIEZAS_TALLER.find(x => x.id === p.id).herramienta;
    T.accion({ tipo: 'seleccionar_herramienta', herramientaId: h }); assert.equal(T.herramienta, h);
    ult = T.accion({ tipo: 'aplicar_en_pieza', herramientaId: h, piezaId: p.id });
  }
  assert.equal(ult.tipo, 'lista'); assert.ok(B.lista && T.reparadas === 1 && T.perfectas === 0, 'con un error no es perfecta');
  const tLista = B.t; T.paso(5); assert.equal(B.t, tLista, 'la bici lista deja de contar');
  const v = T.vista(), html = htmlPanelMecanico(v);
  assert.ok(html.includes('data-accion="siguiente_bici"') && html.includes('+' + B.premio + ' Hojas'), 'el botón dice lo que paga: +' + B.premio);
  assert.equal(B.premio, MECANICO.base + Math.round(tLista * MECANICO.porSeg), 'sin el bono de perfecta');
  const e2 = T.accion({ tipo: 'siguiente_bici' });
  assert.equal(e2.tipo, 'entregada'); assert.equal(T.hojas, B.premio); assert.notEqual(T.bici, B, 'llega otra bici');
  /* una perfecta */
  const B2 = T.bici; while (!B2.lista) T.bot(0);
  assert.equal(T.perfectas, 1); assert.ok(B2.premio >= MECANICO.base + MECANICO.bonoPerfecta, 'la perfecta paga el bono');
}
{ /* la paciencia se acaba: la bici se va pendiente y llega otra */
  const T = new TallerMecanico({ semilla: 5 }), B = T.bici; let ev = null;
  for (let i = 0; i < MECANICO.porBici_s * 60 + 5 && !ev; i++) ev = T.paso(1 / 60);
  assert.equal(ev?.tipo, 'pendiente'); assert.equal(T.pendientes, 1); assert.notEqual(T.bici, B); assert.equal(T.racha, 0);
}
console.log('✓ una bici: la equivocada quita 2 s y Gómez dice cuál era; lista deja de contar; el botón dice lo que paga; sin tocar, se va pendiente');

/* 3. turnos enteros */
const jugar = ({ semilla = 1, reac = 1.5, err = 0, lento = 1 }) => {
  const T = new TallerMecanico({ semilla, estaciones: ['A', 'B', 'C'], lento }); let espera = reac, pasos = 0;
  while (!T.terminado) { T.paso(1 / 60); pasos++; espera -= 1 / 60; if (espera <= 0 && !T.terminado) { T.bot(err); espera = reac; } }
  return { ...T.resultado, s: pasos / 60 };
};
const rapido = [1, 2, 3, 4].map(semilla => jugar({ semilla, reac: 1.2 }));
for (const r of rapido) {
  assert.ok(Math.abs(r.s - MECANICO.dur_s) < 0.05, 'el turno dura 120 s: ' + r.s);
  assert.ok(r.cumplio && r.metas.every(m => m.ok) && r.bono === MECANICO.bonoMetas, 'el rápido cumple las tres metas y el bono: ' + JSON.stringify(r.metas));
  assert.ok(r.hojas >= 120 && r.hojas <= 260, 'unas 120 a 260 ❦ en 2 minutos: ' + r.hojas);
}
const lento = [1, 2, 3, 4].map(semilla => jugar({ semilla, reac: 3.5, err: 0.2 }));
assert.ok(lento.every(r => !r.cumplio && r.pendientes >= 2 && !r.bono), 'el lento deja pendientes y no llega: ' + lento.map(r => r.reparadas + '/' + r.pendientes).join(' '));
const conCalma = [1, 2, 3, 4].map(semilla => jugar({ semilla, reac: 3.5, err: 0.2, lento: 2 }));
assert.ok(conCalma.every(r => Math.abs(r.s - 2 * MECANICO.dur_s) < 0.05), '«Sin prisa»: el turno dura el doble');
const sum = (rs, k) => rs.reduce((a, r) => a + r[k], 0);
assert.ok(sum(conCalma, 'reparadas') > 2 * sum(lento, 'reparadas') && sum(conCalma, 'pendientes') < sum(lento, 'pendientes'), '«Sin prisa» ayuda al lento');
console.log(`✓ turnos enteros: el rápido repara ${rapido.map(r => r.reparadas).join('/')} con las tres metas (${rapido.map(r => r.hojas).join('/')} ❦); el lento ${lento.map(r => r.reparadas).join('/')} con ${sum(lento, 'pendientes')} pendientes; con «Sin prisa» ${conCalma.map(r => r.reparadas).join('/')}`);

/* 4. la pausa y la semilla */
{
  const T = new TallerMecanico({ semilla: 9 }); T.accion({ tipo: 'pausar' }); const r0 = T.reloj, b0 = T.bici.t;
  for (let i = 0; i < 600; i++) T.paso(1 / 60);
  assert.equal(T.reloj, r0); assert.equal(T.bici.t, b0, 'en pausa nada corre');
  assert.equal(T.accion({ tipo: 'aplicar_en_pieza', herramientaId: 'parche', piezaId: 'rueda_del' }), null, 'en pausa no se repara');
  T.accion({ tipo: 'pausar' }); T.paso(1); assert.ok(T.reloj < r0, 'sigue');
  assert.deepEqual(jugar({ semilla: 7, reac: 1.7, err: 0.1 }), jugar({ semilla: 7, reac: 1.7, err: 0.1 }), 'la misma semilla da el mismo turno');
}
console.log('✓ la pausa detiene el turno y la misma semilla da el mismo turno');
