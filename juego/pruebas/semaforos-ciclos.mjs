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
   3. mundo/valle/ciudad/semaforos.json:
      - está al día con los sectores (herramientas/semaforos-valle.mjs --comprobar) y no está vacío;
      - cada sector está en el índice y cada nodo existe en su sector, sin repetirse.
   4. El mundo de verdad (MundoOrbe de juego/src/mundo.js, con un fetch que lee los archivos) marca «semaforo» cada nodo de
      la lista al cargar su sector, y en Orbe, que no trae la lista, no la pide: ningún 404.
   5. El empaquetador (herramientas/construir-orbe.mjs) lleva semaforos.json, y principal.js lo pide para el valle y escoge
      el ciclo con la edición. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CICLOS_CRUCE, usarCicloCruce, cicloCruceActual, faseCruce } from '../src/trafico-principal.js';
import { MundoOrbe } from '../src/mundo.js';
import { decodificar, normalizarIndice } from '../../comun/sector-formato.js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dirValle = path.join(raiz, 'mundo/valle/ciudad');

/* 1. los ciclos de cada juego */
const esperado = { 'run-city': { ciclo: 12.4, verde: 5, ambar: 1.5 }, encicla: { ciclo: 11, verde: 5.5, ambar: 1.5 }, metro: { ciclo: 20, verde: 9, ambar: 3 } };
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
assert.match(principal, /usarCicloCruce\(edCfg\?\.id \|\| 'run-city'\)/, 'principal.js escoge el ciclo con la edición');

console.log(`✓ semáforos: un ciclo por juego (Run City ${CICLOS_CRUCE['run-city'].ciclo} s, EnCicla ${CICLOS_CRUCE.encicla.ciclo} s, El Metro ${CICLOS_CRUCE.metro.ciclo} s), ${lista.total} cruces del valle marcados en ${sectores.length} sectores, y Orbe sin pedir la lista`);
