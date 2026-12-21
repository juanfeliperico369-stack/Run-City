#!/usr/bin/env node
/* Run City · los semáforos del valle y el ciclo de cada juego (7‑dic‑2026, Claude B). Sin navegador.
   El autor: «los semáforos son esenciales, cada juego debe tenerlo con su propio circuito de funcionamiento».
   1. Cada juego tiene su ciclo (juego/src/trafico-principal.js):
      - Run City, el de siempre: 12,4 s, con verde de 5 s, ámbar de 1,5 s y rojo de 5,9 s;
      - EnCicla 3D, arcade: 11 s, con un rojo de 4 s o menos (R10: nada se siente lento);
      - El Metro 3D, simulación: 20 s, con un ámbar de 3 s.
      Un juego desconocido cae en el de Run City.
   2. faseCruce recorre verde → ámbar → rojo, en ese orden, con esas duraciones medidas en cada cruce (cada milésima de
      segundo, en dos cruces de posiciones distintas). Sin el tercer argumento usa el ciclo que escogió usarCicloCruce().
   2b. Las dos fases del cruce (13‑dic, el autor: «terminar el trabajo de los semáforos y orden de movimiento de la ciudad»):
      - el eje 0 (la avenida) es faseCruce; el eje 1 (la calle que la cruza) recorre verde → ámbar → rojo con su verde
        (verdeEje1: lo que queda del ciclo), y nunca está en verde o en ámbar a la vez que el eje 0;
      - entre los dos hay un rojo total de todoRojo segundos, dos veces por ciclo;
      - ejeDe y referenciaCruce: el eje 0 es el de la vía más ancha, y una vía es del eje 0 si va a menos de 45° de él;
      - la luz de la carrera (faseRS de comun/sin-fin/fuente-valle.js) del eje 1 cae en el verde, el ámbar o el rojo de Run
        Scooter cuando el eje 1 está en verde, ámbar o rojo.
      - ceder el paso: en un cruce sin semáforo, quien llega por la calle espera al carro de la avenida que viene cerca.
   3. mundo/valle/ciudad/semaforos.json:
      - está al día con los sectores (herramientas/semaforos-valle.mjs --comprobar) y no está vacío;
      - cada sector está en el índice y cada nodo existe en su sector, sin repetirse.
   4. El mundo de verdad (MundoOrbe de juego/src/mundo.js, con un fetch que lee los archivos) marca «semaforo» cada nodo de
      la lista al cargar su sector, y en Orbe, que no trae la lista, no la pide: ningún 404.
   5. El empaquetador (herramientas/construir-orbe.mjs) lleva semaforos.json, y principal.js lo pide para el valle y escoge
      el ciclo de Run City. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CICLOS_CRUCE, usarCicloCruce, cicloCruceActual, faseCruce, faseEje, verdeEje1, ejeDe, referenciaCruce, TODO_ROJO, CEDE_M, TraficoPrincipal } from '../src/trafico-principal.js';
import { faseRS } from '../../comun/sin-fin/fuente-valle.js';
import { RS } from '../../comun/sin-fin/corredor.js';
import { MundoOrbe } from '../src/mundo.js';
import { decodificar, normalizarIndice } from '../../comun/sector-formato.js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dirValle = path.join(raiz, 'mundo/valle/ciudad');

/* 1. los ciclos de cada juego */
const esperado = { 'run-city': { ciclo: 12.4, verde: 5, ambar: 1.5, todoRojo: 0.5 }, encicla: { ciclo: 11, verde: 5.5, ambar: 1.5, todoRojo: 0.5 }, metro: { ciclo: 20, verde: 9, ambar: 3, todoRojo: 0.5 } };
assert.deepEqual(Object.keys(CICLOS_CRUCE).sort(), Object.keys(esperado).sort(), 'un ciclo por juego');
for (const [j, C] of Object.entries(esperado)) assert.deepEqual({ ...CICLOS_CRUCE[j] }, C, 'el ciclo de ' + j);
assert.ok(CICLOS_CRUCE.encicla.ciclo - CICLOS_CRUCE.encicla.verde - CICLOS_CRUCE.encicla.ambar <= 4 + 1e-9, 'EnCicla: el rojo no pasa de 4 s (R10)');
assert.equal(cicloCruceActual(), CICLOS_CRUCE['run-city'], 'por defecto, el de Run City');
assert.equal(usarCicloCruce('desconocido'), CICLOS_CRUCE['run-city'], 'un juego desconocido cae en el de Run City');

