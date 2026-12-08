#!/usr/bin/env node
/* Run City · el Puesto de Control de El Metro 3D (7‑dic, juego/src/modos/puesto-control.js y oficios.js), sin navegador.
   El «Despacho» y «Un día de operación» del El Metro original: el turno de la mañana, de 4:30 a 10:30, en 6 minutos de verdad.
   1. Las líneas: la A, la B y el tranvía, con las agujas y las estaciones del panel de Gemini, su flota, sus refuerzos y su
      tren de reserva. Los primeros trenes salen a las 4:30.
   2. Un turno entero con el reloj de verdad, en pasos de 0,1 s y sin saltos:
      - sin hacer nada, no sale ningún tren y la puntualidad es cero;
      - con alguien que toca el panel cada 2 s, se pasa la meta sin rutas equivocadas: salen y vuelven los refuerzos y se
        atienden las dos fallas (así quedó probado el tren que caía justo en la aguja y no entraba al patio);
      - con alguien que toca cada 8 s, no se llega;
      - la misma semilla da el mismo turno.
   3. El enclavamiento:
      - no se despacha un tren que no está listo;
      - despachar arma la ruta: la aguja pasa a Desvío y la señal queda en Alto;
      - la aguja no se mueve con un tren encima;
      - después del tren, la aguja vuelve sola a Recto y la señal a Vía libre;
      - un tren en una señal en Alto espera y se atrasa, sin falta;
      - un tren en servicio que entra al patio es una ruta equivocada, vuelve a quedar listo, y a la tercera llega el relevo.
   4. La pausa detiene el reloj y «Sin prisa» lo estira.
   5. Lo que ve el panel: las señales con su forma, el texto de cada tren, las marcas de las pestañas y el de reserva escondido
      hasta que se necesita. El panel de Gemini pinta el texto del tren y la marca de la pestaña.
   6. El anfitrión del juego (oficios.js) con un panel de mentiras: el turno entero suma los créditos y el récord; el relevo
      suma el turno y lo ganado, no el récord; dejar el turno no guarda nada.
   7. El guardado: la base trae el registro del Puesto, y un guardado de antes lo recibe en ceros. Las líneas de Rosalba
      existen en el guion de El Metro. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PuestoControl, PUESTO, LINEAS_PUESTO } from '../src/modos/puesto-control.js';
import { PuestoMetro } from '../src/modos/oficios.js';
import { LINEAS_CONTROL, htmlPanelPuestoControl } from '../../comun/ui/puesto-control-metro.js';
import { fijarSinPrisa } from '../src/tiempo.js';
import * as G from '../src/guardado.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const leer = f => JSON.parse(fs.readFileSync(path.join(RAIZ, f), 'utf8'));
const tasa = (PUESTO.fin - PUESTO.inicio) / PUESTO.real_s;

/* un turno entero: pasos de 0,1 s de verdad, y el jugador de prueba toca el panel cada `cada` segundos (0: nunca) */
const turno = (semilla, cada, antes = null) => {
  const s = new PuestoControl({ semilla }); let t = 0, prox = cada, maxSalto = 0;
  while (!s.terminado) {
    const r0 = s.reloj; s.paso(0.1); t += 0.1; maxSalto = Math.max(maxSalto, s.reloj - r0);
    if (antes) antes(s, t);
    if (cada && t >= prox - 1e-9) { prox = t + cada; s.bot(); }
    assert.ok(t < PUESTO.real_s + 5, 'el turno termina');
  }
  return { s, r: s.resultado, t, maxSalto };
};

