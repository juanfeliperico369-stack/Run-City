/* Run City · prueba sin navegador de las calzadas (juego/src/calzadas.js, pedido del autor del 3‑dic: «las calles se dibujan
   mal, cruzándose con otras cosas»). Casos de juguete con las mismas reglas del juego:
   1. un cruce en T: el eje y el borde de cada vía paran en el disco del cruce y donde entra la otra calzada; el borde de enfrente
      solo se corta en el disco;
   2. un puente sobre una calle: sus líneas no se cortan (van 6 m más arriba) y la calle de abajo tampoco;
   3. una rampa que se une a una autopista en ángulo cerrado: las líneas de la rampa no entran al asfalto de la autopista;
   4. una doble calzada: cada mano sabe de qué lado está la otra; una avenida sola, o la misma avenida que sigue, no es gemela;
   5. el tablero de un puente curvo sigue su trazado (ningún vértice se sale de su ancho) y sus caras miran hacia afuera;
   6. un puente hundido en los datos (2 m bajo la calle que cruza, como en la Calle 4 Sur): con el perfil tendido sobre el suelo
      con que lo dibuja el juego, la calle corta sus líneas en su asfalto;
   7. la losa tendida de una cancha (9‑dic): sus pedazos cubren el polígono entero y cada uno cabe en un solo triángulo del relieve. */
import assert from 'node:assert/strict';
import { rejillaCalzadas, enOtraCalzada, corridas, alturasTramo, ladoGemela, tablero, largo, salidaDe, tendida } from '../src/calzadas.js';

const tramo = (id, desde, hasta, puntos, o = {}) => ({ id, red: 'vial', tipo: 'local', desde, hasta, puntos, pendiente: 0, nivel: 0, calzada_m: 10, ancho_m: 12, ...o });
const alturas = new Map(), alt = id => alturas.get(id) ?? 0;
const fin = r => r[r.length - 1], cerca = (a, b, tol) => Math.abs(a - b) <= tol;

/* 1. el cruce en T: A1 y A2 van de oeste a este y B sale al norte desde el nodo N (50, 0) */
{
  const A1 = tramo('A1', 'O', 'N', [[0, 0], [50, 0]]), A2 = tramo('A2', 'N', 'E', [[50, 0], [100, 0]]), B = tramo('B', 'N', 'S', [[50, 0], [50, 50]]);
  const disco = { n: { id: 'N' }, c: [50, 0], h: 0, r: 10 / 2 + 0.6 };
  const R = rejillaCalzadas([A1, A2, B], alt, [disco]);
  const p3 = alturasTramo(A1, 0), fuera = new Set([A1, A2]);
  /* el eje de A1 para en el borde del disco (5,6 m antes del nodo) */
  const eje = corridas(R, p3, 0, fuera);
  assert.equal(eje.length, 1); assert.ok(cerca(fin(eje[0])[0], 50 - 5.6, 0.7), `el eje para en el disco (${fin(eje[0])[0].toFixed(2)})`);
  /* el borde del lado de B (al norte, la izquierda de A1) para donde empieza el asfalto de B (5,1 m antes del eje de B) */
  const bordeB = corridas(R, p3, 4.8, fuera);
  assert.equal(bordeB.length, 1); assert.ok(cerca(fin(bordeB[0])[0], 50 - 5.1, 0.7), `el borde del lado de B para en su asfalto (${fin(bordeB[0])[0].toFixed(2)})`);
  /* el borde de enfrente solo se corta en el disco: √(5,6² − 4,8²) ≈ 2,9 m antes del nodo */
  const bordeSur = corridas(R, p3, -4.8, fuera);
  assert.equal(bordeSur.length, 1); assert.ok(cerca(fin(bordeSur[0])[0], 50 - 2.9, 0.7), `el borde de enfrente sigue hasta el disco (${fin(bordeSur[0])[0].toFixed(2)})`);
  /* el eje de B empieza fuera del disco y fuera del asfalto de A */
  const ejeB = corridas(R, alturasTramo(B, 0), 0, new Set([B]));
  assert.equal(ejeB.length, 1); assert.ok(cerca(ejeB[0][0][2], 5.6, 0.7), `el eje de B empieza fuera del cruce (${ejeB[0][0][2].toFixed(2)})`);
  /* la línea cortada conserva los vértices: no pesa más que la entera */
  assert.ok(eje[0].length <= 3, 'la línea cortada casi no suma vértices');
  /* las salidas de un nodo */
  assert.deepEqual(salidaDe(A1, 'N'), [-1, 0]); assert.deepEqual(salidaDe(B, 'N'), [0, 1]);
}

