#!/usr/bin/env node
/* Run City · la utilería liviana del juego (0.28, juego/src/utileria.js) con la física y el dibujo de verdad del motor
   (motor/src/fisica/utileria.js y render/utileria.js, A‑P5). Sin navegador: un mundo de mentiras con la lista de piezas por
   sector que arma mundo.js y un jugador que se mueve paso a paso a 60 Hz (sin saltos, salvo donde se prueba el salto).
   - el marco: una pieza en (x, z) del juego queda en (x, −z) del motor, y vuela hacia donde iba el jugador;
   - entran las piezas de un sector a menos de 130 m y salen a más de 190 m (entre los dos, se quedan como estén);
   - el golpe: a 5 m/s la lanza, suena una vez su golpe, no frena al jugador; quieto, a pie lento, volando, en lancha o desde
     un puente, no; un salto de más de 45 m/s (un viaje) tampoco;
   - si caen una matera y un cono en el mismo paso, suena la matera; dos golpes seguidos a menos de 0,08 s suenan una vez;
   - el sector que mundo.js suelta, o que vuelve a armar con otra lista, se quita o se cambia;
   - una pieza mal hecha no rompe el juego: ese sector se queda sin utilería y se cuenta el fallo;
   - sin la utilería en la copia del motor, no hace nada. */
import assert from 'node:assert/strict';
import { UtileriaMundo } from '../src/utileria.js';
import { Utileria } from '../../motor/src/fisica/utileria.js';
import { CapaUtileria } from '../../motor/src/render/utileria.js';
import * as THREE from '../../motor/vendor/three.module.min.js';

const motor = { Utileria, CapaUtileria }, DT = 1 / 60;
function mundoDeMentiras() {
  const puentes = [];   // [x0, z0, x1, z1, alto]: encima, la superficie del puente
  return {
    utileria: new Map(), revisionUtileria: 0, puentes,
    superficie(x, z, y = 999) { for (const [x0, z0, x1, z1, h] of puentes) if (x >= x0 && x <= x1 && z >= z0 && z <= z1 && y >= h - 1) return { h }; return { h: 0 }; },
    poner(id, lista) { this.utileria.set(id, lista); this.revisionUtileria++; },
    soltar(id) { if (this.utileria.delete(id)) this.revisionUtileria++; }
  };
}
const pieza = (sector, n, tipo, x, z) => ({ id: sector + ':u' + n, tipo, x, z, rumbo: 0, sector });
function armar() {
  const escena = new THREE.Scene(), mundo = mundoDeMentiras(), tocados = [], sonido = { tocar: n => tocados.push(n) };
  const u = new UtileriaMundo({ motor, escena, mundo, sonido });
  const jugador = { e: { x: 0, z: 0, y: 0, enSuelo: true, velocidad: 0 }, radio: 0.45, nadando: false, lancha: false };
  /* el jugador avanza (vx, vz) m/s durante s segundos, paso a paso */
  const andar = (vx, vz, s) => { for (let k = 0; k < Math.round(s / DT); k++) { jugador.e.x += vx * DT; jugador.e.z += vz * DT; jugador.e.velocidad = Math.hypot(vx, vz); u.paso(DT, jugador); u.dibujar(); } };
  const quieto = s => andar(0, 0, s);
  return { escena, mundo, tocados, u, jugador, andar, quieto };
}

/* 1. sin la utilería en el motor, nada */
{
  const mundo = mundoDeMentiras(); mundo.poner('A', [pieza('A', 0, 'cono', 0, 5)]);
  const u = new UtileriaMundo({ motor: null, escena: new THREE.Scene(), mundo, sonido: null });
  u.paso(DT, { e: { x: 0, z: 0, y: 0, enSuelo: true }, radio: 0.45 }); u.dibujar();
  assert.deepEqual(u.estado(), { activo: false }); assert.deepEqual(u.piezas(), []);
}