/* 1. las líneas */
{
  const s = new PuestoControl({ semilla: 1 });
  assert.deepEqual(Object.keys(s.lineas), LINEAS_CONTROL.map(l => l.id), 'las tres líneas del panel de Gemini');
  for (const L of Object.values(s.lineas)) {
    const D = LINEAS_PUESTO[L.id], T = s.trenes.filter(t => t.linea === L.id);
    assert.deepEqual(L.nodos, LINEAS_CONTROL.find(l => l.id === L.id).estaciones, 'el sinóptico de la ' + L.id);
    assert.equal(T.filter(t => t.papel === 'base').length, D.flota, 'la flota de la ' + L.id);
    assert.equal(T.filter(t => t.papel === 'refuerzo').length, D.refuerzos, 'los refuerzos de la ' + L.id);
    assert.equal(T.filter(t => t.papel === 'reserva').length, 1, 'un tren de reserva en la ' + L.id);
    assert.ok(T.every(t => t.estado === 'patio'), 'a las 4:30 todos esperan en el patio');
    assert.ok(L.ag.posicion === 'desvio' && !L.ag.abierta, 'la aguja abre el día en Desvío y la señal en Alto');
    assert.equal(Math.min(...T.map(t => t.programada)), PUESTO.inicio + D.demora, 'el primer tren de la ' + L.id + ' sale a su hora');
    assert.ok(T.filter(t => t.papel === 'base').every(t => t.programada < PUESTO.pico[0]), 'la flota de base sale antes de la hora pico');
    assert.ok(T.filter(t => t.papel === 'refuerzo').every(t => t.programada >= PUESTO.pico[0]), 'los refuerzos salen en la hora pico');
  }
  assert.ok(s.trenes.every(t => /^[ABT]-\d\d$/.test(t.id)) && new Set(s.trenes.map(t => t.id)).size === s.trenes.length, 'cada tren con su placa');
}

/* 2. un turno entero con el reloj de verdad */
{
  const quieto = turno(1, 0), atentos = [1, 2, 3].map(sem => turno(sem, 2)), lento = turno(1, 8);
  assert.ok(Math.abs(quieto.t - PUESTO.real_s) < 0.5, `el turno dura ${PUESTO.real_s} s de verdad (${quieto.t.toFixed(1)})`);
  assert.ok(quieto.maxSalto <= tasa * 0.1 + 1e-6, 'el reloj nunca salta');
  assert.ok(quieto.r.despachos === 0 && quieto.r.puntualidad === 0 && !quieto.r.cumplio, 'sin despachar, no sale ningún tren');
  for (const { r } of atentos) {
    assert.equal(r.motivo, 'fin');
    assert.ok(r.puntualidad >= PUESTO.objetivo + 5 && r.cumplio, `tocando el panel cada 2 s se pasa la meta (${r.puntualidad} %)`);
    assert.equal(r.faltas, 0, 'sin rutas equivocadas');
    assert.equal(r.refuerzos, 4, 'salen los cuatro refuerzos de la hora pico');
    assert.equal(r.guardados, 4, 'y vuelven los cuatro al patio');
    assert.equal(r.fallasAtendidas, r.fallas, 'las fallas se atienden: el tren con falla entra al patio');
    assert.ok(r.fallas === PUESTO.fallas, 'el turno trae sus dos fallas');
    assert.ok(r.despachos >= 13 + 4 + 1, 'sale la flota, los refuerzos y la reserva');
    assert.ok(r.llegadas > 150, 'los trenes van y vuelven todo el turno');
    assert.ok(r.creditos >= 60 && r.creditos <= 200, `un buen turno paga como el Maquinista o algo más (${r.creditos} ◈)`);
    assert.equal(r.bono, Math.max(0, Math.round(r.puntualidad - 70)), 'el bono es lo que la puntualidad pasa del 70 %');
  }
  assert.ok(lento.r.puntualidad < PUESTO.objetivo && !lento.r.cumplio, `tocando cada 8 s no se llega a la meta (${lento.r.puntualidad} %)`);
  assert.ok(lento.r.puntualidad > 0, 'pero algo sale');
  assert.deepEqual(turno(2, 2).r, atentos[1].r, 'la misma semilla da el mismo turno');
}

