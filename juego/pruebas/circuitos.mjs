/* Run City · prueba de los circuitos de las carreras (juego/src/circuitos.js), sin navegador, sobre las calles de verdad de Orbe:
   - el circuito es cerrado, mide de 1,4 a 3,2 km, no repite esquinas ni tiene vueltas en U, y va sobre las vías;
   - la salida queda en una recta y la zona de adelantamiento también;
   - puntoEn y proyectarEn se devuelven el uno al otro;
   - un rival da la vuelta entera sin salirse de la vía y toma cada curva a la velocidad que le da su agarre;
   - detrás de otro, el rival va en el rebufo y se abre para pasar. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { trazarCircuito, puntoEn, proyectarEn, Rival, armarCircuito, tramosDeCarrera, CALZADA } from '../src/circuitos.js';
import { perfilDinamico } from '../src/dinamica.js';
import { crearManejo } from '../src/motor.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), DIR = path.join(RAIZ, 'mundo', 'orbe', 'ciudad');
const I = JSON.parse(fs.readFileSync(path.join(DIR, 'indice.json'), 'utf8'));
const tramos = I.sectores.flatMap(s => JSON.parse(fs.readFileSync(path.join(DIR, s.url), 'utf8')).tramos || []).filter(t => t.red === 'vial'), deCarrera = tramosDeCarrera(tramos);
const p0 = I.inicio.posicion;

const C = trazarCircuito(deCarrera, p0, { rumbo: 0 });
assert.ok(C, 'hay circuito cerca del Kilómetro Cero');
assert.ok(C.L >= 1400 && C.L <= 3300, 'mide de 1,4 a 3,2 km: ' + Math.round(C.L));
assert.ok(C.N > 300 && Math.abs(C.h - 4) < 0.2, 'muestreado cada 4 m');
/* cerrado y sin quiebres: entre muestras seguidas no hay saltos ni giros de más de 30° */
for (let i = 0; i < C.N; i++) {
  const a = C.pts[i], b = C.pts[(i + 1) % C.N], c = C.pts[(i + 2) % C.N];
  assert.ok(Math.hypot(b[0] - a[0], b[1] - a[1]) < 6, 'sin saltos en ' + i);
  const g = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])));
  assert.ok(g < 0.55, 'sin quiebres en seco en ' + i + ': ' + g.toFixed(2));
}
assert.ok(Math.min(...C.radio) >= 5, 'ninguna curva más cerrada que 5 m de radio: ' + Math.min(...C.radio).toFixed(1));
/* sobre la calzada: cada muestra a menos de media calzada de alguna vía de Orbe (sin los andenes), con medio metro de holgura en las
   esquinas, que la línea redondea */
const cerca = (p, t) => { let m = Infinity; for (let i = 1; i < t.puntos.length; i++) { const a = t.puntos[i - 1], b = t.puntos[i], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2)); m = Math.min(m, Math.hypot(p[0] - a[0] - dx * u, p[1] - a[1] - dz * u)); } return m; };
const usados = tramos.filter(t => C.tramos.includes(t.id));
let fuera = 0; for (let i = 0; i < C.N; i += 3) if (!usados.some(t => cerca(C.pts[i], t) <= (t.calzada_m || CALZADA[t.tipo]) / 2 + 0.5)) fuera++;
assert.equal(fuera, 0, 'todas las muestras van sobre la calzada');
assert.ok(C.ancho.every(a => a <= 14), 'el ancho de la carrera es el de la calzada, no el de la vía con sus andenes');
assert.equal(new Set(C.tramos).size, C.tramos.length, 'ningún tramo se repite');
/* la salida, en recta; la zona, en recta; la detección antes de la zona */
for (const s of [0, C.zona.desde, (C.zona.desde + 40) % C.L]) assert.ok(C.radio[Math.floor(s / C.h) % C.N] > 150, 'en recta: ' + Math.round(s));
assert.ok(((C.zona.desde - C.deteccion + C.L) % C.L) > 100, 'la detección va antes de la zona');
/* puntoEn y proyectarEn */
for (const [s, d] of [[10, 0], [C.L / 3, 2.5], [C.L * 0.77, -3]]) {
  const p = puntoEn(C, s, d), q = proyectarEn(C, [p.x, p.z], s);
  assert.ok(Math.abs(((q.s - s + C.L / 2) % C.L + C.L) % C.L - C.L / 2) < 0.5 && Math.abs(q.d - d) < 0.3, `ida y vuelta en s=${Math.round(s)}, d=${d}: ${q.s.toFixed(1)}, ${q.d.toFixed(2)}`);
}
/* el sentido: la salida mira hacia el rumbo que se pide (el contrario da la vuelta al revés) */
const C2 = armarCircuito([[0, 0], [0, 600], [400, 600], [400, 0]], [26, 26, 26, 26], { rumbo: Math.PI });
assert.ok(Math.cos(C2.rumbo[0] - Math.PI) > 0.5, 'la salida mira hacia el rumbo pedido');

