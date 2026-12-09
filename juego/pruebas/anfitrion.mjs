#!/usr/bin/env node
/* Run City · el Anfitrión de EnCicla 3D (7‑dic), sin navegador. Prueba honesta: el turno corre a 60 pasos por segundo y un
   anfitrión de prueba toca como una persona, con su tiempo de reacción (no salta el reloj).
   1. La vista pinta el panel de Antigravity (comun/ui/anfitrion-encicla.js): la fila, la tarjeta con ✓ o ✕ y el botón para negar.
   2. Cada caso: prestar con la tarjeta activa, negar la sanción, los dos errores, anclar, el taller, la ruta; sin bicis no se
      presta y el camión pedido llega a los 10 s con bicis; quien espera 30 s se va enojado.
   3. Turnos enteros: el atento cumple las tres metas, el lento deja ir a la gente, el descuidado presta con sanción; «Sin prisa»
      da más paciencia; la novedad del día cambia cuánta gente llega y suma su porcentaje.
   4. La pausa del panel detiene el turno; la misma semilla da el mismo turno.
   Uso: node juego/pruebas/anfitrion.mjs */
import assert from 'node:assert/strict';
import { Anfitrion, ANFITRION } from '../src/modos/anfitrion.js';
import { htmlPanelAnfitrion, ACCIONES_ANFITRION } from '../../comun/ui/anfitrion-encicla.js';

const correr = (a, s) => { for (let i = 0; i < Math.round(s * 60); i++) a.paso(1 / 60); };
const hasta = (a, pred, max = 200) => { for (let i = 0; i < max * 60; i++) { const u = a.fila.find(pred); if (u) return u; a.paso(1 / 60); } throw Error('no llegó nadie así'); };

/* 1. el panel */
assert.ok(ACCIONES_ANFITRION.includes('negar_prestamo'), 'el panel conoce negar_prestamo');
{
  const a = new Anfitrion({ semilla: 3, estacion: 'Estadio' });
  const u = hasta(a, x => x.tipo === 'prestamo'), v = a.vista(), html = htmlPanelAnfitrion(v);
  assert.match(html, /Anfitrión · Estación Estadio/);
  assert.ok(html.includes('data-accion="negar_prestamo"') && html.includes('🪪 Tarjeta ' + u.tarjeta.numero), 'la tarjeta y el botón para negar');
  assert.ok(html.includes(u.tarjeta.activa ? '✓ Activa' : '✕ ' + u.tarjeta.motivo), 'la tarjeta dice si está activa');
  assert.ok(v.fila.every((x, i, l) => i === 0 || l[i - 1].pacienciaPct <= x.pacienciaPct), 'la fila, de menos a más paciencia');
}

/* 2. los casos */
{
  const a = new Anfitrion({ semilla: 5 });
  let u = hasta(a, x => x.tipo === 'prestamo' && x.tarjeta.activa), b0 = a.bicis;
  let r = a.accion({ tipo: 'entregar_bici', usuarioId: u.id });
  assert.equal(r.tipo, 'bien'); assert.equal(a.bicis, b0 - 1); assert.ok(r.hojas >= 1 && r.hojas <= 3);
  u = hasta(a, x => x.tipo === 'prestamo' && !x.tarjeta.activa);
  r = a.accion({ tipo: 'negar_prestamo', usuarioId: u.id }); assert.equal(r.tipo, 'bien', 'negar la sanción está bien'); assert.equal(r.hojas, 2);
  u = hasta(a, x => x.tipo === 'prestamo' && !x.tarjeta.activa); b0 = a.bicis;
  r = a.accion({ tipo: 'entregar_bici', usuarioId: u.id }); assert.equal(r.tipo, 'error'); assert.equal(a.bicis, b0, 'con sanción no sale la bici'); assert.match(a.mensaje, /sanción/);
  u = hasta(a, x => x.tipo === 'prestamo' && x.tarjeta.activa);
  r = a.accion({ tipo: 'negar_prestamo', usuarioId: u.id }); assert.equal(r.tipo, 'error'); assert.match(a.mensaje, /estaba activa/);
  u = hasta(a, x => x.tipo === 'devolucion'); b0 = a.bicis;
  r = a.accion({ tipo: 'recibir_bici', usuarioId: u.id }); assert.equal(r.tipo, 'bien'); assert.equal(a.bicis, b0 + 1);
  u = hasta(a, x => x.tipo === 'revision'); b0 = a.bicis;
  r = a.accion({ tipo: 'revisar_bici', usuarioId: u.id }); assert.equal(r.tipo, 'bien'); assert.equal(a.bicis, b0, 'la del taller no ocupa anclaje'); assert.equal(a.taller, 1);
  u = hasta(a, x => x.tipo === 'orientacion');
  r = a.accion({ tipo: 'orientar_usuario', usuarioId: u.id }); assert.equal(r.tipo, 'bien'); assert.equal(r.hojas, 1);
  assert.equal(a.errores, 2); assert.equal(a.accion({ tipo: 'recibir_bici', usuarioId: 'u-9999' }), null, 'nadie con ese número');
}
{
  /* sin bicis: no se presta, se pide el camión y llega a los 10 s */
  const a = new Anfitrion({ semilla: 6 }); a.bicis = 0;
  const u = hasta(a, x => x.tipo === 'prestamo' && x.tarjeta.activa);
  assert.equal(a.accion({ tipo: 'entregar_bici', usuarioId: u.id }), null, 'sin bicis no se presta');
  assert.ok(htmlPanelAnfitrion(a.vista()).includes('Pedir bicis al camión'), 'el panel ofrece pedir el camión');
  a.camionSolo = 999;
  assert.equal(a.accion({ tipo: 'pedir_balance' }).tipo, 'balance');
  assert.ok(htmlPanelAnfitrion(a.vista()).includes('llega en 10 s'), 'el panel dice cuándo llega');
  correr(a, 9.5); assert.equal(a.bicis, 0, 'todavía no llega');
  correr(a, 0.6); assert.ok(a.bicis >= 3, 'llegó con bicis: ' + a.bicis); assert.match(a.mensaje, /trajo/);
}
{
  /* quien espera 30 s se va enojado */
  const a = new Anfitrion({ semilla: 7 }); while (!a.fila.length) a.paso(1 / 60);
  const u = a.fila[0]; let n = 0; while (a.fila.includes(u)) { a.paso(1 / 60); n++; }
  assert.ok(Math.abs(n / 60 - ANFITRION.paciencia_s) < 0.1, 'se fue a los ' + (n / 60).toFixed(2) + ' s'); assert.ok(a.enojados >= 1);
}