/* 2. el puente: P va a 6 m sobre la calle C, que pasa por debajo sin nodo en común */
{
  alturas.set('P0', 6); alturas.set('C0', 0);
  const P = tramo('P', 'P0', 'P1', [[0, 0], [100, 0]], { nivel: 1 }), C = tramo('C', 'C0', 'C1', [[50, -50], [50, 50]]);
  const R = rejillaCalzadas([P, C], alt);
  for (const o of [0, 4.8, -4.8]) assert.equal(corridas(R, alturasTramo(P, 6), o, new Set([P])).length, 1, `la línea ${o} del puente va entera`);
  assert.equal(corridas(R, alturasTramo(C, 0), 0, new Set([C])).length, 1, 'la calle de abajo va entera');
  assert.ok(!enOtraCalzada(R, 50, 0, 0, new Set([C])), 'debajo del puente no hay «otra calzada» a la altura de la calle');
  assert.ok(!enOtraCalzada(R, 50, 0, 6, new Set([P])), 'desde el puente, la calle de 6 m más abajo no cuenta');
  assert.ok(enOtraCalzada(R, 50, 0, 0.5, new Set([P])), 'a la altura de la calle, su asfalto sí cuenta');
}

/* 3. la rampa: entra a la autopista H (calzada de 12 m) en ángulo cerrado y se une en el nodo M */
{
  const H1 = tramo('H1', 'H0', 'M', [[0, 0], [200, 0]], { calzada_m: 12, tipo: 'avenida' }), H2 = tramo('H2', 'M', 'H9', [[200, 0], [400, 0]], { calzada_m: 12, tipo: 'avenida' });
  const Ra = tramo('Ra', 'R0', 'M', [[0, -40], [120, -12], [200, 0]], { calzada_m: 7 });
  const R = rejillaCalzadas([H1, H2, Ra], alt, [{ n: { id: 'M' }, c: [200, 0], h: 0, r: 6.6 }]);
  const p3 = alturasTramo(Ra, 0), fuera = new Set([Ra, H2]);
  const dentro = r => r.some((p, i) => i && [0.25, 0.5, 0.75].some(f => { const x = p[0] + (r[i - 1][0] - p[0]) * f, z = p[2] + (r[i - 1][2] - p[2]) * f; return Math.abs(z) < 6 && x > 0 && x < 200; }));
  for (const o of [0, 3.3, -3.3]) {
    const rs = corridas(R, p3, o, fuera);
    assert.ok(rs.length >= 1, `la línea ${o} de la rampa existe antes de unirse`);
    /* ningún pedazo del eje entra a la calzada de la autopista (|z| < 6 m) */
    if (o === 0) assert.ok(!rs.some(dentro), 'el eje de la rampa no entra al asfalto de la autopista');
  }
  /* la autopista corta su borde del lado de la rampa donde la rampa ya va encima (la «nariz»), y su otro borde sigue entero */
  const ladoRampa = corridas(R, alturasTramo(H1, 0), -5.8, new Set([H1, H2])), otro = corridas(R, alturasTramo(H1, 0), 5.8, new Set([H1, H2]));
  assert.ok(ladoRampa.reduce((s, r) => s + largo(r), 0) < 196, 'el borde de la autopista se abre donde entra la rampa');
  assert.ok(otro.reduce((s, r) => s + largo(r), 0) > 190, 'el otro borde de la autopista sigue entero hasta el disco');
}

