#!/usr/bin/env node
/* Run City · Fase 5 (R5 y R6 de docs/PLAN-RUN-CITY.md): pruebas honestas de las ediciones derivadas
   EnCicla (ediciones/encicla/) y El Metro (ediciones/metro/) sobre el mundo único 3D del Valle de Aburrá:
   1. Las ediciones 3D (ediciones/<id>/index.html) son el original con su puente al valle, sin nada de Run City a la vista.
   2. Contenido JSON completo: 11 encargos/oficios en EnCicla (E-01..E-11), 8 capítulos en El Metro (T-01..T-08),
      cero nombres de IA y 100 % de dialogos_ids existentes en su guion.json.
   3. Moneda única estricta (Hojas en EnCicla, Créditos en El Metro), aislamiento de guardado, activación con
      diálogos reales de Gómez/Rosalba, premio exacto al completar y cero repetición tras recargar. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { EDICIONES, detectarEdicion, EdicionDerivada, etiquetaZona } from '../src/edicion.js';
import * as G from '../src/guardado.js';
import { iniciarVoz } from '../src/voz.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const leer = rel => JSON.parse(fs.readFileSync(path.join(RAIZ, rel), 'utf8'));
const PROHIBIDOS_IA = [/\bclaude\b/i, /\bgemini\b/i, /\bcodex\b/i, /\bantigravity\b/i, /\bopenai\b/i, /\banthropic\b/i, /\bchatgpt\b/i];

/* 1. Portales y detección */
assert.equal(detectarEdicion('?mundo=valle', null), null, 'Run City normal no activa edición derivada');
assert.equal(detectarEdicion('?edicion=encicla', null)?.id, 'encicla');
assert.equal(detectarEdicion('?edicion=metro', null)?.id, 'metro');

/* (9‑dic, § 3.8 del pedido del autor del 7‑dic) la edición 3D ya no es un portal a Run City: es el juego original entero
   (herramientas/traer-originales.mjs) con su puente al valle 3D; el puente no lleva nada de Run City que vea el jugador */
for (const id of ['encicla', 'metro']) {
  const html = fs.readFileSync(path.join(RAIZ, 'ediciones', id, 'index.html'), 'utf8');
  assert.ok(html.includes(`<script type="module" src="../puente/${id}.js"></script>`), `ediciones/${id}/index.html carga su puente al valle`);
  assert.ok(/<title>[^<]*3D<\/title>/.test(html), `la edición ${id} se llama «… 3D»`);
  const puente = fs.readFileSync(path.join(RAIZ, 'ediciones', 'puente', id + '.js'), 'utf8') + fs.readFileSync(path.join(RAIZ, 'ediciones', 'puente', 'valle3d.js'), 'utf8');
  for (const rx of PROHIBIDOS_IA) assert.ok(!rx.test(puente), `Nombre de IA en el puente de ${id}: ${rx}`);
  for (const rx of [/Las Bicis/, /EMSAY/, /\bOrbe\b/, /Run City/]) assert.ok(!rx.test(puente.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '')), `el puente de ${id} no muestra nada de Run City: ${rx}`);
}

/* 2. Integridad de contenido JSON y lógica de cada edición derivada */
const pruebas = [
  { id: 'encicla', moneda: 'hojas', nMisiones: 11, guia: 'Gómez', fId: 'identidad-y-hud-encicla.json', fMis: 'misiones-encicla.json' },
  { id: 'metro', moneda: 'creditos', nMisiones: 8, guia: 'Rosalba', fId: 'identidad-y-hud-metro.json', fMis: 'misiones-metro.json' }
];