/* 2. el marco, el golpe, el vuelo, el sonido y la vuelta a casa */
{
  const { escena, mundo, tocados, u, jugador, andar, quieto } = armar();
  assert.ok(escena.children.includes(u.capa.raiz), 'la capa del motor está en la escena');
  mundo.poner('A', [pieza('A', 0, 'cono', 0.3, 20), pieza('A', 1, 'caja', 40, 20), pieza('A', 2, 'matera', -40, 20)]);
  quieto(0.1);
  assert.equal(u.estado().piezas, 3, 'el sector cercano entra');
  const cono = u.fisica.porId.get('A:u0');
  assert.deepEqual([cono.casa.x, cono.casa.z], [0.3, -20], 'en el motor, z va al revés');
  assert.deepEqual(u.piezas(q => q.id === 'A:u0').map(q => q.casa), [[0.3, 20]], 'y piezas() la devuelve en el marco del juego');
  /* hacia el norte del juego a 5 m/s, por encima del cono */
  andar(0, 5, 4.4);
  let e = u.estado();
  assert.equal(e.golpes, 1, 'un golpe'); assert.equal(e.porTipo.cono, 1); assert.deepEqual(tocados, ['golpe_cono'], 'suena una vez');
  assert.equal(e.vuelan, 1, 'el cono vuela');
  const [q] = u.piezas(q => q.id === 'A:u0');
  assert.ok(q.z > 20.5, 'vuela hacia el norte del juego, como iba el jugador: z = ' + q.z.toFixed(2));
  assert.ok(q.y > 0.05, 'y por el aire');
  assert.equal(jugador.e.velocidad, 5, 'el golpe no frena al jugador');
  /* se aleja y lo deja caer, encogerse y volver */
  andar(0, 5, 2);
  for (let k = 0; k < 900 && u.estado().quietas < 3; k++) quieto(DT);
  e = u.estado();
  assert.equal(e.quietas, 3, 'el cono volvió a su lugar');
  const [w] = u.piezas(q => q.id === 'A:u0');
  assert.deepEqual([w.x, w.z, w.escala], [0.3, 20, 1], 'de pie, en su casa y de su tamaño');
}

/* 3. quién no golpea: quieto, lento, volando, nadando, en lancha, desde un puente o de un salto */
{
  const casos = [
    ['quieto', (j, andar) => andar(0, 0, 1)],
    ['a 2 m/s (por debajo de 2,5)', (j, andar) => andar(0, 2, 12)],
    ['volando', (j, andar) => { j.e.enSuelo = false; andar(0, 5, 5); }],
    ['nadando', (j, andar) => { j.nadando = true; andar(0, 5, 5); }],
    ['en lancha', (j, andar) => { j.lancha = true; andar(0, 5, 5); }],
  ];
  for (const [nombre, hacer] of casos) {
    const { mundo, tocados, u, jugador, andar } = armar();
    mundo.poner('A', [pieza('A', 0, 'cono', 0, 20)]);
    hacer(jugador, andar);
    assert.equal(u.estado().golpes, 0, nombre + ': no golpea'); assert.equal(tocados.length, 0, nombre + ': no suena');
  }
  /* desde un puente a 6 m, por encima del cono */
  {
    const { mundo, u, jugador, andar } = armar();
    mundo.puentes.push([-5, 10, 5, 30, 6]); mundo.poner('A', [pieza('A', 0, 'cono', 0, 20)]);
    jugador.e.y = 6; andar(0, 5, 5);
    assert.equal(u.estado().golpes, 0, 'desde el puente no golpea lo de abajo');
  }
  /* un salto (un viaje del mapa): 60 m en un paso, justo encima del cono, no lo lanza; después, quieto encima, tampoco */
  {
    const { mundo, u, jugador, quieto } = armar();
    mundo.poner('A', [pieza('A', 0, 'cono', 0, 60)]);
    quieto(0.1); jugador.e.z = 60; quieto(0.5);
    assert.equal(u.estado().golpes, 0, 'el salto no cuenta como golpe');
  }
}

/* 4. el sonido: el más pesado del paso, y uno solo si dos golpes llegan muy seguidos */
{
  const { mundo, tocados, u, andar } = armar();
  /* a 6 m/s el jugador avanza 0,1 m por paso: el cono 0 y la matera quedan a su alcance en el mismo paso (desde z = 19,229 y
     19,225), y el cono 2 cuatro pasos después (0,067 s) */
  mundo.poner('A', [pieza('A', 0, 'cono', -0.3, 19.85), pieza('A', 1, 'matera', 0.35, 20), pieza('A', 2, 'cono', 0, 20.3), pieza('A', 3, 'caja', 0, 40)]);
  andar(0, 6, 4.2);
  const e = u.estado();
  assert.equal(e.porTipo.cono + e.porTipo.matera, 3, 'caen los dos conos y la matera'); assert.equal(e.porTipo.caja, 0);
  assert.equal(tocados[0], 'golpe_matera', 'en el mismo paso, suena la matera');
  assert.equal(tocados.length, 1, 'los golpes a menos de 0,08 s suenan una vez: ' + tocados.join(', '));
  andar(0, 6, 3.5);
  assert.deepEqual(tocados, ['golpe_matera', 'golpe_caja'], 'la caja, más adelante, suena aparte');
}

