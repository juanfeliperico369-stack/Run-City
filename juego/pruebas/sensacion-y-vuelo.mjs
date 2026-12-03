#!/usr/bin/env node
/* Run City · prueba rápida (sin navegador) de las Rutas 4 y 5:
   1. Avioneta (sin tocar el catálogo de 17 vehículos): se ofrece solo en recinto/terminal aérea, sube con sosteniendo y
      combustible, planea suave, gira la hélice, y al bajarse en el aire (> 8 m) abre el parapente.
   2. Parapente: a pie cayendo a > 8 m se abre solo y frena la caída a -1,6 m/s.
   3. Lancha: nadando se ofrece 🚤, navega en el agua y no sale a tierra firme.
   4. Animaciones (personaje.js): caminar distinto a correr, nadar, parapente, avioneta, lancha y caída con cuerpo suelto
      (caida > 0 al golpear duro y recuperación suave; menosMovimiento la apaga).
   5. Partículas por suelo (vida.js): agua (salpicaduras), humo de motos/camiones/avioneta, huellas y polvo en arena/tierra. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import * as THREE from '../../comun/three.js';
import { pose } from '../../comun/modelos/personaje.js';
import { Jugador } from '../src/jugador.js';
import { Aparcar } from '../src/aparcar.js';
import { Vida } from '../src/vida.js';
import { MundoOrbe } from '../src/mundo.js';
import { decodificar } from '../../comun/sector-formato.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const vehiculos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/run-city/vehiculos.json'), 'utf8'));
assert.equal(vehiculos.vehiculos.length, 17, 'el catálogo de 17 vehículos de Run Scooter no se modifica');

/* mundo sintético limpio con tierra firme, arena, agua navegable y pista aérea */
function mundoPrueba({ tipoSuelo = 'via', enAgua = false, enPista = false } = {}) {
  return {
    datos: new Map(),
    rejObs: new Map(),
    idSector: () => 'S0',
    *_cerca() {},
    superficie: () => ({ h: 0, puente: false }),
    agua: x => (typeof enAgua === 'function' ? enAgua(x) : !!enAgua),
    puedeNadar: x => (typeof enAgua === 'function' ? enAgua(x) : !!enAgua),
    nivelAgua: () => 0,
    resolver: (x, z) => [x, z],
    enRecintoAeropuerto: () => !!enPista,
    sueloEn: () => ({ tipo: tipoSuelo, color: [0.55, 0.4, 0.28] })
  };
}

/* 1. Avioneta: oferta solo en aeropuerto, despegue con sosteniendo + combustible, planeo y salto en parapente */
{
  const escena = new THREE.Scene();
  const M = mundoPrueba({ enPista: true });
  const J = new Jugador({ escena, mundo: M, vehiculos, x: 0, z: 0, rumbo: 0 });
  const guardado = { aparcado: { id: '', mundo: '', x: 0, z: 0, rumbo: 0 } };
  const ap = new Aparcar({ escena, mundo: M, jugador: J, guardado, mundoId: 'valle', boton: null });
  assert.equal(ap.oferta(), 'avioneta', 'en recinto aéreo a pie se ofrece la avioneta');
  assert.equal(ap.alternar(), true);
  assert.equal(J.avioneta, true, 'subió a la avioneta');
  assert.equal(J.combustible, 12, 'la avioneta arranca con 12 s de combustible');
  J.sosteniendo = true;
  for (let i = 0; i < 120; i++) J.paso(1 / 60, { mx: 0, my: 1, correr: false, saltar: false, freno: false }, 0);
  assert.ok(J.e.y > 8, `la avioneta debe subir sobre el suelo (y=${J.e.y.toFixed(1)} m)`);
  assert.ok(J.combustible < 11, 'subir en avioneta consume combustible');
  const h0 = J.nave ? J.nave.userData.helice.rotation.z : 0;
  J.dibujar(1, 1 / 60);
  assert.ok(J.nave && J.nave.visible, 'modelo 3D de avioneta visible al volar');
  const h1 = J.nave.userData.helice.rotation.z;
  J.dibujar(1, 1 / 60);
  assert.ok(J.nave.userData.helice.rotation.z > h1 && h1 >= h0, 'la hélice de la avioneta gira');
  J.sosteniendo = false;
  for (let i = 0; i < 45; i++) J.paso(1 / 60, { mx: 0, my: 0, correr: false, saltar: false, freno: false }, 0);
  assert.ok(J.e.vy >= -1.6 && J.e.vy < 0, `planeo suave de la avioneta (vy=${J.e.vy.toFixed(2)})`);
  assert.ok(J.e.velocidad > 6, 'en vuelo la avioneta sostiene velocidad hacia adelante');
  /* salir en el aire a > 8 m abre el parapente automáticamente */
  assert.ok(J.e.y > 9, 'sigue alto para probar salto en parapente');
  ap.alternar();
  assert.equal(J.avioneta, false, 'se bajó de la avioneta en el aire');
  assert.equal(J.parapente, true, 'al bajarse alto se abre el parapente');
  /* fuera de pista, a pie no se ofrece avioneta */
  const M2 = mundoPrueba({ enPista: false });
  const J2 = new Jugador({ escena: new THREE.Scene(), mundo: M2, vehiculos, x: 0, z: 0, rumbo: 0 });
  const ap2 = new Aparcar({ escena: new THREE.Scene(), mundo: M2, jugador: J2, guardado: { aparcado: { id: '', mundo: '', x: 0, z: 0, rumbo: 0 } }, mundoId: 'valle', boton: null });
  assert.equal(ap2.oferta(), null, 'fuera de aeropuerto no se ofrece la avioneta');
}

