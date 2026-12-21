/* Run City · prueba sin navegador de la bici de pedal en el jugador (juego/src/bici-jugador.js, N2 de la Fase 2): el módulo común
   comun/bici/pedaleo.js sobre la dinámica de las ruedas (dinamica.js), con pasos fijos de 1/60 s, como el juego.
   Comprueba: el paseo a la de siempre; la arrancada a toques, más rápida y con su tope; el aliento que se acaba; la palanca suelta
   que sigue derecho mientras hay impulso; el salto de conejo, más alto sostenido; el caballito; la caída suave del choque de
   frente (y que de refilón no tumba); y la habilidad que sube con los saltos limpios.
   Uso: node juego/pruebas/bici-jugador.mjs */
import { BiciJugador, EXTRA, rebufo, REBUFO } from '../src/bici-jugador.js';
import { perfilDinamico, pasoDinamico } from '../src/dinamica.js';

const DT = 1 / 60, D = perfilDinamico('bike');
let fallos = 0;
const ok = (c, t) => { console.log((c ? '  ✓ ' : '  ✗ ') + t); if (!c) fallos++; };
const kmh = v => (v * 3.6).toFixed(1);

/* un recorrido: cada paso, ctrl(t) da { toques, avance, freno, saltar, giro }; devuelve lo que pasó */
function rodar(bj, s, segundos, ctrl) {
  const ev = [];
  for (let t = 0; t < segundos; t += DT) {
    const c = { ...ctrl(t), pos: { x: s.x, z: s.z } }, r = bj.antes(c, D, s.v, DT);
    ev.push(...r.eventos.map(e => ({ ...e, t })));
    const n = pasoDinamico({ x: s.x, z: s.z, v: s.v, rumbo: s.rumbo, w: s.w }, { avance: r.avance, freno: r.freno, giro: r.giro, err: Number.isFinite(r.err) ? r.err : undefined, pend: 0 }, DT, r.D);
    Object.assign(s, { x: n.x, z: n.z, v: n.v, rumbo: n.rumbo, w: n.w, ultimo: r });
  }
  return ev;
}
const nuevo = () => ({ x: 0, z: 0, v: 0, rumbo: 0, w: 0 });
const tocar = (porSeg, t) => (Math.floor(t * porSeg) > Math.floor((t - DT) * porSeg) ? 1 : 0);

