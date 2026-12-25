#!/usr/bin/env node
/* Run City · los modos nuevos del 6‑dic (noche), sin navegador:
   1. El valle de lejos (valle-lejano.js), con el silueta.json de verdad:
      - el archivo sirve;
      - la malla tiene un punto por cada nudo del relieve y 20 por cada bloque, sin números inválidos;
      - la altura bilineal da justo la de los nudos, y fuera del relieve no da nada.
   2. Las vistas (modos/perspectivas.js):
      - todas quedan dentro del relieve;
      - cada cerro queda más alto que el Parque Berrío;
      - los ids no se repiten y cada vista trae un dato conocido y uno poco conocido.
   3. El Maquinista (modos/maquinista.js):
      - la aceleración de cada muesca, el horario y la nota de cada parada;
      - un turno entero en la línea A, manejado con la palanca, la misma entrada del jugador. Un conductor de prueba sube a P4,
        frena con las muescas B, entra a la marca, abre las puertas en el andén, espera, cierra y sigue. Sin teletransportes:
        solo la palanca y el botón de acción;
      - con las puertas abiertas la tracción no entra;
      - pasarse de largo deja la estación sin servicio, y el turno sigue.
   4. El guardado de las ediciones: edicionProg y el álbum sobreviven a guardar y cargar. Antes la mezcla del guardado los
      borraba y cada recarga empezaba las misiones de nuevo. Un guardado viejo, sin ellos, carga con la base. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { geometriaValleLejano, motivoValleLejanoInvalido, trozosDe, ValleLejano } from '../src/valle-lejano.js';
import { VISTAS } from '../src/modos/perspectivas.js';
import { Maquinista, acelDe, tiempoReferencia, notaParada, nombreMuesca, VMAX, ANDEN } from '../src/modos/maquinista.js';
import * as G from '../src/guardado.js';
import { normalizarIndice } from '../../comun/sector-formato.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), M = path.join(RAIZ, 'mundo', 'valle', 'ciudad');
const leer = f => JSON.parse(fs.readFileSync(f, 'utf8'));

/* 1. el valle de lejos */
const S = leer(path.join(M, 'silueta.json'));
assert.equal(motivoValleLejanoInvalido(S), null, 'silueta.json sirve');
assert.equal(motivoValleLejanoInvalido({ ...S, suelo: S.suelo.slice(1) }), 'suelo inválido', 'un suelo corto no sirve');
const geo = geometriaValleLejano(S);
assert.equal(geo.vertices, S.nx * S.nz + 20 * geo.bloques, 'un punto por nudo y 20 por bloque');
assert.equal(geo.bloques, S.bloques.length / 7);
assert.ok(geo.pos.every(Number.isFinite) && geo.col.every(c => c >= 0 && c <= 1), 'posiciones y colores válidos');
assert.ok(geo.idx.every(i => Number.isInteger(i) && i >= 0 && i < geo.vertices), 'índices dentro de la malla');
{ /* 25‑dic: en trozos, ningún triángulo se pierde ni se repite, y cada uno cabe en la caja del suyo */
  const T = trozosDe(geo, S), clave = (I, k) => I[k] + ',' + I[k + 1] + ',' + I[k + 2], todos = new Set(); let n = 0;
  for (const t of T) for (let k = 0; k < t.idx.length; k += 3) { n++; todos.add(clave(t.idx, k)); }
  assert.equal(n, geo.idx.length / 3, 'los trozos suman los triángulos de la malla'); assert.equal(todos.size, n, 'ninguno se repite');
  for (let k = 0; k < geo.idx.length; k += 3) if (!todos.has(clave(geo.idx, k))) assert.fail('falta el triángulo ' + k / 3);
  for (const t of T) for (const i of t.idx) for (let e = 0; e < 3; e++) if (geo.pos[i * 3 + e] < t.caja[e] || geo.pos[i * 3 + e] > t.caja[e + 3]) assert.fail('un punto se sale de su caja');
  console.log(`✓ el valle de lejos va en ${T.length} trozos, con todos sus ${n.toLocaleString('es-CO')} triángulos`);
}
const lejano = new ValleLejano({ escena: null }); lejano.datos = S;
for (const [i, j] of [[10, 10], [100, 120], [S.nx - 2, S.nz - 2]]) assert.ok(Math.abs(lejano.altura(S.x0 + i * S.paso, S.z0 + j * S.paso) - S.alturas_m[j * S.nx + i]) < 1e-6, 'la altura en un nudo');
assert.equal(lejano.altura(S.x0 - 10, S.z0), null, 'fuera del relieve no hay altura');
console.log(`✓ el valle de lejos: ${S.nx} × ${S.nz} nudos cada ${S.paso} m y ${geo.bloques} bloques (${geo.vertices.toLocaleString('es-CO')} puntos), válido`);

