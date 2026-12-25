#!/usr/bin/env node
/* Run City · los 100 niveles, las 10 temporadas y el catálogo (25‑dic‑2026): la promesa del autor es que quien empieza de cero, sin
   comprar nada, termina con absolutamente todo. Aquí se juega la lógica entera, sin navegador, en menos de un segundo. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Niveles, NIVEL_MAX, esSuyo, darPremio, xpHasta, tomarMedidas } from '../juego/src/progreso/niveles.js';
import * as G from '../juego/src/guardado.js';
const J = f => JSON.parse(fs.readFileSync(new URL('../contenido/run-city/' + f, import.meta.url), 'utf8'));
const cfg = J('temporadas.json'), ves = J('vestuario-temporadas.json').items, veh = J('vehiculos.json').vehiculos.map(v => v.id), viejos = J('cosmeticos.json').categorias;
const almacen = () => { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)) }; };
const nv = new Niveles(cfg);

/* 1. el catálogo está completo y nadie se repite */
assert.equal(cfg.temporadas.length, 10); assert.equal(cfg.ediciones.length, 10);
assert.deepEqual(cfg.premios.map(p => p.nivel), Array.from({ length: 99 }, (_, i) => i + 2), 'hay un premio en cada nivel, del 2 al 100');
const ids = ves.map(v => v.id), clasicos = Object.values(viejos).flat().map(x => x.id);
assert.equal(new Set([...ids, ...clasicos]).size, ids.length + clasicos.length, 'ningún id repetido entre el vestuario nuevo y el de siempre');
for (const v of ids) assert.ok(cfg.premios.some(p => p.tipo === 'vestuario' && p.id === v), v + ' se gana jugando');
for (const v of veh) assert.ok(v === 'foot' || cfg.premios.some(p => p.tipo === 'vehiculo' && p.id === v), v + ' se gana jugando');
for (const v of ves) assert.ok(v.causa && v.usd > 0 && v.precio > 0, v.id + ' tiene su causa en la historia y sus precios');

/* 2. la partida nueva no tiene nada y, jugando, llega a tenerlo todo */
const al = almacen(); let g = G.cargar(al);
assert.deepEqual(nv.preparar(g, { nueva: true, vehiculos: veh }), []);
assert.equal(g.progreso.nivel, 1); assert.ok(!esSuyo(g, 'vehiculo', 'bike') && !esSuyo(g, 'vestuario', 'tc_corona') && !esSuyo(g, 'edicion', 'ed_neon'));
let carreras = 0, subidos = 0; const dar = s => { for (const x of s) if (x.tipo === 'nivel') { subidos++; if (x.premio) darPremio(g, x.premio.tipo, x.premio.id); } };
while (g.progreso.nivel < NIVEL_MAX && carreras < 4000) {
  carreras++; g.distancia_m += 2600; if (carreras % 7 === 0 && g.perdidas.length < 112) g.perdidas.push(carreras);
  dar(nv.sumarCarrera(g, { distancia: 2600, puntos: 11000, entregas: 14, perfectas: 11, rozadas: 12, trucos: 12, esquinas: 1, civico: carreras % 2, duelos: carreras % 2, poderes: 1, impulsos: 40, saltos: 15, baranda: 20 }));
  if (carreras % 10 === 0) { G.guardar(g, al); g = G.cargar(al); }   /* nada se pierde al guardar y volver a abrir */
}
assert.equal(g.progreso.nivel, NIVEL_MAX, 'un jugador normal (2.600 m por carrera) llega al nivel 100, con la ayuda de los guías: quedó en ' + g.progreso.nivel);
assert.equal(subidos, 99); assert.equal(g.progreso.anuncios, 99, 'un anuncio por nivel subido, y ninguno más');
for (const v of ves) assert.ok(esSuyo(g, v.cat === 'golpe' ? 'golpe' : 'vestuario', v.id) || g.cosComprados.includes(v.id), v.id);
for (const v of veh) assert.ok(esSuyo(g, 'vehiculo', v));
nv.sumarCarrera(g, { distancia: 6000, puntos: 25000, entregas: 30 }); assert.equal(g.progreso.superados.length, 10, 'los diez guías, superados');

/* 3. sin superar al guía no se pasa de temporada, y la experiencia no se pierde */
{ const h = G.cargar(almacen()); nv.preparar(h, { nueva: true, vehiculos: veh }); h.progreso.xp = 1e6; nv.avanzar(h); assert.equal(h.progreso.nivel, 10); assert.ok(nv.barra(h.progreso).espera);
  h.progreso.intentos = 30; assert.equal(nv.marca(h.progreso).meta, 250, 'la marca de Kiko baja hasta cerca del 40 %');
  const s = nv.sumarCarrera(h, { distancia: 400 }); assert.ok(s.some(x => x.tipo === 'guia')); assert.equal(h.progreso.nivel, 20); }

/* 4. la partida que ya existía conserva sus 17 vehículos, recibe los niveles de lo jugado y no debe anuncios */
{ const a2 = almacen(); a2.setItem('runcity.v1', JSON.stringify({ v: 1, paginas: 900, comprados: ['foot'], distancia_m: 60000, perdidas: [1, 2, 3, 4, 5], logros: ['a', 'b', 'c'], prologo: { mision: 5, paso: 0, contador: 0, terminado: true } }));
  const h = G.cargar(a2), s = nv.preparar(h, { nueva: false, vehiculos: veh });
  assert.ok(veh.every(v => h.comprados.includes(v)), 'no se le quita nada a quien ya jugaba'); assert.equal(h.progreso.nivel, 10); assert.equal(h.progreso.anuncios, 0); assert.equal(s.filter(x => x.tipo === 'nivel').length, 9); assert.equal(h.paginas, 900); }

/* 5. la versión desbloqueada lo tiene todo, salta a donde quiera y no debe anuncios */
{ const h = G.cargar(almacen()); nv.preparar(h, { nueva: true, vehiculos: veh }); h.progreso.abierto = true;
  assert.ok(esSuyo(h, 'vehiculo', 'jetpack') && esSuyo(h, 'vestuario', 'tc_corona')); assert.equal(nv.saltar(h, 7), 61); nv.avanzar(h); assert.equal(h.progreso.nivel, 61); assert.equal(h.progreso.anuncios, 0); }

/* 6. cuánto dura: la cuenta con lo que da un minuto jugado (unos 180 puntos de experiencia) */
const horas = xpHasta(NIVEL_MAX, cfg.xp) / 180 / 60; assert.ok(horas > 6 && horas < 16, 'los 100 niveles duran entre 6 y 16 horas: ' + horas.toFixed(1));
assert.ok(tomarMedidas(g).entregas > 400);
console.log('✓ Progreso: 100 niveles, 10 temporadas, ' + ves.length + ' piezas de vestuario y ' + (veh.length - 1) + ' vehículos se ganan jugando (unas ' + horas.toFixed(1) + ' h; ' + carreras + ' carreras de 2.600 m en la prueba).');
