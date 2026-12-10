/* (10‑dic) sobre el tablero de un puente se sigue en el puente aunque algo a 1 m o menos por encima lo tape: la punta redonda de la
   cinta que se acuesta en la orilla (_pisable) o de la calle que llega al estribo. Antes, ahí el agua de abajo frenaba en seco y el
   piloto de la racha se quedaba quieto al cruzar hacia el oeste el puente del Eje Editorial de Orbe (pasaba también en main, según
   dónde empezara la racha). Un mundo de juguete: un río bajo un puente de 26 m de ancho y la punta de su tramo tendido encima */
import assert from 'node:assert/strict';
import { MundoOrbe, PUENTE_TAPADO } from '../src/mundo.js';

const m = Object.create(MundoOrbe.prototype);
const celdas = (x0, z0, x1, z1) => { const out = []; for (let i = Math.floor(x0 / 40); i <= Math.floor(x1 / 40); i++) for (let j = Math.floor(z0 / 40); j <= Math.floor(z1 / 40); j++) out.push(i * 100000 + j); return out; };
const meter = (rej, e, x0, z0, x1, z1) => { for (const c of celdas(x0, z0, x1, z1)) { if (!rej.has(c)) rej.set(c, []); rej.get(c).push(e); } };
m.altura = () => 20.3;                       // el lecho del río
m.rejVia = new Map(); m.rejPuente = new Map(); m.rejObs = new Map(); m.rejPiezas = new Map();
/* el tablero: de x = 100 a x = 160, a 24,74 m (se pisa a 24,86) */
meter(m.rejPuente, { a: [100, 100], b: [160, 100], r: 13.3, ha: 24.74, hb: 24.74 }, 86, 86, 174, 114);
/* la cinta tendida de la orilla: de x = 90 a x = 104, con la punta de 13 m a 24,99 m (13 cm por encima del tablero) */
meter(m.rejVia, { a: [90, 100], b: [104, 100], r: 13.5, rs: 13, ha: 25.34, hb: 24.99 }, 76, 86, 118, 114);
m.agua = (x, z) => x > 95 && x < 170 && Math.abs(z - 100) < 30;   // el río, de orilla a orilla bajo el puente

const y = 24.86;
const enPunta = m.superficie(112, 97, y);
assert.ok(Math.abs(enPunta.h - 24.99) < 1e-9, 'la punta sigue a su altura: ' + enPunta.h);
assert.equal(enPunta.puente, true, 'bajo la punta, sobre el tablero, se sigue en el puente');
assert.equal(m.superficie(130, 100, y).puente, true, 'en medio del tablero, el puente');
assert.equal(m.superficie(130, 100, y).h, 24.86);
assert.equal(m.superficie(112, 97, 20.3).puente, false, 'abajo, en el río, no se sube al puente');
assert.equal(m.superficie(112, 120, y).puente, false, 'fuera del tablero, el agua');
/* lo que va más de PUENTE_TAPADO por encima del tablero ya no es el puente (un techo, otra vía más alta) */
meter(m.rejVia, { a: [140, 95], b: [150, 95], r: 3.5, rs: 3, ha: 24.86 + PUENTE_TAPADO + 0.3, hb: 24.86 + PUENTE_TAPADO + 0.3 }, 136, 91, 154, 99);
assert.equal(m.superficie(145, 95, y + PUENTE_TAPADO + 0.3).puente, false, 'algo más alto que el tope no es el puente');

/* el paso del jugador de juguete (la regla del agua de jugador.js): de este a oeste por el tablero, metro a metro, nunca frena en seco */
let frenos = 0;
for (let x = 158; x > 100; x -= 0.25) { const q = x - 0.25, z = 97; if (m.agua(q, z) && !m.superficie(q, z, y).puente) frenos++; }
assert.equal(frenos, 0, 'cruzar el puente hacia el oeste no choca con el agua');
console.log('✓ el puente sobre el agua: la punta de la cinta tendida (13 cm por encima del tablero) ya no frena en seco; de este a oeste se cruza entero');