/* 2. las vistas */
const BERRIO = [14627.8, 26012], hB = lejano.altura(...BERRIO), dentro = (x, z) => lejano.altura(x, z) != null;
assert.equal(new Set(VISTAS.map(v => v.id)).size, VISTAS.length, 'los ids no se repiten');
for (const V of VISTAS) {
  assert.ok(V.sabido?.length > 20 && V.pocos?.length > 20, V.id + ' trae lo que se sabe y lo que pocos saben');
  if (V.tipo === 'cerro') {
    assert.ok(dentro(...V.cima) && dentro(...V.mira), V.id + ' dentro del relieve');
    assert.ok(lejano.altura(...V.cima) > hB, `${V.id} (${lejano.altura(...V.cima).toFixed(0)} m) más alto que el Parque Berrío (${hB.toFixed(0)} m)`);
  } else {
    assert.ok(dentro(...V.desde) && dentro(...V.hasta), V.id + ' dentro del relieve');
    assert.ok(V.alto >= 300, V.id + ' va alto');
  }
}
console.log(`✓ las vistas: ${VISTAS.length} (${VISTAS.filter(v => v.tipo === 'cerro').length} cerros y miradores, ${VISTAS.filter(v => v.tipo === 'aire').length} desde el aire y el valle entero), todas dentro del relieve y los cerros sobre el Parque Berrío`);

/* 3. el Maquinista */
assert.equal(nombreMuesca(4), 'P4'); assert.equal(nombreMuesca(0), 'N'); assert.equal(nombreMuesca(-3), 'B3'); assert.equal(nombreMuesca(-6), 'EM');
assert.ok(Math.abs(acelDe(4, 10) - 1.16) < 1e-9 && Math.abs(acelDe(-5, 10) + 1.54) < 1e-9 && acelDe(0, 0) === 0, 'la aceleración de las muescas');
assert.ok(Math.abs(tiempoReferencia(1000, 80 / 3.6) - (2 * 20 / 0.9 + (1000 - 400 / 0.9) / 20 + 25)) < 1e-6, 'el horario de un tramo largo');
assert.deepEqual(notaParada(0.4), [100, '¡Perfecta!']); assert.equal(notaParada(4)[0], 55); assert.equal(notaParada(ANDEN + 1)[0], 0);

const I = normalizarIndice(leer(path.join(M, 'indice.json'))), R = leer(path.join(M, 'rieles.json'));
const rieles = []; for (const [id, tramos] of Object.entries(R.lineas)) for (const pts of tramos) if (pts.length >= 2) rieles.push({ id, elevada: (R.elevadas || ['A', 'B']).includes(id), pts });
const mundo = { rieles, datos: new Map(), idSector: () => null, altura: () => 0 };
const cam = { position: { x: 0, y: 0, z: 0, clone() { return { ...this }; } }, getWorldDirection: v => v.set(0, 0, -1) };
const A = I.estaciones.filter(e => e.linea === 'A').sort((a, b) => a.orden - b.orden);
const microtareas = async () => { for (let k = 0; k < 4; k++) await Promise.resolve(); };

/* el conductor de prueba: decide la muesca que quiere y mueve la palanca hacia ella (arriba o abajo), como un dedo */
function conductor(T, palanca) {
  const falta = T.P.largo - T.recorrido, v = T.v;
  let quiero;
  if (T.puertas === 'abiertas') quiero = -5;
  else if (falta < 0.4 || (v < 0.05 && falta < ANDEN)) quiero = -5;
  else {
    const aFreno = v * v / (2 * Math.max(0.3, falta - 0.2)), retardo = 0.3 * 4 * v;   // lo que toma bajar la palanca
    if (aFreno > 1.05 || falta < v * v / (2 * 0.9) + retardo) quiero = aFreno > 1.35 ? -5 : aFreno > 1.05 ? -4 : aFreno > 0.75 ? -3 : aFreno > 0.45 ? -2 : aFreno > 0.12 ? -1 : 0;
    else quiero = v < T.vmax * 0.85 ? 4 : 0;
    if (v < 1.2 && falta > 3) quiero = Math.max(quiero, 1);   // no quedarse corto
  }
  const m = T.muesca <= -6 ? -5 : T.muesca;
  palanca.my = quiero > m ? 1 : quiero < m ? -1 : 0;
}