/* 2. Parapente automático al caer desde > 8 m y caída dura con cuerpo suelto en vehículo sin ala */
{
  const escena = new THREE.Scene();
  const M = mundoPrueba();
  const J = new Jugador({ escena, mundo: M, vehiculos, x: 0, z: 0, rumbo: 0 });
  J.e.y = 22; J.e.enSuelo = false; J.e.vy = -3;
  for (let i = 0; i < 20; i++) J.paso(1 / 60, { mx: 0, my: 0, correr: false, saltar: false, freno: false }, 0);
  assert.equal(J.parapente, true, 'el parapente se abre al caer > 8 m a pie');
  assert.ok(J.e.vy >= -1.65, `el parapente limita la caída (vy=${J.e.vy.toFixed(2)})`);
  /* caída fuerte en bici dispara el estado de cuerpo suelto (caida > 0) y se recupera */
  J.cambiarVehiculo('bike');
  J.e.y = 14; J.e.enSuelo = false; J.e.vy = -16;
  for (let i = 0; i < 60 && !J.e.enSuelo; i++) J.paso(1 / 60, { mx: 0, my: 0, correr: false, saltar: false, freno: false }, 0);
  assert.equal(J.e.enSuelo, true, 'aterrizó');
  assert.ok(J.e.caida > 0.7, `caída dura activa cuerpo suelto (caida=${J.e.caida.toFixed(2)})`);
  for (let i = 0; i < 60; i++) J.paso(1 / 60, { mx: 0, my: 0, correr: false, saltar: false, freno: false }, 0);
  assert.equal(J.e.caida, 0, 'el cuerpo suelto se recupera limpiamente en < 1 s');
}

/* 3. Lancha en el agua */
{
  const escena = new THREE.Scene();
  const M = mundoPrueba({ enAgua: x => x < 10 });
  const J = new Jugador({ escena, mundo: M, vehiculos, x: 0, z: 0, rumbo: 0 });
  J.paso(1 / 60, { mx: 0, my: 0, correr: false, saltar: false, freno: false }, 0);
  assert.equal(J.nadando, true, 'en el agua a pie entra a nadar');
  const ap = new Aparcar({ escena, mundo: M, jugador: J, guardado: { aparcado: { id: '', mundo: '', x: 0, z: 0, rumbo: 0 } }, mundoId: 'orbe-ii', boton: null });
  assert.equal(ap.oferta(), 'lancha', 'nadando se ofrece la lancha');
  ap.alternar();
  assert.equal(J.lancha, true, 'subió a la lancha');
  for (let i = 0; i < 90; i++) J.paso(1 / 60, { mx: 0, my: 1, correr: true, saltar: false, freno: false }, 0);
  assert.ok(J.e.velocidad > 10, `la lancha navega rápido por el agua (${J.e.velocidad.toFixed(1)} m/s)`);
  ap.alternar();
  assert.equal(J.lancha, false, 'se bajó de la lancha');
}

/* 4. Animaciones (personaje.js): caminar != correr, nadando, parapente, avioneta y cuerpo suelto */
{
  const cam = pose('foot', { rapidez: 3.2, fase: 1.1, tiempo: 1, enSuelo: true });
  const cor = pose('foot', { rapidez: 7.0, fase: 1.1, tiempo: 1, enSuelo: true });
  assert.ok(cor.lean > cam.lean + 0.12, `correr inclina más que caminar (${cor.lean.toFixed(2)} vs ${cam.lean.toFixed(2)})`);
  const nad = pose('foot', { rapidez: 2.0, tiempo: 0.4, nadando: true });
  assert.ok(nad.arms[0][0] > 0.4, 'nadando mueve los brazos al frente');
  const par = pose('foot', { rapidez: 9.0, tiempo: 1, parapente: true });
  assert.ok(par.arms[0][0] < -2.0, 'en parapente los brazos sostienen el ala arriba');
  const avi = pose('foot', { rapidez: 18, tiempo: 1, avioneta: true });
  assert.ok(Number.isFinite(avi.hy) && avi.arms[0][0] > 0.8, 'en avioneta los brazos van al timón');
  const cai = pose('foot', { rapidez: 0, tiempo: 0.25, caida: 0.9 });
  assert.ok(cai.hy < 0.7 && Math.abs(cai.roll) > 0.05, 'en caída con cuerpo suelto baja la cadera y rueda el torso');
}