/* 2. el orden y las duraciones, medidos */
const SIGUE = { verde: 'ambar', ambar: 'rojo', rojo: 'verde' };
const medir = (C, pos, conTercero) => {
  const dt = 0.001, n = Math.round(2 * C.ciclo / dt), dur = { verde: 0, ambar: 0, rojo: 0 };
  let antes = null, cambios = 0;
  for (let i = 0; i < n; i++) {
    const f = conTercero ? faseCruce(i * dt, pos, C) : faseCruce(i * dt, pos);
    dur[f] += dt / 2;
    if (antes && f !== antes) { assert.equal(f, SIGUE[antes], `de ${antes} pasa a ${SIGUE[antes]}, no a ${f}`); cambios++; }
    antes = f;
  }
  assert.ok(cambios >= 5 && cambios <= 6, 'tres cambios por ciclo: ' + cambios);
  return dur;
};
for (const [j, C] of Object.entries(CICLOS_CRUCE)) {
  for (const pos of [[0, 0], [-1234.5, 678.9]]) {
    usarCicloCruce(j);
    for (const conTercero of [false, true]) {
      const d = medir(C, pos, conTercero);
      assert.ok(Math.abs(d.verde - C.verde) < 0.01 && Math.abs(d.ambar - C.ambar) < 0.01 && Math.abs(d.rojo - (C.ciclo - C.verde - C.ambar)) < 0.01,
        `${j} en [${pos}]: verde ${d.verde.toFixed(2)}, ámbar ${d.ambar.toFixed(2)}, rojo ${d.rojo.toFixed(2)}`);
    }
  }
}
usarCicloCruce('run-city');