/* 3. el enclavamiento */
{
  const s = new PuestoControl({ semilla: 4 }), A = s.lineas.A;
  const correr = (seg, hasta = null) => { for (let t = 0; t < seg; t += 0.1) { s.paso(0.1); if (hasta && hasta()) return true; } return !hasta; };
  const tarde = s.trenes.find(t => t.linea === 'A' && t.papel === 'base' && t.programada > PUESTO.inicio + 30);
  assert.equal(s.accion({ tipo: 'despachar_tren', trenId: tarde.id }), false, 'no se despacha un tren antes de su hora');
  const a1 = s.trenes.find(t => t.id === 'A-01');
  assert.ok(s.listo(a1) && s.accion({ tipo: 'despachar_tren', trenId: 'A-01' }), 'el primer tren de la A sale a las 4:30');
  assert.ok(correr(3, () => a1.estado === 'saliendo' && a1.cruzando > 0), 'el A-01 cruza la aguja');
  assert.equal(s.accion({ tipo: 'cambiar_aguja', agujaId: A.ag.id }), false, 'la aguja no se mueve con un tren encima');
  assert.match(s.mensaje, /no se mueve con un tren encima/);
  assert.ok(correr(5, () => a1.estado === 'linea'), 'el A-01 queda en la línea');
  assert.ok(A.ag.posicion === 'recto' && A.ag.abierta, 'después del tren, la aguja vuelve a Recto y la señal a Vía libre');
  assert.equal(a1.retraso, 0, 'salió a tiempo');
  /* despachar arma la ruta: con la aguja en Recto, pasa a Desvío y la señal queda en Alto */
  assert.ok(correr(30, () => s.listo(s.trenes.find(t => t.id === 'A-02'))), 'el A-02 queda listo a su hora');
  assert.ok(s.accion({ tipo: 'despachar_tren', trenId: 'A-02' }));
  assert.ok(A.ag.posicion === 'desvio' && !A.ag.abierta, 'despachar pone la aguja en Desvío y la señal en Alto');
  assert.ok(correr(5, () => s.trenes.find(t => t.id === 'A-02').estado === 'linea'), 'el A-02 sale');
  /* un tren en una señal en Alto espera y se atrasa, sin falta */
  assert.ok(s.accion({ tipo: 'cambiar_senal', agujaId: A.ag.id }) && !A.ag.abierta, 'la señal en Alto');
  const px = s.proximo(A);
  assert.ok(correr(80, () => px.t.detenido), 'el próximo tren llega a la señal y se detiene');
  const r0 = px.t.retraso; correr(3);
  assert.ok(px.t.detenido && px.t.retraso > r0 && s.faltas === 0, 'espera en la señal y se atrasa, sin falta');
  assert.equal(s.vista().trenes.find(t => t.id === px.t.id).textoEstado, '🔴 Detenido');
  assert.ok(s.avisos().A, 'la pestaña de la A pide atención');
  /* abrirla hacia el patio con un tren en servicio: ruta equivocada */
  assert.ok(s.accion({ tipo: 'cambiar_aguja', agujaId: A.ag.id }) && A.ag.posicion === 'desvio', 'la aguja a Desvío');
  assert.ok(s.accion({ tipo: 'cambiar_senal', agujaId: A.ag.id }) && A.ag.abierta, 'y la señal en Precaución');
  assert.equal(s.vista().agujas.find(a => a.linea === 'A').senal, 'ambar', 'Desvío y abierta: Precaución (ámbar)');
  assert.ok(correr(3, () => s.faltas === 1), 'el tren en servicio entra al patio');
  assert.match(s.mensaje, /Ruta equivocada/);
  assert.ok(!A.ag.abierta, 'la ruta se libera y la señal vuelve a Alto');
  assert.ok(correr(5, () => px.t.estado === 'patio'), 'el tren queda en el patio');
  assert.ok(correr(5, () => s.listo(px.t)), 'y vuelve a quedar listo para despacharlo');
}
/* tres rutas equivocadas: el relevo. Primero una hora de operación normal (el jugador de prueba cada 2 s), y después alguien
   que abre la Línea A hacia el patio cada vez que llega un tren en servicio */
{
  const s = new PuestoControl({ semilla: 7 }), A = s.lineas.A;
  for (let t = 0, prox = 2; s.reloj < PUESTO.pico[0]; t += 0.1) { s.paso(0.1); if (t >= prox) { prox = t + 2; s.bot(); } }
  assert.equal(s.faltas, 0, 'una hora sin rutas equivocadas');
  const correr = (seg, hasta) => { for (let t = 0; t < seg; t += 0.1) { s.paso(0.1); if (hasta()) return true; } return false; };
  for (let k = 1; k <= PUESTO.faltas; k++) {
    assert.ok(correr(40, () => { const p = s.proximo(A); return p && !p.t.aPatio && p.eta < 1 && !s.ocupante(A); }), 'otro tren en servicio llega a la aguja');
    if (A.ag.posicion !== 'desvio') s.accion({ tipo: 'cambiar_aguja', agujaId: A.ag.id });
    if (!A.ag.abierta) s.accion({ tipo: 'cambiar_senal', agujaId: A.ag.id });
    assert.ok(correr(10, () => s.faltas === k), 'ruta equivocada ' + k);
  }
  assert.ok(s.terminado && s.resultado.motivo === 'relevo' && !s.resultado.cumplio && s.resultado.bono === 0, 'a la tercera, el supervisor toma el turno');
  assert.equal(s.accion({ tipo: 'pausar' }), false, 'un turno terminado no recibe órdenes');
}