/* 4. la doble calzada: N1 y S1 son las dos manos de una avenida, con 3 m de separador; X es una avenida sola */
{
  const N1 = tramo('N1', 'a', 'b', [[0, 9], [300, 9]], { tipo: 'avenida', calzada_m: 12 }), S1 = tramo('S1', 'c', 'd', [[300, -9], [0, -9]], { tipo: 'avenida', calzada_m: 12 });
  const N2 = tramo('N2', 'b', 'e', [[300, 9], [600, 9]], { tipo: 'avenida', calzada_m: 12 });
  const X = tramo('X', 'x0', 'x1', [[0, 400], [300, 400]], { tipo: 'avenida', calzada_m: 15 });
  const R = rejillaCalzadas([N1, S1, N2, X], alt);
  /* N1 va al oriente: su izquierda es el norte, y la otra mano (S1) queda a la derecha */
  assert.equal(ladoGemela(N1, alturasTramo(N1, 0), R), -1, 'N1 ve su gemela a la derecha');
  /* S1 va al occidente: su izquierda es el sur, y la otra mano queda a la derecha también */
  assert.equal(ladoGemela(S1, alturasTramo(S1, 0), R), -1, 'S1 ve su gemela a la derecha');
  assert.equal(ladoGemela(X, alturasTramo(X, 0), R), 0, 'una avenida sola no es gemela');
  /* la misma avenida que sigue (N2, colineal) no cuenta como gemela */
  const R2 = rejillaCalzadas([N1, N2], alt);
  assert.equal(ladoGemela(N1, alturasTramo(N1, 0), R2), 0, 'la avenida que sigue no es gemela');
}