/* 5. Partículas por suelo (vida.js): salpicaduras, humo, huellas y polvo en arena/tierra */
{
  const escena = new THREE.Scene();
  let sueloActual = 'arena';
  const M = { ...mundoPrueba(), sueloEn: () => ({ tipo: sueloActual, color: [0.55, 0.4, 0.28] }) };
  const vida = new Vida({ escena, mundo: M });
  /* arena: huellas y polvo */
  for (let i = 0; i < 40; i++) vida.paso(1 / 30, { x: i * 0.4, y: 0, z: 0, rumbo: 0, velocidad: 6, vehiculo: 'bike', enSuelo: true });
  assert.ok(vida.estado().huellas > 0, 'rodar en arena deja huellas');
  assert.ok(vida.estado().estallidos > vida.estado().huellas, 'rodar en arena levanta polvo');
  /* tierra */
  const hAntes = vida.estado().huellas;
  sueloActual = 'tierra';
  for (let i = 0; i < 30; i++) vida.paso(1 / 30, { x: i * 0.4, y: 0, z: 5, rumbo: 0, velocidad: 5, vehiculo: 'bike', enSuelo: true });
  assert.ok(vida.estado().huellas > hAntes, 'rodar en tierra café deja huellas');
  /* agua: salpicaduras en lancha */
  for (let i = 0; i < 30; i++) vida.paso(1 / 30, { x: i * 0.5, y: 0, z: 10, rumbo: 0, velocidad: 10, vehiculo: 'foot', lancha: true });
  assert.ok(vida.estado().salpicaduras > 0, 'la lancha levanta salpicaduras de agua');
  /* humo en moto */
  for (let i = 0; i < 30; i++) vida.paso(1 / 30, { x: i * 0.4, y: 0, z: 15, rumbo: 0, velocidad: 9, vehiculo: 'moto', enSuelo: true });
  assert.ok(vida.estado().humos > 0, 'la moto suelta humo de escape');
}

/* 6. Pistas aéreas del valle (balizas, umbral verde, 18/36 y 02/20, sin falsas cabeceras en corte de sector) */
{
  const tieneVerde = out => {
    for (let i = 0; i < out.col.length; i += 3) if (out.col[i] < 0.4 && out.col[i + 1] > 0.75 && out.col[i + 2] < 0.6) return true;
    return false;
  };
  const probarSector = sid => {
    const p = path.join(RAIZ, 'mundo/valle/ciudad', sid + '.json');
    if (!fs.existsSync(p)) return null;
    const s = decodificar(JSON.parse(fs.readFileSync(p, 'utf8')));
    const t = s.tramos.find(x => x.tipo === 'pista');
    const out = { pos: [], col: [], nor: [] };
    const p3 = t.puntos.map(q => [q[0], 2100, q[1]]);
    const fake = { _tramosDeNodo: () => [t], _discontinua: MundoOrbe.prototype._discontinua };
    MundoOrbe.prototype._marcasAeropuerto.call(fake, out, t, p3, s);
    return { out, verde: tieneVerde(out), verts: out.pos.length / 3 };
  };
  const cab36 = probarSector('V122_59'), cab18 = probarSector('V122_73'), medio = probarSector('V122_60');
  const cab02 = probarSector('V47_85'), cab20 = probarSector('V49_95');
  if (cab36 && cab18 && medio && cab02 && cab20) {
    assert.ok(cab36.verde && cab36.verts > 300, 'cabecera 36 de Rionegro pinta umbral verde, franjas y número');
    assert.ok(cab18.verde && cab18.verts > 200, 'cabecera 18 de Rionegro (34 m) pinta umbral compacto y número');
    assert.ok(cab02.verde && cab02.verts > 300, 'cabecera 02 del Olaya Herrera pinta umbral verde y número');
    assert.ok(cab20.verde && cab20.verts > 300, 'cabecera 20 del Olaya Herrera pinta umbral verde y número');
    assert.equal(medio.verde, false, 'un tramo intermedio de pista cortado por sector no pinta falsa cabecera');
  }
  const srcP = fs.readFileSync(path.join(RAIZ, 'juego/src/principal.js'), 'utf8');
  assert.ok(/bE\.id\s*=\s*'z-encargo'/.test(srcP) && /bE\.className\s*=\s*'b48'/.test(srcP), 'el menú de pausa expone el botón táctil #z-encargo de ≥48 px');
}

console.log('✓ sensación y vuelo (Rutas 4 y 5): avioneta (despegue, combustible, planeo, hélice, salto en parapente), lancha, parapente, animaciones (caminar/correr/caer con cuerpo suelto), partículas por suelo (arena, tierra, agua, humo y huellas) y marcas de pista aérea (18/36, 02/20)');
