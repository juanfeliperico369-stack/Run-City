/* Run City · prueba sin navegador de la bici de mundo abierto (comun/bici/pedaleo.js, N2 del pedido del autor del 13‑dic, § 4.1 de
   docs/PEDIDO-DEL-AUTOR-13DIC.md). Es la misma lógica que usan EnCicla 3D (src/3d/bici3d.js) y, en el B7, Run City:
   1. la física: el aire de Medellín (1 495 m) frena un 13,6 % menos que en la costa; 120 W dan los 24 km/h de paseo, 400 W y 600 W
      la arrancada (40 y 46 km/h); la potencia y la velocidad son inversas una de la otra; subir cuesta;
   2. el rebufo: un 29 % del aire a 24 km/h y un 33 % a 40 km/h, pleno a 0,5 m y nada desde 4 m; detrás de otro, el paseo sube
      cerca de un 10 %;
   3. los toques: sin tocar, rinde 1; de 3 a 4 toques por segundo llevan la cadencia arriba y la bici rinde más de un 50 % sobre
      el paseo; quieta, la cadencia se apaga y suena el piñón libre;
   4. el aliento: a toda arrancada se acaba en unos 6 s sin práctica (más con práctica), después de acabado la bici vuelve al paseo
      aunque se siga tocando, y rodando sin arrancar se llena en unos 8 a 10 s; el modo arcade (el sin fin) no lo gasta;
   5. el salto de conejo: un toque, 25 cm; cargado, 46 cm sin práctica y 66 cm con toda; en el aire no se vuelve a saltar; caer con
      la palanca muy de lado tumba sin práctica y no con toda;
   6. el caballito: sostener «Saltar» rodando lo levanta (y al soltar no salta); suelto baja solo; pedaleando sostenido se queda;
      a 5 toques por segundo se pasa del tope y te caes sin práctica, y con toda la práctica aguanta; frenar lo baja; saltar desde
      él salta;
   7. el derrape: frenando rápido con la palanca de lado, la cola se va hacia ese lado y el manubrio gira más; sin freno vuelve;
   8. las caídas: un choque de frente y rápido tumba sin práctica, despacio o de lado nunca; la caída es suave (se va de lado y
      vuelve a 0), nada responde mientras dura y a los 1,5 s vuelve a montar; con caidas: false nunca se cae.
   Uso: node juego/pruebas/bici-pedaleo.mjs */
import assert from 'node:assert/strict';
import { Bici, PEDALEO, BICI_PUBLICA, AIRE_MEDELLIN, ALTURA_MEDELLIN, densidadAire, potenciaPara, velocidadCon, ahorroRebufo } from '../../comun/bici/pedaleo.js';

const dt = 1 / 60, kmh = v => v * 3.6, grados = r => r * 180 / Math.PI, coma = (x, d = 1) => x.toFixed(d).replace('.', ',');
const cerca = (x, a, tol, msg) => assert.ok(Math.abs(x - a) <= tol, `${msg}: ${x.toFixed(3)} (se esperaba ${a} ± ${tol})`);
/* rueda la bici T segundos: toques por segundo, pedal sostenido, freno, palanca, habilidad y la velocidad (por omisión, la que rinde
   sobre la de paseo). Devuelve los eventos con su tiempo y lo que se quiera medir en cada paso */
function rodar(b, T, { toques = 0, sostenido = false, freno = false, giro = 0, hab = 0, v = null, hueco, arcade = false, cada } = {}) {
  b.pedalear(sostenido); b.frenar(freno);
  const ev = []; let acc = 0;
  for (let t = 0; t < T - 1e-9; t += dt) {
    acc += toques * dt; while (acc >= 1) { acc -= 1; b.toque(); }
    const vel = v == null ? b.vCrucero * Math.max(1, b.rinde) : v;
    for (const e of b.paso(dt, { v: vel, giro, hab, hueco, arcade })) ev.push({ ...e, t: b.t });
    if (cada) cada(b);
  }
  return ev;
}
const hay = (ev, k, por) => ev.some(e => e.k === k && (por == null || e.por === por));
const primero = (ev, k) => ev.find(e => e.k === k);

