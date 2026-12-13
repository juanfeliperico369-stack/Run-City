/* Run City · prueba de las carreras de carros (juego/src/modos/carreras.js), sin navegador, sobre las calles de verdad de Orbe:
   - las funciones de la vuelta: cuánto se avanzó, cruzar un punto, el tramo que pasa por la línea, el avance y los puestos;
   - una carrera callejera entera, de la cuenta a la meta, con un piloto de prueba que maneja como los rivales:
     - en la cuenta nadie se mueve; las luces se prenden de una en una;
     - el tráfico se aparta y vuelve; el jugador va en el carro de carreras y vuelve a su vehículo;
     - las vueltas se cuentan al cruzar la línea, la carrera termina después de la última, los puestos salen y quedan los récords;
   - en el gran premio, el carril de los pits pone el limitador y el box cambia las llantas. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { THREE, crearManejo } from '../src/motor.js';
import { Carreras, CARRERAS, CUENTA, vueltasPara, parrilla, deltaS, cruza, enTramo, avance, puestos } from '../src/modos/carreras.js';
import { Rival, puntoEn } from '../src/circuitos.js';

/* ---- las funciones puras ---- */
assert.equal(deltaS(990, 10, 1000), 20, 'pasar la línea hacia adelante');
assert.equal(deltaS(10, 990, 1000), -20, 'pasar la línea hacia atrás');
assert.equal(deltaS(100, 130, 1000), 30);
assert.ok(cruza(990, 10, 0, 1000) && cruza(140, 160, 150, 1000) && !cruza(160, 140, 150, 1000) && !cruza(100, 140, 150, 1000), 'cruzar un punto');
assert.ok(enTramo(995, 950, 30) && enTramo(10, 950, 30) && !enTramo(500, 950, 30) && enTramo(40, 20, 60), 'el tramo que pasa por la línea');
assert.equal(avance(0, 990, 1000), -10, 'en la parrilla se va en negativo');
assert.equal(avance(2, 100, 1000), 1100);
assert.deepEqual(puestos([{ id: 'a', av: 50, fin: null }, { id: 'b', av: 80, fin: null }, { id: 'c', av: 10, fin: 95 }, { id: 'd', av: 0, fin: 90 }]), ['d', 'c', 'b', 'a'], 'los que terminaron, por tiempo; los demás, por avance');
for (const tipo of Object.keys(CARRERAS)) for (const L of [1400, 2200, 3200]) { const n = vueltasPara(L, tipo), t = n * L / CARRERAS[tipo].vprom; assert.ok(n >= 1 && n <= 3 && t >= 50 && t <= 250, `${tipo} en ${L} m: ${n} vueltas, ${Math.round(t)} s`); }

/* ---- un mundo de prueba: las vías de Orbe, sin relieve ni dibujo ---- */
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), DIR = path.join(RAIZ, 'mundo', 'orbe', 'ciudad');
const I = JSON.parse(fs.readFileSync(path.join(DIR, 'indice.json'), 'utf8'));
const tramos = I.sectores.flatMap(s => JSON.parse(fs.readFileSync(path.join(DIR, s.url), 'utf8')).tramos || []).filter(t => t.red === 'vial');
const avisos = []; let panel = null;
const hud = { avisar: t => avisos.push(t), abrirPanel: (titulo, html, alCerrar) => { panel = { titulo, html, alCerrar }; return null; }, cerrarPanel() { const a = panel?.alCerrar; panel = null; a?.(); }, alCerrarPanel: null };
const trafico = { activo: true, capa: { raiz: { visible: true } } };
const [x0, z0] = I.inicio.posicion;
const jugador = { id: 'scooter', e: { x: x0, z: z0, y: 0, rumbo: 0, velocidad: 0, giro: 0 }, modelo: null, ajusteDinamica: null, sosteniendo: false,
  cambiarVehiculo(id) { this.id = id; this.modelo = { vehiculo: null }; } };
const guardado = { carreras: { ayudas: true, calle: { corridas: 0, ganadas: 0, mejorPuesto: 0, mejorVuelta: 0 }, pista: { corridas: 0, ganadas: 0, mejorPuesto: 0, mejorVuelta: 0 }, ovalo: { corridas: 0, ganadas: 0, mejorPuesto: 0, mejorVuelta: 0 } } };
let guardados = 0, azar = 7;
const cr = new Carreras({ escena: new THREE.Scene(), mundo: { superficie: () => ({ h: 0 }) }, jugador, hud, sonido: null, gps: { red: { tramos } }, trafico, guardado,
  alGuardar: () => guardados++, azar: () => (azar = (azar * 16807) % 2147483647) / 2147483647 });
const dt = 1 / 60, ctrl0 = { mx: 0, my: 0, manejo: 'manubrio' };

