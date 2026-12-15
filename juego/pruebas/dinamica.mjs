/* Run City · prueba sin navegador de la dinámica de los vehículos (juego/src/dinamica.js, el pedido del autor del 3‑dic):
   1. cada vehículo llega en plano a su velocidad real (la que muestra el marcador, v × 3,6) y no la pasa;
   2. la pendiente cuenta: en subida no llega, en bajada la fuerza humana se pasa un poco (hasta 1,45 × vmax) y el motor no; en
      una calle empinada (26 % y 35 %) arranca, baja de cambio y sube despacio, sin quedarse clavado;
   3. el giro respeta el agarre (a_lat = v·ω ≤ agarre) y el radio, y con la palanca libre llega al rumbo pedido sin pasarse;
   4. los de dos ruedas se inclinan hacia adentro de la curva, el carro se balancea apenas hacia afuera y la nariz sube en las
      subidas; 5. el frenado es el real (de 50 km/h a cero, un carro en unos 13 m); 6. carro, camión, moto, motoneta, triciclo y
      los tres de las carreras no saltan. */
import assert from 'node:assert/strict';
import { VEHICULOS, perfilDinamico, pasoDinamico, poseDinamica, omegaMax, G } from '../src/dinamica.js';

const dt = 1 / 60, grados = r => r * 180 / Math.PI;
const rodar = (P, c, T, s0 = {}) => { let s = { x: 0, z: 0, v: 0, rumbo: 0, w: 0, ...s0 }; for (let t = 0; t < T; t += dt) s = pasoDinamico(s, c, dt, P); return s; };
const resumen = [];
for (const id of Object.keys(VEHICULOS)) {
  const P = perfilDinamico(id), V = VEHICULOS[id];
  /* 1. la máxima real en plano */
  const plano = rodar(P, { avance: 1, pend: 0 }, 60);
  assert.ok(Math.abs(plano.v * 3.6 - V.vmax) < V.vmax * 0.02 + 0.3, `${id}: en plano llega a ${(plano.v * 3.6).toFixed(1)} km/h (real: ${V.vmax})`);
  /* 2. la pendiente: subir al 10 % cuesta; bajar al 20 %, el motor se sostiene y la fuerza humana se deja ir con tope */
  const sube = rodar(P, { avance: 1, pend: 0.1 }, 60), baja = rodar(P, { avance: 1, pend: -0.2 }, 60);
  assert.ok(sube.v <= plano.v + 0.05, `${id}: subiendo al 10 % no va más rápido (${(sube.v * 3.6).toFixed(1)} km/h)`);
  if (V.motor) assert.ok(baja.v * 3.6 <= V.vmax + 4, `${id}: en bajada el motor frena en la máxima (${(baja.v * 3.6).toFixed(1)} km/h)`);
  else assert.ok(baja.v > plano.v && baja.v <= P.vmax * 1.45 + 0.6, `${id}: en bajada se pasa con tope (${(baja.v * 3.6).toFixed(1)} km/h)`);
  /* una calle empinada (26 % y 35 %): arranca quieto en ella, baja de cambio y sube despacio, sin quedarse clavado */
  for (const pend of [0.26, 0.35]) {
    const empinada = rodar(P, { avance: 1, pend }, 40);
    assert.ok(empinada.v * 3.6 > 2.5 && empinada.v < sube.v, `${id}: sube la calle de ${pend * 100} % despacio y sin quedarse quieto (${(empinada.v * 3.6).toFixed(1)} km/h)`);
  }
  /* 3. el giro con la palanca libre: 90° a la derecha desde la máxima, sin pasarse y sin pasar del agarre */
  let s = { x: 0, z: 0, v: P.vmax, rumbo: 0, w: 0 }, latMax = 0, pasado = 0, t = 0;
  const pose = { alabeo: 0, cabeceo: 0 }; let alabeoMax = 0;
  for (; t < 20; t += dt) {
    s = pasoDinamico(s, { avance: 1, err: Math.PI / 2 - s.rumbo, pend: 0 }, dt, P);
    latMax = Math.max(latMax, s.lat); pasado = Math.max(pasado, s.rumbo - Math.PI / 2);
    poseDinamica(pose, P, { v: s.v, w: s.w, a: s.a, pend: 0 }, dt);
    if (Math.abs(pose.alabeo) > Math.abs(alabeoMax)) alabeoMax = pose.alabeo;
    if (Math.abs(Math.PI / 2 - s.rumbo) < 0.005 && Math.abs(s.w) < 0.01) break;
  }
  assert.ok(t < 12, `${id}: dobla la esquina (${t.toFixed(1)} s)`);
  assert.ok(latMax <= P.agarre + 0.05, `${id}: la aceleración lateral no pasa del agarre (${latMax.toFixed(2)} ≤ ${P.agarre})`);
  assert.ok(grados(pasado) < 3, `${id}: no se pasa del rumbo (${grados(pasado).toFixed(1)}°)`);
  /* 4. la inclinación: a la derecha, los de dos ruedas y las tablas hacia la derecha (alabeo < 0, hacia adentro); el carro hacia
     afuera (alabeo > 0) y poco */
  if (V.inclina === 'carro') assert.ok(alabeoMax > 0 && grados(alabeoMax) < 3.5, `${id}: se balancea apenas hacia afuera (${grados(alabeoMax).toFixed(1)}°)`);
  else {
    const fisica = grados(Math.atan(P.agarre / G)) * (V.inclina === 'tabla' ? 0.6 : 1);
    assert.ok(alabeoMax < 0 && grados(-alabeoMax) <= fisica + 0.5 && grados(-alabeoMax) <= 31.6, `${id}: se inclina hacia adentro lo de la física (${grados(-alabeoMax).toFixed(1)}° ≤ ${fisica.toFixed(1)}°)`);
  }
  /* en la subida, la nariz arriba */
  const q = { alabeo: 0, cabeceo: 0 }; for (let k = 0; k < 120; k++) poseDinamica(q, P, { v: 5, w: 0, a: 0, pend: 0.12 }, dt);
  assert.ok(q.cabeceo > 0.08, `${id}: sube con la nariz arriba (${grados(q.cabeceo).toFixed(1)}°)`);
  /* casi quieto también maniobra (para salir de contra una pared), despacio */
  assert.ok(omegaMax(P, 0) > 0.15 && omegaMax(P, 0) < 1.5, `${id}: maniobra quieto a ${grados(omegaMax(P, 0)).toFixed(0)}°/s`);
  /* 6. los que no saltan */
  if (['auto', 'camion', 'moto', 'moped', 'trike', 'deportivo', 'formula', 'stock'].includes(id)) assert.equal(V.salto, 0, `${id}: no salta`);
  else assert.ok(V.salto > 1.5 && V.salto * V.salto / (2 * G) < 0.6, `${id}: el salto es de un vehículo de verdad (${(V.salto * V.salto / (2 * G)).toFixed(2)} m)`);
  resumen.push(`${id} ${V.vmax}`);
}
/* 5. el frenado del carro desde 50 km/h y la bici desde 30 */
const frenar = (id, kmh) => { const P = perfilDinamico(id); let s = { x: 0, z: 0, v: kmh / 3.6, rumbo: 0, w: 0 }; while (s.v > 0) s = pasoDinamico(s, { avance: 0, freno: true, pend: 0 }, dt, P); return s.z; };
/* la bici sube una calle de 26 % a la velocidad que da su potencia, no a la de antes (se quedaba en 0,6 m/s). Desde el 15‑dic
   (el autor: «más rápidos y mejor llevados») la potencia es la de quien pedalea con ganas: unos 13 km/h (antes 7), todavía
   mucho menos que los 35 del plano. Lo que se prueba sigue igual: lo empinado se sube despacio y sin quedarse clavado */