/* ---------- 1. la física ---------- */
cerca(densidadAire(0), 1.225, 1e-9, 'el aire a nivel del mar (ISA)');
cerca(AIRE_MEDELLIN, 1.059, 0.004, `el aire de Medellín, a ${ALTURA_MEDELLIN} m`);
cerca(1 - AIRE_MEDELLIN / densidadAire(0), 0.136, 0.004, 'lo que el aire de Medellín frena menos que el de la costa');
cerca(kmh(velocidadCon(PEDALEO.crucero)), 24, 0.5, '120 W, el paseo, en km/h (la bici a fondo de EnCicla)');
cerca(kmh(velocidadCon(PEDALEO.arrancada[0])), 39.6, 0.6, '400 W, la arrancada sin práctica, en km/h');
cerca(kmh(velocidadCon(PEDALEO.arrancada[1])), 46.2, 0.6, '600 W, la arrancada con toda la habilidad, en km/h');
for (const W of [60, 120, 400, 600]) cerca(potenciaPara(velocidadCon(W)), W, 0.01, `la potencia de la velocidad que dan ${W} W`);
assert.ok(velocidadCon(120, BICI_PUBLICA, { pend: 0.05 }) < velocidadCon(120) * 0.6, 'subir al 5 % con 120 W va mucho más despacio');
assert.ok(velocidadCon(120, BICI_PUBLICA, { rho: densidadAire(0) }) < velocidadCon(120), 'con el aire de la costa, la misma potencia da menos');
assert.equal(velocidadCon(0), 0); assert.equal(velocidadCon(-5), 0);

/* ---------- 2. el rebufo ---------- */
cerca(ahorroRebufo(24 / 3.6), 0.29, 0.005, 'el rebufo a 24 km/h');
cerca(ahorroRebufo(40 / 3.6), 0.33, 0.005, 'el rebufo a 40 km/h');
assert.ok(ahorroRebufo(24 / 3.6, 2) > 0.05 && ahorroRebufo(24 / 3.6, 2) < 0.29, 'a 2 m el rebufo es parcial');
assert.equal(ahorroRebufo(24 / 3.6, 4), 0); assert.equal(ahorroRebufo(24 / 3.6, Infinity), 0); assert.equal(ahorroRebufo(24 / 3.6, NaN), 0);
assert.ok(ahorroRebufo(80 / 3.6) <= 0.38 && ahorroRebufo(1) >= 0.25, 'el rebufo no pasa de 25 a 38 %');
const conRebufo = velocidadCon(120, BICI_PUBLICA, { ahorro: ahorroRebufo(24 / 3.6) }) / velocidadCon(120);
assert.ok(conRebufo > 1.08 && conRebufo < 1.12, `detrás de otro, el paseo sube un ${((conRebufo - 1) * 100).toFixed(1)} %`);
{ const b = new Bici(); rodar(b, 1, { hueco: 0.5 }); assert.ok(b.rinde > 1.08 && b.ahorro > 0.28, `la bici rinde con el rebufo (${b.rinde.toFixed(3)})`); }

/* ---------- 3. los toques ---------- */
{
  const b = new Bici(); rodar(b, 2);
  cerca(b.rinde, 1, 1e-6, 'sin tocar, la bici va al paseo'); assert.equal(b.potencia, PEDALEO.crucero);
  assert.ok(b.ruedaLibre && !b.sigue, 'quieta en los pedales suena el piñón libre y la palanca suelta no la lleva');
  b.pedalear(true); assert.ok(b.sigue, 'con el pedal sostenido, la palanca suelta la lleva derecho');
  for (const toques of [3, 4]) {
    const c = new Bici(); let max = 0; rodar(c, 3, { toques, cada: x => { if (x.t > 1.5) max = Math.max(max, x.cadencia); } });
    assert.ok(max > 0.85, `a ${toques} toques por segundo la cadencia llega arriba (${max.toFixed(2)})`);
    assert.ok(c.rinde > 1.5 && c.sigue, `a ${toques} toques por segundo rinde más de un 50 % (${c.rinde.toFixed(3)})`);
  }
  const lenta = new Bici(); let maxL = 0; rodar(lenta, 3, { toques: 1, cada: x => { if (x.t > 1.5) maxL = Math.max(maxL, x.cadencia); } });
  assert.ok(maxL < 0.6, `a 1 toque por segundo la cadencia no llega arriba (${maxL.toFixed(2)})`);
  const c = new Bici(); rodar(c, 2, { toques: 4 }); rodar(c, 4);
  assert.ok(c.cadencia < 0.05 && c.ruedaLibre && Math.abs(c.rinde - 1) < 0.02, 'sin tocar más, la cadencia se apaga y vuelve el paseo');
}