/* 3. turnos enteros: el anfitrión decide cada «reac» s */
const turno = ({ semilla = 1, reac = 1.5, err = 0, lento = 1, novedad = null } = {}) => {
  const a = new Anfitrion({ semilla, lento, novedad }); let espera = reac;
  while (!a.terminado) { a.paso(1 / 60); if (a.terminado) break; if ((espera -= 1 / 60) <= 0) { a.bot(err); espera = reac; } }
  return a.resultado;
};
const atento = turno({ semilla: 2, reac: 1.6, err: 0.03 });
console.log('atento', JSON.stringify({ at: atento.atendidos, enoj: atento.enojados, err: atento.errores, serv: atento.servicio, hojas: atento.hojas, bono: atento.bono }));
assert.ok(atento.metas.every(m => m.ok), 'el atento cumple las tres metas: ' + JSON.stringify(atento.metas));
assert.ok(atento.hojas >= 60 && atento.hojas <= 160, 'un buen turno, entre 60 y 160 ❦: ' + atento.hojas);
const lento = turno({ semilla: 2, reac: 9, err: 0.03 });
console.log('lento', JSON.stringify({ at: lento.atendidos, enoj: lento.enojados, serv: lento.servicio, hojas: lento.hojas }));
assert.ok(lento.enojados >= 8 && !lento.metas[2].ok, 'el lento deja ir a la gente');
const descuidado = turno({ semilla: 2, reac: 1.6, err: 0.5 });
console.log('descuidado', JSON.stringify({ at: descuidado.atendidos, err: descuidado.errores, serv: descuidado.servicio }));
assert.ok(descuidado.errores > ANFITRION.maxErrores && !descuidado.metas[1].ok, 'el que no mira la tarjeta se equivoca');
const sinPrisa = turno({ semilla: 2, reac: 9, err: 0.03, lento: 1.6 });
console.log('sin prisa', JSON.stringify({ at: sinPrisa.atendidos, enoj: sinPrisa.enojados, serv: sinPrisa.servicio }));
assert.ok(sinPrisa.servicio > lento.servicio, '«Sin prisa» da más paciencia');
const lluvia = { id: 'lluvia', nombre: 'Aguacero de la tarde', que_cambia: { bono_hojas_pct: 15 } }, sinCarro = { id: 'dia_sin_carro', nombre: 'Día sin Carro', que_cambia: { bono_hojas_pct: 25 } };
const conLluvia = turno({ semilla: 2, reac: 1.6, err: 0.03, novedad: lluvia }), conSinCarro = turno({ semilla: 2, reac: 1.6, err: 0.03, novedad: sinCarro });
console.log('novedades', JSON.stringify({ lluvia: conLluvia.atendidos, sinCarro: conSinCarro.atendidos, pct: conSinCarro.pct }));
assert.ok(conSinCarro.atendidos > conLluvia.atendidos, 'el Día sin Carro llega más gente que con lluvia');
assert.equal(conSinCarro.pct, 25); assert.equal(conSinCarro.novedad, 'Día sin Carro');

/* 4. la pausa y la semilla */
{
  const a = new Anfitrion({ semilla: 4 }); correr(a, 3); a.accion({ tipo: 'pausar' }); const r0 = a.reloj, n0 = a.fila.length;
  correr(a, 20); assert.equal(a.reloj, r0); assert.equal(a.fila.length, n0, 'en pausa nadie llega ni se va');
  assert.equal(a.bot(0), null, 'en pausa no se atiende');
  a.accion({ tipo: 'pausar' }); correr(a, 1); assert.ok(a.reloj < r0);
  assert.deepEqual(turno({ semilla: 9, reac: 2 }), turno({ semilla: 9, reac: 2 }), 'la misma semilla, el mismo turno');
}
console.log('✓ el Anfitrión: el panel con la tarjeta, cada caso, el camión, la paciencia, turnos enteros y las novedades');
