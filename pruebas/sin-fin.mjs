#!/usr/bin/env node
/* Run City · pruebas/sin-fin.mjs — el sin fin común (B2 del pedido del autor del 12‑dic): comun/sin-fin/.
   1. Igualdad con el original: las 35 partidas que jugó el bot de Run Scooter (RunRunZero tal cual, en
      pruebas/datos/sin-fin-original.json) dan lo mismo, cifra por cifra, con el módulo común (run-scooter.js).
   2. Los ganchos:
      · la pendiente de verdad cuesta y desboca;
      · sin esquinas ni cruces inventados cuando la ruta los pone;
      · la fase del semáforo de verdad.
   3. RutaReal: la distancia, el rumbo, la derecha, la pendiente y el corte.
   4. El Corredor sobre una rejilla de calles de prueba, con el bot del original:
      · la ruta nunca se acaba;
      · los cruces quedan libres y respetan la separación;
      · doblar a la derecha en el carril 4 lleva la ruta por la calle de la derecha;
      · en el carril del medio se sigue derecho;
      · la misma semilla da la misma partida.
      Sin teletransportes: el carril se cambia con la orden ⟶ (R), como en el juego.
   5. El jugo de cada evento y la escena: cada cuadro de la partida se dibuja en Three.js sin errores, sin números que no lo
      son y sin nada lejos de la ruta. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as THREE from '../comun/three.js';
import { RS, RutaReal, Corredor, jugo, SEPARACION_CRUCES } from '../comun/sin-fin/corredor.js';
import { EscenaSinFin, PosturaJugador, CamaraSinFin, ADELANTE } from '../comun/sin-fin/escena.js';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const HP = Math.PI / 2;
let pasos = 0;
const ok = (c, m) => { assert.ok(c, m); pasos++; };
const casi = (a, b, e, m) => ok(Math.abs(a - b) <= e, m + ' (' + a + ' ≈ ' + b + ')');
const angulo = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------- 1. igualdad con el original ---------- */
{
  const oro = JSON.parse(fs.readFileSync(RAIZ + 'pruebas/datos/sin-fin-original.json', 'utf8'));
  ok(oro.casos.length === 35, '35 partidas del original');
  let m = 0;
  for (const { o, r } of oro.casos) {
    const mio = JSON.parse(JSON.stringify(RS.simulate(o)));
    assert.deepStrictEqual(mio, r, 'la partida ' + JSON.stringify(o) + ' da distinto que el original'); pasos++;
    m += mio.dist;
  }
  console.log('✓ 1 · las 35 partidas del original (' + oro.origen.split(' (')[0] + ') dan lo mismo con el módulo: ' + m + ' m');
}

/* ---------- 2. los ganchos ---------- */
{
  /* la pendiente: 20 s en bici subiendo un 10 %, plano y bajando un 10 % */
  const corre = pend => { const g = RS.newGame({ seed: 7, veh: 'bike', mult: 1, ganchos: pend == null ? undefined : { pend: () => pend } }); g.nextDel = Infinity; g.obs.length = 0; for (let i = 0; i < 20 * 120; i++) { if (g.obs.length) g.obs.length = 0; RS.step(g, RS.DT, null); } return g; };
  const sube = corre(0.1), plano = corre(0), baja = corre(-0.1);
  ok(sube.p.sl === 0.1 && baja.p.sl === -0.1, 'P.sl es la pendiente que da la ruta');
  ok(sube.p.s < plano.p.s && plano.p.s < baja.p.s, 'subir cuesta y bajar desboca (' + [sube, plano, baja].map(g => g.p.s.toFixed(0)).join(' < ') + ' m)');
  /* sin esquinas ni cruces inventados */
  const cuenta = ganchos => {
    const g = RS.newGame({ seed: 1234, veh: 'bike', mult: 1, ganchos }); let esquinas = 0, cruces = 0, vistos = new Set();
    for (let i = 0; i < 150 * 120 && g.p.alive; i++) {
      RS.step(g, RS.DT, i % 3 === 0 ? RS.aiThink(g, 1) : null);
      for (const c of g.corners) if (!vistos.has(c)) { vistos.add(c); esquinas++; }
      for (const X of g.xs) if (!vistos.has(X)) { vistos.add(X); cruces++; }
    }
    return { esquinas, cruces, s: g.p.s };
  };
  const libre = cuenta(undefined), real = cuenta({ sinEsquinas: true, sinCruces: true });
  ok(libre.esquinas + libre.cruces > 0, 'el original inventa esquinas y cruces (' + libre.esquinas + ' y ' + libre.cruces + ' en ' + libre.s.toFixed(0) + ' m)');
  ok(real.esquinas === 0 && real.cruces === 0, 'con la ruta de verdad no se inventa ninguno (' + real.s.toFixed(0) + ' m)');
  /* el semáforo de verdad */
  const X = { s: 100, off: 3, id: 1 };
  ok(RS.lightAt(X, 0) === 0, 'sin fase, el desfase inventado: verde');
  X.fase = () => 7; ok(RS.lightAt(X, 0) === 1, 'con fase: ámbar');
  X.fase = () => 10; ok(RS.lightAt(X, 0) === 2 && RS.crossCars(X, 0, []).length > 0, 'con fase: rojo, y cruzan carros');
  console.log('✓ 2 · los ganchos: la pendiente de verdad, sin esquinas ni cruces inventados y el semáforo de verdad');
}

