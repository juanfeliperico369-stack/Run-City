#!/usr/bin/env node
/* Run City · el acto 1, uno solo (contenido/run-city/acto1-llegada.json, versión 2), sin navegador:
   1. el contenido: cada paso en su misión, cada línea del guion existe, cada destino (lat/lon) cae dentro del valle, fuera de
      los edificios y junto a su pieza 3D (hitos-valle.json: las estaciones de Las Bicis y los mentores);
   2. la lógica: se juega el acto entero con la clase Valle del juego y un HUD de prueba, por el estado (posiciones, metros en
      bici, la carrera, los viajes en Metro). Incluye una entrega que se pasa de tiempo y vuelve a recoger el paquete, y los
      premios, que se dan una sola vez;
   3. el acto a medias sobrevive a guardar y volver a cargar (guardado.js solo conserva los campos que su base conoce);
   4. el guardado del acto viejo (la 0.3.0, de 5 pasos) pasa al nuevo sin perder monedas.
   (En el navegador lo juega juego/pruebas/valle.mjs, con los controles de verdad.) */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Valle } from '../src/valle.js';
import { decodificar } from '../../comun/sector-formato.js';
import { cargar, guardar } from '../src/guardado.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const leer = r => JSON.parse(fs.readFileSync(path.join(RAIZ, r), 'utf8'));
const I = leer('mundo/valle/ciudad/indice.json'), A = leer('contenido/run-city/acto1-llegada.json'), H = leer('contenido/run-city/hitos-valle.json');
const guion = leer('contenido/run-city/guion.json'), f3 = leer('contenido/run-city/guion-acto1-valle.json').lineas, ext = leer('contenido/run-city/guion-valle-guatape-extendido.json').lineas;
const M = I.marco, aXZ = d => [(d.lon - M.origen[0]) * M.escala_m_por_grado[0], (d.lat - M.origen[1]) * M.escala_m_por_grado[1]];
const dentro = (p, poli) => { let c = false; for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) { const a = poli[i], b = poli[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

/* ---- 1. el contenido ---- */
assert.equal(A.version, 2, 'el acto 1 es la versión 2 (uno solo)');
assert.ok(!fs.existsSync(path.join(RAIZ, 'contenido/run-city/acto1-valle.json')), 'no quedan dos actos 1: acto1-valle.json se unió a acto1-llegada.json');
const ids = new Set([...guion, ...f3, ...ext].map(l => l.id));
const misiones = new Map(A.misiones.map(m => [m.id, m]));
assert.deepEqual([...misiones.keys()], ['M-06', 'M-07', 'M-08', 'M-09'], 'las misiones M-06 a M-09');
const vistos = new Set();
for (const s of A.pasos) {
  assert.ok(!vistos.has(s.id), 'paso repetido: ' + s.id); vistos.add(s.id);
  assert.ok(misiones.has(s.mision), s.id + ': su misión existe');
  for (const id of s.al_cumplir || []) assert.ok(ids.has(id), s.id + ': la línea ' + id + ' existe');
  if (s.volver_a) assert.ok(A.pasos.findIndex(x => x.id === s.volver_a) < A.pasos.indexOf(s), s.id + ': se vuelve a un paso anterior');
  if (s.tipo === 'estacion_destino') assert.ok(I.estaciones.some(e => e.nombre === s.estacion), s.id + ': la estación ' + s.estacion + ' está en el valle');
}
for (const m of A.misiones) for (const id of [...m.al_empezar, ...m.al_terminar]) assert.ok(ids.has(id), m.id + ': la línea ' + id + ' existe');
/* cada misión tiene pasos seguidos (las misiones no se intercalan) */
assert.deepEqual([...new Set(A.pasos.map(s => s.mision))], [...misiones.keys()], 'los pasos van misión por misión');
/* los destinos: dentro del valle, fuera de los edificios y junto a su pieza 3D */
const sectores = new Map(); const sector = (x, z) => { const id = 'V' + Math.floor(x / I.tamano_m) + '_' + Math.floor(z / I.tamano_m); if (!sectores.has(id)) { const f = path.join(RAIZ, 'mundo/valle/ciudad', id + '.json'); sectores.set(id, fs.existsSync(f) ? decodificar(JSON.parse(fs.readFileSync(f, 'utf8'))) : null); } return sectores.get(id); };
const pieza = id => H.piezas.find(p => p.id === id)?.centro, mentor = id => H.mentores.find(m => m.id === id)?.posicion;
const JUNTO = { centro: mentor('senor_lugares'), bicis_berrio: pieza('est_bicis_berrio'), bicis_bolivar: pieza('est_bicis_bolivar'), bicis_playa: pieza('est_bicis_playa'), san_antonio: mentor('rosalba'), entrega_gomez: mentor('gomez'), entrega_rosalba: mentor('rosalba') };
for (const s of A.pasos.filter(x => x.donde)) {
  const [x, z] = aXZ(s.donde), S = sector(x, z);
  assert.ok(S, s.id + ': el destino cae en un sector del valle');
  for (let dx = -3; dx <= 3; dx += 3) for (let dz = -3; dz <= 3; dz += 3) for (const o of S.objetos) assert.ok(!dentro([x + dx, z + dz], o.huella), s.id + ': el destino no queda dentro de un edificio (' + (o.nombre || o.id) + ')');
  if (JUNTO[s.id]) assert.ok(Math.hypot(x - JUNTO[s.id][0], z - JUNTO[s.id][1]) < 25, s.id + ': el destino queda junto a su pieza 3D');
  /* y se puede llegar: a 10 m o menos del borde de una vía (un patio cerrado entre edificios no sirve de destino) */
  let borde = Infinity;
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
    const V2 = sector(x + dx * I.tamano_m, z + dz * I.tamano_m); if (!V2) continue;
    for (const t of V2.tramos) for (let i = 1; i < t.puntos.length; i++) {
      const a = t.puntos[i - 1], b = t.puntos[i], ux = b[0] - a[0], uz = b[1] - a[1], L = ux * ux + uz * uz || 1, k = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / L));
      borde = Math.min(borde, Math.hypot(x - a[0] - k * ux, z - a[1] - k * uz) - (t.calzada_m || t.ancho_m || 3) / 2);
    }
  }
  assert.ok(borde <= 10, s.id + ': el destino queda a ' + Math.round(borde) + ' m de la vía más cercana (se pide 10 m o menos)');
}
console.log('✓ el contenido: ' + A.misiones.length + ' misiones y ' + A.pasos.length + ' pasos, ' + ids.size + ' líneas de guion, destinos fuera de los edificios, junto a una vía y junto a sus piezas');