console.log('La bici de pedal en el jugador (N2)');
{
  const bj = new BiciJugador(), s = nuevo();
  rodar(bj, s, 20, () => ({ avance: 1 }));
  ok(Math.abs(s.v - D.vmax) < 0.4, `el paseo sostenido llega a la de siempre: ${kmh(s.v)} km/h (la bici de Run City, ${kmh(D.vmax)})`);
  rodar(bj, s, 4, t => ({ avance: 1, toques: tocar(4, t) }));
  const vTop = s.v;
  ok(vTop > D.vmax * 1.2, `a 4 toques por segundo arranca más: ${kmh(vTop)} km/h`);
  ok(vTop < D.vmax * (1 + EXTRA * 0.93) + 0.5, `sin práctica no pasa de la arrancada: ${kmh(vTop)} km/h ≤ ${kmh(D.vmax * (1 + EXTRA * 0.93))}`);
  rodar(bj, s, 14, t => ({ avance: 1, toques: tocar(4, t) }));
  ok(bj.bici.aliento < 0.1 && s.v < vTop - 1, `el aliento se acaba (${bj.bici.aliento.toFixed(2)}) y la arrancada baja a ${kmh(s.v)} km/h`);
}
{
  const bj = new BiciJugador(), s = nuevo();
  rodar(bj, s, 6, () => ({ avance: 1 }));
  rodar(bj, s, 1, t => ({ avance: 1, toques: tocar(4, t) }));
  const r = bj.antes({ avance: 0 }, D, s.v, DT);
  ok(r.avance === 1 && r.err === 0, 'con la palanca suelta, viniendo de toques, sigue derecho');
  rodar(bj, s, 4, () => ({ avance: 0 }));
  ok(s.ultimo.avance === 0, `sin toques se acaba el impulso y la palanca suelta ya no empuja (va a ${kmh(s.v)} km/h, dejándose ir)`);
}
{
  const bj = new BiciJugador(), s = nuevo();
  let ev = rodar(bj, s, 0.2, t => ({ saltar: t < DT }));
  const toque = ev.find(e => e.k === 'salto');
  ok(toque && Math.abs(toque.alto - 0.25) < 0.02, `el salto de conejo tocado: ${toque && Math.round(toque.alto * 100)} cm`);
  rodar(bj, s, 1.5, () => ({}));
  ev = rodar(bj, s, 0.6, t => ({ saltar: t < 0.42 }));
  const cargado = ev.find(e => e.k === 'salto');
  ok(cargado && cargado.alto > toque.alto + 0.15, `sostenido salta más alto: ${cargado && Math.round(cargado.alto * 100)} cm`);
}
{
  const bj = new BiciJugador(), s = nuevo();
  rodar(bj, s, 6, () => ({ avance: 1 }));
  const ev = rodar(bj, s, 1.2, t => ({ avance: 1, saltar: true, toques: tocar(2, t) }));
  ok(ev.some(e => e.k === 'caballito'), 'sostener «Saltar» rodando levanta la rueda (el caballito)');
  ok(bj.pose.cabeceo > 0.2, `la pose sube la nariz: ${bj.pose.cabeceo.toFixed(2)} rad`);
}
{
  const bj = new BiciJugador(), s = nuevo();
  rodar(bj, s, 8, () => ({ avance: 1 }));
  bj.despues({ vAntes: s.v, vDespues: s.v * 0.9, chocando: 0.1 });
  let ev = rodar(bj, s, 0.1, () => ({ avance: 1 }));
  ok(!ev.some(e => e.k === 'caida'), 'el roce de refilón no tumba');
  bj.despues({ vAntes: s.v, vDespues: 0, chocando: 0.25 });
  ev = rodar(bj, s, 0.5, () => ({ avance: 1 }));
  ok(ev.some(e => e.k === 'caida' && e.por === 'choque'), 'el choque de frente, rápido, tumba suave');
  ok(s.ultimo.avance === 0 && s.ultimo.freno, 'en la caída no se empuja y se frena');
  ok(Math.abs(bj.pose.ladeo) > 0.5, `se va de lado: ${bj.pose.ladeo.toFixed(2)} rad`);
  ev = rodar(bj, s, 1.2, () => ({ avance: 1 }));
  ok(ev.some(e => e.k === 'arriba'), 'en 1,5 s vuelve a montar');
}
{
  const bj = new BiciJugador(), s = nuevo();
  rodar(bj, s, 5, () => ({ avance: 1 }));
  for (let i = 0; i < 10; i++) rodar(bj, s, 1.2, t => ({ avance: 1, saltar: t < 0.3 }));
  ok(bj.hab > 0.03, `la habilidad sube con los saltos limpios: ${bj.hab.toFixed(3)}`);
  ok(bj.record.salto > 0.3, `y queda el récord del salto: ${Math.round(bj.record.salto * 100)} cm`);
  const e = bj.estado();
  ok(['cadencia', 'aliento', 'rinde', 'hab', 'record'].every(k => k in e), 'el estado para las pruebas del navegador');
}
/* el rebufo: pegado a la rueda de un ciclista que va para el mismo lado, el aire empuja menos */
{
  const dir = { x: 0, z: 1 }, L = (z, x = 0, fz = 1) => [{ x, z, fx: 0, fz, v: 7 }];
  ok(rebufo({ x: 0, z: 0 }, dir, 8, L(0.8)) > 0.9, 'a una rueda de distancia, rebufo casi pleno');
  ok(rebufo({ x: 0, z: 0 }, dir, 8, L(4)) > 0 && rebufo({ x: 0, z: 0 }, dir, 8, L(4)) < rebufo({ x: 0, z: 0 }, dir, 8, L(2)), 'se desvanece con la distancia');
  ok(rebufo({ x: 0, z: 0 }, dir, 8, L(7)) === 0, 'a 7 m ya no hay');
  ok(rebufo({ x: 0, z: 0 }, dir, 8, L(1.5, 1.2)) === 0, 'a 1,2 m de lado no hay');
  ok(rebufo({ x: 0, z: 0 }, dir, 8, L(1.5, 0, -1)) === 0, 'detrás de uno que viene de frente no hay');
  ok(rebufo({ x: 0, z: 0 }, dir, 3, L(1)) === 0, 'despacio (menos de 15 km/h) no cuenta');
  ok(rebufo({ x: 0, z: 0 }, dir, 8, L(-1)) === 0, 'delante del ciclista no hay');
  /* en marcha: el mismo pedaleo sostenido durante 20 s, solo y detrás de un ciclista que va un poco más rápido */
  const punta = conLider => { const bj = new BiciJugador(), s = nuevo(); let ev = [];
    for (let k = 0; k < 20 * 60; k++) { bj.lideres = conLider ? [{ x: s.x, z: s.z + 1.0, fx: 0, fz: 1, v: s.v }] : null; ev = ev.concat(rodar(bj, s, DT, () => ({ avance: 1 }))); }
    return { v: s.v, ev, est: bj.estado() }; };
  const solo = punta(false), atras = punta(true);
  ok(atras.v > solo.v + 0.3, `con rebufo va más rápido al mismo esfuerzo: ${kmh(solo.v)} → ${kmh(atras.v)} km/h`);
  ok(atras.ev.some(e => e.k === 'rebufo') && !solo.ev.some(e => e.k === 'rebufo'), 'avisa una vez al entrar al rebufo');
  ok(atras.est.rebufo > 0.8 && solo.est.rebufo === 0, 'el estado dice cuánto rebufo lleva');
  ok(REBUFO.corte <= 0.4, 'el corte del aire es creíble (a una rueda, cerca del 30 %)');
}
console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo en verde');
process.exit(fallos ? 1 : 0);