/* 2b. las dos fases del cruce */
const ESCALA = f => f === 'verde' ? 0 : f === 'ambar' ? 1 : 2, escalaRS = v => v < RS.TG ? 0 : v < RS.TG + RS.TY ? 1 : 2;
for (const [j, C] of Object.entries(CICLOS_CRUCE)) {
  const v1 = verdeEje1(C), r = C.todoRojo;
  assert.equal(r, TODO_ROJO, j + ': el rojo total');
  assert.ok(v1 >= 1.5 - 1e-9, `${j}: la calle que cruza tiene verde (${v1.toFixed(2)} s)`);
  for (const pos of [[0, 0], [-1234.5, 678.9], [87.25, -3]]) {
    const dt = 0.001, n = Math.round(2 * C.ciclo / dt), dur = { verde: 0, ambar: 0, rojo: 0 };
    let antes = null, cambios = 0, todoRojo = 0;
    for (let i = 0; i < n; i++) {
      const t = i * dt, f0 = faseEje(t, pos, 0, C), f1 = faseEje(t, pos, 1, C);
      assert.equal(f0, faseCruce(t, pos, C), 'el eje 0 es faseCruce');
      assert.ok(f0 === 'rojo' || f1 === 'rojo', `${j} en [${pos}], t ${t.toFixed(3)}: los dos ejes a la vez (${f0} y ${f1})`);
      if (f0 === 'rojo' && f1 === 'rojo') todoRojo += dt / 2;
      dur[f1] += dt / 2;
      if (antes && f1 !== antes) { assert.equal(f1, SIGUE[antes], `eje 1: de ${antes} pasa a ${SIGUE[antes]}, no a ${f1}`); cambios++; }
      antes = f1;
      if (i % 50 === 0) assert.equal(escalaRS(faseRS(t, pos, C, 1)), ESCALA(f1), `${j}: la carrera ve la luz del eje 1 en t ${t.toFixed(2)}`);
    }
    assert.ok(cambios >= 5 && cambios <= 6, 'eje 1: tres cambios por ciclo: ' + cambios);
    assert.ok(Math.abs(dur.verde - v1) < 0.01 && Math.abs(dur.ambar - C.ambar) < 0.01 && Math.abs(dur.rojo - (C.ciclo - v1 - C.ambar)) < 0.01,
      `${j} eje 1 en [${pos}]: verde ${dur.verde.toFixed(2)}, ámbar ${dur.ambar.toFixed(2)}, rojo ${dur.rojo.toFixed(2)}`);
    assert.ok(Math.abs(todoRojo - 2 * r) < 0.01, `${j}: rojo total de ${(2 * r).toFixed(1)} s por ciclo, medido ${todoRojo.toFixed(3)}`);
  }
}
/* el eje de cada vía: el 0 es el de la más ancha; con rumbo norte‑sur, una vía a 30° es del 0, una a 60° o al oriente es del 1 */
const rad = g => g * Math.PI / 180, haciaGrados = g => [Math.sin(rad(g)), Math.cos(rad(g))];
assert.equal(ejeDe(0, ...haciaGrados(0)), 0); assert.equal(ejeDe(0, ...haciaGrados(180)), 0, 'el sentido no cuenta');
assert.equal(ejeDe(0, ...haciaGrados(30)), 0); assert.equal(ejeDe(0, ...haciaGrados(-30)), 0); assert.equal(ejeDe(0, ...haciaGrados(150)), 0);
assert.equal(ejeDe(0, ...haciaGrados(60)), 1); assert.equal(ejeDe(0, ...haciaGrados(90)), 1); assert.equal(ejeDe(0, ...haciaGrados(-90)), 1);
assert.equal(ejeDe(rad(90), ...haciaGrados(-90)), 0, 'una avenida de oriente a occidente');
const nodo = { id: 'nx', posicion: [500, 500] };
const via = (id, g, calzada) => { const [dx, dz] = haciaGrados(g); return { id, red: 'vial', desde: 'nx', hasta: id, calzada_m: calzada, puntos: [[500, 500], [500 + dx * 40, 500 + dz * 40]] }; };
const vias = [via('a', 10, 7), via('b', 100, 12), via('c', 190, 7), via('d', 280, 12)];
assert.ok(Math.abs(referenciaCruce(nodo, vias) - rad(100)) < 1e-9, 'el eje 0 es el de la vía más ancha (con el mismo ancho, la de id menor)');
assert.deepEqual([10, 100, 190, 280].map(g => ejeDe(referenciaCruce(nodo, vias), ...haciaGrados(g))), [1, 0, 1, 0], 'las dos vías anchas son del eje 0 y las angostas del 1');
assert.ok(Math.abs(referenciaCruce(nodo, [via('z', 0, 30)]) - rad(100)) < 1e-9, 'el eje del cruce se guarda: no cambia cuando llega otra vía');
/* ceder el paso en un cruce sin semáforo: la calle (eje 1) espera al carro de la avenida que viene a menos de CEDE_M metros */
{
  const n = { id: 'ny', posicion: [0, 0], cruce: 'cebra' }, ancha = (id, desde, dx, dz) => ({ id, red: 'vial', desde, hasta: 'ny', calzada_m: 12, puntos: [[-dx * 60, -dz * 60], [0, 0]] }), angosta = (id, desde, dx, dz) => ({ ...ancha(id, desde, dx, dz), calzada_m: 6 });
  const tramos = [ancha('av-s', 's', 0, 1), ancha('av-n', 'n', 0, -1), angosta('ca-o', 'o', 1, 0), angosta('ca-e', 'e', -1, 0)];
  const carril = (id, dx, dz) => ({ id, hasta: 'ny', dx, dz, largo: 60 }), carriles = new Map([['av', carril('av', 0, 1)], ['ca', carril('ca', 1, 0)]]);
  const T = (actores, cruce = 'cebra') => Object.assign(Object.create(TraficoPrincipal.prototype), { red: { nodos: new Map([['ny', { ...n, cruce }]]), carriles }, mundo: { _tramosDeNodo: () => tramos }, actual: { actores } });
  const calle = { id: 'c1', carril: 'ca', s: 55 }, avenida = s => ({ id: 'a1', carril: 'av', s, velocidad: 7 });
  assert.equal(T([calle, avenida(60 - CEDE_M + 10)])._cede('ny', calle, carriles.get('ca')), false, 'la calle cede: viene un carro por la avenida a 20 m');
  assert.equal(T([calle, avenida(60 - CEDE_M - 10)])._cede('ny', calle, carriles.get('ca')), true, 'el de la avenida está lejos: la calle pasa');
  assert.equal(T([calle, avenida(50)])._cede('ny', avenida(50), carriles.get('av')), true, 'la avenida no cede');
  assert.equal(T([calle, avenida(50)], 'semaforo')._cede('ny', calle, carriles.get('ca')), true, 'en el semáforo manda la luz');
}

