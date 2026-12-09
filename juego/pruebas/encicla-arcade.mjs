#!/usr/bin/env node
/* Run City · los modos arcade de EnCicla 3D (6‑dic, noche, juego/src/modos/encicla-arcade.js), sin navegador:
   1. Los datos:
      - las 130 estaciones del original en el valle (128 del juego del autor y 2 puestas a mano), con su nombre limpio;
      - las zonas del Apoyo;
      - el camino de la bajada (contenido/encicla/bajada-palmas.json): cuatro tramos seguidos, con altura en cada punto y siempre
        bajando de tramo en tramo.
   2. Las funciones puras: el destino de un préstamo, los puntos de control, la cadena del Apoyo, la medalla y la flecha.
   3. Los tres modos, de punta a punta, con un ciclista de prueba que rueda en línea recta a una velocidad de verdad (9 m/s por
      la ciudad, 15 m/s en la bajada). No hay teletransportes: el reloj corre con el tiempo de cada paso.
      Se revisa lo que el jugador vive:
      - llegar a tiempo da Hojas y combo;
      - llegar tarde es una amonestación, y a la tercera viene la suspensión;
      - cada control de la bajada suma tiempo;
      - la meta da medalla y récord;
      - lento, el tiempo se acaba;
      - lo abierto en el Apoyo queda, y la zona se completa en varios turnos;
      - «Sin prisa» estira el reloj que va corriendo.
      El físico del jugador (jugador.js) lo prueba la prueba en navegador.
   4. El guardado: los récords de los tres modos sobreviven a guardar y cargar. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { EnCiclaArcade, estacionesBicis, elegirDestino, controlesDe, puntoEn, cadenaApoyo, largoCadena, medallaPalmas, flechaHacia, plazoTramo, cercana, PRESTAMO, PALMAS, APOYO } from '../src/modos/encicla-arcade.js';
import { fijarSinPrisa } from '../src/tiempo.js';
import * as G from '../src/guardado.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const leer = f => JSON.parse(fs.readFileSync(path.join(RAIZ, f), 'utf8'));
const piezas = leer('contenido/run-city/hitos-valle.json').piezas, bajada = leer('contenido/encicla/bajada-palmas.json'), originales = leer('contenido/encicla/estaciones-originales.json');
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/* 1. los datos */
const E = estacionesBicis(piezas);
/* (8‑dic) 126 → 130: con el plano primero (las manzanas oficiales) quedó andén libre para Avenida Caracas, Avenida 80, C4TA y Villa
   Paula, cuatro de las nueve sin sitio de la D‑3 de docs/PREGUNTAS-PENDIENTES.md */
assert.equal(E.length, 130, 'las 130 estaciones del original');
assert.ok(E.every(q => q.nombre && !q.nombre.startsWith('Estación') && q.p.every(Number.isFinite)), 'nombres limpios y posiciones válidas');
assert.equal(new Set(E.map(q => q.id)).size, E.length, 'ids sin repetir');
const zonas = new Set(E.map(q => q.zona).filter(Boolean));
assert.ok(zonas.size >= 8 && [...zonas].every(z => originales.zonas_apoyo.some(o => o.id === z)), 'las zonas son las del original: ' + [...zonas]);
assert.equal(bajada.tramos.length, 4, 'cuatro tramos');
bajada.tramos.forEach((t, i) => {
  assert.equal(t.desde_m, i ? bajada.tramos[i - 1].hasta_m : 0, 'los tramos van seguidos');
  assert.ok(t.metros > 2000 && t.metros < 3600, 'cada tramo de 2 a 3,6 km: ' + t.metros);
  assert.ok(t.baja_m > 100, 'cada tramo baja: ' + t.baja_m);
});
assert.equal(bajada.tramos[3].hasta_m, bajada.metros);
assert.ok(bajada.puntos.every((p, i) => p[2] !== null && Number.isFinite(p[2]) && (!i || p[3] >= bajada.puntos[i - 1][3])), 'cada punto con altura y los metros crecen');
assert.ok(bajada.puntos[0][2] - bajada.puntos[bajada.puntos.length - 1][2] > 800, 'del Alto a El Poblado se bajan más de 800 m');
assert.ok(dist(bajada.puntos[bajada.puntos.length - 1], [14264, 21528]) < 120, 'termina en el Parque El Poblado');
/* el camino está al día con la red del GPS y el relieve (si cambian, hay que volver a correr la herramienta) */
execFileSync(process.execPath, [path.join(RAIZ, 'herramientas', 'bajada-palmas.mjs'), '--comprobar'], { stdio: 'pipe' });
console.log(`✓ los datos: ${E.length} estaciones, ${zonas.size} zonas de apoyo y la bajada de ${(bajada.metros / 1000).toFixed(1)} km en 4 tramos`);