/* ---------- 4. el aliento ---------- */
const agotar = hab => { const b = new Bici(); const ev = rodar(b, 20, { toques: 4, hab }); return { b, sin: primero(ev, 'sin-aliento') }; };
{
  const { b, sin } = agotar(0), con = agotar(1).sin;
  assert.ok(sin && sin.t > 5 && sin.t < 9, `a toda arrancada, sin práctica, el aliento dura ${sin && sin.t.toFixed(1)} s`);
  assert.ok(con && con.t > sin.t + 2, `con toda la práctica dura más (${con && con.t.toFixed(1)} s)`);
  assert.ok(b.rinde < 1.05, `sin aliento, aunque se toque, la bici vuelve al paseo (${b.rinde.toFixed(3)})`);
  let t = 0; while (b.aliento < 0.95 && t < 30) { rodar(b, dt); t += dt; }
  assert.ok(t > 7 && t < 11, `rodando sin arrancar, el aliento se llena en ${t.toFixed(1)} s`);
  const arcade = new Bici(); const ev = rodar(arcade, 20, { toques: 4, arcade: true });
  assert.ok(!hay(ev, 'sin-aliento') && arcade.aliento === 1 && arcade.rinde > 1.5, 'en el modo arcade no se gasta el aliento');
  const libre = new Bici({ aliento: false }); rodar(libre, 20, { toques: 4 });
  assert.ok(libre.rinde > 1.5, 'con aliento: false tampoco');
}

/* ---------- 5. el salto de conejo ---------- */
function saltar(hab, sostener, { giro = 0, freno = false, caidas = true } = {}) {
  const b = new Bici({ caidas }); rodar(b, dt, { hab, v: 0 });
  b.saltar(true); rodar(b, sostener, { hab, v: 0 }); b.saltar(false);
  let max = 0, aire = 0, otra = null;
  const ev = rodar(b, 1.5, { hab, v: 0, giro, freno, cada: x => { max = Math.max(max, x.y); if (x.enAire) aire += dt; if (otra == null && x.enAire) { x.saltar(true); otra = x.boton.saltar; x.saltar(false); } } });
  return { b, ev, max, aire, otra };
}
{
  const toque = saltar(0, 0), bajo = saltar(0, 0.4), alto = saltar(1, 0.4);
  cerca(toque.b.alto, 0.25, 0.02, 'el salto de un toque, en m'); cerca(toque.aire, 0.45, 0.04, 'en el aire, en s');
  cerca(bajo.b.alto, 0.46, 0.02, 'el salto cargado sin práctica, en m');
  cerca(alto.b.alto, 0.66, 0.02, 'el salto cargado con toda la práctica, en m'); cerca(alto.aire, 0.73, 0.04, 'en el aire, en s');
  for (const s of [toque, bajo, alto]) {
    assert.ok(hay(s.ev, 'aterriza') && hay(s.ev, 'limpio') && !hay(s.ev, 'caida'), 'aterriza limpio');
    assert.ok(Math.abs(s.max - s.b.alto) < 0.02, 'sube lo que dice');
    assert.equal(s.otra, false, 'en el aire no se vuelve a saltar');
  }
  const torcido0 = saltar(0, 0.4, { giro: 1.8 }), torcido1 = saltar(1, 0.4, { giro: 1.8 });
  assert.ok(hay(torcido0.ev, 'caida', 'aterrizaje'), 'caer con la palanca muy de lado tumba sin práctica');
  assert.ok(!hay(torcido1.ev, 'caida') && hay(torcido1.ev, 'limpio'), 'con toda la práctica, no');
  assert.ok(!hay(saltar(0, 0.4, { giro: 1.8, caidas: false }).ev, 'caida'), 'con caidas: false, tampoco');
}

