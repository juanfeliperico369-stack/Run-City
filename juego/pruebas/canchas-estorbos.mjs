/* Run City · prueba sin navegador de las canchas que no pisan el viaducto ni las estaciones (pedido del autor del 9‑dic: «la
   estación en EnCicla se cruza con una cancha», y que nada se vea ni se juegue tosco). Con las mismas reglas del juego
   (acomodarCancha y los estorbos del mundo del valle, juego/src/mundo.js):
   1. de juguete: la cancha lejos de todo queda igual (el mismo objeto); la que roza el viaducto se corre y se achica dentro de su
      terraza, sin bajar de la medida de su clase, y ya no lo toca; la que queda debajo entera no se pone;
   2. con los datos reales, junto a la estación Universidad (V58_112): las canchas de tenis y de baloncesto que pisaban el viaducto
      ya no lo pisan, y la del Estadio Cincuentenario, que está al lado sin tocarlo, queda como es;
   3. en todo el valle, ninguna cancha que se pone choca con un estorbo, y casi todas quedan como las trae la tubería. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MundoOrbe, acomodarCancha } from '../src/mundo.js';
import { decodificar } from '../../comun/sector-formato.js';

const RAIZ = new URL('../../', import.meta.url).pathname, CIUDAD = RAIZ + 'mundo/valle/ciudad/';
/* el mismo choque que el juego (dos cajas orientadas, por ejes separadores) para comprobar el resultado desde afuera */
const caja = (c, f, hl, hw) => { const l = Math.hypot(f[0], f[1]); return { c, u: [f[0] / l, f[1] / l], hl, hw }; };
const chocan = (A, B) => { const dx = B.c[0] - A.c[0], dz = B.c[1] - A.c[1];
  for (const e of [A.u, [-A.u[1], A.u[0]], B.u, [-B.u[1], B.u[0]]]) { const pr = O => Math.abs(O.u[0] * e[0] + O.u[1] * e[1]) * O.hl + Math.abs(O.u[0] * e[1] - O.u[1] * e[0]) * O.hw; if (Math.abs(dx * e[0] + dz * e[1]) > pr(A) + pr(B)) return false; }
  return true; };
const deCancha = h => caja(h.centro, [Math.cos(h.rumbo), Math.sin(h.rumbo)], h.largo / 2 + 1.5, h.ancho / 2 + 1.5);
const conEstorbo = (h, E) => E.some(e => chocan(deCancha(h), e));

/* 1. de juguete: un viaducto recto de oeste a este por z = 0 (su caja como la arma el mundo: 9 m de tablero y 2 m de holgura) */
{
  const via = [{ ...caja([0, 0], [1, 0], 500, 6.5), r: 500 }];
  const lejos = { tipo: 'cancha', clase: 'futbol', centro: [0, 120], largo: 100, ancho: 64, rumbo: 0, nivel: 1500 };
  assert.equal(acomodarCancha(lejos, via), lejos, 'la cancha lejos del viaducto queda igual, el mismo objeto');
  const roza = { tipo: 'cancha', clase: 'futbol', centro: [0, 40], largo: 100, ancho: 64, rumbo: 0, nivel: 1500 };
  const a = acomodarCancha(roza, via);
  assert.ok(a && a !== roza && a.acomodada, 'la que roza el viaducto se acomoda');
  assert.ok(!conEstorbo(a, via), 'ya no toca el viaducto');
  assert.ok(a.largo >= 40 && a.largo < 100 && Math.abs(a.ancho / a.largo - 0.64) < 1e-9, `se achica sin cambiar su forma ni bajar de 40 m (${a.largo.toFixed(1)} × ${a.ancho.toFixed(1)})`);
  const v = [-Math.sin(0), Math.cos(0)], d = [(a.centro[0] - roza.centro[0]), (a.centro[1] - roza.centro[1])];
  assert.ok(Math.abs(d[0]) <= (roza.largo - a.largo) / 2 + 1e-9 && Math.abs(d[0] * v[0] + d[1] * v[1]) <= (roza.ancho - a.ancho) / 2 + 1e-9, 'se corre dentro de su propia terraza');
  assert.equal(acomodarCancha({ tipo: 'cancha', clase: 'tenis', centro: [10, 2], largo: 30, ancho: 16, rumbo: 0.3, nivel: 1500 }, via), null, 'la que queda debajo del viaducto no se pone');
  assert.equal(acomodarCancha(roza, null), roza, 'sin estorbos (Orbe, un sector viejo) todo queda como antes');
}

