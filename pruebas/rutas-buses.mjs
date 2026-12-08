/* Prueba honesta y determinista de las rutas reales de buses (contenido/metro/rutas-buses.json)
   y del simulador puro de conducción de buses de El Metro 3D (juego/src/modos/rutas-buses.js).
   Sin teletransportes: un conductor de prueba maneja por pasos de 0,1 s con la palanca real,
   respeta semáforos y límites de velocidad, frena en cada bahía y opera las puertas. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ConducirBus,
  acelBusDe,
  notaParadaBus,
  tiempoReferenciaBus,
  muestrearRuta,
  PUERTAS_BUS_S,
  BAHIA_M,
  CICLO_SEMAFORO
} from '../juego/src/modos/rutas-buses.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROHIBIDOS_IA = /\b(claude|codex|chatgpt|openai|gemini|antigravity|anthropic)\b/i;

/* 1. Verificar que rutas-buses.json esté al día con herramientas/rutas-buses.mjs --comprobar */
console.log('1. Comprobando reproducibilidad y datos de contenido/metro/rutas-buses.json…');
execFileSync('node', [path.join(RAIZ, 'herramientas/rutas-buses.mjs'), '--comprobar'], { stdio: 'inherit' });
const datos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/metro/rutas-buses.json'), 'utf8'));
assert.ok(!PROHIBIDOS_IA.test(JSON.stringify(datos)), 'nombre de IA prohibido en rutas-buses.json');
assert.equal(datos.rutas.length, 5, 'deben existir las 5 rutas reales de buses');

let corredores = 0, alimentadores = 0;
for (const r of datos.rutas) {
  if (r.tipo === 'corredor') corredores++;
  if (r.tipo === 'alimentador') alimentadores++;
  assert.equal(r.paradas.length, 5, `${r.id} debe tener 5 paradas`);
  assert.ok(r.metros >= 3000 && r.metros <= 12000, `${r.id} fuera de rango urbano (${r.metros} m)`);
  assert.ok(r.paradas.some(p => p.transbordo), `${r.id} debe enlazar al menos una estación del Metro`);
  let mPrev = -1;
  for (const pt of r.puntos) {
    assert.equal(pt.length, 4, 'cada punto debe ser [x, z, y, metros]');
    assert.ok(pt[2] != null && Number.isFinite(pt[2]), `altura faltante en ${r.id}`);
    assert.ok(pt[3] >= mPrev, `metros no monótonos en ${r.id}`);
    mPrev = pt[3];
  }
  for (let i = 0; i < r.paradas.length; i++) {
    const p = r.paradas[i];
    assert.ok(Number.isFinite(p.rumbo_rad), `rumbo inválido en ${r.id}/${p.id}`);
    if (i > 0) assert.ok(p.metros > r.paradas[i - 1].metros + 250, `tramo demasiado corto en ${r.id}/${p.id}`);
  }
  const pIni = muestrearRuta(r.puntos, 0);
  const pMed = muestrearRuta(r.puntos, r.metros * 0.5);
  const pFin = muestrearRuta(r.puntos, r.metros);
  assert.ok(Number.isFinite(pIni.x) && Number.isFinite(pMed.y) && Number.isFinite(pFin.rumbo), 'muestrearRuta debe devolver números finitos');
}
assert.equal(corredores, 2, 'deben existir 2 corredores troncales');
assert.equal(alimentadores, 3, 'deben existir 3 rutas alimentadoras');
console.log(`   ✓ 5 rutas reales verificadas (${corredores} corredores, ${alimentadores} alimentadores, 0 puntos sin altura)`);

/* 2. Física de loma, retención (hill-hold) y Sin prisa */
console.log('2. Comprobando física de pendientes, retención en loma y Sin prisa…');
assert.ok(acelBusDe(2, 5, 0.08) < acelBusDe(2, 5, 0), 'subir una loma debe exigir más tracción que rodar plano');
assert.ok(acelBusDe(2, 5, -0.08) > acelBusDe(2, 5, 0), 'bajar una loma debe empujar el bus por gravedad');
assert.equal(acelBusDe(0, 0, 0.1), 0, 'el bus detenido en loma no debe rodarse hacia atrás');
assert.equal(notaParadaBus(0.5)[0], 100);
assert.equal(notaParadaBus(BAHIA_M + 2)[0], 0);
const tNormal = tiempoReferenciaBus(1200, 40 / 3.6, { semaforos: 1, factorPlazo: 1 });
const tSinPrisa = tiempoReferenciaBus(1200, 40 / 3.6, { semaforos: 1, factorPlazo: 2 });
assert.ok(Math.abs(tSinPrisa - tNormal * 2) < 0.01, 'Sin prisa debe duplicar el tiempo de referencia');
console.log('   ✓ Física de pendientes, retención y Sin prisa verificadas');