/* ---------- 6. el caballito ---------- */
function caballito({ toques = 0, sostenido = true, hab = 0, T = 6, freno = false, caidas = true } = {}) {
  const b = new Bici({ caidas }); const v = b.vCrucero; rodar(b, dt, { hab, v });
  b.saltar(true); const ev = rodar(b, 0.6, { hab, v }); b.saltar(false);
  const angs = []; let arriba = 0;
  ev.push(...rodar(b, T, { toques, sostenido, hab, freno, cada: x => { if (x.cab.arriba) { arriba += dt; angs.push(x.cab.ang); } } }));
  return { b, ev, arriba, medio: angs.length ? grados(angs.reduce((a, x) => a + x, 0) / angs.length) : 0, max: angs.length ? grados(Math.max(...angs)) : 0 };
}
{
  const suelto = caballito({ sostenido: false });
  assert.ok(hay(suelto.ev, 'caballito') && !hay(suelto.ev, 'salto'), 'sostener «Saltar» rodando levanta la rueda y no salta');
  assert.ok(hay(suelto.ev, 'baja', 'limpio') && suelto.arriba > 0.8 && suelto.arriba < 2.2, `suelto, baja solo y limpio (${suelto.arriba.toFixed(2)} s)`);
  const quieto = saltar(0, 0.7);
  assert.ok(!hay(quieto.ev, 'caballito') && hay(quieto.ev, 'salto'), 'parado no se levanta la rueda: salta');
  const firme = caballito();
  assert.ok(firme.arriba >= 5.9 && firme.medio > 10 && firme.medio < 30, `pedaleando sostenido se queda (${firme.medio.toFixed(0)}° de media)`);
  assert.ok(firme.ev.filter(e => e.k === 'caballito-seg').length >= 5, 'cuenta cada segundo arriba');
  const toques3 = caballito({ toques: 3 });
  assert.ok(toques3.arriba >= 5.9 && toques3.medio > firme.medio + 10, `con 3 toques por segundo sube más (${toques3.medio.toFixed(0)}°)`);
  const loco0 = caballito({ toques: 5 }), loco1 = caballito({ toques: 5, hab: 1 });
  assert.ok(hay(loco0.ev, 'baja', 'tope') && hay(loco0.ev, 'caida', 'caballito'), 'a 5 toques por segundo, sin práctica, se va para atrás');
  assert.ok(loco1.arriba >= 5.9 && !hay(loco1.ev, 'caida'), `con toda la práctica aguanta (${loco1.max.toFixed(0)}° de máxima)`);
  const sinCaidas = caballito({ toques: 5, caidas: false });
  assert.ok(hay(sinCaidas.ev, 'baja', 'tope') && !hay(sinCaidas.ev, 'caida'), 'con caidas: false, pasar del tope solo lo baja');
  const frena = caballito({ freno: true, T: 0.2 });
  assert.ok(hay(frena.ev, 'baja', 'freno'), 'frenar lo baja');
  const b = new Bici(); const v = b.vCrucero; rodar(b, dt, { v }); b.saltar(true); rodar(b, 0.6, { v }); b.saltar(false); rodar(b, 0.5, { sostenido: true });
  assert.ok(b.cab.arriba && b.pose.cabeceo > 0.1, 'arriba, la nariz se levanta en la pose');
  assert.ok(b.giro < 1, 'en el caballito el manubrio gira menos');
  b.saltar(true); const ev = rodar(b, 1); b.saltar(false);
  assert.ok(hay(ev, 'baja', 'salto') && hay(ev, 'salto'), 'oprimir «Saltar» en el caballito salta desde él');
}