/* los estorbos del valle, armados por el mismo mundo (sus rieles y sus piezas reales) */
const R = JSON.parse(fs.readFileSync(CIUDAD + 'rieles.json', 'utf8'));
const W = Object.create(MundoOrbe.prototype); W.idx = { tamano: 250 };
W.rieles = []; for (const [id, tramos] of Object.entries(R.lineas)) for (const pts of tramos) if (pts.length > 1) W.rieles.push({ id, elevada: (R.elevadas || ['A', 'B']).includes(id), pts });
W.piezasValle = { piezas: JSON.parse(fs.readFileSync(RAIZ + 'contenido/run-city/hitos-valle.json', 'utf8')).piezas, objetos: {} };
W._estorbosCancha = W._estorbosDeCanchas();
assert.ok(W._estorbosCancha.length > 600, `los estorbos: cada tramo del viaducto y del tranvía y cada estación (${W._estorbosCancha.length})`);
const sector = id => { const s = decodificar(JSON.parse(fs.readFileSync(CIUDAD + id + '.json', 'utf8'))); s._estorbos = W._estorbosCerca(s); return s; };

/* 2. junto a la estación Universidad */
{
  const s = sector('V58_112'), canchas = s.hitos.filter(h => h.tipo === 'cancha');
  const antes = canchas.filter(h => conEstorbo(h, s._estorbos));
  assert.ok(antes.length >= 4, `en los datos, ${antes.length} canchas pisaban el viaducto junto a la estación Universidad`);
  for (const h of canchas) { const a = acomodarCancha(h, s._estorbos); if (a) assert.ok(!conEstorbo(a, s._estorbos), `la cancha de ${h.clase} en ${h.centro} ya no pisa el viaducto`); }
  const estadio = canchas.find(h => h.clase === 'futbol' && Math.hypot(h.centro[0] - 14740.74, h.centro[1] - 28246.61) < 1);
  assert.ok(estadio && acomodarCancha(estadio, s._estorbos) === estadio, 'la cancha del Estadio Cincuentenario queda como es');
}

/* 3. en todo el valle */
{
  let n = 0, iguales = 0, quitadas = 0;
  for (const f of fs.readdirSync(CIUDAD)) {
    if (!/^V\d+_\d+\.json$/.test(f)) continue;
    const txt = fs.readFileSync(CIUDAD + f, 'utf8'); if (!txt.includes('"cancha"')) continue;
    const s = decodificar(JSON.parse(txt)); s._estorbos = W._estorbosCerca(s);
    for (const h of s.hitos || []) if (h.tipo === 'cancha' && h.centro) {
      n++; const a = acomodarCancha(h, s._estorbos);
      if (a === h) iguales++; else if (!a) quitadas++;
      if (a) assert.ok(!conEstorbo(a, s._estorbos), `${f}: la cancha de ${h.clase} en ${h.centro} no choca con nada`);
    }
  }
  assert.ok(n > 900 && iguales / n > 0.98 && quitadas <= 12, `de ${n} canchas, ${iguales} quedan como las trae la tubería y ${quitadas} no se ponen`);
  console.log(`✓ las canchas no pisan el viaducto ni las estaciones: la que roza se corre y se achica dentro de su terraza, la que queda debajo no se pone; junto a la estación Universidad ya ninguna pisa el viaducto y el Estadio Cincuentenario queda como es; en el valle, ${iguales} de ${n} canchas quedan iguales y ${quitadas} no se ponen`);
}

/* 4. (9‑dic, noche; el autor: «la estación sigue en la cancha») las estaciones que dibuja una edición (EnCicla 3D) mandan sobre las
   canchas: la de Parque Explora quedaba encima de la cancha auxiliar del Cincuentenario. Se suman con sumarEstorbos */
{
  W.datos = new Map(); const antes = W._estorbosCancha.length;
  const est = { c: [14630, 28296.06], frente: [1, 0], largo: 14, ancho: 5.6 };   // la estación de EnCicla en Parque Explora, con su holgura
  assert.equal(W.sumarEstorbos([est, null, { c: [0, 0], largo: 0, ancho: 1 }]), 1, 'se suma la estación; lo que no es un estorbo se ignora');
  assert.equal(W._estorbosCancha.length, antes + 1);
  const s = sector('V58_113'), E = [caja(est.c, est.frente, est.largo / 2, est.ancho / 2)];
  const pisan = s.hitos.filter(h => h.tipo === 'cancha' && h.centro && conEstorbo(h, E));
  assert.ok(pisan.length >= 1, `en los datos, ${pisan.length} cancha(s) pisan la estación de Parque Explora`);
  for (const h of pisan) { const a = acomodarCancha(h, s._estorbos); assert.ok(!a || !conEstorbo(a, E), `la cancha de ${h.clase} en ${h.centro.map(Math.round)} ya no pisa la estación`); }
  const otra = s.hitos.filter(h => h.tipo === 'cancha' && h.centro && !conEstorbo(h, E) && !conEstorbo(h, s._estorbos));
  for (const h of otra) assert.equal(acomodarCancha(h, s._estorbos), h, 'las demás canchas del sector quedan como son');
  console.log(`✓ la estación de EnCicla en Parque Explora manda sobre la cancha: ${pisan.length} cancha(s) que la pisaban se corren o se achican, y las otras ${otra.length} del sector quedan iguales`);
}
