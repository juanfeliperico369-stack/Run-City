#!/usr/bin/env node
/* Run City · el barranco (Fase 2; el autor, 14‑dic: «debería poder tirarme por un barranco»), en el jugador de verdad
   (juego/src/jugador.js), sin navegador. Un mundo plano hasta z = 5 y, desde ahí, una ladera de pendiente p (tan θ) de 30 m de alto
   que termina en plano. El jugador va de frente hacia ella:
   1. a pie, por una ladera de 27° (p = 0,5): la baja caminando, pegado al suelo, como antes;
   2. a pie, por una de 50° (p = 1,2): pierde el pie justo en el borde (no antes), baja por el aire sin meterse nunca bajo el
      suelo, y al caer en la ladera tumba;
   3. a pie, por una de 60° (p = 1,75) y por un barranco (p = 20): el hueco pasa de 8 m y se abre el parapente;
   4. en bici, por una calle de 30 % (p = 0,3, la más empinada del valle): baja rodando, pegada al suelo;
   5. en bici, por una ladera de 45° (p = 1): pierde el piso y cae;
   6. un andén de 20 cm no cuenta como barranco (se mide a 1,5 m). */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import * as THREE from '../../comun/three.js';
import { Jugador, PENDIENTE_BARRANCO } from '../src/jugador.js';
import { pasoArcade, choquePared } from '../../motor/src/fisica/arcade.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const vehiculos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/run-city/vehiculos.json'), 'utf8'));
const dt = 1 / 60, ALTO = 30, BORDE = 5;
const mundoCon = alto => ({
  datos: new Map(), rejObs: new Map(), idSector: () => 'S0', *_cerca() {},
  superficie: (x, z) => ({ h: alto(z), puente: false }), agua: () => false, puedeNadar: () => false, nivelAgua: () => 0,
  resolver: (x, z) => [x, z], enRecintoAeropuerto: () => false, sueloEn: () => ({ tipo: 'tierra', color: [0.5, 0.4, 0.3] })
});
const ladera = p => z => (z <= BORDE ? 0 : -Math.min(ALTO, (z - BORDE) * p));

function bajar({ p, vehiculo = 'foot', segundos = 14, alto = ladera(p) }) {
  const mundo = mundoCon(alto);
  const J = new Jugador({ escena: new THREE.Scene(), mundo, vehiculos, x: 0, z: 0, rumbo: 0, pasoArcade, choquePared });
  if (vehiculo !== 'foot') J.cambiarVehiculo(vehiculo);
  const r = { aire: 0, bajoSuelo: 0, caida: 0, parapente: false, barranco: 0, zFin: 0, zPrimero: null };
  J.alBarranco = () => { if (!r.barranco) r.zPrimero = J.e.z; r.barranco++; };
  for (let i = 0; i < segundos * 60; i++) {
    J.paso(dt, { mx: 0, my: 1, manejo: 'libre', correr: false, saltar: false, freno: false }, 0);
    if (!J.e.enSuelo) r.aire++;
    r.bajoSuelo = Math.max(r.bajoSuelo, alto(J.e.z) - J.e.y);
    r.caida = Math.max(r.caida, J.e.caida || 0);
    r.parapente = r.parapente || !!J.parapente;
    if (J.e.z > BORDE + ALTO / Math.max(p, 0.01) + 3 && J.e.enSuelo) break;
  }
  r.zFin = J.e.z; r.yFin = J.e.y;
  return r;
}

assert.deepEqual({ ...PENDIENTE_BARRANCO }, { pie: 1, ruedas: 0.75 });
{
  const r = bajar({ p: 0.5 });
  assert.equal(r.barranco, 0, 'a pie, 27°: no pierde el pie');
  assert.ok(r.aire < 3, `y baja pegado al suelo (${r.aire} pasos en el aire)`);
  assert.ok(r.yFin < -ALTO + 0.1, 'llega abajo');
  console.log('✓ 1 · a pie por una ladera de 27°: la baja caminando');
}
{
  const r = bajar({ p: 1.2 });
  assert.ok(r.barranco >= 1, 'a pie, 50°: pierde el pie');
  assert.ok(r.zPrimero >= BORDE, `en el borde y no antes (z = ${r.zPrimero.toFixed(2)})`);
  assert.ok(r.aire > 30, `baja por el aire (${r.aire} pasos)`);
  assert.ok(r.bajoSuelo < 0.05, `sin meterse bajo el suelo (${r.bajoSuelo.toFixed(3)} m)`);
  assert.ok(r.caida > 0, 'y tumba al rodar');
  console.log(`✓ 2 · a pie por una ladera de 50°: pierde el pie (${r.barranco} veces), baja por el aire y tumba`);
}
{
  for (const p of [1.75, 20]) {
    const r = bajar({ p });
    assert.ok(r.parapente, `por la pendiente ${p} se abre el parapente`);
    assert.ok(r.bajoSuelo < 0.05, 'sin meterse bajo el suelo');
  }
  console.log('✓ 3 · a pie por una ladera de 60° y por un barranco: se abre el parapente');
}
{
  const r = bajar({ p: 0.3, vehiculo: 'bike', segundos: 20 });
  assert.equal(r.barranco, 0, 'en bici, la calle de 30 %: no pierde el piso');
  console.log(`✓ 4 · en bici por una calle de 30 %: baja rodando (${r.aire} pasos en el aire, de las crestas)`);
}
{
  const r = bajar({ p: 1, vehiculo: 'bike' });
  assert.ok(r.barranco >= 1, 'en bici, 45°: pierde el piso');
  assert.ok(r.bajoSuelo < 0.05, 'sin meterse bajo el suelo');
  console.log('✓ 5 · en bici por una ladera de 45°: pierde el piso y cae');
}
{
  const r = bajar({ p: 0, alto: z => (z > BORDE ? -0.2 : 0), segundos: 4 });
  assert.equal(r.barranco, 0, 'un andén de 20 cm no es un barranco');
  console.log('✓ 6 · un andén de 20 cm no cuenta');
}
console.log('✓ el barranco: se pierde el pie en lo empinado y no en la calle');