/** Conductor de prueba honesto: solo usa mover(+1/-1) paso a paso, sin teletransportes. */
function conducirHonesto(ruta, { probarPausaYEnclavamiento = false } = {}) {
  const sim = new ConducirBus({ semilla: 42 });
  assert.equal(sim.iniciar(ruta, { factorPlazo: 1, conSemaforos: true }), true);
  let pausaProbada = false;
  let enclavamientoProbado = false;
  /* (8‑dic) el semáforo por el que ya decidió parar: no suelta el freno hasta el verde (con el relieve nuevo, en una bajada del
     14 %, frenaba por el amarillo y a 9 m cambiaba de idea, aceleraba y cruzaba en rojo: la zona de dilema la creaba él) */
  let frenandoPor = null;
  const moverHacia = (objetivo) => {
    const paso = Math.sign(objetivo - sim.muesca);
    if (paso !== 0) sim.mover(paso);
  };

  for (let i = 0; i < 18000 && sim.activo; i++) {
    const v = sim.vista();

    if (v.puertas === 'abiertas') {
      if (probarPausaYEnclavamiento && !enclavamientoProbado) {
        const aceptado = sim.mover(1);
        assert.equal(aceptado, false, 'con puertas abiertas el enclavamiento debe bloquear la aceleración');
        assert.equal(sim.v, 0, 'el bus no debe moverse con puertas abiertas');
        enclavamientoProbado = true;
      }
      if (v.tPuertas >= PUERTAS_BUS_S) {
        assert.equal(sim.accion(), true, 'debe permitir cerrar puertas al terminar el abordaje');
      }
      sim.paso(0.1);
      continue;
    }

    if (probarPausaYEnclavamiento && !pausaProbada && sim.tiempo_s > 15 && sim.v > 2) {
      const tAntes = sim.tiempo_s;
      const rAntes = sim.recorrido;
      sim.fijarPausa(true);
      for (let k = 0; k < 40; k++) sim.paso(0.1);
      assert.equal(sim.tiempo_s, tAntes, 'la pausa real debe congelar el reloj');
      assert.equal(sim.recorrido, rAntes, 'la pausa real debe congelar el bus');
      sim.fijarPausa(false);
      pausaProbada = true;
    }

    if (v.enBahia && sim.faltaParada_m <= 1.8) {
      assert.equal(sim.accion(), true, 'debe abrir puertas al detenerse en bahía');
      sim.paso(0.1);
      continue;
    }

    const vms = sim.v;
    const vmax = sim.vmax * 0.94;
    const dParada = sim.faltaParada_m;
    const pend = (v.pendiente_pct || 0) / 100;
    const sem = v.proximoSemaforo;
    /* con el verde por acabarse, para solo si no alcanza a cruzar antes del rojo (el verde que queda, de redondeo hacia arriba, más el
       amarillo, con un segundo de margen): pasar en amarillo es legal, y frenar tarde en una bajada no alcanza */
    const pasaAntes = sem && sem.luz === 'verde' && sem.distancia_m / Math.max(vms, 0.5) < sem.cambiaEn_s - 1 + CICLO_SEMAFORO.amarillo - 1;
    const semPorCambiar = sem && sem.luz === 'verde' && sem.cambiaEn_s <= 2 && sem.distancia_m > 22 && sem.distancia_m <= 80 && !pasaAntes;
    const sigueFrenando = sem && frenandoPor === sem.id && sem.luz !== 'verde';
    const debePararSem = sem && (sem.luz === 'rojo' || (sem.luz === 'amarillo' && (sem.distancia_m > 10 || sigueFrenando)) || semPorCambiar) && sem.distancia_m <= 100;
    frenandoPor = debePararSem ? sem.id : sem && sem.luz === 'verde' ? null : frenandoPor;
    const dObjetivo = debePararSem ? Math.min(dParada, Math.max(0, sem.distancia_m - 4)) : dParada;
    const decelRef = Math.max(0.85, 1.35 + 9.81 * pend);
    const dFreno = (vms * vms) / (2 * decelRef);

    if (debePararSem && sem.distancia_m <= 12 && vms < 1.2) {
      moverHacia(-4);
    } else if (debePararSem && sem.distancia_m <= dFreno + 8) {
      moverHacia(pend < -0.02 ? -4 : -3);
    } else if (!debePararSem && dParada <= 1.2 && vms <= 1.4) {
      moverHacia(-3);
    } else if (dObjetivo <= dFreno + 3) {
      if (vms > 2.2) moverHacia(pend < -0.02 ? -3 : -2);
      else if (dObjetivo > 1.2 && vms < 1.1) moverHacia(1);
      else moverHacia(-2);
    } else if (vms > vmax) {
      moverHacia(pend < -0.03 ? -2 : -1);
    } else if (vms < vmax - 1.2) {
      moverHacia(3);
    } else {
      moverHacia(0);
    }

    sim.paso(0.1);
  }

  assert.equal(sim.terminado, true, `el conductor honesto debe terminar la ruta ${ruta.id}`);
  if (probarPausaYEnclavamiento) {
    assert.equal(pausaProbada, true, 'debió probarse la pausa real');
    assert.equal(enclavamientoProbado, true, 'debió probarse el enclavamiento de puertas');
  }
  return sim.resumen();
}