/* 4. la pausa y «Sin prisa» */
{
  const s = new PuestoControl({ semilla: 5 });
  s.accion({ tipo: 'pausar' }); const r0 = s.reloj; s.paso(2); assert.equal(s.reloj, r0, 'con la pausa, el reloj no corre');
  assert.equal(s.vista().pausado, true);
  s.accion({ tipo: 'pausar' }); s.paso(1); const normal = s.reloj - r0; assert.ok(Math.abs(normal - tasa) < 1e-9, 'sin pausa, un segundo es un minuto');
  s.escalar(2); const r2 = s.reloj; s.paso(1); assert.ok(Math.abs((s.reloj - r2) - normal / 2) < 1e-9, 'con Sin prisa el turno dura el doble');
}

/* 5. lo que ve el panel */
{
  const s = new PuestoControl({ semilla: 6 });
  let v = s.vista();
  assert.equal(v.agujas.length, 3, 'una aguja por línea');
  assert.ok(v.agujas.every(a => a.senal === 'rojo' && a.posicion === 'desvio'), 'a las 4:30, las tres en Desvío y Alto');
  assert.ok(v.trenes.every(t => !/-0[3-9]$/.test(t.id) || t.estado !== 'listo'), 'solo los de la hora están listos');
  assert.ok(!v.trenes.some(t => s.trenes.find(q => q.id === t.id).papel === 'reserva'), 'el de reserva no aparece mientras no se necesita');
  assert.equal(v.trenes.find(t => t.id === 'A-01').estado, 'listo', 'el A-01 está listo para salir');
  assert.match(v.trenes.find(t => t.id === 'A-03').textoEstado, /^🕓 Sale \d\d:\d\d$/, 'los demás dicen a qué hora salen');
  assert.ok(v.avisos.A && v.avisos.B === false, 'la A tiene un tren listo; la B todavía no');
  const html = htmlPanelPuestoControl({ ...v, lineaActiva: 'B', avisos: { A: true, B: true, T: false } });
  assert.ok(/class="pc-tab aviso"[^>]*data-linea="A"/.test(html), 'la pestaña de la A lleva la marca');
  assert.ok(!/class="pc-tab aviso"[^>]*data-linea="B"/.test(html), 'la pestaña abierta no se marca');
  assert.match(html, /aria-label="Línea A · pide atención"/, 'y la marca se dice en voz alta');
  const b3 = v.trenes.find(t => t.linea === 'B' && t.estado !== 'listo');
  assert.ok(html.includes(`data-tren="${b3.id}" disabled>${b3.textoEstado.replace(/&/g, '&amp;')}</button>`), 'el botón del tren dice lo que hace el tren');
  /* con el turno andando: la reserva aparece cuando hay falla, y la señal abierta en Recto es Vía libre */
  const { s: s2 } = turno(6, 2, (q, t) => { if (!v.falla && q.fallasTotal > 0) v = { falla: q.vista(), res: q.trenes.find(x => x.papel === 'reserva' && x.programada !== Infinity) }; });
  assert.ok(v.falla && v.res, 'hubo falla y salió el de reserva de esa línea');
  assert.equal(v.falla.trenes.find(t => t.id === v.res.id)?.estado, 'listo', 'con la falla, el de reserva aparece listo para salir');
  assert.ok(s2.resultado.fallasAtendidas === s2.resultado.fallas);
}