/* 2. las funciones puras */
{
  const berrio = E.find(q => q.id === 'est_bicis_berrio');
  for (let k = 0; k < 20; k++) { const d = elegirDestino(E, berrio.p, PRESTAMO.recta, () => k / 20, new Set([berrio.id])); const x = dist(d.p, berrio.p); assert.ok(x >= 300 && x <= 700, 'destino en el rango: ' + x); }
  const lejos = elegirDestino(E, [0, 0], [300, 700]); assert.ok(lejos, 'sin estaciones en el rango, la más cercana que pase del mínimo');
  for (const t of bajada.tramos) {
    const C = controlesDe(bajada.puntos, t.desde_m, t.hasta_m, PALMAS.control_m);
    assert.ok(C[C.length - 1].meta && C.filter(c => c.meta).length === 1, 'una meta, al final');
    assert.ok(C.every((c, i) => (i ? c.m - C[i - 1].m : c.m - t.desde_m) <= PALMAS.control_m * 1.6 + 1), 'controles a no más de 1,6 veces la separación');
    assert.ok(C.every(c => Number.isFinite(c.y)), 'cada control con su altura');
  }
  const q = puntoEn(bajada.puntos, 0); assert.ok(Number.isFinite(q.rumbo) && dist(q.p, bajada.puntos[0]) < 0.01, 'la salida es el primer punto, con su rumbo');
  const cad = cadenaApoyo([{ id: 'a', p: [100, 0] }, { id: 'b', p: [10, 0] }, { id: 'c', p: [50, 0] }], [0, 0], 3);
  assert.deepEqual(cad.map(x => x.id), ['b', 'c', 'a'], 'la cadena va de la más cercana a la siguiente');
  assert.equal(largoCadena([0, 0], cad), 100);
  assert.equal(medallaPalmas(100, 1400), 'oro'); assert.equal(medallaPalmas(100, 1200), 'plata'); assert.equal(medallaPalmas(100, 600), 'bronce');
  assert.equal(flechaHacia([0, 0], 0, [0, 10]), '↑'); assert.equal(flechaHacia([0, 0], 0, [10, 0]), '→'); assert.equal(flechaHacia([0, 0], Math.PI / 2, [10, 0]), '↑'); assert.equal(flechaHacia([0, 0], 0, [-10, -10]), '↙');
  assert.equal(plazoTramo(700, 7, 14), 114);
  console.log('✓ las funciones puras: el destino, los controles, la cadena del Apoyo, la medalla y la flecha');
}

