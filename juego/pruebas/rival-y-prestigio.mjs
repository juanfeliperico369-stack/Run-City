#!/usr/bin/env node
/* Run City · prueba rápida (sin navegador) del Repartidor Rival «El Relámpago de la Tinta» (B-P7),
   las 6 pinturas de prestigio y las 4 mascotas de prestigio (prestigio-y-rival-orbe.json):
   1. Rival en Racha: no aparece en entrega 1; aparece desde entrega 2 con su malla 3D «racha-rival»,
      sigue el grafo vial sin teletransportes, da +25 páginas y +4 s al ganarle, avisa si llega primero y limpia escena.
   2. 6 pinturas de prestigio resueltas en vestuarioDe() y construibles sobre vehículo 3D (con brillo en neón/reloj).
   3. 4 mascotas de prestigio (Canelo, Michi, Paloma Mensajera, Mariposa de la Sabana) en CIUDAD.mascota y Companero
      (1 llamada de dibujo, vuelo/órbita aérea y respeto a menosMovimiento). */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import * as THREE from '../../comun/three.js';
import { Racha } from '../src/racha.js';
import { Companero } from '../src/companero.js';
import { crearPersonaje, vestuarioDe } from '../../comun/modelos/personaje.js';
import { CIUDAD } from '../../comun/modelos/ciudad.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const leer = rel => JSON.parse(fs.readFileSync(path.join(RAIZ, rel), 'utf8'));

const prestigio = leer('contenido/run-city/prestigio-y-rival-orbe.json');
const cosmeticos = leer('contenido/run-city/cosmeticos.json');
const rachaCfg = leer('contenido/run-city/racha-editorial.json');

/* 1. Repartidor Rival «El Relámpago de la Tinta» en Racha */
{
  const escena = new THREE.Scene();
  const nodos = new Map([
    ['n0', { posicion: [0, 0], altura_m: 0 }],
    ['n1', { posicion: [90, 0], altura_m: 0 }],
    ['n2', { posicion: [180, 0], altura_m: 0 }],
    ['n3', { posicion: [270, 0], altura_m: 0 }],
    ['n4', { posicion: [360, 0], altura_m: 0 }]
  ]);
  const pos = new Map([...nodos.entries()].map(([k, v]) => [k, v.posicion]));
  const ady = new Map([
    ['n0', [{ v: 'n1', L: 90 }]],
    ['n1', [{ v: 'n0', L: 90 }, { v: 'n2', L: 90 }]],
    ['n2', [{ v: 'n1', L: 90 }, { v: 'n3', L: 90 }]],
    ['n3', [{ v: 'n2', L: 90 }, { v: 'n4', L: 90 }]],
    ['n4', [{ v: 'n3', L: 90 }]]
  ]);
  const mundo = { nodos, grafoVial: () => ({ ady, pos }), superficie: () => ({ h: 0 }), agua: () => false };
  const avisos = [];
  const panelDummy = { querySelectorAll: () => [], querySelector: () => ({ addEventListener: () => {} }) };
  const hud = { avisar: t => avisos.push(t), hablar: () => {}, mision: () => {}, abrirPanel: () => panelDummy, cerrarPanel: () => {} };
  const sonido = { tocar: () => {} };
  const jugador = { e: { x: 0, y: 0, z: 0, velocidad: 10 }, extraVel: 1, extraManejo: 1, perfil: () => ({ velocidadMax: 12 }) };
  const guardado = { paginas: 0, racha: { record: 0, partidas: 0, tutorial: true } };
  const coleccionables = { radioIman: 0 };

  const racha = new Racha({
    escena, mundo, jugador, hud, sonido, guardado, coleccionables,
    config: rachaCfg, lanzamiento: prestigio.lanzamiento_entrega_rodando_b_p7,
    rival: prestigio.repartidor_rival_b_p7, semilla: 11
  });
  racha.iniciar();

  /* Entrega 1: el rival todavía NO sale (aparicion_desde_entrega = 2) */
  jugador.e.x = racha.A[0]; jugador.e.z = racha.A[1];
  racha.cuadro(0.05);
  assert.equal(racha.fase, 'entregar');
  assert.equal(racha.estado().rival.activo, false, 'sin rival en la 1ª entrega');

  /* Completamos entrega 1 y pasamos a recoger la 2ª */
  jugador.e.x = racha.B[0]; jugador.e.z = racha.B[1];
  racha.cuadro(0.05);
  assert.equal(racha.entregas, 1);
  racha._despues(null);
  assert.equal(racha.fase, 'recoger');

  /* Recogida de la entrega 2: aparece El Relámpago de la Tinta */
  jugador.e.x = racha.A[0]; jugador.e.z = racha.A[1];
  racha.cuadro(0.05);
  assert.equal(racha.fase, 'entregar');
  assert.equal(racha.estado().rival.activo, true, 'El Relámpago entra desde la 2ª entrega');
  assert.ok(escena.getObjectByName('racha-rival'), 'malla 3D racha-rival presente en escena');
  assert.ok(avisos.some(a => a.includes('Relámpago')), 'saludo deportivo del rival');

  /* Avanza hacia B sin teletransportarse */
  const d0 = racha.estado().rival.distMeta;
  for (let i = 0; i < 20; i++) racha.cuadro(0.05);
  const d1 = racha.estado().rival.distMeta;
  assert.ok(d1 < d0, `el rival se acerca a la meta (${d0} -> ${d1})`);
  assert.ok(d0 - d1 < 30, 'avance acotado sin teletransporte');

  /* Si el jugador entrega antes que el rival: +25 páginas y +4 s extra */
  const boteAntes = racha.bote, relojAntes = racha.reloj, multActual = racha.multiplicador;
  jugador.e.x = racha.B[0]; jugador.e.z = racha.B[1];
  racha.cuadro(0.05);
  const esperadoBase = Math.round(rachaCfg.paginas_base * multActual);
  const esperadoBono = prestigio.repartidor_rival_b_p7.reglas_jugabilidad.bono_ganarle_entrega.paginas_extra;
  assert.equal(racha.bote - boteAntes, esperadoBase + esperadoBono, 'bono +25 páginas por vencer al rival');
  assert.ok(racha.reloj > relojAntes + rachaCfg.tiempo_por_entrega_s[1] + 3.5, 'bono +4 s por vencer al rival');
  assert.equal(racha.estado().rival.ganados, 1, 'cuenta victorias contra el rival');
  assert.equal(escena.getObjectByName('racha-rival'), undefined, 'rival retirado de escena al entregar');
  assert.ok(avisos.some(a => a.includes('media rueda')), 'diálogo deportivo al ganarle');

  /* Entrega 3: dejar que el rival llegue primero (no cancela la entrega del jugador) */
  racha._despues(null);
  jugador.e.x = racha.A[0]; jugador.e.z = racha.A[1];
  racha.cuadro(0.05);
  assert.equal(racha.estado().rival.activo, true);
  racha.reloj = 120;
  for (let i = 0; i < 400 && !racha.estado().rival.llego; i++) racha.cuadro(0.08);
  assert.equal(racha.estado().rival.llego, true, 'el rival completa el recorrido si el jugador se queda');
  assert.equal(racha.activa, true, 'la racha sigue abierta aunque el rival llegue primero');
  assert.ok(avisos.some(a => a.includes('próximo lote')), 'diálogo cuando el rival llega primero');

  /* Al terminar la racha, cero objetos del rival huérfanos */
  racha.terminar();
  assert.equal(escena.getObjectByName('racha-rival'), undefined, 'limpieza total al finalizar racha');
}

