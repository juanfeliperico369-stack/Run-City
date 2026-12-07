#!/usr/bin/env node
/* Run City · la Bodega de EnCicla 3D (7‑dic), sin navegador. Prueba honesta: el turno corre a 60 pasos por segundo y un
   bodeguero de prueba toca como una persona, con su tiempo de reacción (no salta el reloj).
   1. Los estantes son los del panel de Antigravity (comun/ui/bodega-encicla.js), y la vista pinta el panel sin errores.
   2. Un repuesto: a su estante paga y suma racha; al equivocado cuenta el error y Gómez dice cuál era; el dañado va a reciclaje;
      el que nadie toca se cae al final de la banda.
   3. Turnos enteros: el rápido cumple las tres metas y el bono, el lento deja caer repuestos y no llega a la precisión; la banda
      se acelera; «Sin prisa» da más tiempo; la racha duplica desde 10 y el camión se llena cada 30.
   4. La pausa del panel detiene el turno; la misma semilla da el mismo turno.
   Uso: node juego/pruebas/bodega.mjs */
import assert from 'node:assert/strict';
import { Bodega, BODEGA, REPUESTOS_BODEGA, ESTANTES_BODEGA } from '../src/modos/bodega.js';
import { CAJAS_BODEGA, htmlPanelBodega } from '../../comun/ui/bodega-encicla.js';

/* 1. los estantes del panel */
assert.deepEqual(Object.keys(REPUESTOS_BODEGA).sort(), CAJAS_BODEGA.map(c => c.id).sort(), 'los mismos cuatro estantes que el panel');
for (const c of CAJAS_BODEGA) assert.ok(ESTANTES_BODEGA[c.id].startsWith(c.forma), 'la misma forma que el panel para ' + c.id);
{
  const b = new Bodega({ semilla: 4 });
  assert.equal(b.vista().piezaActual, null, 'al abrir, la banda viene vacía');
  for (let i = 0; i < 60 * 4; i++) b.paso(1 / 60);
  const v = b.vista(), html = htmlPanelBodega(v);
  assert.ok(html.includes('Bodega · Repuestos') && html.includes(v.piezaActual.nombre), 'la vista pinta el panel');
  assert.equal((html.match(/data-accion="clasificar_en_caja"/g) || []).length, 4, 'los cuatro estantes');
  assert.ok(html.includes('data-accion="descartar_pieza"'), 'el botón de reciclaje');
  assert.match(v.piezaActual.nota, /⏱ se cae en [5-6] s/, 'lo que le queda al primero: ' + v.piezaActual.nota);
  assert.equal(v.proximas.length, 1, 'en 4 s llegaron dos: ' + JSON.stringify(v.proximas));
  assert.ok(v.relojSeg === 116 || v.relojSeg === 117, 'quedan 116 s: ' + v.relojSeg);
}

/* 2. un repuesto */
/* espera a que adelante vaya un repuesto como el que se busca: los que no sirven se clasifican bien para que pasen */
const buscar = (b, pred) => { for (let n = 0; n < 4000; n++) { const P = b.pieza; if (P && pred(P)) return P; if (P) b.bot(0); else b.paso(0.1); } throw Error('no llegó'); };
{
  const b = new Bodega({ semilla: 7 });
  let P = buscar(b, p => !p.danado);
  const otra = Object.keys(ESTANTES_BODEGA).find(c => c !== P.categoria);
  const caidas0 = b.caidas, h0 = b.hojas;
  let r = b.accion({ tipo: 'clasificar_en_caja', cajaId: P.categoria, piezaId: P.id });
  assert.equal(r.tipo, 'acierto'); assert.equal(b.hojas, h0 + 1, 'el acierto paga 1 ❦'); assert.equal(b.racha, 1); assert.equal(b.conteo[P.categoria], 1);
  P = buscar(b, p => !p.danado); const ideal = P.categoria, mala = Object.keys(ESTANTES_BODEGA).find(c => c !== ideal);
  r = b.accion({ tipo: 'clasificar_en_caja', cajaId: mala, piezaId: P.id });
  assert.equal(r.tipo, 'error'); assert.equal(b.racha, 0, 'el error corta la racha'); assert.ok(b.mensaje.includes(ESTANTES_BODEGA[ideal]), 'Gómez dice el estante: ' + b.mensaje);
  P = buscar(b, p => p.danado);
  r = b.accion({ tipo: 'clasificar_en_caja', cajaId: P.categoria, piezaId: P.id });
  assert.equal(r.tipo, 'error', 'el dañado no va al estante'); assert.match(b.mensaje, /reciclaje/);
  P = buscar(b, p => p.danado);
  r = b.accion({ tipo: 'descartar_pieza', piezaId: P.id }); assert.equal(r.tipo, 'acierto', 'el dañado va a reciclaje'); assert.equal(b.reciclaje, 1);
  P = buscar(b, p => !p.danado);
  r = b.accion({ tipo: 'descartar_pieza', piezaId: P.id }); assert.equal(r.tipo, 'error', 'el bueno no va a reciclaje'); assert.match(b.mensaje, /está buena/);
  /* un toque viejo (de un repuesto que ya no está) no cuenta */
  assert.equal(b.accion({ tipo: 'clasificar_en_caja', cajaId: otra, piezaId: 'rep-1' }), null, 'el toque de un repuesto que ya pasó no cuenta');
  assert.ok(caidas0 >= 0);
}
{
  /* el que nadie toca se cae al final de la banda: 9 s después de llegar, al comienzo del turno */
  const b = new Bodega({ semilla: 8 }); let n = 0, ev = null;
  while (!b.pieza) b.paso(1 / 60);
  const id0 = b.pieza.id;
  while (!ev && n++ < 1200) ev = b.paso(1 / 60);
  assert.equal(ev?.tipo, 'caida'); assert.equal(b.caidas, 1); assert.notEqual(b.pieza?.id, id0);
  assert.ok(n / 60 > 8.7 && n / 60 < 9.2, 'se cae a los ' + (n / 60).toFixed(2) + ' s');
}

