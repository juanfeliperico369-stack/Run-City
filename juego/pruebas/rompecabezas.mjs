#!/usr/bin/env node
/* Run City · los rompecabezas de los juegos originales (7‑dic), sin navegador. Prueba honesta: el turno corre a 30 pasos por
   segundo y la persona de prueba (el bot de cada juego del original) toca entre paso y paso; nadie salta el reloj.
   1. Cada tablero se genera con solución: el Circuito y el Cable quedan sin puntas sueltas al seguir la solución, el rayo del
      Tótem llega al lector y la bola de Moravia llega a la flor.
   2. Las reglas del original: el semáforo dañado (PARE y SIGA, y el choque en el cruce), los desvíos (cada cosa toma el cambio
      como esté cuando llega; la bahía equivocada rompe el combo), el reparto (con 3 buses del color pedido sale el tren y la
      estación pide otro) y el Metroplús (el amarillo, la moto que se cuela, la parada, el choque y el trancón).
   3. Turnos enteros de los diez modos: terminan solos, pagan hojas en un rango sano, dan tres metas y la persona de prueba
      cumple la principal; el turno corto (la prueba en el navegador) también termina; la misma semilla da el mismo turno.
   4. «Sin prisa» estira la etapa, la pausa la detiene y el Roguelite ofrece tres mejoras y las aplica.
   Uso: node juego/pruebas/rompecabezas.mjs */
import assert from 'node:assert/strict';
import { azarCon } from '../src/modos/sala-control.js';
import { Conexiones, Espejos, Semaforero, Desvios, Laberinto, Metroplus, TurnoRompecabezas, MODOS_ROMPECABEZAS, MEJORAS_ROGUELITE, rotM, NIVELES_METROPLUS } from '../src/modos/rompecabezas.js';

const DT = 1 / 30;
/* juega una etapa con su bot hasta que termine (con un tope de tiempo de juego) */
const jugar = (E, err = 0, tope = 600) => { let t = 0; while (!E.done && t < tope) { E.bot(err); E.paso(DT); t += DT; } return t; };

/* 1. los tableros tienen solución */
for (let s = 1; s <= 40; s++) {
  const C = new Conexiones({ azar: azarCon(s), W: 4 + (s % 3), H: 4 + (s % 3) });
  assert.ok(!C.resuelto(), 'el circuito arranca desordenado (semilla ' + s + ')');
  assert.ok(C.ideal >= 1, 'hay giros por hacer');
  jugar(C); assert.ok(C.ganado, 'el electricista cierra el circuito (semilla ' + s + ')');
  assert.ok(C.giros <= C.ideal, 'en los giros ideales o menos: ' + C.giros + ' de ' + C.ideal);
  const K = new Conexiones({ azar: azarCon(s), W: 5, H: 7, densidad: 0.8, lazos: 0.12, tema: 'cable' });
  assert.ok(K.m.some(v => v === 0), 'en la ladera quedan casillas con casas');
  jugar(K); assert.ok(K.ganado, 'la línea de cable queda en servicio (semilla ' + s + ')');
  const L = new Espejos({ azar: azarCon(s), n: 5 + (s % 2), vueltas: 2 + (s % 3) });
  assert.ok(!L.done && !L.traza().llega, 'el rayo arranca sin llegar (semilla ' + s + ')');
  jugar(L); assert.ok(L.ganado, 'el rayo llega al lector (semilla ' + s + ')');
  const M = new Laberinto({ azar: azarCon(s), n: 7 + 2 * (s % 3) });
  assert.ok(M.ideal >= 2 && M.ideal <= 2 * M.n, 'el jardín tiene un camino de 2 rodadas por lado o menos: ' + M.ideal);
  jugar(M); assert.ok(M.ganado, 'la bola llega a la flor (semilla ' + s + ')'); assert.equal(M.movidas, M.ideal, 'por el camino más corto');
}
assert.equal(rotM(1), 2, 'girar: el norte pasa a oriente'); assert.equal(rotM(8), 1, 'el occidente pasa a norte'); assert.equal(rotM(15), 15, 'la cruz no cambia');
{ /* tocar: la casilla del toque gira; la casa y la cruz no */
  const C = new Conexiones({ azar: azarCon(3), W: 4, H: 4 }), antes = C.m[5];
  assert.equal(C.tocar(1.5, 1.2)?.tipo, 'giro', 'el toque en (1, 1) gira la pieza 5'); assert.equal(C.m[5], rotM(antes));
  assert.equal(C.tocar(-1, 2), null, 'fuera del tablero no pasa nada');
  const L = new Espejos({ azar: azarCon(3) }), i = L.celda.findIndex(c => c === 1 || c === 2), x = i % L.n, y = (i / L.n) | 0;
  assert.equal(L.tocar(x + 1.5, y + 0.5)?.tipo === 'giro' || L.ganado, true, 'el espejo tocado gira (la primera columna es la de la antena)');
  const M = new Laberinto({ azar: azarCon(3), n: 7 }); const r = M.tocar(3.5, 0.5) || M.tocar(0.5, 3.5);
  assert.ok(r && M.movidas === 1, 'tocar a un lado de la bola la hace rodar');
}