for (const t of pruebas) {
  const identidad = leer(`contenido/${t.id}/${t.fId}`);
  const misionesDoc = leer(`contenido/${t.id}/${t.fMis}`);
  const guion = leer(`contenido/${t.id}/guion.json`);
  const txt = JSON.stringify({ identidad, misionesDoc, guion });
  for (const rx of PROHIBIDOS_IA) assert.ok(!rx.test(txt), `Nombre de IA en contenido/${t.id}: ${rx}`);

  assert.equal(identidad.moneda_unica, t.moneda, `${t.id} declara moneda única ${t.moneda}`);
  assert.equal(misionesDoc.moneda_unica, t.moneda, `misiones de ${t.id} usan solo ${t.moneda}`);
  assert.equal(misionesDoc.misiones.length, t.nMisiones, `${t.id} trae ${t.nMisiones} misiones`);

  const idsGuion = new Set(guion.map(l => l.id));
  for (const m of misionesDoc.misiones) {
    assert.ok(m.recompensas && Object.keys(m.recompensas).length === 1 && t.moneda in m.recompensas, `${m.id} premia solo ${t.moneda}`);
    for (const dId of m.dialogos_ids || []) assert.ok(idsGuion.has(dId), `falta diálogo ${dId} en contenido/${t.id}/guion.json`);
  }

  /* 3. Progresión y moneda única en EdicionDerivada */
  const guardado = G.cargar({ getItem: () => null, setItem: () => {} });
  const dialogos = [], avisos = [], metas = [];
  const hud = { hablar: ls => dialogos.push(...ls), avisar: a => avisos.push(a), mision: m => metas.push(m) };
  const ed = new EdicionDerivada({ datos: { cfg: EDICIONES[t.id], identidad, misiones: misionesDoc.misiones, guion }, guardado, hud, doc: null });

  ed.alEntrar();
  assert.ok(dialogos.length >= 2, `${t.id} reproduce bienvenida de ${t.guia}`);
  assert.ok(dialogos[0].personaje.includes(t.guia), `primer diálogo de ${t.id} lo dice ${t.guia}`);
  assert.equal(ed.estado().moneda, t.moneda);

  const primera = misionesDoc.misiones[0];
  const premio1 = primera.recompensas[t.moneda];
  const otraMoneda = t.moneda === 'hojas' ? 'creditos' : 'hojas';
  assert.equal(ed.completar(primera.id), true);
  assert.equal(guardado[t.moneda], premio1, `${t.id} suma ${premio1} ${t.moneda}`);
  assert.equal(guardado[otraMoneda], 0, `${t.id} nunca suma la otra moneda`);
  assert.equal(guardado.paginas, 0, `${t.id} nunca suma Páginas de Run City`);
  assert.equal(ed.completar(primera.id), false, 'una misión completada no se premia dos veces');
  assert.equal(ed.estado().activa, misionesDoc.misiones[1].id, 'avanza automáticamente a la siguiente misión');

  /* Persistencia al recargar */
  const dialogos2 = [];
  const ed2 = new EdicionDerivada({ datos: { cfg: EDICIONES[t.id], identidad, misiones: misionesDoc.misiones, guion }, guardado, hud: { hablar: ls => dialogos2.push(...ls), avisar: () => {}, mision: () => {} }, doc: null });
  ed2.alEntrar();
  assert.equal(dialogos2.length, 0, 'la bienvenida no se repite tras recargar');
  assert.equal(ed2.estado().hechas, 1);
  assert.equal(ed2.estado().saldo, premio1);
}