/* 3. los modos, con un mundo, un HUD y un GPS de prueba */
const mem = new Map(), alm = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
G.ranura('encicla');
const guardado = G.cargar(alm);
const avisos = [], sonidos = [];
const hud = { avisar: t => avisos.push(t), mision: m => { hud.m = m; } };
const jugador = { e: { x: 0, y: 1500, z: 0, rumbo: 0 }, extraVel: 1 };
const gps = { ruta: null, marcar(p) { this.ruta = { metros: dist([jugador.e.x, jugador.e.z], p) * 1.3, acceso_inicio: 0, acceso_destino: 0 }; this.destino = p; return true; }, cancelar() { this.ruta = null; this.destino = null; }, cargar: async () => null };
const mundo = { datos: { has: () => true }, idSector: () => 'V0_0', superficie: () => ({ h: 1500 }) };
const A = new EnCiclaArcade({ escena: null, mundo, gps, hud, sonido: { tocar: s => sonidos.push(s) }, vida: null, guardado, alGuardar: () => G.guardar(guardado, alm), jugador, piezas, cargarJson: async f => leer(f.replace('../', '')), azar: () => 0.5 });
await A.preparar();
assert.ok(A.bajada && A.zonas.length === zonas.size, 'se cargan la bajada y las zonas');
const poner = p => Object.assign(jugador.e, { x: p[0], z: p[1] });
/* el ciclista de prueba: rueda hacia un punto a v m/s, con pasos de 0,1 s, y el modo corre con el mismo tiempo */
const rodar = (hacia, v, max = 900) => {
  for (let t = 0; t < max && A.activo; t += 0.1) {
    const e = jugador.e, d = dist([e.x, e.z], hacia);
    if (d <= 0.5) return t;   /* llegó al punto: el siguiente paso ya es hacia el que sigue (sin quedarse quieto un paso) */
    const k = Math.min(1, v * 0.1 / d); e.rumbo = Math.atan2(hacia[0] - e.x, hacia[1] - e.z); e.x += (hacia[0] - e.x) * k; e.z += (hacia[1] - e.z) * k;
    const meta = A.estado().meta; A.cuadro(0.1, e);
    if (!A.activo || A.estado().meta !== meta) return t;
  }
  return max;
};

/* 3a. Préstamo a buen ritmo: cuatro renovaciones a tiempo, con combo y récord */
{
  const berrio = E.find(q => q.id === 'est_bicis_berrio'); poner(berrio.p);
  const hojas0 = guardado.hojas || 0;
  assert.ok(A.plan('prestamo', jugador.e).ok && A.plan('prestamo', jugador.e).inicio === null, 'en la estación no hay que ir a ningún lado');
  assert.ok(A.iniciar('prestamo', jugador.e), 'empieza');
  assert.ok(!A.iniciar('apoyo', jugador.e), 'no se empieza otro encima');
  const d0 = dist(A.meta.p, berrio.p); assert.ok(d0 >= 300 && d0 <= 700, 'el primer destino, a 300-700 m: ' + d0);
  assert.ok(A.reloj > d0 * 1.3 / 7.5 && A.reloj < d0 * 1.3 / 6 + 20, 'el reloj es el de la ruta del GPS: ' + A.reloj);
  assert.ok(hud.m?.nombre.startsWith('🚲 Préstamo · 1/4') && hud.m.reloj > 0, 'el HUD con el turno y el reloj');
  let vueltas = 0; while (A.activo && vueltas++ < 10) rodar(A.meta.p, 9);
  const r = A.resultado;
  assert.equal(r.motivo, 'completo'); assert.equal(r.renovadas, 4); assert.equal(r.strikes, 0);
  assert.ok(r.record && r.hojas > 4 * PRESTAMO.hojas, 'con combo, más que el mínimo: ' + r.hojas);
  assert.equal((guardado.hojas || 0) - hojas0, r.hojas, 'las Hojas llegan a la billetera');
  assert.equal(guardado.edicionProg.modos.prestamo.mejor, r.hojas); assert.equal(guardado.edicionProg.modos.prestamo.renovaciones, 4);
  assert.ok(sonidos.includes('combo') && avisos.some(a => a.includes('¡Renovado!')), 'el golpe, el sonido y la cifra');
  assert.equal(A.balizas.length, 0, 'al terminar no quedan balizas'); assert.equal(gps.destino, null, 'ni ruta en el GPS'); assert.equal(hud.m, null, 'ni misión en el HUD');
  console.log(`✓ Préstamo a 9 m/s: 4 renovaciones a tiempo, combo ×4 y récord de ${r.hojas} ❦`);
}

/* 3b. Préstamo lento: tres amonestaciones y suspensión */
{
  poner(E.find(q => q.id === 'est_bicis_berrio').p);
  A.iniciar('prestamo', jugador.e);
  let vueltas = 0; while (A.activo && vueltas++ < 10) rodar(A.meta.p, 2.2, 2000);
  const r = A.resultado;
  assert.equal(r.motivo, 'suspension', 'a la tercera amonestación, suspensión: ' + JSON.stringify(r)); assert.equal(r.strikes, 3); assert.equal(r.renovadas, 3);
  assert.ok(!r.record, 'no es récord'); assert.equal(guardado.edicionProg.modos.prestamo.suspensiones, 1);
  assert.ok(avisos.some(a => a.includes('amonestación 3 de 3')) && sonidos.includes('crash'), 'se avisa y suena');
  console.log('✓ Préstamo a 2,2 m/s: tres amonestaciones y suspensión, sin récord');
}

