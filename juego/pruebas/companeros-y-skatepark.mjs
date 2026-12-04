#!/usr/bin/env node
/* Run City · prueba rápida (sin navegador) de compañeros 3D, estelas cosméticas dinámicas y Skatepark de la 4 Sur:
   1. Migración compatible en guardado.js (cos.estela y cos.mascota).
   2. Companero 3D (m0 sin mascota, m1 Perro Bache, m2 Gata Tinta, m3 Loro Domingo): 1 llamada de dibujo, seguimiento suave,
      altura de vuelo en m3, soporte en lancha y respeto de menosMovimiento.
   3. Estelas cosméticas dinámicas en Vida._rastro (t1..t4): 0 llamadas de dibujo extra, silencio con t0 o menosMovimiento.
   4. Hito 3D HITOS.skatepark_4sur(38, 28): geometría finita, altura de torres, presupuesto móvil y sector real V53_85 en Valle.
   5. Cero marcas ajenas y cero nombres de IA en cosmeticos.json (mascota y estela). */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import * as THREE from '../../comun/three.js';
import { normalizarIndice } from '../../comun/sector-formato.js';
import { HITOS } from '../../comun/modelos/hitos.js';
import { Companero } from '../src/companero.js';
import { Vida } from '../src/vida.js';
import * as G from '../src/guardado.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const leer = rel => JSON.parse(fs.readFileSync(path.join(RAIZ, rel), 'utf8'));

/* 1. Guardado y migración compatible */
{
  const limpio = G.cargar({ getItem: () => null, setItem: () => {} });
  assert.equal(limpio.cos.estela, 't0', 'estela inicial t0');
  assert.equal(limpio.cos.mascota, 'm0', 'mascota inicial m0');
  const viejo = G.cargar({ getItem: () => JSON.stringify({ paginas: 120, cos: { ropa: 'r1' } }), setItem: () => {} });
  assert.equal(viejo.cos.ropa, 'r1', 'conserva cosmético previo');
  assert.equal(viejo.cos.estela, 't0', 'migra cos.estela por defecto');
  assert.equal(viejo.cos.mascota, 'm0', 'migra cos.mascota por defecto');
}

/* 2. Compañeros 3D: m0, m1 (Perro Bache), m2 (Gata Tinta), m3 (Loro Domingo) */
{
  const escena = new THREE.Scene();
  const mundo = { superficie: () => ({ h: 1495 }), agua: () => false };
  const comp = new Companero({ escena, mundo });
  assert.equal(comp.estado().activo, false, 'arranca sin compañero activo');
  assert.equal(comp.raiz.visible, false, 'raíz oculta con m0');

  for (const id of ['m1', 'm2', 'm3']) {
    assert.equal(comp.set(id), id, `activa compañero ${id}`);
    assert.equal(comp.raiz.visible, true, `raíz visible para ${id}`);
    assert.equal(comp.raiz.children.length, 1, `1 sola malla (1 draw call) para ${id}`);
    const pos = comp.malla.geometry.getAttribute('position');
    assert.ok(pos && pos.count >= 36, `geometría esculpida válida para ${id}`);
    for (let i = 0; i < pos.array.length; i++) assert.ok(Number.isFinite(pos.array[i]), `vértice finito en ${id}`);
  }

  /* Seguimiento suave en tierra (Perro Bache) y soporte en lancha */
  comp.set('m1');
  comp.paso(0.05, { x: 10, y: 1495, z: 20, rumbo: 0, velocidad: 6, lancha: false }, false);
  const pos0 = { x: comp.x, z: comp.z };
  comp.paso(0.05, { x: 10, y: 1495, z: 26, rumbo: 0, velocidad: 6, lancha: false }, false);
  assert.ok(comp.z > pos0.z && comp.z < 26, 'Perro Bache sigue con suavidad sin teletransportarse');
  assert.ok(comp.y >= 1495, 'Perro Bache apoya sobre el suelo');

  comp.paso(0.05, { x: 10, y: 1498, z: 26, rumbo: 0, velocidad: 5, lancha: true }, true);
  assert.ok(Math.abs(comp.y - 1498.35) < 0.05, 'en lancha y menosMovimiento va estable sobre cubierta');
  assert.equal(comp.malla.rotation.z, 0, 'menosMovimiento desactiva balanceo lateral');

  /* Loro Domingo vuela a la altura del hombro */
  comp.set('m3');
  comp.paso(0.05, { x: 10, y: 1495, z: 26, rumbo: 0.4, velocidad: 8, lancha: false }, false);
  assert.ok(comp.y >= 1495 + 1.5, `Loro Domingo vuela elevado (y=${comp.y})`);

  /* Desequipar vuelve a m0 limpiamente */
  assert.equal(comp.set('m0'), 'm0');
  assert.equal(comp.estado().activo, false);
  assert.equal(comp.raiz.visible, false);
}