/* 3. Probar Corredor Troncal 2 y Alimentador El Poblado (lomas) */
console.log('3. Simulando conductor honesto en Corredor Troncal 2 (C2) y Alimentador El Poblado (A1)…');
const rutaC2 = datos.rutas.find(r => r.id === 'corredor_2');
const rutaA1 = datos.rutas.find(r => r.id === 'alimentador_poblado');

const resC2 = conducirHonesto(rutaC2, { probarPausaYEnclavamiento: true });
assert.equal(resC2.servidas, 4, 'C2 debe servir los 4 paraderos destino');
assert.equal(resC2.infracciones, 0, 'el conductor honesto no debe pasarse semáforos en rojo');
assert.ok(resC2.precision >= 80, `precisión baja en C2: ${resC2.precision}`);
assert.ok(resC2.comodidad >= 85, `comodidad baja en C2: ${resC2.comodidad}`);
assert.ok(resC2.total >= 80, `nota total baja en C2: ${resC2.total}`);
assert.ok(resC2.creditos > 0, 'C2 debe otorgar Créditos');
console.log(`   ✓ C2 completada: precisión ${resC2.precision}%, puntualidad ${resC2.puntualidad}%, comodidad ${resC2.comodidad}%, nota ${resC2.total}, +${resC2.creditos} créditos (${resC2.pasajeros} viajeros)`);

const resA1 = conducirHonesto(rutaA1);
assert.equal(resA1.servidas, 4, 'A1 debe servir los 4 paraderos destino en loma');
assert.equal(resA1.infracciones, 0, 'A1 sin infracciones');
assert.ok(resA1.precision >= 80, `precisión baja en A1: ${resA1.precision}`);
assert.ok(resA1.comodidad >= 85, `comodidad baja en A1: ${resA1.comodidad}`);
assert.ok(resA1.creditos > 0, 'A1 debe otorgar Créditos');
console.log(`   ✓ A1 en lomas completada: precisión ${resA1.precision}%, puntualidad ${resA1.puntualidad}%, comodidad ${resA1.comodidad}%, nota ${resA1.total}, +${resA1.creditos} créditos (${resA1.pasajeros} viajeros)`);

/* 4. Contraste honesto: conductor imprudente (exceso, emergencia, pasarse paradero) */
console.log('4. Comprobando penalización a conducción imprudente (exceso, emergencia, paradero pasado)…');
const imprudente = new ConducirBus({ semilla: 42 });
imprudente.iniciar(rutaC2, { conSemaforos: true });
/* Acelerar a fondo sin frenar: debe disparar limitador, pasarse el primer paradero y perder comodidad */
for (let m = 0; m < 4; m++) imprudente.mover(1);
let frenoEmergenciaProbado = false;
for (let i = 0; i < 4000 && imprudente.activo; i++) {
  if (!frenoEmergenciaProbado && imprudente.v > 8) {
    imprudente.emergencia();
    frenoEmergenciaProbado = true;
  } else if (imprudente.muesca < 4) {
    imprudente.mover(1);
  }
  imprudente.paso(0.1);
}
const resImp = imprudente.resumen();
assert.equal(imprudente.terminado, true, 'el recorrido imprudente debe cerrarse al pasarse todos los paraderos');
assert.equal(resImp.servidas, 0, 'pasarse sin parar debe dejar los paraderos sin servicio');
assert.ok(resImp.comodidad < resC2.comodidad - 20, 'la conducción brusca debe penalizar la comodidad');
assert.ok(resImp.total < resC2.total - 40, 'la conducción imprudente debe sacar nota mucho menor');
console.log(`   ✓ Conductor imprudente penalizado: servidas ${resImp.servidas}/4, comodidad ${resImp.comodidad}%, infracciones ${resImp.infracciones}, nota ${resImp.total}`);

console.log('OK · Rutas reales de buses (contenido/metro/rutas-buses.json) y simulador ConducirBus en verde.');