async function turno(i0, paradas, { pasarse = false } = {}) {
  const palanca = { my: 0 }, avisos = [];
  const T = new Maquinista({ mundo, leer: () => palanca, hud: { avisar: t => avisos.push(t) }, doc: null });
  let bajo = null; T.alTerminar = h => { bajo = h; };
  assert.ok(T.iniciarTurno(A, i0, 1, cam, paradas), 'el turno empieza en ' + A[i0].nombre);
  let t = 0, vMax = 0, abrioCon = null;
  while (T.activo && !T.llegando && t < 1800) {
    const dt = 1 / 30;
    if (pasarse && T.paradas.length === 0) palanca.my = T.muesca < 4 ? 1 : 0;   // el primer tramo, a fondo y sin frenar
    else conductor(T, palanca);
    if (T.textoAccion === '🚪 Abrir puertas') { T.accion(); abrioCon = abrioCon ?? T.muesca; }
    if (T.puertas === 'abiertas' && T.tPuertas < 1) { const antes = T.muesca; T.mover(1); assert.equal(T.muesca, antes, 'con las puertas abiertas la tracción no entra'); }
    if (T.textoAccion === '🚪 Cerrar y salir') T.accion();
    T.paso(dt); t += dt; vMax = Math.max(vMax, T.v);
  }
  await microtareas();
  return { T, t, vMax, avisos, bajo };
}

{
  const { T, t, vMax, avisos, bajo } = await turno(0, 4);
  const r = T.resultado;
  assert.ok(r && !T.activo, 'el turno terminó con su resultado');
  assert.equal(bajo, A[4], 'baja en la última estación del turno');
  assert.equal(r.paradas.length, 4, 'cuatro paradas');
  assert.ok(r.paradas.every(p => p.nota >= 55), 'todas las paradas a 5 m o menos de la marca: ' + JSON.stringify(r.paradas));
  assert.equal(r.comodidad, 100, 'sin saltos de palanca, sin emergencia y sin ATP');
  assert.ok(vMax <= VMAX.A + 5 / 3.6, 'nunca pasó la máxima');
  assert.ok(r.creditos > 0 && r.total > 0 && r.total <= 100, 'la nota y los Créditos del turno');
  assert.ok(!avisos.some(a => a.includes('ATP') || a.includes('emergencia')), 'sin ATP ni emergencia');
  console.log(`✓ el Maquinista: un turno de ${A[0].nombre} a ${A[4].nombre} en ${Math.round(t)} s con la palanca: paradas a ${r.paradas.map(p => p.distancia + ' m').join(', ')} de la marca, nota ${r.total} (precisión ${r.precision}, puntualidad ${r.puntualidad}, comodidad ${r.comodidad}), +${r.creditos} Créditos`);
}
{
  const { T, avisos } = await turno(2, 2, { pasarse: true });
  assert.ok(T.resultado, 'el turno terminó');
  assert.equal(T.resultado.paradas[0].nota, 0, 'pasarse de largo deja la estación sin servicio');
  assert.ok(avisos.some(a => a.includes('Te pasaste')), 'se avisa');
  assert.ok(T.resultado.paradas[1].nota > 0, 'y el turno sigue a la siguiente: ' + JSON.stringify(T.resultado.paradas));
  console.log('✓ el Maquinista: con las puertas abiertas la tracción no entra, y pasarse de largo deja la estación sin servicio y el turno sigue');
}

/* 4. el guardado de las ediciones */
{
  const mem = new Map(), alm = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  G.ranura('metro');
  const g = G.cargar(alm);
  g.edicionProg.activa = 'T-03'; g.edicionProg.hechas.push('T-01', 'T-02'); g.edicionProg.stats.viajes = 4; g.edicionProg.stats.estaciones.push('Niquía');
  g.edicionProg.modos.maquinista.mejor = 88; g.album.push('nutibara'); g.creditos = 30;
  assert.ok(G.guardar(g, alm));
  const h = G.cargar(alm);
  assert.equal(h.edicionProg.activa, 'T-03'); assert.deepEqual(h.edicionProg.hechas, ['T-01', 'T-02']);
  assert.equal(h.edicionProg.stats.viajes, 4); assert.deepEqual(h.edicionProg.stats.estaciones, ['Niquía']);
  assert.equal(h.edicionProg.modos.maquinista.mejor, 88); assert.deepEqual(h.album, ['nutibara']); assert.equal(h.creditos, 30);
  /* un guardado de antes, sin edicionProg ni álbum: carga con la base (0.56: la edición derivada ya no existe; el guardado se conserva) */
  mem.set(G.ranura('metro'), JSON.stringify({ v: 1, creditos: 12, edicionProg: { activa: null, hechas: ['T-01'] } }));
  const k = G.cargar(alm);
  assert.equal(k.creditos, 12); assert.deepEqual(k.album, []); assert.deepEqual(k.edicionProg.hechas, ['T-01']); assert.equal(k.edicionProg.modos.maquinista.turnos, 0);
  G.ranura('');
  console.log('✓ el guardado de las ediciones: las misiones, lo medido, el récord del Maquinista y el álbum sobreviven a guardar y cargar; un guardado de antes carga con la base');
}