/* 3. Estelas cosméticas dinámicas en Vida._rastro (0 llamadas de dibujo extra) */
{
  const escena = new THREE.Scene();
  const mundo = { superficie: () => ({ h: 10 }), sueloEn: () => ({ tipo: 'asfalto' }), agua: () => false, rejObs: new Map(), *_cerca() {} };
  const vida = new Vida({ escena, mundo });
  const hijosIniciales = escena.children.length;
  assert.equal(vida.estado().estelas, 0, 'estelas arranca en 0');

  /* t0 no emite estela */
  for (let i = 0; i < 10; i++) vida.paso(0.05, { x: i, y: 10, z: 0, rumbo: 0, velocidad: 9, vehiculo: 'bike', enSuelo: true, estela: 't0', menosMovimiento: false });
  assert.equal(vida.estado().estelas, 0, 't0 no emite estela');

  /* menosMovimiento silencia incluso con t2 */
  for (let i = 0; i < 10; i++) vida.paso(0.05, { x: i, y: 10, z: 0, rumbo: 0, velocidad: 9, vehiculo: 'bike', enSuelo: true, estela: 't2', menosMovimiento: true });
  assert.equal(vida.estado().estelas, 0, 'menosMovimiento respeta silencio visual de estelas');

  /* t1, t2, t3 y t4 emiten partículas reutilizando el InstancedMesh existente */
  for (const t of ['t1', 't2', 't3', 't4']) {
    const antes = vida.estado().estelas;
    for (let i = 0; i < 8; i++) vida.paso(0.05, { x: i, y: 10, z: i, rumbo: 0.5, velocidad: 9, vehiculo: 'bike', enSuelo: true, estela: t, menosMovimiento: false });
    assert.ok(vida.estado().estelas > antes, `estela ${t} emite partículas en movimiento`);
  }
  assert.equal(escena.children.length, hijosIniciales, 'estelas reutilizan InstancedMesh sin draw calls adicionales');
}

/* 4. Hito 3D Skatepark de la 4 Sur y sector real V53_85 */
{
  const pieza = HITOS.skatepark_4sur(38, 28);
  const geo = pieza.geometria();
  geo.computeBoundingBox();
  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  assert.ok(pos && norm && pos.count === norm.count, 'skatepark_4sur tiene posiciones y normales completas');
  const tris = geo.index ? geo.index.count / 3 : pos.count / 3;
  assert.ok(tris >= 120 && tris <= 2500, `triángulos en presupuesto móvil (${tris})`);
  for (let i = 0; i < pos.array.length; i++) assert.ok(Number.isFinite(pos.array[i]), 'vértice finito en skatepark_4sur');
  const bb = geo.boundingBox;
  assert.ok(bb.min.y <= -1.5 && bb.min.y >= -2.5, `zócalo hundido absorbe pendiente (minY=${bb.min.y})`);
  assert.ok(bb.max.y >= 8.0, `torres de luminaria visibles (maxY=${bb.max.y})`);
  assert.ok(bb.max.x - bb.min.x >= 36 && bb.max.z - bb.min.z >= 26, 'dimensiones de pista coherentes');

  const indice = normalizarIndice(leer('mundo/valle/ciudad/indice.json'));
  const sec = indice.sectores.find(s => s.id === 'V53_85');
  assert.ok(sec, 'existe el sector V53_85 en el índice del valle');
  const [x, z] = [13320, 21390];
  const mitad = (indice.tamano || indice.celda || 250) / 2;
  assert.ok(Math.abs(x - sec.x) <= mitad && Math.abs(z - sec.z) <= mitad, 'Skatepark 4 Sur cae dentro del sector V53_85');
}

/* 5. Cero marcas ajenas ni nombres de IA en categorías mascota y estela */
{
  const cos = leer('contenido/run-city/cosmeticos.json');
  const PROHIBIDOS = [/\bencicla\b/i, /\bmetro de medell[ií]n\b/i, /\bclaude\b/i, /\bgemini\b/i, /\bcodex\b/i, /\bantigravity\b/i, /\bopenai\b/i, /\banthropic\b/i, /\bchatgpt\b/i];
  const txt = JSON.stringify({ mascota: cos.categorias.mascota, estela: cos.categorias.estela });
  for (const rx of PROHIBIDOS) assert.ok(!rx.test(txt), `texto prohibido en cosmeticos.json: ${rx}`);
  assert.ok(cos.categorias.mascota.length >= 4 && cos.categorias.estela.length >= 5, 'catálogo completo de mascotas y estelas');
}

console.log('✓ compañeros 3D, estelas dinámicas y Skatepark de la 4 Sur en verde');