/* 3c. la Bajada de Las Palmas, tramo 1: la cuenta, los controles y la meta con medalla */
{
  const t = bajada.tramos[0], s = puntoEn(bajada.puntos, t.desde_m); poner([0, 0]);
  const plan = A.plan('palmas', jugador.e, { tramo: 'alto' }); assert.ok(plan.ok && dist(plan.inicio, s.p) < 0.01 && Number.isFinite(plan.rumbo), 'lejos de la salida, hay que ir al Alto');
  poner(s.p); assert.equal(A.plan('palmas', jugador.e, { tramo: 'alto' }).inicio, null, 'en la salida ya no');
  assert.ok(A.iniciar('palmas', jugador.e, { tramo: 'alto' }));
  assert.ok(A.congelado && A.balizas.length === 2, 'la cuenta de la salida, y se ven el control que sigue y el de después');
  for (let k = 0; k < 40 && A.congelado; k++) A.cuadro(0.1, jugador.e);
  assert.ok(!A.congelado && jugador.extraVel === PALMAS.extraVel, 'después de la cuenta, ¡ya!, con la bici más suelta en la bajada');
  assert.ok(avisos.includes('3') && avisos.includes('1') && avisos.some(a => a.startsWith('¡Ya!')), 'la cuenta se ve');
  /* el ciclista sigue el camino, punto por punto, a 15 m/s */
  const camino = bajada.puntos.filter(p => p[3] > t.desde_m && p[3] <= t.hasta_m + 10);
  for (const p of camino) { if (!A.activo) break; rodar(p, 15); }
  const r = A.resultado;
  assert.equal(r.motivo, 'meta', 'llega a la meta: ' + JSON.stringify(r)); assert.equal(r.medalla, 'oro'); assert.ok(r.record);
  assert.ok(Math.abs(r.t - t.metros / 15) < 15, 'el tiempo es el de rodar el tramo a 15 m/s: ' + r.t);
  assert.equal(r.controles, r.total, 'pasó todos los controles');
  assert.equal(jugador.extraVel, 1, 'la bici vuelve a la normalidad');
  assert.equal(guardado.edicionProg.modos.palmas.medallas.alto, 'oro'); assert.equal(guardado.edicionProg.modos.palmas.mejores.alto, r.t);
  assert.equal(A.tramoPalmas().id, 'mirador', 'el siguiente tramo es el del Mirador');
  console.log(`✓ la Bajada, tramo 1 a 15 m/s: ${r.total} controles, meta en ${r.t} s, oro y récord`);
}

/* 3d. la bajada demasiado lenta: el tiempo se acaba */
{
  const t = bajada.tramos[1], s = puntoEn(bajada.puntos, t.desde_m); poner(s.p);
  A.iniciar('palmas', jugador.e, { tramo: 'mirador' });
  for (let k = 0; k < 40 && A.congelado; k++) A.cuadro(0.1, jugador.e);
  const camino = bajada.puntos.filter(p => p[3] > t.desde_m && p[3] <= t.hasta_m + 10);
  for (const p of camino) { if (!A.activo) break; rodar(p, 5); }
  const r = A.resultado;
  assert.equal(r.motivo, 'tiempo'); assert.ok(r.controles < r.total, 'se quedó a mitad'); assert.equal(r.medalla, null);
  assert.equal(guardado.edicionProg.modos.palmas.medallas.mirador, '', 'sin medalla');
  assert.equal(jugador.extraVel, 1);
  console.log(`✓ la Bajada, tramo 2 a 5 m/s: se acabó el tiempo en el control ${r.controles} de ${r.total}`);
}

