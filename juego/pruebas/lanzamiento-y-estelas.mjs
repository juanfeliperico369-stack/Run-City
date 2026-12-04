#!/usr/bin/env node
/* Run City · prueba rápida (sin navegador) del lanzamiento de entrega rodando (B-P7) y las 5 estelas de prestigio 3D:
   1. Catálogo prestigio-y-rival-orbe.json limpio (cero marcas ajenas, cero nombres de IA).
   2. Racha.puedeLanzar() y Racha.lanzarSobre(): exige velocidad ≥ 2 m/s, respeta radio base (6,5 m) y radio con imán (10 m),
      anima sobre 3D en arco parabólico (altura +2,4 m), otorga bono +25 % («¡Lanzamiento limpio!») al aterrizar y asegura buzón verde.
   3. Las 5 estelas de prestigio 3D en Vida._rastro() reutilizan el InstancedMesh existente (0 llamadas de dibujo extra)
      y respetan menosMovimiento. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import * as THREE from '../../comun/three.js';
import { Racha } from '../src/racha.js';
import { Vida } from '../src/vida.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const leer = rel => JSON.parse(fs.readFileSync(path.join(RAIZ, rel), 'utf8'));

const prestigio = leer('contenido/run-city/prestigio-y-rival-orbe.json');
const rachaCfg = leer('contenido/run-city/racha-editorial.json');

/* 1. Catálogo limpio */
{
  const PROHIBIDOS = [/\bencicla\b/i, /\bmetro de medell[ií]n\b/i, /\bcoltejer\b/i, /\bbancolombia\b/i, /\bclaude\b/i, /\bgemini\b/i, /\bcodex\b/i, /\bantigravity\b/i, /\bopenai\b/i, /\banthropic\b/i, /\bchatgpt\b/i];
  const txt = JSON.stringify(prestigio);
  for (const rx of PROHIBIDOS) assert.ok(!rx.test(txt), `texto prohibido en prestigio-y-rival-orbe.json: ${rx}`);
  assert.equal(prestigio.estelas_prestigio_3d.length, 5, '5 estelas de prestigio 3D');
  assert.equal(prestigio.lanzamiento_entrega_rodando_b_p7.bono_entrega_en_movimiento.multiplicador_entrega, 1.25);
}

