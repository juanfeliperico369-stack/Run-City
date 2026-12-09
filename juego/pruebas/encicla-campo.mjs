#!/usr/bin/env node
/* Run City · el Técnico y el Balance de EnCicla 3D (7‑dic: juego/src/modos/encicla-campo.js y su parte en encicla-arcade.js),
   sin navegador:
   1. La zona: con las 130 estaciones del original, desde cualquier estación hay una zona del Técnico (de 3 a 5 estaciones) y otra
      del Balance (de 3 a 6), todas a menos de 900 m de la del centro. Casi siempre queda a menos de 2 km, y en Bello o Caldas,
      en el mismo municipio. Sin estaciones suficientes, no hay zona.
   2. Los tres minijuegos (Reparacion), tocados como un jugador:
      - el tótem: se mira la secuencia sin poder tocar y luego se repite; un error la muestra otra vez. No parpadea más de
        3 veces por segundo (A‑6), y «Sin prisa» la hace más lenta;
      - las luces: se tocan los 3 LED apagados; tocar uno encendido es un error;
      - el celular: primero el cable y después su puerto; el puerto equivocado es un error;
      - su HTML: un botón de 48 px por símbolo, con data-rep y un nombre para el lector de pantalla. La forma se distingue
        aparte del color (A‑4).
   3. Los turnos solos, con un técnico de prueba. No hay teletransportes:
      - rueda en línea recta a v / 1,4 m/s, que es lo mismo que v m/s por las calles (miden 1,4 veces la recta);
      - toca el minijuego con 0,45 s entre un toque y el siguiente;
      - el reloj corre con el tiempo de cada paso.
      Lo que se revisa:
      - a 10 m/s, las 3 tareas salen a tiempo, con combo ×3 y el bono del turno impecable (Técnico en la bici, Balance en el camión);
      - a 4 m/s se vence alguna, que vale la mitad y quita el bono, y el turno igual se termina;
      - si se va de la zona: tres vencidas y el relevo;
      - «Sin prisa» estira los plazos;
      - la misma semilla da el mismo turno.
   4. Los dos modos en EnCiclaArcade, con un mundo, un HUD, un panel y un GPS de prueba:
      - el panel de la reparación se abre al llegar, se toca y se cierra solo;
      - con ✕ la falla queda para después, y se repara saliendo del aro y volviendo a entrar;
      - con otro panel abierto, la reparación espera a que se cierre;
      - el camión de las bicis reemplaza al vehículo, con sus bicis a la vista y las ruedas girando, y al terminar vuelve el de antes;
      - las Hojas llegan a la billetera y los récords al guardado, que sobrevive a guardar y cargar. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { THREE } from '../src/motor.js';
import { EnCiclaArcade, estacionesBicis, MODOS_ARCADE } from '../src/modos/encicla-arcade.js';
import { zonaCampo, Reparacion, htmlReparacion, TurnoTecnico, TurnoBalance, TECNICO, BALANCE, FALLAS, SIMBOLOS, RUTA_CAMPO } from '../src/modos/encicla-campo.js';
import { azarCon } from '../src/modos/sala-control.js';
import { fijarSinPrisa } from '../src/tiempo.js';
import * as G from '../src/guardado.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const leer = f => JSON.parse(fs.readFileSync(path.join(RAIZ, f), 'utf8'));
const piezas = leer('contenido/run-city/hitos-valle.json').piezas;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const E = estacionesBicis(piezas);
const berrio = E.find(q => q.id === 'est_bicis_berrio');
assert.equal(E.length, 130, 'las 130 estaciones');   // 126 hasta el 8‑dic: ver encicla-arcade.mjs

/* 1. la zona */
{
  const cerca = {};
  for (const R of [TECNICO, BALANCE]) {
    let n = 0;
    for (const q of E) {
      const z = zonaCampo(E, q.p, R.estaciones, R.compacta_m, { min: R.minimo });
      assert.ok(z, 'desde ' + q.nombre + ' hay zona');
      const k = z.estaciones.length;
      assert.ok(k >= R.minimo && k <= R.estaciones && new Set(z.estaciones.map(x => x.id)).size === k, 'de ' + R.minimo + ' a ' + R.estaciones + ' estaciones distintas');
      assert.ok(z.estaciones.every(x => dist(x.p, z.centro.p) <= R.compacta_m), 'todas a menos de ' + R.compacta_m + ' m del centro');
      if (z.d <= 2000) n++;
    }
    cerca[R.estaciones] = n;
    assert.ok(n >= E.length - 6, 'casi siempre a menos de 2 km: ' + n);
    for (const id of ['est_bicis_hospbello', 'est_bicis_caldas2', 'est_bicis_copa2']) {
      const q = E.find(x => x.id === id), z = zonaCampo(E, q.p, R.estaciones, R.compacta_m, { min: R.minimo });
      assert.equal(z.centro.municipio, q.municipio, 'desde ' + q.nombre + ', la zona queda en ' + q.municipio);
    }
  }
  const z = zonaCampo(E, berrio.p, TECNICO.estaciones, TECNICO.compacta_m, { min: TECNICO.minimo });
  assert.ok(z.d === 0 && z.estaciones.length === 5, 'Berrío tiene sus 4 vecinas juntas: la zona completa empieza ahí');
  assert.equal(zonaCampo(E.slice(0, 3), [0, 0], 5, 900), null, 'sin mínimo, con 3 estaciones no hay zona de 5');
  assert.equal(zonaCampo([0, 1, 2, 3, 4].map(i => ({ id: 'x' + i, p: [i * 2000, 0] })), [0, 0], 5, 900, { min: 3 }), null, 'regadas a 2 km tampoco');
  console.log(`✓ la zona: desde cada una de las ${E.length} estaciones hay zona; a menos de 2 km, ${cerca[5]} en el Técnico y ${cerca[6]} en el Balance, y en Bello, Caldas o Copacabana, en el mismo municipio`);
}