/* 5. los sectores: entran cerca, salen lejos (con su margen), y siguen a mundo.js */
{
  const { mundo, u, jugador, quieto } = armar();
  const lejos = [pieza('B', 0, 'cono', 300, 0), pieza('B', 1, 'caja', 310, 5)];
  mundo.poner('B', lejos);
  quieto(0.3); assert.equal(u.estado().piezas, 0, 'a 300 m no entra');
  jugador.e.x = 175; quieto(0.3); assert.equal(u.estado().piezas, 2, 'a 125 m entra');   // (175 → 300: 125 m) los saltos aquí son de prueba, sin golpe
  jugador.e.x = 140; quieto(0.3); assert.equal(u.estado().piezas, 2, 'a 160 m se queda (el margen)');
  jugador.e.x = 100; quieto(0.3); assert.equal(u.estado().piezas, 0, 'a 200 m sale');
  jugador.e.x = 250; quieto(0.3); assert.equal(u.estado().piezas, 2, 'vuelve a entrar');
  mundo.soltar('B'); quieto(DT); assert.equal(u.estado().piezas, 0, 'mundo.js soltó el decorado del sector: se quita en el paso');
  mundo.poner('B', lejos); quieto(DT); assert.equal(u.estado().piezas, 2);
  mundo.poner('B', [pieza('B', 0, 'matera', 300, 0)]); quieto(DT);
  assert.deepEqual(u.piezas().map(q => q.id + ' ' + q.tipo), ['B:u0 matera'], 'el sector armado otra vez cambia su lista');
  assert.equal(u.estado().sectores, 1);
  /* una pieza mal hecha: ese sector se queda sin utilería, se cuenta y el juego sigue */
  mundo.poner('C', [pieza('C', 0, 'cono', 260, 0), { id: 'C:u1', tipo: 'piano', x: 261, z: 0, sector: 'C' }]);
  quieto(DT);
  quieto(0.6);
  assert.equal(u.estado().fallos, 1, 'el fallo se cuenta una vez (no se reintenta)'); assert.ok(!u.piezas().some(q => q.id.startsWith('C:')), 'el sector C no entra a medias');
  assert.equal(u.estado().piezas, 1, 'lo demás sigue');
}

/* 6. el dibujo: lo de la capa del motor sigue a la física (una instancia por pieza; la quitada, en escala cero) */
{
  const { mundo, u, quieto } = armar();
  mundo.poner('A', Array.from({ length: 6 }, (_, n) => pieza('A', n, 'cono', n * 2, 10)));
  quieto(DT);
  const malla = () => u.capa.lotes.cono[0], m = new THREE.Matrix4(), p = new THREE.Vector3();
  assert.equal(malla().count, 6, 'seis conos en la malla');
  malla().getMatrixAt(u.capa.lugar[u.fisica.porId.get('A:u3').i].k, m); p.setFromMatrixPosition(m);
  assert.ok(Math.abs(p.x - 6) < 1e-6 && Math.abs(p.z + 10) < 1e-6, 'el cono 3 se dibuja en (6, −10) de Three.js');
  mundo.soltar('A'); quieto(DT);
  assert.equal(u.estado().piezas, 0);
  for (let k = 0; k < 6; k++) { malla().getMatrixAt(k, m); assert.ok(Math.abs(m.determinant()) < 1e-12, 'el lugar ' + k + ' quedó en escala cero'); }
  assert.equal(malla().count, 0, 'sin conos cerca, su malla no se dibuja (motor 5.6.1)');
  assert.equal(u.capa.raiz.children.length, 3, 'una malla por tipo de pieza (motor 5.6.1)');
}

console.log('✓ la utilería del juego (0.28): el marco, el golpe del jugador (y quién no golpea), el sonido, los sectores cercanos y el dibujo, con el motor de verdad');