/* 4. Progresión real en el mundo 3D (sin completar a mano): rodar en bici en EnCicla y viajar en la red en El Metro */
{
  const gEnc = G.cargar({ getItem: () => null, setItem: () => {} });
  let fiestas = 0;
  const edEnc = new EdicionDerivada({
    datos: { cfg: EDICIONES.encicla, identidad: leer('contenido/encicla/identidad-y-hud-encicla.json'), misiones: leer('contenido/encicla/misiones-encicla.json').misiones, guion: leer('contenido/encicla/guion.json') },
    guardado: gEnc, hud: { hablar: () => {}, avisar: () => {}, mision: () => {} }, alCompletar: () => { fiestas++; }, doc: null
  });
  /* Caminar a pie no suma distancia ciclista */
  edEnc.cuadro({ dt: 20, vehiculo: 'foot', velocidad: 5, enCiclovia: false, barrio: 'centro' });
  assert.equal(edEnc.estado().stats.bici_m, 0, 'caminar no cuenta como rodada ciclista');
  assert.equal(edEnc.estado().hechas, 0);
  /* Rodar 130 m en bicicleta cumple automáticamente E-01 (+45 Hojas) */
  const cumplioE01 = edEnc.cuadro({ dt: 13, vehiculo: 'bike', velocidad: 10, enCiclovia: true, barrio: 'centro' });
  assert.equal(cumplioE01, true, 'rodar ≥ 120 m en bici completa E-01 automáticamente');
  assert.equal(edEnc.estado().hechas, 1);
  assert.equal(edEnc.estado().activa, 'E-02');
  assert.equal(gEnc.hojas, 45);
  assert.equal(fiestas, 1);
}
{
  const gMet = G.cargar({ getItem: () => null, setItem: () => {} });
  let fiestas = 0;
  const edMet = new EdicionDerivada({
    datos: { cfg: EDICIONES.metro, identidad: leer('contenido/metro/identidad-y-hud-metro.json'), misiones: leer('contenido/metro/misiones-metro.json').misiones, guion: leer('contenido/metro/guion.json') },
    guardado: gMet, hud: { hablar: () => {}, avisar: () => {}, mision: () => {} }, alCompletar: () => { fiestas++; }, doc: null
  });
  edMet.cuadro({ dt: 1, vehiculo: 'foot', velocidad: 0, estacion: 'San Antonio' });
  assert.equal(edMet.estado().stats.estaciones, 1);
  /* Completar un viaje real en Metro cumple T-01 (+220 Créditos) y al llegar a la 2.ª estación cumple T-02 (+260 Créditos) */
  assert.equal(edMet.registrarViaje({ nombre: 'Parque Berrío', linea: 'A' }), true, 'primer viaje en la red cumple T-01');
  assert.equal(edMet.estado().hechas, 1);
  assert.equal(gMet.creditos, 220);
  assert.equal(edMet.cuadro({ dt: 1, vehiculo: 'foot', velocidad: 0, estacion: 'Parque Berrío' }), true, 'visitar 2 estaciones cumple T-02');
  assert.equal(edMet.estado().hechas, 2);
  assert.equal(gMet.creditos, 480);
  assert.equal(fiestas, 2);
}

/* 5. Empaquetado APK independiente (EnCicla.apk / ElMetro.apk) sin alterar RunCity.apk */
const gradle = fs.readFileSync(path.join(RAIZ, 'herramientas/android/android/app/build.gradle'), 'utf8');
assert.ok(gradle.includes("project.findProperty('runCityAppId') ?: 'com.runcity.orbe'"), 'build.gradle conserva com.runcity.orbe por defecto');
assert.ok(gradle.includes("project.findProperty('runCityAppName') ?: '@string/app_name'"), 'build.gradle conserva @string/app_name por defecto');
const manifest = fs.readFileSync(path.join(RAIZ, 'herramientas/android/android/app/src/main/AndroidManifest.xml'), 'utf8');
assert.ok(manifest.includes('android:label="${appLabel}"'), 'AndroidManifest usa marcador ${appLabel}');
const shEd = fs.readFileSync(path.join(RAIZ, 'herramientas/android/construir-edicion.sh'), 'utf8');
assert.ok(shEd.includes('com.runcity.encicla') && shEd.includes('com.runcity.elmetro'), 'construir-edicion.sh separa applicationId de EnCicla y El Metro');
assert.ok(shEd.includes('salida="$PWD/$salida"'), 'construir-edicion.sh resuelve una salida relativa desde donde se llamó (apks-derivados.yml busca los APK en la raíz)');
const wfApk = fs.readFileSync(path.join(RAIZ, '.github/workflows/apks-derivados.yml'), 'utf8');
assert.ok(wfApk.includes('EnCicla.apk') && wfApk.includes('ElMetro.apk'), 'workflow apks-derivados.yml arma EnCicla.apk y ElMetro.apk');