/* 2. Las 6 pinturas de prestigio resueltas en vestuarioDe() y construibles en 3D */
{
  assert.equal(prestigio.pinturas_prestigio.length, 6, '6 pinturas de prestigio');
  for (const p of prestigio.pinturas_prestigio) {
    const v = vestuarioDe({ casco: 'h0', ropa: 'r0', pintura: p.id, piel: 's0', pelo: 'k0' }, cosmeticos, prestigio.pinturas_prestigio);
    assert.equal(v.pintura, p.colores[0], `pintura ${p.id} aplica color primario ${p.colores[0]}`);
    const pj = crearPersonaje({ vestuario: v, vehiculo: 'bike' });
    assert.ok(pj.vehiculo && pj.raiz, `vehículo 3D construido con ${p.id}`);
    if (p.id === 'pint_neon_noche' || p.id === 'pint_cobre_reloj') assert.equal(v.pinturaEmisiva, true, `${p.id} es luminosa`);
  }
}

/* 3. Las 4 mascotas de prestigio (3D, comportamiento y menosMovimiento) */
{
  assert.equal(prestigio.mascotas_prestigio.length, 4, '4 mascotas de prestigio');
  const escena = new THREE.Scene();
  const mundo = { superficie: () => ({ h: 12 }) };
  const comp = new Companero({ escena, mundo, id: 'm0' });

  for (const m of prestigio.mascotas_prestigio) {
    const geo = CIUDAD.mascota(m.id, m.colores[0], m.colores[2] || m.colores[1]).geometria();
    assert.ok(geo.getAttribute('position').count > 12, `malla 3D válida para ${m.id}`);
    geo.dispose();
    comp.set(m.id);
    assert.equal(comp.estado().activo, true, `Companero activa ${m.id}`);
    for (let i = 0; i < 12; i++) comp.paso(0.05, { x: 10 + i * 0.4, y: 12, z: 20, rumbo: 0.3, velocidad: 6 }, false);
    const e = comp.estado();
    if (m.id === 'mascota_paloma' || m.id === 'mascota_mariposa') {
      assert.ok(e.y >= 13.0, `${m.id} vuela sobre el hombro (y=${e.y})`);
    } else {
      assert.ok(e.y >= 12 && e.y <= 12.4, `${m.id} trota pegado al suelo (y=${e.y})`);
    }
    comp.paso(0.05, { x: 20, y: 12, z: 20, rumbo: 0, velocidad: 0 }, true);
    assert.equal(comp.malla.rotation.z, 0, `${m.id} respeta menosMovimiento`);
  }
}

console.log('✓ Repartidor Rival, 6 pinturas de prestigio y 4 mascotas de prestigio en verde');