/* 6. el anfitrión del juego, con un panel de mentiras */
{
  const sonidos = [], base = () => JSON.parse(JSON.stringify(G.BASE || G.cargar({ getItem: () => null, setItem: () => {} })));
  const nuevo = () => {
    const guardado = base(); guardado.creditos = 100;
    const pm = new PuestoMetro({ hud: {}, sonido: { tocar: n => sonidos.push(n) }, guardado, alGuardar: () => { pm.guardadas = (pm.guardadas || 0) + 1; }, doc: null });
    pm.panel = { abrir: o => { pm._abierto = o; }, pedir: () => {}, cuadro: () => {}, cerrar: () => { pm._abierto = null; }, pintadas: 0 };
    return pm;
  };
  /* un turno entero, tocando cada 2 s */
  const pm = nuevo(); let fin = null; pm.alTerminar = r => { fin = r; };
  assert.ok(pm.iniciar({ semilla: 1 }) && pm.activo && pm._abierto.etiqueta === 'Puesto de Control de El Metro');
  assert.equal(pm.iniciar(), false, 'no se abre dos veces');
  pm.accion({ tipo: 'seleccionar_linea', lineaId: 'T' }); assert.equal(pm._vista().lineaActiva, 'T', 'la pestaña elegida');
  assert.ok(pm._abierto.alTecla({ key: '2', code: 'Digit2' }) && pm.linea === 'B', 'con el 2, la pestaña de la B');
  for (let t = 0, prox = 2; pm.activo; t += 0.1) { pm.cuadro(0.1); if (t >= prox) { prox = t + 2; pm.puesto?.bot(); } }
  assert.ok(fin && fin.motivo === 'fin' && fin.cumplio && fin.record, 'el turno entero cuenta y es récord');
  assert.equal(pm.guardado.creditos, 100 + fin.creditos, 'los créditos van al monedero de El Metro');
  assert.deepEqual(pm.registro, { turnos: 1, mejor: fin.puntualidad, cumplidos: 1, despachos: fin.despachos, faltas: 0 }, 'el registro del Puesto');
  assert.ok(sonidos.includes('coin') && sonidos.includes('warn'), 'suenan los créditos y las fallas');
  assert.ok(pm.guardadas >= 1 && pm._abierto === null, 'se guarda y el panel se cierra');
  /* dejar el turno: ✕ dos veces, y no se guarda nada */
  const pm2 = nuevo(); let fin2 = null; pm2.alTerminar = r => { fin2 = r; };
  pm2.iniciar({ semilla: 2 }); for (let i = 0; i < 300; i++) pm2.cuadro(0.1);
  pm2.accion({ tipo: 'cerrar' }); assert.ok(pm2.activo && pm2._vista().mensajeRosalba.includes('otra vez'), 'la primera ✕ pide confirmar');
  for (let i = 0; i < 35; i++) pm2.cuadro(0.1);
  assert.ok(pm2.activo && !pm2._vista().mensajeRosalba.includes('otra vez'), 'la confirmación se vence a los 3 s');
  pm2.accion({ tipo: 'cerrar' }); pm2.accion({ tipo: 'cerrar' });
  assert.ok(!pm2.activo && fin2.motivo === 'salir', 'con dos ✕ se deja el turno');
  assert.ok(pm2.guardado.creditos === 100 && pm2.registro.turnos === 0, 'dejar el turno no suma créditos ni turno');
  /* el relevo: cuenta el turno y lo ganado, no el récord */
  const pm3 = nuevo(); let fin3 = null; pm3.alTerminar = r => { fin3 = r; };
  pm3.iniciar({ semilla: 3 }); for (let t = 0, prox = 2; t < 60; t += 0.1) { pm3.cuadro(0.1); if (t >= prox) { prox = t + 2; pm3.puesto.bot(); } }
  const credAntes = pm3.puesto.creditos; assert.ok(credAntes > 0, 'algo ganado');
  pm3.terminar('relevo');
  assert.ok(fin3.motivo === 'relevo' && !fin3.record && pm3.registro.mejor === 0 && pm3.registro.turnos === 1, 'el relevo no es récord');
  assert.equal(pm3.guardado.creditos, 100 + fin3.creditos, 'lo ganado se conserva');
  /* «Sin prisa» a mitad del turno */
  const pm4 = nuevo(); pm4.iniciar({ semilla: 4 }); const v0 = pm4.puesto.reloj; pm4.cuadro(0.2); const n = pm4.puesto.reloj - v0;
  fijarSinPrisa(true); const v1 = pm4.puesto.reloj; pm4.cuadro(0.2); assert.ok(Math.abs((pm4.puesto.reloj - v1) - n / 2) < 1e-9, 'Sin prisa estira el turno en curso');
  fijarSinPrisa(false); pm4.terminar('salir');
}