/* ---------- 7. el derrape ---------- */
{
  const b = new Bici(); const v = b.vCrucero; const ev = rodar(b, 0.5, { freno: true, giro: 0.8, v });
  assert.ok(hay(ev, 'derrape') && b.derrape > 0.3 && b.giro > 1.5 && b.freno, `frenando rápido y de lado derrapa (${b.derrape.toFixed(2)} rad)`);
  assert.ok(b.pose.derrape > 0.3, 'la cola se va en la pose');
  rodar(b, 0.8, { v, giro: 0.8 });
  assert.ok(Math.abs(b.derrape) < 0.02 && b.giro === 1, 'sin el freno vuelve derecha');
  const izq = new Bici(); rodar(izq, 0.5, { freno: true, giro: -0.8, v });
  assert.ok(izq.derrape < -0.3, 'hacia el otro lado, al otro lado');
  const despacio = new Bici(); rodar(despacio, 0.5, { freno: true, giro: 0.8, v: 0.2 * v });
  assert.ok(Math.abs(despacio.derrape) < 0.02, 'despacio no derrapa');
}

/* ---------- 8. las caídas ---------- */
function choque(golpe, hab, { vel = 1, caidas = true } = {}) {
  const b = new Bici({ caidas }); const v = b.vCrucero * vel; rodar(b, dt, { hab, v });
  const ev = b.paso(dt, { v, golpe, hab }); return { b, ev };
}
{
  assert.ok(hay(choque(1, 0).ev, 'caida', 'choque'), 'un choque de frente y rápido tumba sin práctica');
  assert.ok(!hay(choque(1, 1).ev, 'caida'), 'con toda la práctica, no');
  assert.ok(!hay(choque(0.5, 0).ev, 'caida'), 'de lado, no');
  assert.ok(!hay(choque(1, 0, { vel: 0.4 }).ev, 'caida'), 'despacio, no');
  assert.ok(!hay(choque(1, 0, { caidas: false }).ev, 'caida'), 'con caidas: false, nunca');
  const { b } = choque(1, 0); let maxLadeo = 0, toco = true, giro = 1, sigue = true;
  const ev = rodar(b, 2, { toques: 4, sostenido: true, cada: x => { if (x.cayendo) { maxLadeo = Math.max(maxLadeo, Math.abs(x.pose.ladeo)); if (x.toque() !== false) toco = false; if (x.sigue) sigue = false; giro = Math.min(giro, x.giro); } } });
  const arriba = primero(ev, 'arriba');
  assert.ok(arriba && Math.abs(arriba.t - (b.t - 2 + PEDALEO.caida)) < 0.05, `vuelve a montar a los ${PEDALEO.caida} s`);
  assert.ok(maxLadeo > 1.2 && maxLadeo < 1.4, `se va de lado (${grados(maxLadeo).toFixed(0)}°)`);
  assert.ok(Math.abs(b.pose.ladeo) < 1e-9 && !b.pose.caido, 'y vuelve derecha');
  assert.ok(toco && giro === 0 && sigue, 'mientras cae, nada responde');
  const c = new Bici(); assert.equal(c.caer('carro'), true); assert.equal(c.caer('carro'), false, 'no se cae dos veces');
  assert.ok(hay(c.paso(dt, { v: 0 }), 'caida', 'carro'), 'la caída que el juego pide llega en los eventos');
  assert.equal(new Bici({ caidas: false }).caer('carro'), false);
}

/* la pose y el estado son números, para el dibujo y RUN_CITY.estado() */
{
  const b = new Bici(); rodar(b, 1, { toques: 3 });
  for (const [k, x] of Object.entries(b.pose)) if (k !== 'caido') assert.ok(Number.isFinite(x), `la pose ${k} es un número`);
  for (const [k, x] of Object.entries(b.estado())) assert.ok(Number.isFinite(x), `el estado ${k} es un número`);
  assert.ok(b.pose.agachado > 0.2, 'a toques, quien pedalea se agacha');
}

console.log(`✓ la bici de mundo abierto: el aire de Medellín frena un ${coma((1 - AIRE_MEDELLIN / 1.225) * 100)} % menos que el de la costa; `
  + `120 W dan ${coma(kmh(velocidadCon(120)))} km/h, la arrancada ${coma(kmh(velocidadCon(400)))} y ${coma(kmh(velocidadCon(600)))}; `
  + `el rebufo ahorra un 29 a 33 % del aire; a toques rinde más hasta que se acaba el aliento; el salto de conejo sube de 25 a 66 cm; `
  + `el caballito se sostiene pedaleando y se va para atrás a 5 toques por segundo sin práctica; el derrape y las caídas suaves responden a la habilidad`);