/* ---- 2. la lógica: el acto entero ---- */
const hud = { dichos: [], avisos: [], panel: null, hablar(ls) { for (const l of ls) this.dichos.push(l.texto); }, avisar(t) { this.avisos.push(t); }, mision(m) { this.panel = m; } };
const g = { paginas: 0 };
const V = new Valle({ indice: I, guardado: g, hud, guion: ext, lineas: [...guion, ...f3], acto: A });
const dijo = id => { const l = [...guion, ...f3, ...ext].find(x => x.id === id); return hud.dichos.includes(l.texto); };
const e = { x: I.inicio.posicion[0], z: I.inicio.posicion[1], enSuelo: true, velocidad: 0, rumbo: 0 };
const cuadro = (dt = 0.1, veh = 'foot', carrera = null) => V.cuadro(e, veh, dt, carrera);
const ir = ([x, z]) => { e.x = x; e.z = z; cuadro(); };
const paso = () => V.estado().acto.id;
const destino = id => aXZ(A.pasos.find(s => s.id === id).donde);
cuadro();
assert.equal(paso(), 'bajada'); assert.ok(dijo('palmas_01'), 'M-06 empieza con el Señor Lugares por radio');
assert.equal(hud.panel.nombre, 'Acto 1 · La bajada por Las Palmas');
ir(I.escenas.find(s => s.id === 'mirador_valle_despeje').posicion);
assert.equal(paso(), 'centro'); assert.ok(dijo('f3_mir_03'), 'la placa del mirador');
assert.ok(hud.panel.dist > 1000, 'el panel muestra la distancia al Parque Berrío: ' + Math.round(hud.panel.dist) + ' m');
ir(destino('centro'));
assert.ok(V.estado().acto.misiones.includes('M-06') && g.paginas === 40 && g.hojas === 5, 'M-06 cumplida con su premio: ' + JSON.stringify([g.paginas, g.hojas]));
assert.ok(dijo('palmas_06') && dijo('valle_01') && dijo('valle_02'), 'el Señor Lugares en persona y Gómez se presenta');
assert.equal(paso(), 'las_bicis');
e.velocidad = 8; for (let i = 0; i < 150; i++) { e.z += i % 2 ? -0.8 : 0.8; cuadro(0.1, 'bike'); }   // 120 m en bici, rodando de verdad (ida y vuelta): las Hojas cuentan lo que se mueve (§ 2c)
e.velocidad = 0; cuadro();
assert.equal(paso(), 'bicis_berrio'); assert.equal(g.hojas, 6, 'la primera Hoja de Las Bicis');
ir(destino('bicis_berrio')); assert.equal(paso(), 'carrera'); assert.ok(dijo('f3_m07_01'));
cuadro(0.1, 'bike', { distancia: 20 }); assert.equal(paso(), 'carrera', 'la carrera pide 50 m');
cuadro(0.1, 'bike', { distancia: 55 }); cuadro(0.1, 'bike'); assert.equal(paso(), 'bicis_bolivar');
ir(destino('bicis_bolivar')); assert.equal(paso(), 'bicis_playa'); assert.ok(dijo('f3_cen_04'), 'Gómez frente a la Catedral');
assert.equal(V.estado().acto.reloj, 180, 'la entrega tiene reloj de 3 minutos');
/* la entrega que se pasa de tiempo (a medio camino): se vuelve a recoger el paquete al Parque Bolívar */
{ const a = destino('bicis_bolivar'), b = destino('bicis_playa'); ir([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }
for (let i = 0; i < 37; i++) cuadro(5);
assert.equal(paso(), 'bicis_bolivar', 'se acabó el tiempo: vuelve al Parque Bolívar'); assert.ok(hud.avisos.some(t => t.startsWith('⌛')));
ir(destino('bicis_bolivar')); assert.equal(paso(), 'bicis_playa'); assert.equal(V.estado().acto.reloj, 180, 'el reloj vuelve a empezar');
for (let i = 0; i < 20; i++) cuadro(5);   // 100 s: todavía a tiempo
ir(destino('bicis_playa'));
assert.ok(V.estado().acto.misiones.includes('M-07') && g.paginas === 85 && g.hojas === 16, 'M-07 cumplida con su premio: ' + JSON.stringify([g.paginas, g.hojas]));
assert.ok(dijo('f3_m07_02') && dijo('valle_04'), 'Gómez manda a saludar a Rosalba');
assert.equal(paso(), 'san_antonio');
ir(destino('san_antonio')); assert.equal(paso(), 'transporte'); assert.ok(dijo('valle_05') && dijo('f3_m08_01'), 'Rosalba en San Antonio');
const est = n => I.estaciones.find(s => s.nombre === n && s.linea === 'A');
V.llegarA(est('Parque Berrío')); e.x = est('Parque Berrío').posicion[0]; e.z = est('Parque Berrío').posicion[1]; cuadro();
assert.equal(paso(), 'prado', 'el primer viaje: Rosalba lo celebra'); assert.equal(g.creditos, 1);
cuadro(); assert.equal(paso(), 'prado', 'la llegada a Parque Berrío no cuenta como llegar a Prado');
V.llegarA(est('Prado')); e.x = est('Prado').posicion[0]; e.z = est('Prado').posicion[1]; cuadro();
assert.ok(V.estado().acto.misiones.includes('M-08') && g.creditos === 7 && g.paginas === 140, 'M-08 cumplida con su premio: ' + JSON.stringify([g.paginas, g.creditos]));
assert.ok(dijo('f3_m08_02') && dijo('valle_08') && dijo('valle_09') && dijo('f3_m09_01'), 'Rosalba despide y la Editora abre M-09');
assert.equal(paso(), 'entrega_gomez');
ir(destino('entrega_gomez')); assert.equal(paso(), 'entrega_rosalba'); assert.equal(V.estado().acto.reloj, 140);
for (let i = 0; i < 10; i++) cuadro(5);
ir(destino('entrega_rosalba')); assert.equal(paso(), 'sede'); assert.ok(dijo('f3_m09_03'));
ir(destino('sede'));
const fin = V.estado();
assert.equal(fin.acto.terminado, true, 'el acto 1 queda cumplido');
assert.deepEqual(fin.acto.misiones, ['M-06', 'M-07', 'M-08', 'M-09']);
assert.equal(g.paginas, 220, 'las páginas de las 4 misiones (40 + 45 + 55 + 80)');
assert.equal(g.hojas, 26); assert.equal(g.creditos, 17);
assert.ok(dijo('f3_m09_04') && hud.dichos.includes(A.cierre.texto), 'la Editora y el cierre del Señor Lugares');
assert.equal(hud.panel, null, 'el panel del acto se esconde');
for (let i = 0; i < 5; i++) cuadro(1);
assert.deepEqual([g.paginas, g.hojas, g.creditos], [220, 26, 17], 'los premios se dan una sola vez');
console.log('✓ la lógica: las 4 misiones, la entrega que se pasa de tiempo y vuelve a empezar, los viajes en Metro y los premios (' + g.paginas + ' ▤, ' + g.hojas + ' ❦, ' + g.creditos + ' ◈)');

/* ---- 3. el guardado: el acto a medias sobrevive a guardar y volver a cargar (la mezcla con la base conserva cada campo) ---- */
{
  const almacen = new Map(), A2 = { getItem: k => almacen.get(k) ?? null, setItem: (k, v) => almacen.set(k, v) };
  const medio = { paginas: 85, hojas: 16, creditos: 1, valleVistos: ['bienvenida_gomez_hojas'], acto1: { v: 2, paso: 9, estaciones: ['Parque Berrío'], terminado: false, carrera: 55, empezadas: ['M-06', 'M-07', 'M-08'], misiones: ['M-06', 'M-07'], ultima: 'Parque Berrío' } };
  assert.ok(guardar(medio, A2));
  const leido = cargar(A2);
  assert.deepEqual(leido.acto1, medio.acto1, 'el acto 1 a medias vuelve igual al recargar: ' + JSON.stringify(leido.acto1));
  const V3 = new Valle({ indice: I, guardado: leido, hud: { hablar() {}, avisar() {}, mision() {} }, guion: ext, lineas: [...guion, ...f3], acto: A });
  assert.equal(V3.estado().acto.id, 'prado', 'tras recargar sigue en el mismo paso (no vuelve a empezar)');
  assert.deepEqual(leido.acto1.misiones, ['M-06', 'M-07'], 'y no vuelve a dar los premios');
}
console.log('✓ el guardado: el acto a medias sobrevive a guardar y volver a cargar');

/* ---- 4. el guardado del acto viejo ---- */
const viejo = { paginas: 300, hojas: 12, creditos: 4, valleVistos: ['llegada_rionegro_eleccion', 'mirador_valle_despeje', 'bienvenida_gomez_hojas'], acto1: { paso: 5, estaciones: ['San Antonio', 'Parque Berrío', 'Prado'], terminado: true, carrera: 60 } };
const V2 = new Valle({ indice: I, guardado: viejo, hud: { hablar() {}, avisar() {}, mision() {} }, guion: ext, lineas: [...guion, ...f3], acto: A });
assert.equal(viejo.acto1.v, 2); assert.equal(viejo.acto1.terminado, false, 'el acto nuevo se juega');
V2.cuadro({ x: I.inicio.posicion[0], z: I.inicio.posicion[1], enSuelo: true, velocidad: 0, rumbo: 0 }, 'foot', 0.1);
assert.equal(V2.estado().acto.id, 'centro', 'lo ya hecho (la bajada) se cumple solo, por el estado');
assert.deepEqual([viejo.paginas, viejo.hojas, viejo.creditos, viejo.acto1.carrera], [300, 12, 4, 60], 'las monedas y la carrera no se pierden');
console.log('✓ el guardado de la 0.3.0: el acto nuevo empieza sin perder monedas, y lo ya hecho se cumple solo');