/* un rival da la vuelta entera, sin salirse y frenando para cada curva */
const D = perfilDinamico('deportivo'), azar = () => 0.5;
const r = new Rival(C, { s: 0, d: 0, D, manejo: crearManejo('calle'), azar });
let t = 0, vMax = 0, maxExceso = 0;
while (r.vueltas < 1 && t < 400) {
  r.paso(1 / 30, [], { vuelta: 1 }); t += 1 / 30; vMax = Math.max(vMax, r.v);
  const i = Math.floor(r.s / C.h) % C.N, vc = Math.sqrt(D.agarre * C.radio[i]);
  maxExceso = Math.max(maxExceso, r.v - vc);
  assert.ok(Math.abs(r.d) <= C.ancho[i] / 2, 'el rival no se sale de la vía');
}
assert.equal(r.vueltas, 1, 'el rival termina la vuelta (' + Math.round(t) + ' s)');
assert.ok(t > C.L / D.vmax && t < C.L / 8, 'en un tiempo de carrera: ' + t.toFixed(1) + ' s para ' + Math.round(C.L) + ' m');
assert.ok(maxExceso < 3, 'toma cada curva a lo que le da el agarre (lo que más se pasó: ' + maxExceso.toFixed(2) + ' m/s)');
assert.ok(vMax > 30, 'en las rectas va rápido: ' + (vMax * 3.6).toFixed(0) + ' km/h');

/* dos rivales: el de atrás, más rápido, va en el rebufo y se abre para pasar */
{
  const lento = new Rival(C, { s: 40, d: 0, D: { ...D, vmax: D.vmax * 0.6 }, manejo: crearManejo('calle'), azar });
  const rapido = new Rival(C, { s: 10, d: 0, D, manejo: crearManejo('calle'), azar });
  lento.v = rapido.v = 25;
  let paso = false, enRebufo = false;
  for (let k = 0; k < 30 * 90 && !paso; k++) {   /* solo gana en las rectas: en las curvas los dos van a lo que da el agarre */
    lento.paso(1 / 30, [rapido.pos]);
    const x = rapido.paso(1 / 30, [lento.pos]);
    if (x && x.aire < 0.99) enRebufo = true;
    const dl = (lento.s - rapido.s + C.L) % C.L;
    if (dl > C.L / 2) paso = true;
  }
  assert.ok(enRebufo, 'el de atrás fue en el rebufo');
  assert.ok(paso, 'y lo pasó');
}
console.log(`✓ circuitos: ${Math.round(C.L)} m en Orbe sobre ${C.tramos.length} tramos, curva más cerrada de ${Math.min(...C.radio).toFixed(1)} m; un rival da la vuelta en ${t.toFixed(1)} s (hasta ${(vMax * 3.6).toFixed(0)} km/h) sin salirse, y pasa con el rebufo`);
