#!/usr/bin/env node
/* Run City · el choque que desliza (A‑P3 de PAKO 2, motor 5.8.0), en el jugador de verdad (juego/src/jugador.js), sin navegador.
   Una pared en z = 10 (lo sólido, más allá) y el jugador que la busca a toda marcha, con el manubrio derecho (sin tocar el giro):
   1. en bici a toda marcha (35 km/h desde el 15‑dic; antes 30, la real del 3‑dic), de refilón (30°): no se cae, conserva el 70 % o más, sigue de largo por el borde y nunca entra en la pared;
   2. a pie, rozando a 20°: sigue caminando por el borde, sin girar (la cámara sigue el rumbo y no debe dar la vuelta sola);
   3. en bici, de frente: es un golpe y se cae, como antes (lo que el plan llama chocar de verdad). Contra la pared nunca queda peor
      que en la 0.30: a 70°, 80°, 87° y 90° llega por el borde por lo menos tan lejos como sin el choque del motor, y a 70°, más del doble;
   4. en bici, de frente pero despacio (3 m/s, unos 11 km/h): no se cae. Con la física real, de frente se cae desde 15 km/h;
   5. sin el choque del motor (una copia vieja), el jugador choca como antes, sin errores;
   6. el juego lo toma del motor: motor.js lo expone y principal.js se lo pasa al jugador; el golpe suena (y el roce no);
   7. en un rincón, la palanca siempre manda: con un giro sostenido hacia cualquier lado, la bici sale de la esquina. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import * as THREE from '../../comun/three.js';
import { Jugador } from '../src/jugador.js';
import { pasoArcade, choquePared } from '../../motor/src/fisica/arcade.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const vehiculos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/run-city/vehiculos.json'), 'utf8'));
const PARED = 10, dt = 1 / 60;
/* el mundo de la prueba: plano, sin agua, y una pared que saca el círculo del jugador como lo hace el mundo (resolver) */
const mundo = {
  datos: new Map(), rejObs: new Map(), idSector: () => 'S0', *_cerca() {},
  superficie: () => ({ h: 0, puente: false }), agua: () => false, puedeNadar: () => false, nivelAgua: () => 0,
  resolver: (x, z, r) => z > PARED - r ? [x, PARED - r - 0.01] : [x, z],
  enRecintoAeropuerto: () => false, sueloEn: () => ({ tipo: 'via', color: [0.5, 0.5, 0.5] })
};
const ang = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
/* el jugador a toda marcha hacia la pared, con un ángulo θ respecto a ella (0° = paralelo, 90° = de frente) */
function contraLaPared({ vehiculo = 'bike', grados, velocidad = null, segundos = 1.2, conChoque = true }) {
  const J = new Jugador({ escena: new THREE.Scene(), mundo, vehiculos, x: 0, z: PARED - 1.2, rumbo: 0, pasoArcade, choquePared: conChoque ? choquePared : null });
  if (vehiculo !== 'foot') J.cambiarVehiculo(vehiculo);
  const th = grados * Math.PI / 180;
  J.e.rumbo = Math.atan2(Math.cos(th), Math.sin(th));   /* x a lo largo de la pared, z hacia ella */
  J.e.velocidad = velocidad ?? J.perfil().velocidadMax;
  const r = { vMax: J.perfil().velocidadMax, v0: J.e.velocidad, rumbo0: J.e.rumbo, caida: 0, zMax: -Infinity, impacto: null, minTrasImpacto: Infinity, golpes: 0 };
  J.alGolpe = () => r.golpes++;   /* en el juego suena (principal.js) */
  for (let i = 0; i < segundos * 60; i++) {
    const antes = J.e.velocidad;
    J.paso(dt, { mx: 0, my: 1, manejo: 'manubrio', correr: false, saltar: false, freno: false }, 0);
    if (!r.impacto && J.e.chocando > 0) r.impacto = { antes, despues: J.e.velocidad };
    if (r.impacto) r.minTrasImpacto = Math.min(r.minTrasImpacto, J.e.velocidad);
    r.caida = Math.max(r.caida, J.e.caida || 0);
    r.zMax = Math.max(r.zMax, J.e.z);
  }
  return { ...r, J, fin: { x: J.e.x, z: J.e.z, v: J.e.velocidad, rumbo: J.e.rumbo } };
}