/* 7. el guardado y las líneas de Rosalba */
{
  const mem = new Map(), alm = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  G.ranura('metro');
  const g0 = G.cargar(alm);
  assert.deepEqual(g0.edicionProg.modos.puesto, { turnos: 0, mejor: 0, cumplidos: 0, despachos: 0, faltas: 0 }, 'la base trae el registro del Puesto');
  const viejo = JSON.parse(JSON.stringify(g0)); delete viejo.edicionProg.modos.puesto; viejo.edicionProg.modos.maquinista.mejor = 81;
  alm.setItem('runcity.v1.metro', JSON.stringify(viejo));
  const g1 = G.cargar(alm);
  assert.equal(g1.edicionProg.modos.maquinista.mejor, 81, 'lo de antes se conserva');
  assert.equal(g1.edicionProg.modos.puesto.turnos, 0, 'un guardado de antes recibe el Puesto en ceros');
  g1.edicionProg.modos.puesto = { turnos: 4, mejor: 96.2, cumplidos: 3, despachos: 77, faltas: 2 };
  G.guardar(g1, alm);
  assert.deepEqual(G.cargar(alm).edicionProg.modos.puesto, { turnos: 4, mejor: 96.2, cumplidos: 3, despachos: 77, faltas: 2 }, 'el récord del Puesto sobrevive a guardar y cargar');
  G.ranura('');
  const guion = new Map(leer('contenido/metro/guion.json').map(l => [l.id, l]));
  for (const id of ['metro_pc_01', 'metro_pc_02', 'metro_pc_03', 'metro_pc_04']) assert.equal(guion.get(id)?.personaje, 'Rosalba', 'Rosalba dice ' + id);
}

console.log(`✓ Puesto de Control: 3 líneas, un turno de ${PUESTO.real_s} s sin saltos, la meta del ${PUESTO.objetivo} %, el enclavamiento, el relevo, el panel, el anfitrión y el guardado`);
