/* Run City · prueba de la sensación de juego (plan § 12, R10: nada se siente lento) sobre el paso arcade que usa el juego.
   Mide las curvas con el paso fijo de 60 Hz y falla si se salen de las metas del plan:
   bici de quieta a tope en 1,5–2 s, a pie en ≤ 0,3 s, frenar a fondo en 0,6–0,8 s, rodar hasta parar en 1,2–1,5 s,
   girar 90° a media velocidad en ~0,5 s y la primera respuesta al giro en el primer paso. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pasoArcade as provisional } from '../src/provisional/arcade.js';

/* se miden los dos: el provisional del juego y el del motor (motor/src/fisica/arcade.js), si la copia lo trae */
const delMotor = new URL('../../motor/src/fisica/arcade.js', import.meta.url);
const pasos = [['provisional', provisional]];
if (fs.existsSync(delMotor)) pasos.push(['motor', (await import(delMotor)).pasoArcade]);
for (const [quien, pasoArcade] of pasos) {
const dt = 1 / 60;
function tiempoHasta(estado, mando, perfil, cond, max = 10) { let e = { ...estado }, t = 0; while (!cond(e) && t < max) { e = pasoArcade(e, mando, dt, perfil); t += dt; } return { t, e }; }
const bici = { velocidadMax: 11, pie: false, manejo: 0.94 }, pie = { velocidadMax: 3.5, pie: true, manejo: 3.2 };
const arranque = tiempoHasta({ velocidad: 0 }, { avance: 1 }, bici, e => e.velocidad >= 10.99).t;
assert.ok(arranque >= 1.5 && arranque <= 2.0, 'bici de 0 a tope en ' + arranque.toFixed(2) + ' s');
const arranquePie = tiempoHasta({ velocidad: 0 }, { avance: 1 }, pie, e => e.velocidad >= 3.49).t;
assert.ok(arranquePie <= 0.3, 'a pie en ' + arranquePie.toFixed(2) + ' s');
const freno = tiempoHasta({ velocidad: 11 }, { avance: 0, freno: true }, bici, e => e.velocidad <= 0).t;
assert.ok(freno >= 0.6 && freno <= 0.8, 'frena en ' + freno.toFixed(2) + ' s');
const rodar = tiempoHasta({ velocidad: 11 }, { avance: 0 }, bici, e => e.velocidad <= 0).t;
assert.ok(rodar >= 1.2 && rodar <= 1.5, 'rueda hasta parar en ' + rodar.toFixed(2) + ' s');
const giro = tiempoHasta({ velocidad: 5.5, rumbo: 0 }, { avance: 0.5, giro: 1 }, { ...bici, manejo: 1 }, e => e.rumbo >= Math.PI / 2).t;
assert.ok(giro >= 0.4 && giro <= 0.6, 'gira 90° en ' + giro.toFixed(2) + ' s');
const uno = pasoArcade({ velocidad: 5, rumbo: 0 }, { avance: 1, giro: 1 }, dt, bici);
assert.ok(uno.rumbo > 0, 'el giro responde en el primer paso');
/* la distancia integra bien la aceleración: a tope en 1,8 s recorre v·t/2 */
const d = tiempoHasta({ x: 0, z: 0, velocidad: 0, rumbo: 0 }, { avance: 1 }, bici, e => e.velocidad >= 10.99).e;
assert.ok(Math.abs(d.z - 11 * 1.8 / 2) < 0.4, 'distancia al acelerar ' + d.z.toFixed(2) + ' m');
/* A-P9: por encima de velocidadMax (al soltar «correr» o salir de una bajada) no lanza error y baja suave hacia el tope */
const bajada = pasoArcade({ x: 0, z: 0, velocidad: 7, rumbo: 0 }, { avance: 1, giro: 0, freno: false }, dt, pie);
assert.ok(bajada.velocidad < 7 && bajada.velocidad > 3.5, 'sobre el máximo baja suave (' + bajada.velocidad.toFixed(2) + ')');
console.log(`✓ sensación arcade (§ 12, ${quien}): bici a tope en ${arranque.toFixed(2)} s, a pie en ${arranquePie.toFixed(2)} s, frena en ${freno.toFixed(2)} s, rueda ${rodar.toFixed(2)} s, 90° en ${giro.toFixed(2)} s`);
}