/* 2. Lanzamiento de entrega rodando (arco parabólico 3D + bono +25 % + buzón verde) */
{
  const escena = new THREE.Scene();
  const nodos = new Map([
    ['n0', { posicion: [0, 0], altura_m: 0 }],
    ['n1', { posicion: [120, 0], altura_m: 0 }],
    ['n2', { posicion: [240, 0], altura_m: 0 }],
    ['n3', { posicion: [360, 0], altura_m: 0 }]
  ]);
  const pos = new Map([...nodos.entries()].map(([k, v]) => [k, v.posicion]));
  const ady = new Map([
    ['n0', [{ v: 'n1', L: 120 }]],
    ['n1', [{ v: 'n0', L: 120 }, { v: 'n2', L: 120 }]],
    ['n2', [{ v: 'n1', L: 120 }, { v: 'n3', L: 120 }]],
    ['n3', [{ v: 'n2', L: 120 }]]
  ]);
  const mundo = { nodos, grafoVial: () => ({ ady, pos }), superficie: () => ({ h: 0 }), agua: () => false };
  const avisos = [], sonidos = [];
  const panelDummy = { querySelectorAll: () => [], querySelector: () => ({ addEventListener: () => {} }) };
  const hud = { avisar: t => avisos.push(t), hablar: () => {}, mision: () => {}, abrirPanel: () => panelDummy, cerrarPanel: () => {} };
  const sonido = { tocar: s => sonidos.push(s) };
  const jugador = { e: { x: 0, y: 0, z: 0, velocidad: 0 }, extraVel: 1, extraManejo: 1 };
  const guardado = { paginas: 0, racha: { record: 0, partidas: 0, tutorial: true } };
  const coleccionables = { radioIman: 0 };

  const racha = new Racha({ escena, mundo, jugador, hud, sonido, guardado, coleccionables, config: rachaCfg, lanzamiento: prestigio.lanzamiento_entrega_rodando_b_p7, semilla: 7 });
  racha.iniciar();
  assert.equal(racha.activa, true);

  /* Simular fase de entrega con aro dorado a 6 m del repartidor */
  racha.fase = 'entregar';
  racha.B = [106, 0];
  jugador.e = { x: 100, y: 0, z: 0, velocidad: 0.5 };
  assert.equal(racha.puedeLanzar(), null, 'quieto (< 2 m/s) no ofrece lanzamiento rodando');

  jugador.e = { x: 91.5, y: 0, z: 0, velocidad: 9 };
  assert.equal(racha.puedeLanzar(), null, 'a 14,5 m está fuera de radio');

  jugador.e = { x: 97.5, y: 0, z: 0, velocidad: 9 };
  assert.equal(racha.puedeLanzar(), null, 'a 8,5 m sin imán supera radio base (6,5 m)');
  racha.iman = 20;
  assert.equal(racha.puedeLanzar()?.tipo, 'entregar', 'con imán (Brazo de Cartero) alcanza hasta 10 m');

  racha.iman = 0;
  jugador.e = { x: 100, y: 0, z: 0, velocidad: 9 };
  assert.equal(racha.puedeLanzar()?.tipo, 'entregar', 'a 6 m rodando a 9 m/s habilita lanzamiento');
  assert.equal(racha.lanzarSobre(), true, 'lanza sobre 3D');
  assert.equal(racha.estado().sobreEnVuelo, true);
  assert.ok(escena.getObjectByName('racha-sobre'), 'malla 3D racha-sobre presente en escena');

  /* A mitad de vuelo (0,21 s), el sobre va elevado en arco parabólico */
  racha.cuadro(0.21);
  const yMid = racha.sobre.g.position.y;
  assert.ok(yMid > 3.5, `arco parabólico elevado en vuelo (y=${yMid.toFixed(2)})`);

  /* Al completar el vuelo (0,25 s más), entrega con bono +25 % y limpia la malla */
  racha.cuadro(0.25);
  assert.equal(racha.estado().sobreEnVuelo, false, 'sobre retirado al aterrizar');
  assert.equal(escena.getObjectByName('racha-sobre'), undefined, 'sin mallas huérfanas en escena');
  const esperado = Math.round(rachaCfg.paginas_base * 1.25);
  assert.equal(racha.bote, esperado, `bono +25 % aplicado (${racha.bote} === ${esperado})`);
  assert.equal(racha.lanzamientos, 1);
  assert.ok(avisos.some(a => a.includes('¡Lanzamiento limpio!')), 'aviso de lanzamiento limpio');

  /* Lanzar al buzón verde rodando asegura la racha */
  racha.fase = 'recoger';
  racha.buzon = [205.5, 0];
  racha.A = [350, 0];
  jugador.e = { x: 200, y: 0, z: 0, velocidad: 8 };
  assert.equal(racha.puedeLanzar()?.tipo, 'buzon');
  assert.equal(racha.lanzarSobre(), true);
  racha.cuadro(0.5);
  assert.equal(racha.activa, false, 'racha asegurada tras lanzar al buzón');
  assert.equal(racha.resultado.asegurada, true);
  assert.equal(racha.resultado.lanzamientos, 2);
  assert.equal(guardado.paginas, esperado);
}

/* 3. Las 5 estelas de prestigio 3D en Vida._rastro (0 draw calls extra + menosMovimiento) */
{
  const escena = new THREE.Scene();
  const mundo = { superficie: () => ({ h: 10 }), sueloEn: () => ({ tipo: 'asfalto' }), agua: () => false, rejObs: new Map(), *_cerca() {} };
  const vida = new Vida({ escena, mundo });
  const hijos0 = escena.children.length;

  for (const est of prestigio.estelas_prestigio_3d) {
    const antes = vida.estado().estelas;
    for (let i = 0; i < 8; i++) vida.paso(0.05, { x: i, y: 10, z: i, rumbo: 0.4, velocidad: 9, vehiculo: 'bike', enSuelo: true, estela: est.id, menosMovimiento: false });
    assert.ok(vida.estado().estelas > antes, `estela de prestigio ${est.id} emite partículas`);
  }
  const antesSilencio = vida.estado().estelas;
  for (let i = 0; i < 8; i++) vida.paso(0.05, { x: i, y: 10, z: i, rumbo: 0.4, velocidad: 9, vehiculo: 'bike', enSuelo: true, estela: 'estela_guayacan_rosa', menosMovimiento: true });
  assert.equal(vida.estado().estelas, antesSilencio, 'menosMovimiento silencia las estelas de prestigio');
  assert.equal(escena.children.length, hijos0, '0 llamadas de dibujo extra');
}

console.log('✓ lanzamiento de entrega rodando (+25 %) y 5 estelas de prestigio 3D en verde');