/* 2. las reglas del original */
{ /* el semáforo dañado: con los dos ejes en SIGA se chocan; con uno solo, nadie */
  const S = new Semaforero({ azar: azarCon(5), dur_s: 40, meta: 999 });
  S.alternar(1); assert.deepEqual(S.go, [true, true, true, true], 'los dos ejes en SIGA');
  for (let t = 0; t < 40 && !S.done; t += DT) S.paso(DT);
  assert.ok(S.choques > 0, 'con todo en SIGA hay choques en el cruce: ' + S.choques);
  const B = new Semaforero({ azar: azarCon(5), dur_s: 40, meta: 999 }); jugar(B);
  assert.equal(B.choques, 0, 'el agente de prueba no deja chocar a nadie'); assert.ok(B.pasaron >= 10, 'y pasan: ' + B.pasaron);
  const P = new Semaforero({ azar: azarCon(6), dur_s: 30, meta: 999 }); P.alternar(0);
  for (let t = 0; t < 12; t += DT) P.paso(DT);
  assert.equal(P.pasaron, 0, 'con todo en PARE nadie pasa'); assert.ok(P.autos.every(c => c.p <= P.pare(c.a) + 1e-9), 'y todos quedan antes de la línea');
}
{ /* los desvíos: la cosa toma el cambio como está cuando llega a él */
  const D = new Desvios({ azar: azarCon(7), tema: 'despacho', dur_s: 60 });
  for (let t = 0; t < 1; t += DT) D.paso(DT);
  const it = D.cosas[0]; assert.ok(it && it.r1 === undefined, 'la primera pieza va por la banda');
  D.cambiar(0); while (it.r1 === undefined) D.paso(DT);
  assert.equal(it.r1, 1, 'tomó el cambio 1 hacia abajo');
  const E = new Desvios({ azar: azarCon(7), tema: 'despacho', dur_s: 40 }); jugar(E);
  assert.equal(E.errores, 0, 'el despachador de prueba no se equivoca'); assert.ok(E.ok >= 12 && E.mejor === E.ok, 'y encadena: ' + E.ok);
  const F = new Desvios({ azar: azarCon(7), tema: 'metro', dur_s: 40 }); jugar(F, 0.35);
  assert.ok(F.errores > 0 && F.mejor < F.ok, 'el que se equivoca rompe el combo');
}
{ /* el reparto: con 3 del color pedido sale el tren y la estación pide otro; la estación equivocada quita una vida */
  const R = new Desvios({ azar: azarCon(9), tema: 'reparto', dur_s: 50, vidas: 4, colores: 3 });
  const antes = R.pide.slice(); jugar(R);
  assert.ok(R.trenes >= 3, 'salen trenes llenos: ' + R.trenes); assert.equal(R.errores, 0); assert.equal(R.vidas, 4);
  assert.notDeepEqual(R.pide, antes, 'las estaciones cambiaron de color');
  const Q = new Desvios({ azar: azarCon(9), tema: 'reparto', dur_s: 60, vidas: 4, colores: 3 }); Q.sw = [1, 1];
  for (let t = 0; t < 60 && !Q.done; t += DT) Q.paso(DT);
  assert.ok(Q.done && Q.vidas <= 0 && Q.t < 60, 'sin tocar los desvíos se acaban las vidas antes del tiempo');
}
{ /* el Metroplús */
  const M = new Metroplus({ azar: azarCon(11), nivel: 0 });
  assert.equal(M.paradas.length >= 1, true, 'hay estaciones en el separador'); assert.equal(M.X.length, 1, 'un cruce en la Calle 30');
  assert.equal(M.X[0].verde, 'h', 'el cruce arranca en verde para la avenida del Metroplús');
  assert.equal(M.alternar(0)?.tipo, 'semaforo'); assert.equal(M.X[0].verde, 'y', 'primero el amarillo'); assert.equal(M.alternar(0), null, 'en amarillo no se puede cambiar otra vez');
  for (let t = 0; t < 0.8; t += DT) M.paso(DT); assert.equal(M.X[0].verde, 'v', 'después del amarillo, el verde pasa a la calle');
  const B = new Metroplus({ azar: azarCon(11), nivel: 0 }); jugar(B, 0, 300);
  assert.ok(B.ganado, 'el agente lleva los buses: ' + B.buses + '/' + B.meta + ' · vidas ' + B.vidas); assert.ok(B.servidas >= B.buses, 'y atienden las paradas: ' + B.servidas);
  const N = new Metroplus({ azar: azarCon(12), nivel: 2 });
  for (let t = 0; t < 120 && !N.done; t += DT) N.paso(DT);
  assert.ok(N.done && !N.ganado && N.trancones > 0, 'sin tocar los cruces llegan los trancones: ' + N.trancones);
  assert.equal(NIVELES_METROPLUS.length, 7, 'los siete niveles con nombre del original');
}