/* ---------- 3. RutaReal ---------- */
{
  const r = new RutaReal([[0, 0, 0], [0, 0, 0.01], [0, 1, 10], [0, 2, 20], [10, 3, 20], [20, 4, 20]]);
  ok(r.n === 5, 'el punto repetido a menos de 5 cm se salta');
  casi(r.L, 40, 1e-9, 'la distancia acumulada (en planta)');
  const a = r.en(5); casi(a.rumbo, 0, 1e-9, 'hacia el norte, rumbo 0'); casi(a.pend, 0.1, 1e-9, 'la pendiente: 1 m cada 10 m');
  const b = r.en(34); casi(b.rumbo, HP, 1e-9, 'hacia el oriente, rumbo π/2');
  const d = r.aMundo(5, 1, 0.5); casi(d.x, 1, 1e-9, 'la derecha del que va al norte es el oriente'); casi(d.h, 1, 1e-9, 'la altura sobre la ruta');
  const e = r.aMundo(34, 1); casi(e.z, 19, 1e-9, 'la derecha del que va al oriente es el sur');
  const p = r.punto(25); casi(p[0], 5, 1e-9, 'el punto a 25 m'); casi(p[1], 2.5, 1e-9, 'su altura');
  r.recortar(3); ok(r.n === 3 && r.L === 20, 'el corte en una esquina');
  console.log('✓ 3 · RutaReal: distancia, rumbo, derecha, pendiente y corte');
}

/* ---------- 4. el Corredor sobre una rejilla de calles ---------- */
/* una rejilla de prueba: cada 120 m una esquina con calle a la izquierda y a la derecha, y a mitad de cuadra un semáforo (los
   carros, de la lógica) */