/* 3e. el Apoyo: tres estaciones por turno, y la zona se completa en varios turnos */
{
  const env = E.filter(q => q.zona === 'envigado'); poner(env[0].p);
  let turnos = 0;
  while (!guardado.edicionProg.modos.apoyo.zonas.includes('envigado') && turnos++ < 8) {
    const plan = A.plan('apoyo', jugador.e); assert.ok(plan.ok);
    if (plan.inicio) poner(plan.inicio);
    assert.ok(A.iniciar('apoyo', jugador.e));
    assert.equal(A.zona.id, 'envigado', 'la zona de la estación pendiente más cercana');
    assert.equal(A.balizas.length, A.objetivos.length, 'una baliza por estación');
    /* (si el ciclista ya está en la estación, rodar no da ningún paso: un cuadro quieto la abre) */
    while (A.activo) { const q = cercana(A.objetivos.filter(o => !A.abiertasTurno.includes(o.id)), [jugador.e.x, jugador.e.z]); rodar(q.estacion.p, 9); if (A.activo) A.cuadro(0.1, jugador.e); }
    assert.equal(A.resultado.motivo, 'completo', 'turno completo: ' + JSON.stringify(A.resultado));
  }
  const ab = guardado.edicionProg.modos.apoyo.abiertas;
  assert.ok(env.every(q => ab.includes(q.id)), 'las 13 de Envigado abiertas'); assert.equal(turnos, Math.ceil(env.length / APOYO.porTurno), 'en ' + turnos + ' turnos');
  assert.ok(A.resultado.completa && guardado.edicionProg.modos.apoyo.zonas.includes('envigado'));
  console.log(`✓ el Apoyo: Envigado completa (${env.length} estaciones) en ${turnos} turnos de 3`);
}

/* 3f. «Sin prisa» estira el reloj que va corriendo, y terminar a mitad no cuenta */
{
  poner(E.find(q => q.id === 'est_bicis_berrio').p);
  A.iniciar('prestamo', jugador.e);
  const r0 = A.reloj; fijarSinPrisa(true); assert.ok(Math.abs(A.reloj - 2 * r0) < 1e-9, 'el reloj se duplica'); fijarSinPrisa(false); assert.ok(Math.abs(A.reloj - r0) < 1e-9, 'y vuelve');
  const turnos = guardado.edicionProg.modos.prestamo.turnos, mejor = guardado.edicionProg.modos.prestamo.mejor;
  const r = A.terminar('salir'); assert.equal(r.motivo, 'salir'); assert.ok(!r.record); assert.equal(guardado.edicionProg.modos.prestamo.mejor, mejor);
  assert.equal(guardado.edicionProg.modos.prestamo.turnos, turnos + 1); assert.equal(A.balizas.length, 0);
  console.log('✓ «Sin prisa» estira el reloj en curso, y terminar a mitad no cuenta como récord');
}

/* 4. el guardado: los récords sobreviven a guardar y cargar */
{
  assert.ok(G.guardar(guardado, alm));
  const h = G.cargar(alm), M = h.edicionProg.modos;
  assert.equal(M.prestamo.mejor, guardado.edicionProg.modos.prestamo.mejor); assert.equal(M.prestamo.suspensiones, 1);
  assert.equal(M.palmas.medallas.alto, 'oro'); assert.ok(M.palmas.mejores.alto > 0);
  assert.ok(M.apoyo.zonas.includes('envigado') && M.apoyo.abiertas.length >= 13);
  assert.equal(h.hojas, guardado.hojas);
  /* un guardado de antes, sin los modos arcade: carga con la base */
  mem.set(G.ranura('encicla'), JSON.stringify({ v: 1, hojas: 7, edicionProg: { activa: 'E-02', modos: { maquinista: { turnos: 2 } } } }));
  const k = G.cargar(alm);
  assert.equal(k.hojas, 7); assert.equal(k.edicionProg.modos.prestamo.mejor, 0); assert.deepEqual(k.edicionProg.modos.apoyo.abiertas, []); assert.equal(k.edicionProg.modos.palmas.medallas.poblado, '');
  G.ranura('');
  console.log('✓ el guardado: los récords del Préstamo, las medallas de la bajada y lo abierto en el Apoyo sobreviven a guardar y cargar');
}