/* 1. en bici, de refilón */
{
  const r = contraLaPared({ grados: 30 });
  assert.ok(Math.abs(r.vMax - 35 / 3.6) < 0.05, `la bici va a 35 km/h, su máxima desde el 15‑dic (${(r.vMax * 3.6).toFixed(1)})`);
  assert.ok(r.impacto, 'tocó la pared');
  assert.equal(r.caida, 0, 'de refilón no se cae');
  assert.equal(r.golpes, 0, 'de refilón no suena el golpe');
  assert.ok(r.impacto.despues >= 0.7 * r.impacto.antes - 1e-9, `conserva el 70 % o más (${r.impacto.despues.toFixed(2)} de ${r.impacto.antes.toFixed(2)} m/s)`);
  assert.ok(r.minTrasImpacto >= 0.7 * r.v0 - 0.2, `ya no frena en seco contra la pared (lo menos: ${r.minTrasImpacto.toFixed(2)} m/s)`);
  assert.ok(r.zMax <= PARED - r.J.radio + 1e-9, 'nunca entra en la pared');
  assert.ok(Math.abs(ang(r.fin.rumbo, Math.PI / 2)) < 3 * Math.PI / 180, `el rumbo siguió el borde (${(r.fin.rumbo * 180 / Math.PI).toFixed(1)}°)`);
  /* 9 m en 1,2 s a 11 m/s (la de antes): lo mismo en proporción a la velocidad real */
  assert.ok(r.fin.x > 9 * r.v0 / 11, `siguió de largo por el borde (${r.fin.x.toFixed(1)} m en 1,2 s)`);
  /* 10 de 11 m/s con el paso arcade; con la física real la bici recupera con su potencia de verdad: el 85 % o más */
  assert.ok(r.fin.v > 0.85 * r.vMax, `y a toda marcha (${r.fin.v.toFixed(2)} m/s)`);
}
/* 2. a pie, rozando */
{
  const r = contraLaPared({ vehiculo: 'foot', grados: 20 });
  assert.ok(r.impacto, 'a pie también tocó la pared');
  assert.equal(r.caida, 0, 'a pie, rozando, no se cae');
  assert.ok(r.fin.x > 2.5, `sigue caminando por el borde (${r.fin.x.toFixed(2)} m)`);
  assert.ok(Math.abs(ang(r.rumbo0, r.fin.rumbo)) < 1e-9, `a pie no gira contra la pared (${(r.fin.rumbo * 180 / Math.PI).toFixed(1)}°): la cámara no da la vuelta sola`);
  assert.ok(r.zMax <= PARED - r.J.radio + 1e-9, 'a pie nunca entra en la pared');
}
/* 3. en bici, de frente y rápido: un golpe de verdad */
{
  const r = contraLaPared({ grados: 90 });
  assert.ok(r.caida > 0.5, `de frente a toda marcha se cae (caída ${r.caida.toFixed(2)})`);
  assert.equal(r.golpes, 1, 'el golpe suena una vez, aunque siga empujando la pared');
  assert.ok(r.fin.v < 1, `y se queda contra la pared (${r.fin.v.toFixed(2)} m/s)`);
  assert.ok(Math.abs(r.fin.x) < 0.05, 'de frente no se desliza');
  const lejos = {};
  for (const grados of [70, 80, 87, 90]) {
    const nuevo = contraLaPared({ grados, segundos: 4 }), antes = contraLaPared({ grados, segundos: 4, conChoque: false });
    assert.ok(nuevo.fin.x >= antes.fin.x - 1e-9, `de frente a ${grados}°, por el borde llega por lo menos tan lejos como en la 0.30 (${nuevo.fin.x.toFixed(2)} y ${antes.fin.x.toFixed(2)} m)`);
    assert.ok(nuevo.caida > 0.5 && antes.caida > 0.5, `de frente a ${grados}° se cae, como antes`);
    assert.ok(nuevo.zMax <= PARED - nuevo.J.radio + 1e-9, `de frente a ${grados}° nunca entra en la pared`);
    lejos[grados] = [nuevo.fin.x, antes.fin.x];
  }
  assert.ok(lejos[70][0] > 2 * lejos[70][1], `a 70° sigue por el borde más del doble que en la 0.30 (${lejos[70][0].toFixed(2)} y ${lejos[70][1].toFixed(2)} m en 4 s)`);
}
/* 4. en bici, de frente pero despacio */
{
  const r = contraLaPared({ grados: 90, velocidad: 3 });
  assert.equal(r.caida, 0, 'de frente a 3 m/s no se cae');
  assert.equal(r.golpes, 0, 'ni suena el golpe');
}
/* 5. sin el choque del motor: el de antes, sin errores (frena contra la pared) */
{
  const r = contraLaPared({ grados: 30, conChoque: false });
  assert.ok(r.impacto, 'sin el choque del motor también toca la pared');
  assert.ok(r.fin.v < 4, `sin el choque del motor frena como antes (${r.fin.v.toFixed(2)} m/s)`);
  assert.ok(r.zMax <= PARED - r.J.radio + 1e-9, 'y tampoco entra en la pared');
}
/* 7. en un rincón, la palanca siempre manda: una bici con «avanza» metida contra la esquina de dos paredes sale de ahí girando hacia
   cualquiera de los dos lados. El rumbo que sigue el borde no puede ganarle al giro del jugador (lo encontró el recorrido del valle) */
{
  const ESQ = 10;
  const rincon = { ...mundo, resolver: (x, z, r) => [x > ESQ - r ? ESQ - r - 0.01 : x, z > ESQ - r ? ESQ - r - 0.01 : z] };
  for (const lado of [-1, 1]) for (const grados of [80, 45, 10]) {
    const J = new Jugador({ escena: new THREE.Scene(), mundo: rincon, vehiculos, x: ESQ - 0.9, z: ESQ - 0.9, rumbo: 0, pasoArcade, choquePared });
    J.cambiarVehiculo('bike');
    J.e.rumbo = grados * Math.PI / 180;   /* entre la pared de enfrente (x) y la de al lado (z) */
    J.e.velocidad = 4;
    let lejos = 0;
    for (let i = 0; i < 4 * 60; i++) {
      J.paso(dt, { mx: 0, my: 0, giro: lado, manejo: 'avanza', correr: false, saltar: false, freno: false }, 0);
      lejos = Math.max(lejos, Math.hypot(ESQ - J.e.x, ESQ - J.e.z));
    }
    assert.ok(lejos > 4, `girando hacia ${lado > 0 ? 'un lado' : 'el otro'} desde ${grados}° sale del rincón (llegó a ${lejos.toFixed(2)} m de la esquina en 4 s)`);
  }
}
/* 6. el juego lo toma del motor */
{
  const motorJs = fs.readFileSync(path.join(RAIZ, 'juego/src/motor.js'), 'utf8');
  const principal = fs.readFileSync(path.join(RAIZ, 'juego/src/principal.js'), 'utf8');
  assert.ok(/choquePared: \(arcade && arcade\.choquePared\) \|\| null/.test(motorJs), 'motor.js expone el choque del motor');
  assert.ok(principal.includes('choquePared: motor.choquePared'), 'principal.js se lo pasa al jugador');
  assert.ok(principal.indexOf("jugador.alGolpe = () => sonido.tocar('stumble')") > principal.indexOf('const sonido = new Sonido('), 'el golpe suena, con el sonido ya armado');
  const V = JSON.parse(fs.readFileSync(path.join(RAIZ, 'motor/VERSION.json'), 'utf8'));
  assert.ok(V.archivos['src/fisica/arcade.js'], 'la copia del motor trae fisica/arcade.js');
}
console.log('✓ el choque que desliza (A‑P3): de refilón sigue de largo sin caerse, de frente es un golpe, y sin el del motor choca como antes');