class Rejilla {
  constructor(paso = 120) { this.paso = paso; this.n = 0; this.ult = null; this.tomadas = []; }
  _tramo(co, x, z, hx, hz) {
    const pts = []; for (let d = 10; d <= this.paso + 1e-9; d += 10) pts.push([x + hx * d, 0, z + hz * d]);
    co.ruta.agregar(pts);
    const i = co.ruta.n - 1, s = co.ruta.L, q = co.ruta.p[i], n = ++this.n;
    const ops = [{ giro: -HP, hx: -hz, hz: hx, nombre: 'la calle ' + n }, { giro: HP, hx: hz, hz: -hx, nombre: 'la carrera ' + n }, { giro: 0, hx, hz }];
    co.esquina(s, i, ops, ops[2]); co.cruce(s - 60, {});   /* el semáforo, a mitad de cuadra (un paso peatonal) */
    this.ult = { x: q[0], z: q[2], hx, hz };
    return true;
  }
  extender(co) { if (!co.ruta.n) co.ruta.agregar([[0, 0, 0]]); const u = this.ult || { x: 0, z: 0, hx: 0, hz: 1 }; return this._tramo(co, u.x, u.z, u.hx, u.hz); }
  tomar(co, c, op) { this.tomadas.push(op.nombre); const q = co.ruta.p[c.iRuta]; this._tramo(co, q[0], q[2], op.hx, op.hz); }
}
const escena = new THREE.Scene(), vista = new EscenaSinFin({ escena }), postura = new PosturaJugador(), camara = new CamaraSinFin(), cam = new THREE.PerspectiveCamera(60, 412 / 860, 0.1, 900);
vista.precargar();
const eventos = new Map();
const mat = new THREE.Matrix4(), pos = new THREE.Vector3();
let cuadros = 0, instancias = 0;
/* un cuadro: el jugo de cada evento y la escena entera, revisada */
function cuadro(co, t, dt) {
  const g = co.g;
  for (const e of co.tomarEventos()) {
    const j = jugo(e, g); eventos.set(e.k, (eventos.get(e.k) || 0) + 1);
    if (j) for (const k of ['texto', 'mal', 'aviso']) if (j[k] != null) assert.ok(typeof j[k] === 'string' && !/undefined|NaN|null/.test(j[k]), 'el texto de «' + e.k + '»: ' + j[k]);
    vista.alEvento(e, j, g); postura.alEvento(j); camara.alEvento(j);
  }
  vista.dibujar(co, t, dt);
  const yo = co.ruta.aMundo(g.p.s, g.p.x, g.p.y);
  for (const L of vista.lotes.values()) {
    if (!L) continue;
    assert.ok(L.malla.count <= L.cap, 'cabe en su lote: ' + L.malla.name);
    for (let i = 0; i < L.malla.count; i++) {
      L.malla.getMatrixAt(i, mat); assert.ok(mat.elements.every(Number.isFinite), 'matriz finita en ' + L.malla.name);
      pos.setFromMatrixPosition(mat); assert.ok(Math.hypot(pos.x - yo.x, pos.z + yo.z) < ADELANTE + 60, L.malla.name + ' lejos de la ruta: ' + pos.toArray().map(v => v.toFixed(0)));
      instancias++;
    }
  }
  const po = postura.calcular(g, t, dt); assert.ok(Number.isFinite(po.alabeo + po.cabeceo + po.giro + po.mortal), 'la postura es finita');
  camara.poner(cam, co, dt, 412 / 860); assert.ok(cam.position.toArray().every(Number.isFinite) && Number.isFinite(cam.fov), 'la cámara es finita');
  cuadros++;
}
function jugar(co, seg, alCuadro = null) {
  const dt = 1 / 30;
  vista.ocultar(); camara.empezar(cam);   /* como al entrar a una carrera: nada de la anterior */
  for (let i = 0; i < seg * 30 && co.vivo; i++) {
    if (alCuadro) alCuadro(co); co.paso(dt); cuadro(co, i * dt, dt);
    ok(co.ruta.L > co.g.p.s + RS.VIEW, 'la ruta va por delante (' + co.ruta.L.toFixed(0) + ' m, el jugador en ' + co.g.p.s.toFixed(0) + ')');
  }
}
{
  const fuente = new Rejilla(), co = new Corredor({ ruta: new RutaReal(), fuente, veh: 'bike', semilla: 4242, entregas: true });
  co.bot = true; camara.empezar(cam);
  /* con el bot hasta 60 m antes de la 3.ª esquina; ahí, a mano: ⟶ al carril 4 y se dobla a la derecha */
  const tercera = () => co.g.corners.filter(c => c.real).sort((a, b) => a.s - b.s).find(c => c.s > 300);
  const vistas = new Set(), crucesVistos = new Set();   /* la lógica olvida las esquinas y los cruces que quedaron atrás: se anotan al verlos */
  /* después, en la esquina siguiente, por el carril 2 o 3: se sigue derecho */
  let objetivo = null, derecho = null, tomadasAntes = 0, tomadasDespues = null;
  const siguiente = s => co.g.corners.filter(c => c.real && !c.done && c.s > s + 60).sort((a, b) => a.s - b.s)[0];
  jugar(co, 120, c => {
    const P = c.g.p;
    for (const x of c.g.corners) if (x.real) vistas.add(x);
    for (const X of c.g.xs) if (X.s < P.s) crucesVistos.add(X);   /* los que de verdad pasó (no los de una calle que no tomó) */
    if (!objetivo) { const e = tercera(); if (e && !e.done && P.s > e.s - 60) { objetivo = e; c.bot = false; } }
    else if (!objetivo.done) { if (P.lane < 3 && !c.cola.length) c.pedir('R'); }
    else if (!derecho) { const e = siguiente(objetivo.s); c.bot = true; if (e && P.s > e.s - 60) { derecho = e; c.bot = false; tomadasAntes = fuente.tomadas.length; } }
    else if (!derecho.done) { if (!c.cola.length) { if (P.lane === 0) c.pedir('R'); else if (P.lane === 3) c.pedir('L'); } }
    else { if (tomadasDespues == null) tomadasDespues = fuente.tomadas.length; c.bot = true; }
  });
  const g = co.g, P = g.p;
  ok(g.turns >= 1 && fuente.tomadas.length >= 1, 'dobló en una esquina de verdad (' + fuente.tomadas.join(', ') + ')');
  const giros = [...vistas].filter(c => c.done);
  ok(giros.length >= 2, 'pasó por varias esquinas de verdad (' + giros.length + ')');
  /* la ruta tomó la calle de la derecha: el rumbo, 30 m después de esa esquina, es el de antes + 90° */
  const e3 = objetivo;
  ok(!!e3 && e3.done && fuente.tomadas.includes(e3.der.nombre), 'en el carril 4 dobló a la derecha (' + (e3 && e3.der.nombre) + ')');
  if (e3) casi(angulo(co.ruta.en(e3.s + 30).rumbo - co.ruta.en(e3.s - 30).rumbo), HP, 0.05, 'después de doblar a la derecha la ruta va 90° a la derecha');
  ok((eventos.get('turn') || 0) >= 1, 'el evento de doblar');
  ok(!!derecho && derecho.done && tomadasDespues === tomadasAntes && (eventos.get('straight') || 0) >= 1, 'en el carril del medio se siguió derecho (esquina ' + (derecho && derecho.s.toFixed(0) + (derecho.done ? ' pasada' : ' sin pasar')) + ', jugador en ' + P.s.toFixed(0) + (P.alive ? '' : ', terminó por ' + g.cause) + ', tomadas: ' + fuente.tomadas.join(', ') + ')');
  if (derecho) casi(angulo(co.ruta.en(derecho.s + 30).rumbo - co.ruta.en(derecho.s - 30).rumbo), 0, 0.05, 'y la ruta sigue con el mismo rumbo');
  /* los cruces: con la separación y libres de obstáculos */
  const xs = [...crucesVistos].map(X => X.s).sort((a, b) => a - b);
  for (let i = 1; i < xs.length; i++) ok(xs[i] - xs[i - 1] >= SEPARACION_CRUCES, 'la separación entre cruces');
  ok(crucesVistos.size >= 3, 'pasó por ' + crucesVistos.size + ' cruces con semáforo');
  for (const X of g.xs) if (X.prep) for (const o of g.obs) if (o.alive && !o.T.moving && o.t !== 'wall' && o.t !== 'median') ok(Math.abs(o.s - X.s) > o.hd + 6, 'el cruce en ' + X.s.toFixed(0) + ' m queda libre (hay ' + o.t + ')');
  ok(P.s > 900, 'la partida avanzó (' + P.s.toFixed(0) + ' m, ' + Math.round(g.score) + ' puntos, ' + (P.alive ? 'viva' : 'terminó por ' + g.cause) + ')');
  console.log('✓ 4 · el Corredor en la rejilla: ' + P.s.toFixed(0) + ' m, ' + giros.length + ' esquinas, dobló por ' + fuente.tomadas.join(' y ') + ', ' + crucesVistos.size + ' cruces pasados, a ≥ ' + SEPARACION_CRUCES + ' m y libres');
  /* la misma semilla da la misma partida */
  const otra = new Corredor({ ruta: new RutaReal(), fuente: new Rejilla(), veh: 'bike', semilla: 4242 }), de = new Corredor({ ruta: new RutaReal(), fuente: new Rejilla(), veh: 'bike', semilla: 4242 });
  otra.bot = de.bot = true;
  for (let i = 0; i < 40 * 30; i++) { otra.paso(1 / 30); de.paso(1 / 30); }
  ok(otra.g.p.s === de.g.p.s && otra.g.score === de.g.score, 'la misma semilla, la misma partida (' + otra.g.p.s.toFixed(1) + ' m)');
  /* un carro del cruce no mata cuando el cruce es del valle (X.real): esos carros los pone el tráfico del juego */
  const real = new Corredor({ ruta: new RutaReal(), fuente: new Rejilla(), veh: 'bike', semilla: 99 });
  real.bot = true; for (const X of real.g.xs) { X.real = true; X.fase = () => 10; }
  let muertesCruce = 0;
  for (let i = 0; i < 60 * 30 && real.vivo; i++) { real.paso(1 / 30); for (const X of real.g.xs) if (!X.real) { X.real = true; X.fase = () => 10; } if (!real.vivo && real.g.cause === RS.CARX.T.name) muertesCruce++; }
  ok(muertesCruce === 0, 'ningún carro inventado en los cruces del valle');
  console.log('✓ 4 · la misma semilla da la misma partida y en los cruces del valle no hay carros inventados');
}