/* 6. Pulido visual y accesibilidad F7 (nombres legibles de zonas sin slugs con guion y botón A-9 «🔊 Leer» solo si hay voz) */
for (const t of pruebas) {
  const misionesDoc = leer(`contenido/${t.id}/${t.fMis}`);
  for (const m of misionesDoc.misiones) {
    for (const z of m.zonas || []) {
      const et = etiquetaZona(z);
      assert.ok(et && !/[a-z]-[a-z]/.test(et), `${t.id}/${m.id}: zona «${z}» no debe quedar con guion técnico («${et}»)`);
    }
  }
  const g = G.cargar({ getItem: () => null, setItem: () => {} });
  let ultimoHtml = '';
  const hudMock = {
    abrirPanel: (_titulo, html) => { ultimoHtml = html; return { querySelectorAll: () => [] }; },
    cerrarPanel: () => {}, hablar: () => {}, avisar: () => {}, mision: () => {}
  };
  const ed = new EdicionDerivada({
    datos: { cfg: EDICIONES[t.id], identidad: leer(`contenido/${t.id}/${t.fId}`), misiones: misionesDoc.misiones, guion: leer(`contenido/${t.id}/guion.json`) },
    guardado: g, hud: hudMock, doc: null
  });
  ed.abrirDiario();
  assert.ok(!ultimoHtml.includes('eje-civico') && !ultimoHtml.includes('atanasio-girardot') && !ultimoHtml.includes('parques-del-rio'), `${t.id}: el diario no muestra slugs técnicos`);
  assert.ok(ultimoHtml.includes('Eje Cívico'), `${t.id}: el diario muestra nombres en español de Colombia`);
  assert.ok(!ultimoHtml.includes('data-ed-leer='), `${t.id}: sin voz disponible, el botón 🔊 Leer no aparece (A-9)`);
}
/* Con una voz en español simulada, el diario ofrece el botón b48 «🔊 Leer» (A-9) */
const prevSynth = globalThis.speechSynthesis, prevUtt = globalThis.SpeechSynthesisUtterance;
try {
  globalThis.speechSynthesis = { getVoices: () => [{ lang: 'es-CO', name: 'Colombia' }], speak() {}, cancel() {} };
  globalThis.SpeechSynthesisUtterance = function U(t) { this.text = t; };
  iniciarVoz();
  let htmlConVoz = '';
  const edVoz = new EdicionDerivada({
    datos: { cfg: EDICIONES.encicla, identidad: leer('contenido/encicla/identidad-y-hud-encicla.json'), misiones: leer('contenido/encicla/misiones-encicla.json').misiones, guion: leer('contenido/encicla/guion.json') },
    guardado: G.cargar({ getItem: () => null, setItem: () => {} }),
    hud: { abrirPanel: (_t, h) => { htmlConVoz = h; return { querySelectorAll: () => [] }; } },
    doc: null
  });
  edVoz.abrirDiario();
  assert.ok(htmlConVoz.includes('data-ed-leer="E-01"') && htmlConVoz.includes('🔊 Leer'), 'con voz en español, el diario incluye el botón 🔊 Leer (A-9)');
} finally {
  if (prevSynth === undefined) delete globalThis.speechSynthesis; else globalThis.speechSynthesis = prevSynth;
  if (prevUtt === undefined) delete globalThis.SpeechSynthesisUtterance; else globalThis.SpeechSynthesisUtterance = prevUtt;
  iniciarVoz();
}

console.log('✓ Fase 5 (Ediciones derivadas EnCicla y El Metro): 11 oficios EnCicla (Hojas · Gómez), 8 capítulos El Metro (Créditos · Rosalba), zonas legibles, A-9 voz y APKs independientes listos');

