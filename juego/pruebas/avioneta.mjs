#!/usr/bin/env node
/* Run City · la avioneta (juego/src/avioneta.js), sin navegador, en un mundo de prueba: suelo plano a 0 m, un edificio de 40 m
   (x de 100 a 130, z de −20 a 20), el agua al norte de z = 3000 y el borde del mundo a 4 km. Comprueba:
   - el despegue en la pista: acelera empujando la palanca y despega sosteniendo ⤒ pasando los 24 m/s;
   - sube sosteniendo (gasta combustible) y planea al soltar (lo recupera); nunca pasa de 44 m/s ni de 350 m sobre el suelo;
   - aterriza sola en el suelo plano y se detiene al soltar la palanca; también en la azotea del edificio;
   - contra la pared del edificio, se estrella ('choco'); sobre el agua, cae al agua ('agua');
   - al borde del mundo da la vuelta sola; sobre un sector sin cargar no baja. */
import assert from 'node:assert/strict';
import { nuevaAvioneta, pasoAvioneta, CRUCERO, RAPIDO, TECHO } from '../src/avioneta.js';

const dentroCaja = (x, z, m = 0) => x > 100 - m && x < 130 + m && z > -20 - m && z < 20 + m;
const M = {
  superficie: (x, z, y = Infinity) => ({ h: dentroCaja(x, z) && y >= 39 ? 40 : 0, puente: false }),
  resolver: (x, z, r, y) => { if (y > 40 - 0.3 || !dentroCaja(x, z, r)) return [x, z];   /* como mundo.resolver: sobre el techo no empuja */ const d = [[x - (100 - r), 100 - r, z], [130 + r - x, 130 + r, z]].sort((a, b) => a[0] - b[0])[0]; return [d[1], d[2]]; },
  agua: (x, z) => z > 3000, enIsla: (x, z) => Math.abs(x) < 4000 && Math.abs(z) < 4000, cargado: () => true
};
const nuevo = (x, z, y = 0, rumbo = 0) => ({ x, z, y, vy: 0, rumbo, velocidad: 0, enSuelo: y === 0 });
const dt = 1 / 60;
function volar(A, e, pasos, ctl, sostener, mundo = M, alPaso = null) {
  const ev = []; for (let i = 0; i < pasos; i++) { const r = pasoAvioneta(A, e, ctl, 0, dt, mundo, typeof sostener === 'function' ? sostener(e, i) : sostener); if (r) ev.push([r, i]); alPaso?.(e, i); if (r === 'choco' || r === 'agua') break; } return ev;
}
/* 1. el despegue */
let A = nuevaAvioneta(), e = nuevo(0, -2000), vMax = 0, sobre = 0;
let ev = volar(A, e, 60 * 12, { mx: 0, my: 1 }, (q) => q.velocidad > 20, M, q => { vMax = Math.max(vMax, q.velocidad); });
const despego = ev.find(x => x[0] === 'despego'); assert.ok(despego, 'despega');
assert.ok(despego[1] / 60 < 8, `despega en ${(despego[1] / 60).toFixed(1)} s`);
assert.ok(e.y > 40 && !e.enSuelo, `sube: va a ${e.y.toFixed(0)} m`);
const combustible = A.combustible; assert.ok(combustible < 60, 'subir gasta combustible');
/* 2. planear al soltar, sin pasar los límites */
volar(A, e, 60 * 5, { mx: 0, my: 0, correr: true }, false, M, q => { vMax = Math.max(vMax, q.velocidad); });
assert.ok(e.vy < -2 && e.vy > -3, `planea a ${e.vy.toFixed(1)} m/s`); assert.ok(A.combustible > combustible, 'planeando recupera combustible');
let techo = 0; volar(A, e, 60 * 70, { mx: 0, my: 0 }, true, M, q => { techo = Math.max(techo, q.y); });
assert.ok(techo <= TECHO + 1 && vMax <= RAPIDO + 1e-9, `no pasa de ${TECHO} m (${techo.toFixed(0)}) ni de ${RAPIDO} m/s (${vMax.toFixed(1)})`);
/* 3. el aterrizaje en el plano y el frenado */
A = nuevaAvioneta(); e = { ...nuevo(0, -2500, 60), enSuelo: false, velocidad: CRUCERO, vy: -2.6 };
ev = volar(A, e, 60 * 40, { mx: 0, my: 0 }, false);
assert.ok(ev.some(x => x[0] === 'aterrizo') && e.enSuelo && e.y === 0, 'aterriza en el plano');
volar(A, e, 60 * 8, { mx: 0, my: 0 }, false); assert.ok(e.velocidad < 0.01, `se detiene (${e.velocidad.toFixed(2)} m/s)`);
/* 4. contra la pared del edificio se estrella; 5. en su azotea aterriza */
A = nuevaAvioneta(); e = { ...nuevo(0, 0, 20, Math.PI / 2), enSuelo: false, velocidad: CRUCERO };
ev = volar(A, e, 60 * 10, { mx: 0, my: 0 }, () => false, { ...M, superficie: (x, z, y) => ({ h: dentroCaja(x, z) && y >= 39 ? 40 : 0 }), cargado: () => false });
assert.ok(ev.some(x => x[0] === 'choco') && e.x < 100, 'contra la pared se estrella');
A = nuevaAvioneta(); e = { ...nuevo(101, 0, 40.3, Math.PI / 2), enSuelo: false, velocidad: 8 };
ev = volar(A, e, 60 * 2, { mx: 0, my: 0 }, false);
assert.ok(ev.some(x => x[0] === 'aterrizo') && e.y === 40, `aterriza en la azotea (y = ${e.y})`);
/* 6. el borde del mundo; 7. el agua; 8. un sector sin cargar */
A = nuevaAvioneta(); e = { ...nuevo(3500, 0, 200, Math.PI / 2), enSuelo: false, velocidad: CRUCERO }; let xMax = 0;
volar(A, e, 60 * 40, { mx: 0, my: 0 }, (q) => q.y < 200, M, q => { xMax = Math.max(xMax, q.x); });
assert.ok(xMax < 4000 && A.borde === false, `da la vuelta antes del borde (llegó a x = ${xMax.toFixed(0)})`);
A = nuevaAvioneta(); e = { ...nuevo(0, 3100, 30), enSuelo: false, velocidad: CRUCERO };
ev = volar(A, e, 60 * 30, { mx: 0, my: 0 }, false); assert.ok(ev.some(x => x[0] === 'agua'), 'sobre el agua cae al agua');
A = nuevaAvioneta(); e = { ...nuevo(0, 0, 80), enSuelo: false, velocidad: CRUCERO }; const y0 = e.y;
volar(A, e, 60 * 5, { mx: 0, my: 0 }, false, { ...M, cargado: () => false }); assert.ok(e.y >= y0 - 0.5, 'sobre un sector sin cargar no baja');
console.log(`✓ la avioneta: despega en ${(despego[1] / 60).toFixed(1)} s, sube con ⤒ y planea al soltar (hasta ${TECHO} m y ${RAPIDO} m/s), aterriza en el plano y en una azotea, se estrella contra la pared, cae al agua, da la vuelta al borde del mundo y no baja sobre lo que no ha cargado`);