/* ---------- 5. el jugo y la escena ---------- */
{
  /* otra partida a pie (parkour) y otra en patineta (trucos), para pasar por más eventos y modelos */
  for (const [veh, semilla] of [['foot', 77], ['skate', 78], ['moto', 79]]) { const co = new Corredor({ ruta: new RutaReal(), fuente: new Rejilla(150), veh, semilla }); co.bot = true; jugar(co, 60); }
  const vistos = [...eventos.keys()].sort();
  ok(vistos.length >= 15, 'pasó por ' + vistos.length + ' clases de eventos');
  const modelos = [...vista.lotes.entries()].filter(([, L]) => L).map(([k]) => k);
  ok(modelos.length >= 40, 'armó ' + modelos.length + ' modelos');
  ok(instancias > 20000, 'dibujó ' + instancias + ' piezas en ' + cuadros + ' cuadros');
  vista.ocultar(); ok([...vista.lotes.values()].every(L => !L || (!L.malla.visible && L.malla.count === 0)), 'al salir no queda nada');
  console.log('✓ 5 · el jugo de ' + vistos.length + ' clases de eventos (' + vistos.join(', ') + ') y la escena: ' + cuadros + ' cuadros, ' + instancias + ' piezas, ' + modelos.length + ' modelos');
}
console.log('✓ el sin fin común: ' + pasos + ' comprobaciones');