/* 5. el tablero de un puente curvo: un cuarto de círculo de 40 m de radio y 10 m de ancho */
{
  const q = []; for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI / 2; q.push([40 * Math.cos(a), 8, 40 * Math.sin(a)]); }
  const caras = [];
  const mm = { quad: (a, b, c, d) => caras.push([a, b, c, d]) };
  tablero(mm, q, 10, -0.05, 1.1, '#9aa0aa');
  assert.equal(caras.length, 16 * 4 + 2, 'arriba, abajo y dos lados por segmento, y las dos puntas');
  for (const c of caras) for (const p of c) {
    /* en la escena z = −z del mapa: el radio en planta queda entre 35 y 45 m (el trazado, no la cuerda) */
    const r = Math.hypot(p[0], -p[2]);
    assert.ok(r > 40 - 5 - 0.2 && r < 40 + 5 * 1.02 + 0.2, `el tablero sigue la curva (r = ${r.toFixed(2)})`);
    assert.ok(p[1] > 8 - 1.2 && p[1] < 8, 'el tablero queda bajo la cinta de la vía');
  }
  /* las caras de arriba miran hacia arriba (la normal por la regla de la mano derecha) */
  const normal = ([a, b, c]) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
  const arriba = caras.filter(c => c.every(p => Math.abs(p[1] - 7.95) < 1e-6));
  assert.equal(arriba.length, 16); assert.ok(arriba.every(c => normal(c)[1] > 0), 'la cara de arriba mira hacia arriba');
  /* los lados miran hacia afuera del eje */
  const lados = caras.filter(c => c.some(p => Math.abs(p[1] - 7.95) < 1e-6) && c.some(p => Math.abs(p[1] - 6.85) < 1e-6) && c.length === 4);
  let afuera = 0; for (const c of lados) { const n = normal(c), m = c.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[2] / 4], [0, 0]), rx = m[0], rz = m[1], rl = Math.hypot(rx, rz), rad = (n[0] * rx + n[2] * rz) / rl, ext = Math.hypot(rx, -rz) > 40 ? 1 : -1; if (Math.sign(rad) === ext) afuera++; }
  assert.ok(afuera >= lados.length - 2, `los lados miran hacia afuera (${afuera} de ${lados.length})`);
}
/* 6. el puente hundido en los datos (la Calle 4 Sur, 3‑dic): P va 2 m por debajo de la calle C, que va sobre el relieve (0 m). En el
   juego, la cinta del puente se tiende sobre el suelo (mundo.js, _tendida), y con ese perfil la calle se corta en su asfalto */
{
  alturas.set('Q0', -2); alturas.set('D0', 0);
  const P = tramo('Q', 'Q0', 'Q1', [[0, 0], [100, 0]], { nivel: 1 }), C = tramo('D', 'D0', 'D1', [[50, -50], [50, 50]]);
  const tendida = (t, h0) => alturasTramo(t, h0).map(p => [p[0], Math.max(p[1], 0.06), p[2]]);
  assert.equal(corridas(rejillaCalzadas([P, C], alt), alturasTramo(C, 0), 0, new Set([C])).length, 1, 'con la rasante de los datos, la calle no ve el puente hundido');
  const R = rejillaCalzadas([P, C], alt, [], tendida), eje = corridas(R, alturasTramo(C, 0), 0, new Set([C]));
  assert.equal(eje.length, 2, 'con el puente tendido sobre el suelo, el eje de la calle se corta en su asfalto');
  assert.ok(cerca(fin(eje[0])[2], -5.1, 0.7) && cerca(eje[1][0][2], 5.1, 0.7), `… en los bordes de su calzada (${fin(eje[0])[2].toFixed(2)} y ${eje[1][0][2].toFixed(2)})`);
}
/* 7. la losa tendida (9‑dic): canchas de 10 a 110 m por 0,1 a 60 m, en cualquier rumbo, sobre la rejilla de 10 m de un sector del valle
   (origen en x = 250). Los pedazos suman el área del rectángulo y cada uno cabe en una celda, de un solo lado de su diagonal */
{
  let semilla = 7; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const area = q => { let a = 0; for (let i = 0; i < q.length; i++) { const p = q[i], r = q[(i + 1) % q.length]; a += p[0] * r[1] - r[0] * p[1]; } return Math.abs(a) / 2; };
  let pedazos = 0;
  for (let n = 0; n < 300; n++) {
    const cx = azar() * 500, cz = azar() * 500, r = azar() * Math.PI, L = 10 + azar() * 100, W = 0.1 + azar() * 60, u = [Math.cos(r), Math.sin(r)], v = [-u[1], u[0]];
    const pol = [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]].map(([a, b]) => [cx + u[0] * a + v[0] * b, cz + u[1] * a + v[1] * b]);
    const pz = tendida(pol, 250, 0, 10); pedazos += pz.length;
    assert.ok(Math.abs(pz.reduce((s, q) => s + area(q), 0) - L * W) < 1e-6 * L * W, 'los pedazos cubren la losa entera, sin huecos ni repetidos');
    for (const q of pz) {
      const c = q.reduce((s, p) => [s[0] + p[0] / q.length, s[1] + p[1] / q.length], [0, 0]), i = Math.floor((c[0] - 250) / 10), j = Math.floor(c[1] / 10), alto = (c[0] - 250) / 10 - i + c[1] / 10 - j > 1;
      for (const p of q) { const fu = (p[0] - 250) / 10 - i, fv = p[1] / 10 - j, e = 1e-6; assert.ok(fu > -e && fu < 1 + e && fv > -e && fv < 1 + e && (alto ? fu + fv > 1 - e : fu + fv < 1 + e), 'cada pedazo cabe en un solo triángulo del relieve'); }
    }
  }
  assert.ok(pedazos > 3000, `la losa se parte por la rejilla (${pedazos} pedazos)`);
}
console.log('✓ las calzadas: en un cruce en T las líneas paran en el disco y en el asfalto de la otra vía, el puente y la calle de abajo no se cortan entre sí, la rampa no mete sus líneas en la autopista, la doble calzada sabe dónde está su otra mano, el tablero de un puente curvo sigue su trazado, el puente hundido en los datos, tendido sobre el suelo, corta las líneas de la calle que cruza y la losa de una cancha tendida sobre el relieve cabe en sus triángulos');