/* 3. turnos enteros */
const turno = (modo, semilla, o = {}) => {
  const T = new TurnoRompecabezas({ modo, semilla, ...o }); let t = 0;
  while (!T.terminado && t < 1200) { T.bot(o.err || 0); T.paso(DT); t += DT; }
  return { T, t };
};
for (const modo of Object.keys(MODOS_ROMPECABEZAS)) {
  const { T, t } = turno(modo, 21);
  assert.ok(T.terminado, modo + ': el turno termina solo (' + Math.round(t) + ' s)');
  const r = T.resultado, M = MODOS_ROMPECABEZAS[modo];
  assert.equal(r.metas.length, 3, modo + ': tres metas'); for (const m of r.metas) assert.ok(m.texto && m.valor !== undefined, modo + ': cada meta con texto y valor');
  assert.ok(r.cumplio, modo + ': la persona de prueba cumple la meta principal · ' + JSON.stringify(r.metas));
  assert.ok(r.hojas >= 40 && r.hojas <= 260, modo + ': hojas en un rango sano: ' + r.hojas);
  assert.ok(typeof M.resumen(r) === 'string' && M.resumen(r).length > 5, modo + ': el resumen se escribe');
  const R = { turnos: 0, mejor: 0, cumplidos: 0, ...M.registro0 }; M.sumar(R, r); assert.ok(Object.values(R).every(Number.isFinite), modo + ': el récord suma números');
  assert.ok(['encicla', 'metro'].includes(M.edicion), modo + ': de una edición');
  const v = T.vista(); assert.doesNotThrow(() => JSON.stringify(v), modo + ': la vista se puede copiar (sin el turno vivo)'); assert.equal(typeof v.ver, 'function');
  /* la misma semilla, el mismo turno */
  assert.equal(turno(modo, 21).T.resultado.hojas, r.hojas, modo + ': la misma semilla da el mismo turno');
  /* el turno corto de la prueba en el navegador también termina, y antes */
  const c = turno(modo, 22, { dur_s: 30 }); assert.ok(c.T.terminado && c.t <= t + 1, modo + ': el turno corto termina (' + Math.round(c.t) + ' s)');
  console.log('  ' + M.icono + ' ' + M.nombre + ': ' + r.hojas + ' ❦ en ' + Math.round(t) + ' s · ' + M.resumen(r));
}
{ /* quien juega mal no cumple las metas secundarias */
  const { T } = turno('despacho', 23, { err: 0.4 }); assert.ok(!T.resultado.metas[1].ok, 'con muchos fallos, no hay precisión');
}

/* 4. «Sin prisa», la pausa y el Roguelite */
{
  const T = new TurnoRompecabezas({ modo: 'semaforero', semilla: 3 }); const r0 = T.reloj; T.escalar(2);
  assert.ok(Math.abs(T.reloj - 2 * r0) < 1e-6, 'Sin prisa: la etapa dura el doble');
  T.accion({ tipo: 'pausar' }); const t0 = T.et.t; T.paso(1); assert.equal(T.et.t, t0, 'en pausa la etapa no corre');
  assert.equal(T.accion({ tipo: 'boton', k: 'avenida' }), null, 'en pausa no se toca'); T.accion({ tipo: 'pausar' });
  assert.equal(T.accion({ tipo: 'boton', k: 'avenida' })?.tipo, 'semaforo', 'el botón de la avenida cambia su semáforo'); assert.equal(T.et.go[2], true);
  const M = new TurnoRompecabezas({ modo: 'metroplus', semilla: 3, lento: 2 }); M.paso(1); assert.ok(Math.abs(M.et.t - 0.5) < 1e-6, 'Sin prisa en el Metroplús: todo va a la mitad');
}
{
  const T = new TurnoRompecabezas({ modo: 'roguelite', semilla: 8 }); let t = 0;
  while (!T.elegir && t < 120) { T.bot(); T.paso(DT); t += DT; }
  assert.ok(T.elegir && T.elegir.length === 3, 'después de la primera ronda hay tres mejoras para escoger');
  assert.ok(T.elegir.every(p => MEJORAS_ROGUELITE.some(m => m.id === p.id)), 'las mejoras del original');
  const t1 = T.et.t; T.paso(1); assert.equal(T.et.t, t1, 'mientras se escoge, no corre nada');
  const pk = T.elegir[1]; assert.equal(T.accion({ tipo: 'numero', n: 1 })?.tipo, 'mejora'); assert.deepEqual(T.mejoras, [pk.id], 'la tecla 2 escoge la segunda');
  assert.equal(T.hechas.length, 1); assert.ok(!T.elegir, 'y arranca la ronda 2: ' + T.nombreEtapa);
  /* sin escudo, una ronda perdida termina el turno */
  const U = new TurnoRompecabezas({ modo: 'roguelite', semilla: 8 }); for (let k = 0; k < 60 * 30 && !U.terminado; k++) U.paso(DT);
  assert.ok(U.terminado && U.vidas === 0 && !U.resultado.metas[0].ok, 'quien no juega pierde su única vida en la primera ronda');
}
console.log('rompecabezas: OK (los diez modos del original, con sus reglas y sus metas)');