/* 2. los minijuegos */
const botones = html => [...html.matchAll(/<button[^>]*>/g)].map(m => m[0]);
{
  /* el tótem */
  const R = new Reparacion('totem', azarCon(7));
  assert.equal(R.secuencia.length, 3); assert.ok(R.secuencia.every((s, i) => !i || s !== R.secuencia[i - 1]), 'sin el mismo símbolo dos veces seguidas');
  assert.equal(R.fase, 'mira'); assert.equal(R.tocar(R.secuencia[0]), null, 'mientras se mira, tocar no hace nada'); assert.equal(R.bot(), null);
  assert.ok(botones(htmlReparacion(R.vista())).every(b => b.includes('aria-disabled="true"')), 'y los botones lo dicen');
  const vistos = []; let antes = null, prendidas = 0, t = 0, largo = 0, maxLargo = 0;
  while (R.fase === 'mira') {
    const on = R.encendido;
    if (on && on !== antes) { vistos.push(on); prendidas++; largo = 0; }
    if (on) { largo += 0.025; maxLargo = Math.max(maxLargo, largo); }
    antes = on; R.paso(0.025); t += 0.025;
  }
  assert.deepEqual(vistos, R.secuencia, 'se enciende la secuencia, un símbolo a la vez');
  assert.ok(prendidas / t < 3 && maxLargo >= 0.5, `sin destellos: ${prendidas} en ${t.toFixed(2)} s, cada uno de ${maxLargo.toFixed(2)} s (A‑6)`);
  assert.equal(R.fase, 'toca'); assert.ok(!botones(htmlReparacion(R.vista())).some(b => b.includes('aria-disabled')), 'ahora sí se tocan');
  const malo = SIMBOLOS.find(s => s.id !== R.secuencia[0]).id;
  assert.equal(R.tocar(malo), 'mal'); assert.equal(R.fase, 'error'); assert.equal(R.errores, 1); assert.equal(R.tocar(R.secuencia[0]), null, 'en el error no se toca');
  assert.match(R.vista().ayuda, /No era ese/);
  R.paso(0.9); assert.equal(R.fase, 'mira', 'después del error, la secuencia otra vez');
  while (R.fase !== 'toca') R.paso(0.1);
  assert.equal(R.tocar(R.secuencia[0]), 'ok'); assert.equal(R.vista().ayuda, 'Repítela: 1 de 3');
  assert.equal(R.tocar(R.secuencia[1]), 'ok'); assert.equal(R.tocar(R.secuencia[2]), 'listo'); assert.ok(R.listo); assert.equal(R.tocar(R.secuencia[0]), null);
  assert.equal(new Reparacion('totem', azarCon(7), { lento: 2 }).paso_s, 1.5, '«Sin prisa»: la secuencia va al doble de lento');
  assert.equal(new Reparacion('totem', azarCon(7), { lento: 4 }).paso_s, 1.5, 'y no más');
  const h = htmlReparacion(R.vista()), bs = botones(h);
  assert.equal(bs.length, 4); assert.ok(bs.every(b => /class="b48 rep-b /.test(b) && /data-rep="(tri|cir|cua|rom)"/.test(b) && /aria-label="[^"]+"/.test(b)), 'botones de 48 px, con su toque y su nombre');
  assert.equal(new Set(SIMBOLOS.map(s => s.forma)).size, 4, 'cuatro formas distintas: se distinguen sin el color (A‑4)');
  assert.ok(h.includes('aria-live="polite"'), 'la ayuda se lee sola');
}
{
  /* las luces */
  const R = new Reparacion('luces', azarCon(3));
  assert.equal(R.leds.length, 8); assert.equal(R.leds.filter(x => !x).length, 3, 'tres LED apagados');
  assert.equal(R.tocar(String(R.leds.indexOf(true))), 'mal'); assert.equal(R.errores, 1); assert.match(R.vista().ayuda, /ya estaba encendido: faltan 3/);
  R.paso(0.9); assert.equal(R.fase, 'toca');
  const r = []; while (!R.listo && r.length < 10) r.push(R.tocar(R.bot()));
  assert.deepEqual(r, ['ok', 'ok', 'listo'], 'tres toques');
  const bs = botones(htmlReparacion(new Reparacion('luces', azarCon(3)).vista()));
  assert.equal(bs.length, 8); assert.equal(bs.filter(b => b.includes('LED apagado')).length, 3, 'el lector de pantalla dice cuáles están apagados');
}
{
  /* el celular */
  const R = new Reparacion('celular', azarCon(5));
  assert.equal(R.cables.length, 3); assert.deepEqual([...R.puertos].sort(), [...R.cables].sort()); assert.ok(R.puertos.some((p, i) => p !== R.cables[i]), 'los puertos, revueltos');
  assert.equal(R.tocar('p:' + R.cables[0]), null, 'sin cable escogido, el puerto no hace nada');
  assert.equal(R.tocar('c:' + R.cables[0]), 'sel'); assert.match(htmlReparacion(R.vista()), /escogido/);
  assert.equal(R.tocar('p:' + R.cables[1]), 'mal'); assert.equal(R.sel, null); assert.equal(R.errores, 1); assert.match(R.vista().ayuda, /no era su puerto/);
  R.paso(0.9);
  const r = []; while (!R.listo && r.length < 12) r.push(R.tocar(R.bot()));
  assert.deepEqual(r, ['sel', 'ok', 'sel', 'ok', 'sel', 'listo'], 'cable, puerto, tres veces');
  const h = htmlReparacion(new Reparacion('celular', azarCon(5)).vista());
  assert.equal(botones(h).length, 6); assert.ok(h.includes('aria-label="Cables"') && h.includes('aria-label="Puertos"'), 'dos grupos con nombre');
}
console.log('✓ los minijuegos: el tótem (sin destellos y más lento con «Sin prisa»), las luces y el celular, con sus errores y botones de 48 px con nombre');

/* 3. los turnos solos */
const mover = (aqui, p, v, dt) => { const d = dist(aqui, p); if (d <= 0.5) return aqui; const k = Math.min(1, v * dt / d); return [aqui[0] + (p[0] - aqui[0]) * k, aqui[1] + (p[1] - aqui[1]) * k]; };
const zonaT = zonaCampo(E, berrio.p, TECNICO.estaciones, TECNICO.compacta_m, { min: TECNICO.minimo }), zonaB = zonaCampo(E, berrio.p, BALANCE.estaciones, BALANCE.compacta_m, { min: BALANCE.minimo });
function tecnico({ semilla, v, lento = 1, quieto = false, reac = 0.45 }) {
  const T = new TurnoTecnico({ zona: zonaT, semilla, lento }), ev = [];
  let aqui = [...zonaT.centro.p], tTap = 0;
  for (let i = 0; i < 20000 && !T.terminado; i++) {
    for (const e of T.paso(0.1, aqui)) { ev.push(e); if (e.tipo === 'llego') assert.ok(T.iniciarReparacion(e.falla)); }
    if (T.rep) { tTap += 0.1; if (tTap >= reac) { const b = T.rep.bot(); if (b != null) { T.tocar(b); tTap = 0; } } continue; }
    if (quieto) continue;
    const s = T.sugerencia(aqui, v); if (s) aqui = mover(aqui, s.estacion.p, v / RUTA_CAMPO, 0.1);
  }
  ev.push(...T.paso(0, aqui));
  return { T, r: T.resultado, ev };
}
function balance({ semilla, v, lento = 1, quieto = false }) {
  const T = new TurnoBalance({ zona: zonaB, semilla, lento }), ev = [];
  let aqui = [...zonaB.centro.p];
  for (let i = 0; i < 20000 && !T.terminado; i++) {
    const es = T.paso(0.1, aqui); ev.push(...es);
    for (const e of es) if (e.tipo === 'bici') assert.ok(e.carga >= 0 && e.carga <= BALANCE.cap, 'la carga cabe en el camión');
    if (T.cargando || quieto) continue;
    const s = T.sugerencia(aqui, v); if (s) aqui = mover(aqui, s.estacion.p, v / RUTA_CAMPO, 0.1);
  }
  return { T, r: T.resultado, ev };
}
{
  /* a buen ritmo */
  for (const semilla of [1, 2, 3, 4, 5]) {
    const { r, ev } = tecnico({ semilla, v: 10 });
    assert.equal(r.motivo, 'completo', 'Técnico a 10 m/s: ' + JSON.stringify(r)); assert.equal(r.reparadas, 3); assert.equal(r.vencidas, 0);
    assert.equal(r.bono, TECNICO.bonoLimpio, 'el bono del turno impecable'); assert.equal(r.mejorCombo, 3, 'combo ×3');
    assert.ok(r.t > 120 && r.t < 300, 'dura de 2 a 5 minutos: ' + r.t);
    assert.ok(r.respuesta > 0 && r.respuesta < r.t, 'la respuesta media: ' + r.respuesta);
    const rep = ev.filter(e => e.tipo === 'reparada');
    assert.deepEqual(rep.map(e => e.combo), [1, 2, 3]);
    assert.ok(rep.every((e, i) => e.hojas >= TECNICO.hojas * (i + 1)), 'cada reparación vale más con el combo');
    assert.equal(r.hojas, rep.reduce((s, e) => s + e.hojas, 0) + r.bono);
    assert.ok(ev.filter(e => e.tipo === 'nueva').every(e => FALLAS[e.falla.tipo] && zonaT.estaciones.includes(e.falla.estacion)), 'las fallas, de los tres tipos y en la zona');
    const b = balance({ semilla, v: 10 }).r;
    assert.equal(b.motivo, 'completo', 'Balance a 10 m/s: ' + JSON.stringify(b)); assert.equal(b.hechas, 3); assert.equal(b.vencidas, 0); assert.equal(b.bono, BALANCE.bonoLimpio); assert.equal(b.mejorCombo, 3);
    assert.ok(b.movidas >= 6 && b.movidas <= 12, 'de 2 a 4 bicis por orden: ' + b.movidas);
    /* (8‑dic) 5,5 → 6 minutos: con el plano primero las estaciones quedaron más cerca de su sitio real (mediana de 47 a 29 m) y la
       zona de Berrío cambió San Ignacio (602 m) por Cisneros (679 m); la semilla 1 pasó de 326 a 346 s */
    assert.ok(b.t > 120 && b.t < 360, 'dura de 2 a 6 minutos: ' + b.t);
  }
  /* lento: se vence alguna, vale la mitad y no hay bono, pero el turno se termina */
  let vencidas = 0, tarde = 0;
  for (const semilla of [1, 2, 3, 4, 5]) {
    const { r, ev } = tecnico({ semilla, v: 4 });
    assert.ok(r.motivo === 'completo' || r.motivo === 'relevo', JSON.stringify(r));
    vencidas += r.vencidas;
    if (r.vencidas) assert.equal(r.bono, 0, 'con alguna vencida no hay bono');
    for (const e of ev.filter(x => x.tipo === 'reparada' && x.tarde)) { tarde++; assert.equal(e.hojas, TECNICO.hojas / 2, 'tarde vale la mitad, sin combo'); }
    const b = balance({ semilla, v: 4 }).r; vencidas += b.vencidas;
    assert.ok(b.motivo === 'completo' || b.motivo === 'relevo');
  }
  assert.ok(vencidas >= 5 && tarde >= 1, 'a 4 m/s se vencen: ' + vencidas);
  /* se fue de la zona: tres vencidas y el relevo */
  const q = tecnico({ semilla: 3, v: 10, quieto: true }).r;
  assert.equal(q.motivo, 'relevo'); assert.equal(q.vencidas, TECNICO.strikes); assert.equal(q.reparadas, 0); assert.equal(q.hojas, 0); assert.ok(!q.cumplido);
  assert.ok(q.t > 60 && q.t < 480, 'el relevo llega en unos minutos: ' + q.t);
  const qb = balance({ semilla: 3, v: 10, quieto: true }).r;
  assert.equal(qb.motivo, 'relevo'); assert.equal(qb.vencidas, BALANCE.strikes); assert.equal(qb.hechas, 0);
  /* «Sin prisa»: al empezar, el doble de plazo; en medio, el plazo que corre se estira */
  const a = new TurnoTecnico({ zona: zonaT, semilla: 9 }), b2 = new TurnoTecnico({ zona: zonaT, semilla: 9, lento: 2 });
  for (let i = 0; i < 40; i++) { a.paso(0.1, zonaT.centro.p); b2.paso(0.1, zonaT.centro.p); }
  assert.ok(a.fallas.length === 1 && b2.fallas.length === 1);
  assert.ok(Math.abs(b2.fallas[0].total - 2 * a.fallas[0].total) < 1e-9, 'el plazo, al doble');
  const r0 = a.fallas[0].resto; a.escalar(2); assert.ok(Math.abs(a.fallas[0].resto - 2 * r0) < 1e-9); a.escalar(0.5); assert.ok(Math.abs(a.fallas[0].resto - r0) < 1e-9, 'y vuelve');
  let lentos = 0; for (const semilla of [1, 2, 3, 4, 5]) lentos += tecnico({ semilla, v: 4, lento: 2 }).r.vencidas;
  assert.ok(lentos < vencidas, '«Sin prisa» a 4 m/s, menos vencidas: ' + lentos);
  /* la misma semilla, el mismo turno */
  const huella = x => x.ev.filter(e => e.tipo === 'nueva').map(e => (e.falla || e.orden).estacion.id + ':' + (e.falla || e.orden).tipo).join(',');
  assert.equal(huella(tecnico({ semilla: 4, v: 10 })), huella(tecnico({ semilla: 4, v: 10 })));
  assert.equal(huella(balance({ semilla: 4, v: 10 })), huella(balance({ semilla: 4, v: 10 })));
  assert.notEqual(huella(tecnico({ semilla: 4, v: 10 })), huella(tecnico({ semilla: 5, v: 10 })));
  console.log(`✓ los turnos: a 10 m/s, impecables con combo ×3; a 4 m/s, ${vencidas} vencidas en 10 turnos (${lentos} con «Sin prisa»); quieto, el relevo a los ${Math.round(q.t)} s`);
}

/* 4. los dos modos en EnCiclaArcade */
const mem = new Map(), alm = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
G.ranura('encicla');
const guardado = G.cargar(alm);
const avisos = [], sonidos = [], titulos = [];
const hud = {
  panel: null, alCerrarPanel: null, m: null,
  avisar: t => avisos.push(t), mision(m) { this.m = m; },
  get panelAbierto() { return !!this.panel; },
  abrirPanel(titulo, html, alCerrar = null) {
    const caja = { isConnected: true, innerHTML: '', oyentes: [], addEventListener(tipo, f) { if (tipo === 'click') this.oyentes.push(f); } };
    if (this.panel) this.panel.caja.isConnected = false;
    this.panel = { titulo, html, caja }; this.alCerrarPanel = alCerrar; titulos.push(titulo);
    return { querySelector: s => s === '.rep-caja' && html.includes('rep-caja') ? caja : null };
  },
  cerrarPanel() { if (this.panel) this.panel.caja.isConnected = false; this.panel = null; const f = this.alCerrarPanel; this.alCerrarPanel = null; f?.(); }
};
/* el modelo del jugador, como el de comun/modelos/personaje.js: la raíz, el marco y el vehículo */
const modeloNuevo = () => { const raiz = new THREE.Group(), marco = new THREE.Group(), vehiculo = new THREE.Group(); marco.add(vehiculo); raiz.add(marco); return { raiz, marco, vehiculo, escalaVehiculo: 1 }; };
const cambios = [];
const jugador = { e: { x: 0, y: 1500, z: 0, rumbo: 0, velocidad: 0 }, extraVel: 1, id: 'bike', modelo: modeloNuevo(), cambiarVehiculo(id) { this.id = id; this.modelo = modeloNuevo(); cambios.push(id); } };
const gps = { marcar(p) { this.destino = p; return true; }, cancelar() { this.destino = null; }, cargar: async () => null };
const mundo = { datos: { has: () => true }, idSector: () => 'V0_0', superficie: () => ({ h: 1500 }) };
const A = new EnCiclaArcade({ escena: null, mundo, gps, hud, sonido: { tocar: s => sonidos.push(s) }, vida: null, guardado, alGuardar: () => G.guardar(guardado, alm), jugador, piezas, cargarJson: async f => leer(f.replace('../', '')), azar: azarCon(11) });
await A.preparar();
assert.ok(MODOS_ARCADE.tecnico && MODOS_ARCADE.balance.vehiculo === 'camion', 'los dos modos, y el Balance va en el camión');
const poner = p => Object.assign(jugador.e, { x: p[0], z: p[1], velocidad: 0 });
/* un toque en el panel: solo en un botón que se ve y no está deshabilitado, con el clic que escucha el panel */
const tocar = id => {
  const c = hud.panel?.caja; assert.ok(c?.isConnected, 'el panel está abierto');
  const b = botones(c.innerHTML).find(x => x.includes(`data-rep="${id}"`));
  assert.ok(b && !b.includes('aria-disabled'), 'el botón ' + id + ' se ve y se puede tocar');
  c.oyentes.forEach(f => f({ target: { closest: () => ({ dataset: { rep: id } }) } }));
};
/* un cuadro: el jugador rueda hacia `hacia` (o hacia la estación del GPS) a v / 1,4 m/s si no está congelado; si el panel de la
   reparación está abierto, toca lo que sigue cada 0,45 s */
let tTap = 0;
const cuadro = (v, hacia = null) => {
  const e = jugador.e;
  if (A.estado().panelReparacion) { tTap += 0.1; if (tTap >= 0.45) { const b = A.estado().campo?.rep?.bot; if (b != null) { tocar(b); tTap = 0; } } e.velocidad = 0; }
  else {
    const p = hacia || A.meta?.p, d = p ? dist([e.x, e.z], p) : 0;
    if (!A.congelado && p && d > 0.5) { const k = Math.min(1, v / RUTA_CAMPO * 0.1 / d); e.rumbo = Math.atan2(p[0] - e.x, p[1] - e.z); e.x += (p[0] - e.x) * k; e.z += (p[1] - e.z) * k; e.velocidad = v / RUTA_CAMPO; }
    else e.velocidad = 0;
  }
  A.cuadro(0.1, e);
};
const hasta = (cond, v, max = 6000, hacia = null) => { for (let i = 0; i < max && A.activo && !cond(); i++) cuadro(v, hacia); return cond(); };

/* 4a. Técnico: el panel se abre al llegar; con ✕ queda para después; con otro panel abierto, espera; y se completa */
{
  poner(berrio.p);
  const hojas0 = guardado.hojas || 0;
  const plan = A.plan('tecnico', jugador.e); assert.ok(plan.ok && plan.inicio === null && plan.texto.includes('Berrío'), JSON.stringify(plan));
  assert.ok(A.iniciar('tecnico', jugador.e)); assert.ok(!A.iniciar('balance', jugador.e), 'no se empieza otro encima');
  assert.ok(avisos.at(-1).startsWith('🛠 Técnico · zona '));
  assert.ok(hasta(() => A.estado().campo.fallas.length === 1, 10), 'la primera falla sale al empezar');
  const f0 = A.estado().campo.fallas[0];
  assert.equal(A.balizas.length, 1); assert.deepEqual(gps.destino, f0.p, 'el GPS va a la falla'); assert.ok(sonidos.includes('clue'));
  assert.ok(hud.m.nombre.startsWith('🛠 Técnico · 0/3') && hud.m.reloj > 0 && hud.m.paso.includes(f0.nombre), 'el HUD: ' + JSON.stringify(hud.m));
  /* llega: se congela y se abre el minijuego. El jugador lo cierra con ✕ */
  assert.ok(hasta(() => A.estado().panelReparacion, 10), 'al llegar se abre la reparación');
  assert.ok(A.congelado && jugador.e.velocidad === 0); assert.match(titulos.at(-1), /^(🖥|💡|📱) .+ · /);
  const enReparacion = A.estado().campo.fallas.find(f => f.enReparacion);
  hud.cerrarPanel();
  assert.ok(!A.congelado && !A.estado().panelReparacion && avisos.at(-1).includes('sal del aro'), 'la falla sigue: ' + avisos.at(-1));
  assert.ok(!A.estado().campo.fallas.find(f => f.id === enReparacion.id).enReparacion);
  for (let i = 0; i < 20; i++) cuadro(5); assert.ok(!hud.panel, 'quieto en el aro, no se abre otra vez');
  /* sale del aro (25 m, rodando) y vuelve, con los ajustes abiertos: la reparación espera a que se cierren */
  const aro = [jugador.e.x, jugador.e.z];
  assert.ok(hasta(() => dist([jugador.e.x, jugador.e.z], aro) > 24, 5, 200, [aro[0] + 25, aro[1]]));
  hud.abrirPanel('Ajustes', '<p>Ajustes</p>');
  hasta(() => dist([jugador.e.x, jugador.e.z], aro) < 1, 5, 200, aro);
  for (let i = 0; i < 5; i++) cuadro(5);
  assert.ok(hud.panel.titulo === 'Ajustes' && !A.congelado, 'con otro panel abierto, la reparación espera');
  hud.cerrarPanel(); cuadro(5);
  assert.ok(A.estado().panelReparacion && A.congelado, 'al cerrarlo, se abre');
  /* el resto del turno, a 10 m/s */
  hasta(() => !A.activo, 10);
  const r = A.resultado;
  assert.equal(r.motivo, 'completo', JSON.stringify(r)); assert.equal(r.reparadas, 3); assert.equal(r.vencidas, 0); assert.equal(r.bono, TECNICO.bonoLimpio); assert.ok(r.record);
  assert.equal((guardado.hojas || 0) - hojas0, r.hojas, 'las Hojas llegan a la billetera');
  const M = guardado.edicionProg.modos.tecnico;
  assert.deepEqual(M, { turnos: 1, mejor: r.hojas, cumplidos: 1, reparadas: 3 });
  assert.ok(['power', 'combo', 'rank'].every(s => sonidos.includes(s)) && avisos.some(a => a.startsWith('✓ Reparada: ')), 'el golpe, el sonido y la cifra');
  assert.ok(!hud.panel && A.balizas.length === 0 && gps.destino === null && hud.m === null, 'al terminar no queda nada');
  assert.equal(cambios.length, 0, 'el Técnico va en la bici: no se cambió el vehículo');
  console.log(`✓ Técnico en el arcade: ✕ deja la falla, volver a entrar la abre, espera a otro panel; ${r.reparadas} reparadas en ${r.t} s, ${r.hojas} ❦ y récord`);
}

/* 4b. Balance: el camión con sus bicis, las ruedas, el modelo que se rehace y el vehículo de antes al terminar */
{
  poner(berrio.p);
  /* lo que hace principal.js: el camión del modo, y guarda el de antes */
  jugador.cambiarVehiculo('camion'); A.vehAntes = 'scooter';
  const m0 = jugador.modelo;
  assert.ok(A.iniciar('balance', jugador.e));
  const grupo = () => jugador.modelo.marco.getObjectByName('camion-bicis');
  assert.ok(grupo() && !m0.vehiculo.visible, 'el camión de las bicis reemplaza al vehículo');
  assert.deepEqual(A.estado().camion, { bicis: BALANCE.carga0 }, 'sale con 4 bicis a la vista');
  let reHecho = false, girando = false, maxBicis = 0, minBicis = 8;
  for (let i = 0; i < 6000 && A.activo; i++) {
    cuadro(10);
    if (!A.activo) break;
    const C = A.estado().campo, K = A.estado().camion;
    assert.equal(K.bicis, C.carga, 'las bicis que se ven son las que lleva');
    maxBicis = Math.max(maxBicis, K.bicis); minBicis = Math.min(minBicis, K.bicis);
    if (jugador.e.velocidad > 0 && grupo().children[1].rotation.x !== 0) girando = true;
    if (i === 300) { jugador.modelo = modeloNuevo(); cuadro(10); assert.ok(grupo() && !jugador.modelo.vehiculo.visible, 'si el modelo se rehace, el camión vuelve a él'); reHecho = true; }
    if (C.cargando) assert.ok(A.congelado, 'quieto mientras carga');
  }
  const r = A.resultado;
  assert.equal(r.motivo, 'completo', JSON.stringify(r)); assert.equal(r.hechas, 3); assert.ok(reHecho && girando, 'las ruedas giran');
  assert.ok(maxBicis > BALANCE.carga0 || minBicis < BALANCE.carga0, 'las bicis suben y bajan: ' + minBicis + '–' + maxBicis);
  assert.equal(jugador.id, 'scooter', 'al terminar vuelve el vehículo de antes'); assert.equal(cambios.at(-1), 'scooter');
  assert.ok(!grupo() && A.estado().camion === null && A.vehAntes === null, 'y el camión se va');
  assert.deepEqual(guardado.edicionProg.modos.balance, { turnos: 1, mejor: r.hojas, cumplidos: 1, bicis: r.movidas });
  assert.ok(sonidos.includes('brake') && sonidos.includes('deliver') && avisos.some(a => a.startsWith('✓ Orden cumplida: ')));
  console.log(`✓ Balance en el arcade: el camión con ${minBicis} a ${maxBicis} bicis a la vista, ${r.movidas} movidas en ${r.t} s, ${r.hojas} ❦, y vuelve el vehículo de antes`);
}

/* 4c. «Sin prisa» estira el plazo que corre, y salir a mitad no cuenta */
{
  poner(berrio.p); jugador.cambiarVehiculo('camion'); A.vehAntes = 'bike';
  assert.ok(A.iniciar('balance', jugador.e));
  hasta(() => A.estado().campo.ordenes.length === 2, 10);
  const r0 = A.campo.ordenes[0].resto;
  fijarSinPrisa(true); assert.ok(Math.abs(A.campo.ordenes[0].resto - 2 * r0) < 1e-9, 'el plazo se duplica');
  fijarSinPrisa(false); assert.ok(Math.abs(A.campo.ordenes[0].resto - r0) < 1e-9, 'y vuelve');
  const antes = JSON.stringify(guardado.edicionProg.modos.balance);
  const r = A.terminar('salir'); assert.ok(!r.record && r.motivo === 'salir'); assert.equal(JSON.stringify(guardado.edicionProg.modos.balance), antes, 'salir no cuenta');
  assert.equal(jugador.id, 'bike'); assert.equal(A.balizas.length, 0);
  console.log('✓ «Sin prisa» estira el plazo en curso, y salir a mitad no cuenta');
}

/* 4d. el guardado */
{
  assert.ok(G.guardar(guardado, alm));
  const h = G.cargar(alm).edicionProg.modos;
  assert.deepEqual(h.tecnico, guardado.edicionProg.modos.tecnico); assert.deepEqual(h.balance, guardado.edicionProg.modos.balance);
  mem.set(G.ranura('encicla'), JSON.stringify({ v: 1, hojas: 7, edicionProg: { activa: 'E-02', modos: { prestamo: { turnos: 2, mejor: 30 } } } }));
  const k = G.cargar(alm).edicionProg.modos;
  assert.deepEqual(k.tecnico, { turnos: 0, mejor: 0, cumplidos: 0, reparadas: 0 }); assert.deepEqual(k.balance, { turnos: 0, mejor: 0, cumplidos: 0, bicis: 0 });
  assert.equal(k.prestamo.mejor, 30, 'lo de antes se conserva');
  G.ranura('');
  console.log('✓ el guardado: los récords del Técnico y del Balance sobreviven, y un guardado de antes carga con la base');
}