const bici26 = rodar(perfilDinamico('bike'), { avance: 1, pend: 0.26 }, 40).v * 3.6;
assert.ok(bici26 > 11 && bici26 < 16 && bici26 < perfilDinamico('bike').vmax * 3.6 / 2, `la bici sube el 26 % a ${bici26.toFixed(1)} km/h`);
const dAuto = frenar('auto', 50), dBici = frenar('bike', 30);
assert.ok(dAuto > 10 && dAuto < 16, `el carro frena de 50 km/h en ${dAuto.toFixed(1)} m`);
assert.ok(dBici > 5 && dBici < 10, `la bici frena de 30 km/h en ${dBici.toFixed(1)} m`);
/* las mejoras de la racha: la brisa sube la máxima y la goma el agarre */
assert.ok(perfilDinamico('bike', 1.15).vmax > perfilDinamico('bike').vmax && perfilDinamico('bike', 1, 1.3).agarre > perfilDinamico('bike').agarre, 'la brisa y la goma pegajosa se notan');
assert.equal(perfilDinamico('foot'), null); assert.equal(perfilDinamico('jetpack'), null);
console.log(`✓ la dinámica real de los vehículos: ${resumen.join(', ')} km/h en plano; subir cuesta (lo empinado, despacio y sin quedarse clavado) y bajar empuja (con tope), el giro no pasa del agarre ni del rumbo, los de dos ruedas se inclinan hacia adentro y el carro apenas hacia afuera, la nariz sube en las subidas, el carro frena de 50 km/h en ${dAuto.toFixed(1)} m y la bici de 30 en ${dBici.toFixed(1)} m; carro, camión, moto, motoneta y triciclo no saltan`);