/* 3. la lista del valle */
const comp = spawnSync(process.execPath, [path.join(raiz, 'herramientas/semaforos-valle.mjs'), '--comprobar'], { encoding: 'utf8' });
assert.equal(comp.status, 0, 'semaforos.json al día: ' + (comp.stderr || comp.stdout));
const lista = JSON.parse(fs.readFileSync(path.join(dirValle, 'semaforos.json'), 'utf8'));
const sectores = Object.entries(lista.sectores);
assert.ok(lista.total >= 500 && sectores.length >= 100, `el valle con semáforos: ${lista.total} en ${sectores.length} sectores`);
assert.equal(sectores.reduce((a, [, L]) => a + L.length, 0), lista.total, 'el total cuadra');
const indice = normalizarIndice(JSON.parse(fs.readFileSync(path.join(dirValle, 'indice.json'), 'utf8')));
const urlDe = new Map(indice.sectores.map(s => [s.id, s.url]));
for (const [id, L] of sectores) {
  assert.ok(urlDe.has(id), 'sector en el índice: ' + id);
  assert.equal(new Set(L).size, L.length, 'sin repetidos en ' + id);
  const s = decodificar(JSON.parse(fs.readFileSync(path.join(dirValle, urlDe.get(id)), 'utf8')));
  const ids = new Set(s.nodos.map(n => n.id));
  for (const n of L) assert.ok(ids.has(n), `el nodo ${n} está en ${id}`);
}

/* 4. el mundo de verdad marca los cruces al cargar el sector, y Orbe no pide la lista */
const pedidos = [];
globalThis.fetch = async url => {
  pedidos.push(url);
  const f = path.join(raiz, url.replace(/^\.\.\//, ''));
  if (!fs.existsSync(f)) return { ok: false, status: 404, json: async () => null };
  return { ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(f, 'utf8')) };
};
const nuevo = (base, semaforos) => Object.assign(Object.create(MundoOrbe.prototype), {
  base, urlSemaforos: semaforos, semaforosExtra: null, datos: new Map(), nodos: new Map(), pendientes: new Set(), _reintentos: new Map(), revisionDatos: 0
});
const valle = nuevo('../mundo/valle/ciudad/', 'semaforos.json');
await valle.iniciar();
assert.equal(valle.semaforosExtra?.size, sectores.length, 'el valle bajó la lista');
let marcados = 0;
for (const [id, L] of sectores) {
  const s = await valle._pedir(id);
  for (const n of L) { assert.equal(valle.nodos.get(n)?.cruce, 'semaforo', `${n} de ${id} queda con semáforo`); marcados++; }
  assert.ok(s.nodos.filter(n => n.cruce === 'semaforo').length >= L.length, 'los marcados están en los datos del sector: ' + id);
}
assert.equal(marcados, lista.total);
const orbe = nuevo('../mundo/orbe/ciudad/', null);
pedidos.length = 0;
await orbe.iniciar();
assert.ok(!pedidos.some(u => /semaforos/.test(u)), 'Orbe no pide la lista del valle: ' + pedidos.join(', '));
assert.equal(orbe.semaforosExtra, null);

/* 5. el empaquetador y principal.js */
const empaquetador = fs.readFileSync(path.join(raiz, 'herramientas/construir-orbe.mjs'), 'utf8');
assert.match(empaquetador, /\[[^\]]*'silueta\.json', 'semaforos\.json'\]\.filter\(/, 'el empaquetador lleva semaforos.json');
const principal = fs.readFileSync(path.join(raiz, 'juego/src/principal.js'), 'utf8');
assert.match(principal, /valle: \{[^}]*semaforos: 'semaforos\.json'/, 'principal.js pide la lista en el valle');
assert.match(principal, /usarCicloCruce\('run-city'\)/, 'principal.js usa el ciclo de Run City (0.56: sin ediciones adentro)');

console.log(`✓ semáforos: un ciclo por juego (Run City ${CICLOS_CRUCE['run-city'].ciclo} s, EnCicla ${CICLOS_CRUCE.encicla.ciclo} s, El Metro ${CICLOS_CRUCE.metro.ciclo} s), con dos fases por cruce (la calle que cruza con ${verdeEje1(CICLOS_CRUCE['run-city']).toFixed(1)} s de verde en Run City y ${TODO_ROJO} s de rojo total), ${lista.total} cruces del valle marcados en ${sectores.length} sectores, y Orbe sin pedir la lista`);