/* 3. turnos enteros: el bodeguero toma una decisión cada «reac» s (ve venir los que siguen, como en el panel), y se equivoca
      con probabilidad err; con la banda vacía, espera a que llegue el siguiente y tarda «reac» en verlo */
const turno = ({ semilla = 1, reac = 1, err = 0, lento = 1 } = {}) => {
  const b = new Bodega({ semilla, lento }); let espera = reac, serie = 0; const vidas = [];
  while (!b.terminado) {
    b.paso(1 / 60); if (b.terminado) break;
    if (b.serie !== serie) { serie = b.serie; vidas.push(b.banda.at(-1).cae / b.lento); }
    if (!b.pieza) { espera = reac; continue; }
    if ((espera -= 1 / 60) <= 0) { b.bot(err); espera = reac; }
  }
  return { r: b.resultado, ventanas: vidas };
};
const rapido = turno({ semilla: 3, reac: 0.9, err: 0.03 });
console.log('rápido', JSON.stringify({ ok: rapido.r.ok, err: rapido.r.errores, caidas: rapido.r.caidas, prec: rapido.r.precision, camiones: rapido.r.camiones, racha: rapido.r.mejorRacha, hojas: rapido.r.hojas, bono: rapido.r.bono }));
assert.ok(rapido.r.metas.every(m => m.ok), 'el rápido cumple las tres metas: ' + JSON.stringify(rapido.r.metas));
assert.equal(rapido.r.bono, BODEGA.bonoMetas);
assert.ok(rapido.r.camiones >= 1 && rapido.r.mejorRacha >= 10, 'la racha llega a ×3 y sale al menos un camión');
assert.ok(rapido.ventanas[0] > 8.9 && rapido.ventanas.at(-1) < 4.8, 'la banda se acelera: ' + rapido.ventanas[0].toFixed(2) + ' → ' + rapido.ventanas.at(-1).toFixed(2) + ' s en la banda');
assert.ok(rapido.r.ok >= 70 && rapido.r.ok <= 95, 'la banda pone el ritmo, no los dedos: ' + rapido.r.ok + ' piezas');
assert.ok(rapido.r.hojas >= 140 && rapido.r.hojas <= 200, 'un turno muy bueno, unas 180 ❦: ' + rapido.r.hojas);
const lento = turno({ semilla: 3, reac: 3.4, err: 0.1 });
console.log('lento', JSON.stringify({ ok: lento.r.ok, err: lento.r.errores, caidas: lento.r.caidas, prec: lento.r.precision, hojas: lento.r.hojas }));
assert.ok(lento.r.caidas >= 10, 'el lento deja caer repuestos: ' + lento.r.caidas);
assert.ok(!lento.r.metas[1].ok && lento.r.bono === 0, 'el lento no llega a la precisión');
const sinPrisa = turno({ semilla: 3, reac: 3.4, err: 0.1, lento: 1.6 });
console.log('sin prisa', JSON.stringify({ ok: sinPrisa.r.ok, caidas: sinPrisa.r.caidas, prec: sinPrisa.r.precision, hojas: sinPrisa.r.hojas }));
assert.ok(sinPrisa.r.caidas < lento.r.caidas && sinPrisa.r.precision > lento.r.precision, '«Sin prisa» da más tiempo en el escáner');
/* la racha duplica: desde el décimo seguido, cada acierto paga 2 */
{
  const b = new Bodega({ semilla: 9 }); const pagos = [];
  while (pagos.length < 12) { if (!b.pieza) { b.paso(0.1); continue; } const h = b.hojas; b.bot(0); pagos.push(b.hojas - h); }
  assert.deepEqual(pagos.slice(0, 9), Array(9).fill(1)); assert.equal(pagos[9], 2, 'el décimo paga ×2'); assert.equal(b.vista().combo, 2, 'el panel dice ×2');
}

/* 4. la pausa y la semilla */
{
  const b = new Bodega({ semilla: 2 }); while (!b.pieza) b.paso(1 / 60);
  b.accion({ tipo: 'pausar' }); const r0 = b.reloj, id = b.pieza.id;
  for (let i = 0; i < 600; i++) b.paso(1 / 60);
  assert.equal(b.reloj, r0, 'en pausa no corre el turno'); assert.equal(b.pieza.id, id, 'ni se cae el repuesto');
  assert.equal(b.accion({ tipo: 'descartar_pieza', piezaId: id }), null, 'en pausa no se clasifica');
  b.accion({ tipo: 'pausar' }); b.paso(1); assert.ok(b.reloj < r0);
  assert.deepEqual(turno({ semilla: 5, reac: 1.2, err: 0.05 }).r, turno({ semilla: 5, reac: 1.2, err: 0.05 }).r, 'la misma semilla, el mismo turno');
}
console.log('✓ la Bodega: los estantes del panel, un repuesto, turnos enteros (rápido, lento y sin prisa), la racha y la pausa');