/* ---- una carrera callejera entera ---- */
assert.ok(await cr.empezar('calle'), 'hay carrera cerca del Kilómetro Cero');
let E = cr.estado();
assert.equal(E.fase, 'cuenta'); assert.equal(jugador.id, 'auto', 'el jugador va en el carro de carreras');
assert.equal(trafico.activo, false, 'el tráfico se aparta'); assert.equal(trafico.capa.raiz.visible, false);
assert.equal(E.rivales.length, 5); assert.ok(E.vallas > 1000, 'las vallas: ' + E.vallas);
const G = parrilla(cr.C), quieto = { ...jugador.e }, rivalesAntes = cr.rivales.map(r => r.s), luces = [];
assert.equal(G.length, 6); assert.ok(G.every(g => g.s < cr.C.L && g.s > cr.C.L - 40), 'la parrilla va detrás de la línea');
while (cr.fase === 'cuenta') { cr.antes(dt, ctrl0); assert.equal(cr.control({ ...ctrl0, my: 1 }).my, 0, 'en la cuenta no se acelera'); cr.despues(dt); if (cr.luces !== luces.at(-1)) luces.push(cr.luces); }
assert.deepEqual(luces.filter(n => n > 0), [1, 2, 3, 4, 5], 'las cinco luces, de una en una');
assert.ok(cr.t === 0 && Math.hypot(jugador.e.x - quieto.x, jugador.e.z - quieto.z) < 1e-9 && cr.rivales.every((r, k) => r.s === rivalesAntes[k]), 'en la cuenta nadie se mueve');
/* el piloto de prueba: un rival con toda la habilidad maneja el carro del jugador (lo que en el juego hacen las manos) */
const piloto = new Rival(cr.C, { s: cr.sJ, d: cr.dJ, D: cr.D, manejo: crearManejo('calle'), habilidad: 1, id: 9 });
let pasos = 0, vMax = 0;
while (cr.activo && cr.fase !== 'fin' && pasos < 60 * 600) {
  cr.antes(dt, ctrl0);
  const D = jugador.ajusteDinamica(); assert.ok(D.vmax > 0 && D.agarre > 0, 'el manejo de la carrera llega a la dinámica');
  piloto.paso(dt, cr.rivales.map(r => r.pos));
  const q = piloto.pos; Object.assign(jugador.e, { x: q.x, z: q.z, rumbo: q.rumbo, velocidad: piloto.v, giro: piloto.w });
  cr.despues(dt); pasos++; vMax = Math.max(vMax, piloto.v);
}
assert.equal(cr.fase, 'fin', 'la carrera termina después de la última vuelta: ' + cr.vueltas + ' de ' + cr.total);
assert.equal(cr.vueltas, cr.total + 1, 'cruzó la línea una vez por vuelta, más la salida');
assert.ok(cr.fin > 40 && cr.fin < 400, 'el tiempo de la carrera: ' + cr.fin.toFixed(1));
assert.ok(cr.mejorVuelta > 20 && cr.mejorVuelta < cr.fin, 'la mejor vuelta: ' + cr.mejorVuelta.toFixed(1));
assert.ok(cr.puesto >= 1 && cr.puesto <= 6 && cr.orden.length === 6 && new Set(cr.orden).size === 6, 'los seis puestos');
assert.ok(avisos.some(a => /Llegaste/.test(a)), 'el aviso de la meta');
for (let k = 0; k < 60 * 3 && !panel; k++) { cr.antes(dt, ctrl0); cr.despues(dt); }
assert.ok(panel && /de 6/.test(panel.titulo) && (panel.html.match(/<li/g) || []).length === 6, 'el panel de los resultados, con los seis');
assert.equal(guardado.carreras.calle.corridas, 1); assert.equal(guardado.carreras.calle.mejorPuesto, cr.puesto);
assert.ok(guardado.carreras.calle.mejorVuelta > 0, 'el récord de la vuelta');
const puesto = cr.puesto, vueltasCalle = cr.total, largoCalle = Math.round(cr.C.L);
hud.cerrarPanel();
assert.equal(cr.activo, false, 'cerrar los resultados termina la carrera');
assert.equal(jugador.id, 'scooter', 'vuelve a su vehículo'); assert.equal(jugador.ajusteDinamica, null);
assert.equal(trafico.activo, true, 'el tráfico vuelve'); assert.equal(trafico.capa.raiz.visible, true);
assert.equal(cr.estado().ultimo.puesto, puesto); assert.ok(guardados >= 2, 'se guardó');

/* ---- el gran premio: el carril de los pits y el box ---- */
jugador.e.x = x0; jugador.e.z = z0;
assert.ok(await cr.empezar('pista'));
while (cr.fase === 'cuenta') { cr.antes(dt, ctrl0); cr.despues(dt); }
const C = cr.C, i = Math.floor((C.L - 40) / C.h), lado = C.ancho[i] / 2 - 2.2, en = puntoEn(C, C.L - 40, lado);
Object.assign(jugador.e, { x: en.x, z: en.z, rumbo: en.rumbo, velocidad: 30 }); cr.sJ = C.L - 40; cr.dJ = lado;
cr.antes(dt, ctrl0);
assert.equal(cr.enPits, true, 'en el carril de los pits');
assert.ok(Math.abs(jugador.ajusteDinamica().vmax - 80 / 3.6) < 1e-9, 'el limitador de los pits: 80 km/h');
cr.m.desgaste = 0.8;
const box = puntoEn(C, C.L - 5, lado); Object.assign(jugador.e, { x: box.x, z: box.z, velocidad: 0 }); cr.sJ = C.L - 5;
for (let k = 0; k < 60 * 2.6; k++) cr.antes(dt, ctrl0);
assert.equal(cr.m.desgaste, 0, 'en el box se cambian las llantas'); assert.ok(avisos.some(a => /Llantas nuevas/.test(a)));
cr.terminar('salir');
assert.equal(cr.estado().ultimo, null, 'terminar a la mitad no deja resultado'); assert.equal(guardado.carreras.pista.corridas, 0, 'ni cuenta');
console.log(`✓ carreras: la callejera de ${vueltasCalle} vueltas en ${largoCalle} m termina en ${puesto}.º de 6 con la mejor vuelta en ${guardado.carreras.calle.mejorVuelta} s (hasta ${(vMax * 3.6).toFixed(0)} km/h); los pits ponen el limitador y el box cambia las llantas`);
