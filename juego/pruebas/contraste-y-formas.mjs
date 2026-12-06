#!/usr/bin/env node
/* Run City · la accesibilidad de la F7 que se mide sin navegador (A‑3, A‑4 y A‑6; Claude B, 6‑dic‑2026).
   A‑3 · el contraste:
         - la fórmula de WCAG da los valores conocidos (21 : 1 el negro con el blanco; #777 sobre blanco se queda en 4,48);
         - los tres temas y las dos marcas dan botones de 4,5 : 1 o más, y el primario se lee también como letra sobre el papel;
         - en el HUD translúcido cada letra lleva su halo (tinta alrededor de la letra clara, papel alrededor de la oscura), y se
           mide contra él con la opacidad del grupo sobre el peor fondo, negro o blanco;
         - las monedas apagadas ya no se apagan enteras: solo su ícono, y su borde va punteado;
         - el rojo del tema se lee sobre el papel.
   A‑4 · lo que se distingue sin color:
         - los semáforos encienden la fase de los carros (una sola regla, con el desfase normalizado), con una forma por fase y en el
           orden de siempre, y cada luz se separa de la apagada;
         - la ruta del radar y del mapa lleva flechas, el destino del radar es el alfiler del mapa, y las líneas del transporte
           llevan su letra en una placa legible.
   A‑6 · sin destellos:
         - las luces van hacia su meta con τ = 0,3 s y cambian de meta a lo sumo cada 0,4 s;
         - los faroles no saltan de uno a otro en el borde;
         - los semáforos cambian tres veces por ciclo de 12,4 s;
         - las ventanas cambian de barrio con el paso del cielo.
   Uso: node juego/pruebas/contraste-y-formas.mjs */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { THREE } from '../src/motor.js';
import { CLARO, PAPEL, TINTA, contraste, luminancia, oscurecerHasta, parLegible, haloPara, aplicarTema } from '../src/tema.js';
import { coloresDeMarca } from '../src/edicion.js';
import { flechasRuta, alfilerEn, placasLinea } from '../src/gps.js';
import { faseCruce, CICLO_CRUCE, VERDE_HASTA, AMBAR_HASTA } from '../src/trafico-principal.js';
import { LAMPARAS, APAGADA, LucesSemaforo } from '../src/semaforos.js';
import { Ambiente, acercar, TAU_LUCES } from '../src/ambiente.js';
import { MundoOrbe, NOCHE } from '../src/mundo.js';

const raiz = fileURLToPath(new URL('../..', import.meta.url));
const leer = rel => fs.readFileSync(raiz + rel, 'utf8');
const json = rel => JSON.parse(leer(rel));
const informe = {};

/* la mezcla de un color con lo de atrás, como la hace el navegador (en sRGB): alfa del color sobre el fondo */
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const hex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mezcla = (color, fondo, alfa) => hex(rgb(color).map((v, i) => v * alfa + rgb(fondo)[i] * (1 - alfa)));
const largo = h => (h.length === 4 ? '#' + [...h.slice(1)].map(c => c + c).join('') : h).toLowerCase();

/* ---------- A‑3 · la fórmula ---------- */
assert.equal(contraste('#000000', '#ffffff').toFixed(2), '21.00', 'el negro con el blanco: 21 : 1');
assert.equal(contraste('#777777', '#ffffff').toFixed(2), '4.48', '#777 sobre blanco: 4,48 : 1 (no alcanza el 4,5)');
assert.equal(contraste('#ffffff', '#777777'), contraste('#777777', '#ffffff'), 'el contraste no depende del orden');
assert.ok(Math.abs(luminancia('#ffffff') - 1) < 1e-9 && luminancia('#000000') === 0, 'la luminancia va de 0 a 1');
assert.equal(oscurecerHasta('#0e6378', [CLARO]), '#0e6378', 'un color que ya alcanza no se toca');
const oscuro = oscurecerHasta('#1E88E5', [CLARO, PAPEL]);
assert.ok(contraste(oscuro, CLARO) >= 4.5 && contraste(oscuro, PAPEL) >= 4.5, 'oscurecerHasta alcanza el 4,5 contra los dos claros: ' + oscuro);
assert.ok(contraste(oscurecerHasta('#2E9E5B', [CLARO]), CLARO) >= 4.5, 'oscurecerHasta con un solo claro');
assert.deepEqual(parLegible('#F2B705'), { fondo: '#F2B705', texto: TINTA }, 'el amarillo se queda y lleva la letra en tinta');
assert.equal(parLegible('#0e6378').texto, CLARO, 'un fondo oscuro lleva la letra clara');
assert.equal(haloPara(TINTA), 'var(--halo-papel)', 'la letra en tinta lleva el halo de papel');
assert.equal(haloPara(CLARO), 'var(--halo-tinta)', 'la letra clara lleva el halo de tinta');

/* ---------- A‑3 · los temas y las marcas ---------- */
const temas = json('comun/ui/temas.json');
const botones = {};
const revisar = (nombre, v) => {
  const primario = v['--primario'], accion = v['--accion'], texto = v['--accion-texto'];
  const c = { primario: contraste(primario, CLARO), primarioPapel: contraste(primario, PAPEL), accion: contraste(accion, texto) };
  assert.ok(c.primario >= 4.5, `${nombre}: la letra clara sobre el primario ${primario} (${c.primario.toFixed(2)})`);
  assert.ok(c.primarioPapel >= 4.5, `${nombre}: el primario ${primario} como letra sobre el papel (${c.primarioPapel.toFixed(2)})`);
  assert.ok(c.accion >= 4.5, `${nombre}: la letra ${texto} sobre la acción ${accion} (${c.accion.toFixed(2)})`);
  assert.equal(v['--accion-halo'], haloPara(texto), `${nombre}: el halo de saltar va con su letra`);
  botones[nombre] = { primario, accion, texto, contraste: Object.fromEntries(Object.entries(c).map(([k, x]) => [k, +x.toFixed(2)])) };
};
for (const juego of Object.keys(temas.juegos)) {
  const v = {}, r = aplicarTema(temas, juego, { style: { setProperty: (k, x) => { v[k] = x; } } });
  assert.ok(['--panel', '--primario', '--accion', '--dialogo-lineas'].every(k => r.aplicados.includes(k)), `${juego}: el tema se aplica (${r.aplicados})`);
  assert.equal(v['--texto'], temas.superficies_comunes.texto_sobre_oscuro, `${juego}: la letra del HUD es la del tema`);
  revisar('tema ' + juego, v);
}
const marcas = {
  encicla: json('contenido/encicla/identidad-y-hud-encicla.json'),
  metro: json('contenido/metro/identidad-y-hud-metro.json'),
};
const paleta = o => { let r = null; JSON.stringify(o, (k, x) => { if (k === 'paleta' && !r) r = x; return x; }); return r || {}; };
const pe = paleta(marcas.encicla), pm = paleta(marcas.metro);
assert.ok(pe.primario && pe.secundario_hoja && pm.primario_linea && pm.acento_aviso, 'las paletas de las marcas están en contenido/');
revisar('marca EnCicla', coloresDeMarca(pe.primario, pe.secundario_hoja));
revisar('marca El Metro', coloresDeMarca(pm.primario_linea, pm.acento_aviso));
assert.equal(coloresDeMarca(pm.primario_linea, pm.acento_aviso)['--accion'], pm.acento_aviso, 'el amarillo de El Metro no se cambia');
informe.botones = botones;

/* ---------- A‑3 · el CSS: halos, monedas y el rojo ---------- */
const css = leer('juego/estilos.css').replace(/\/\*[\s\S]*?\*\//g, '');
const reglas = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({ selectores: m[1].trim().split(',').map(s => s.trim().replace(/\s+/g, ' ')), cuerpo: m[2] }));
const valor = (cuerpo, prop) => { const m = cuerpo.match(new RegExp('(?:^|;)\\s*' + prop.replace(/[-]/g, '\\-') + '\\s*:\\s*([^;]+)')); return m ? m[1].trim() : null; };
const enRaiz = prop => { let x = null; for (const r of reglas) if (r.selectores.includes(':root')) x = valor(r.cuerpo, prop) ?? x; return x; };
const declarado = (selector, prop) => { let x = null; for (const r of reglas) if (r.selectores.includes(selector)) x = valor(r.cuerpo, prop) ?? x; return x; };
const halo = { tinta: enRaiz('--halo-tinta'), papel: enRaiz('--halo-papel') };
for (const [n, color] of [['tinta', '#0b1118'], ['papel', '#f3efe0']]) {
  assert.ok(halo[n], `el halo de ${n} está en :root`);
  const capas = halo[n].split(/,(?![^(]*\))/).map(s => s.trim());
  assert.ok(capas.every(c => c.endsWith(color)), `el halo de ${n} es todo de ${color}`);
  const solidos = capas.filter(c => /^-?1\.5px -?1\.5px 0 |^0 -?1\.5px 0 |^-?1\.5px 0 0 /.test(c)).length;
  assert.ok(solidos >= 8, `el halo de ${n} rodea la letra en las 8 direcciones (tiene ${solidos})`);
}
for (const s of ['#hud button', '#hud #aviso', '#hud #lugar']) assert.equal(declarado(s, 'text-shadow'), 'var(--halo-tinta)', `${s} lleva el halo de tinta`);
for (const s of ['#hud .moneda', '#hud #mision', '#hud #dialogo b', '#hud #dialogo p']) assert.equal(declarado(s, 'text-shadow'), 'var(--halo-papel)', `${s} lleva el halo de papel`);
assert.equal(declarado('#hud #b-saltar', 'text-shadow'), 'var(--accion-halo, var(--halo-tinta))', 'saltar lleva el halo de su letra');
assert.equal(declarado('#hud #b-saltar.activo', 'text-shadow'), 'var(--halo-tinta)', 'saltar encendido lleva el halo de tinta');
assert.equal(largo(declarado('#b-saltar.activo', 'color')), CLARO, 'saltar encendido (sobre el primario) lleva la letra clara');
assert.ok(/drop-shadow\([^)]*#0b1118\)/.test(declarado('#hud button svg', 'filter') || ''), 'los íconos dibujados llevan la sombra de tinta');
/* la opacidad del grupo y el peor fondo: la letra contra su halo, mezcladas igual (el halo pegado a la letra cuenta como su fondo) */
const opacos = new Set();
for (const r of reglas) { const o = valor(r.cuerpo, 'opacity'); if (o !== null && r.selectores.some(s => s.startsWith('#hud '))) for (const s of r.selectores) opacos.add(s + ' → ' + o); }
const grupo = Math.min(1, ...[...opacos].map(s => +s.split(' → ')[1]).filter(Number.isFinite));
assert.ok(grupo >= 0.8, 'ningún control del HUD baja de 0,8 de opacidad: ' + [...opacos].join('; '));
/* las piezas de papel (el diálogo, la misión y las monedas) no llevan opacidad de grupo: su fondo es translúcido y su letra no */
const papel = [...opacos].filter(s => /(#dialogo|#mision|\.moneda)[^ ]*$/.test(s.split(' → ')[0]));
assert.deepEqual(papel, [], 'las piezas de papel del HUD no se apagan enteras');
assert.ok(!reglas.some(r => r.selectores.includes('#hud') && valor(r.cuerpo, 'opacity') !== null), 'el HUD entero no lleva opacidad');
const pares = [['la letra clara de un botón y su halo', CLARO, '#0b1118', grupo], ['la letra del tema y su halo', temas.superficies_comunes.texto_sobre_oscuro, '#0b1118', grupo],
  ['la letra en tinta de saltar (El Metro) y su halo', TINTA, '#f3efe0', grupo], ['la letra en tinta del papel y su halo', TINTA, '#f3efe0', 1],
  ['el rojo del diálogo y su halo', enRaiz('--rojo'), '#f3efe0', 1]];
const peores = {};
for (const [n, letra, fondo, alfa] of pares) {
  const c = Math.min(...['#000000', '#ffffff'].map(atras => contraste(mezcla(letra, atras, alfa), mezcla(fondo, atras, alfa))));
  assert.ok(c >= 4.5, `${n}: ${c.toFixed(2)} : 1 con la opacidad ${alfa} sobre el peor fondo`);
  peores[n] = +c.toFixed(2);
}
informe.halos = { opacidadDeLosBotones: grupo, peorFondo: peores };
assert.ok(contraste(enRaiz('--rojo'), PAPEL) >= 4.5, `el rojo ${enRaiz('--rojo')} se lee sobre el papel (${contraste(enRaiz('--rojo'), PAPEL).toFixed(2)})`);
/* las monedas: ninguna regla apaga la moneda entera (solo el ícono, la i), y las apagadas van punteadas */
for (const r of reglas) for (const s of r.selectores) {
  const ultimo = s.split(' ').pop();
  if (/\.moneda\b/.test(ultimo) && valor(r.cuerpo, 'opacity') !== null) assert.fail(`«${s}» apaga la moneda entera (opacity): su número se dejaría de leer`);
}
assert.equal(declarado('.moneda.hojas', 'border-style'), 'dashed', 'la moneda apagada va punteada');
assert.ok(+declarado('.moneda.hojas i', 'opacity') < 1, 'de la moneda apagada solo se apaga el ícono');
assert.equal(declarado('body.en-valle .moneda.hojas', 'border-style'), 'solid', 'en el valle, las monedas vuelven a la línea entera');

/* ---------- A‑4 · los semáforos ---------- */
// Comparar con módulo matemático independiente; evitar fronteras de coma flotante
// en el barrido (se prueban explícitamente en el origen).
const posicionesCruce = [[0, 0], [12.5, -40], [-310.2, 88.8], [1999, 4], [-7, -7], [-0.5, 0], [-1, 0], [0, -1]];
let casos = 0;
for (let t = 0.005; t < 40; t += 0.37) for (const [x, z] of posicionesCruce) {
  const total = t + x * 7 + z * 3;
  const fase = total - Math.floor(total / CICLO_CRUCE) * CICLO_CRUCE;
  const esperada = fase < VERDE_HASTA ? 'verde' : fase < AMBAR_HASTA ? 'ambar' : 'rojo';
  assert.equal(faseCruce(t, [x, z]), esperada, `fase del cruce (t ${t.toFixed(2)}, ${x}, ${z})`);
  assert.equal(faseCruce(t + CICLO_CRUCE, [x, z]), esperada, 'la fase se repite desde el comienzo');
  casos++;
}
assert.equal(faseCruce(0, [-0.5, 0]), 'rojo', 'un desfase de −3,5 s comienza en rojo, no en verde');
assert.equal(faseCruce(0, [-1, 0]), 'ambar', 'un desfase de −7 s comienza en ámbar');
assert.equal(faseCruce(5, [0, 0]), 'ambar');
assert.equal(faseCruce(6.5, [0, 0]), 'rojo');
assert.equal(faseCruce(12.4, [0, 0]), 'verde');
assert.ok(CICLO_CRUCE === 12.4 && VERDE_HASTA === 5 && AMBAR_HASTA === 6.5, 'el ciclo de siempre');
const duraciones = { verde: VERDE_HASTA, ambar: AMBAR_HASTA - VERDE_HASTA, rojo: CICLO_CRUCE - AMBAR_HASTA };
assert.ok(Object.values(duraciones).every(d => d >= 1), 'cada fase dura más de un segundo: ' + JSON.stringify(duraciones));
for (const pos of posicionesCruce) {
  const conteo = { verde: 0, ambar: 0, rojo: 0 };
  let cambios = 0, antes = faseCruce(0.005, pos);
  for (let i = 1; i <= Math.round(CICLO_CRUCE * 100); i++) { const f = faseCruce(0.005 + i / 100, pos); if (f !== antes) cambios++; antes = f; conteo[f]++; }
  assert.equal(cambios, 3, 'tres cambios por ciclo desde el inicio');
  for (const fase of Object.keys(conteo)) assert.ok(Math.abs(conteo[fase] / 100 - duraciones[fase]) <= .011, `duración de ${fase} en ${pos}`);
}
assert.deepEqual(LAMPARAS.map(l => l.fase), ['rojo', 'ambar', 'verde'], 'las tres lámparas');
assert.equal(new Set(LAMPARAS.map(l => l.forma)).size, 3, 'cada fase tiene su forma');
assert.ok(LAMPARAS[0].y > LAMPARAS[1].y && LAMPARAS[1].y > LAMPARAS[2].y, 'el rojo arriba, el ámbar en medio y el verde abajo');
for (const l of LAMPARAS) assert.ok(contraste(l.color, APAGADA) >= 3, `la luz ${l.fase} se separa de la apagada (${contraste(l.color, APAGADA).toFixed(2)} : 1)`);
const tono = h => { const [r, g, b] = rgb(h).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; if (!d) return 0;
  const x = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return (x * 60 + 360) % 360; };
const verde = LAMPARAS[2].color;
assert.ok(tono(verde) >= 150 && tono(verde) <= 190, `el verde es verde azulado (tono ${tono(verde).toFixed(0)}°)`);
/* las luces en la escena: con un mundo de mentiras, cada semáforo cercano enciende su fase y ninguna luz nace en blanco */
{
  const escena = new THREE.Scene(), postes = new Map();
  const poner = (x, z, giro, cruce) => postes.set(x + ',' + z, [x, 1.5, z, giro, 's1', cruce]);
  poner(0, 0, 0, [0, 0]); poner(10, 4, Math.PI / 2, [0, 0]); poner(-30, 25, Math.PI, [-34, 20]); poner(600, 0, 0, [600, 0]);
  const mundo = { lucesSemaforo: postes, revisionSemaforos: 1, decoradoHasta: 140 }, luces = new LucesSemaforo(escena, mundo, { tope: 8 });
  assert.equal(escena.children.filter(o => o.isInstancedMesh).length, 3, 'tres mallas instanciadas: tres llamadas de dibujo');
  luces.actualizar(0.016, 3.2, { x: 0, z: 0 });
  assert.equal(luces.estado().semaforos, 3, 'se encienden los cercanos (el de 600 m queda fuera)');
  const blanco = new THREE.Color('#ffffff'), c = new THREE.Color();
  for (const [k, L] of LAMPARAS.entries()) {
    const m = luces.mallas[k];
    for (let i = 0; i < m.count; i++) {
      m.getColorAt(i, c);
      assert.ok(!c.equals(blanco), 'ninguna luz nace en blanco');
      const e = luces.encendida[k], prendida = Math.abs(c.r - e.r) + Math.abs(c.g - e.g) + Math.abs(c.b - e.b) < 1e-5;   // el color se guarda en 32 bits
      assert.equal(prendida, faseCruce(3.2, luces.lista[i][5]) === L.fase, `la lámpara ${L.fase} del semáforo ${i} va con su fase`);
    }
  }
  /* la luz queda delante de la caja: T(x, suelo, −z) · giro · T(0, altura, frente) */
  const M = new THREE.Matrix4(), pos = new THREE.Vector3();
  luces.mallas[0].getMatrixAt(0, M); pos.setFromMatrixPosition(M);
  assert.ok(Math.abs(pos.x - 0) < 1e-6 && Math.abs(pos.y - (1.5 + LAMPARAS[0].y)) < 1e-6 && Math.abs(pos.z - 0.137) < 1e-6, 'la luz roja va en su caja: ' + pos.toArray());
  /* las fases cambian con el reloj de los carros y los colores se tocan solo cuando cambian */
  const version = () => luces.mallas.map(m => m.instanceColor.version).join();
  const v0 = version(); luces.actualizar(0.2, 3.3, { x: 0, z: 0 });
  assert.equal(version(), v0, 'sin cambio de fase, los colores no se vuelven a subir');
  let cambiosVistos = 0, fasesAntes = JSON.stringify(luces.fases);
  for (let t = 3.3; t < 3.3 + CICLO_CRUCE; t += 0.1) { luces.actualizar(0.1, t, { x: 0, z: 0 }); const f = JSON.stringify(luces.fases); if (f !== fasesAntes) cambiosVistos++; fasesAntes = f; }
  assert.ok(cambiosVistos >= 3 && cambiosVistos <= 9, `en un ciclo, cada semáforo cambia 3 veces (vistos ${cambiosVistos} cambios de conjunto)`);
  /* al soltar el sector, las luces se van con él */
  postes.clear(); mundo.revisionSemaforos++; luces.actualizar(0.1, 20, { x: 0, z: 0 });
  assert.equal(luces.estado().semaforos, 0, 'sin semáforos cerca, no queda ninguna luz');
  informe.semaforos = { casosVerificados: casos, duraciones, verde: { color: verde, tono: Math.round(tono(verde)) } };
}

/* ---------- A‑4 · la ruta y las líneas en el radar y el mapa ---------- */
const lienzo = () => { const o = { trazos: 0, textos: [], llenos: [], fillStyle: '', strokeStyle: '' };
  for (const f of ['save', 'restore', 'beginPath', 'moveTo', 'lineTo', 'bezierCurveTo', 'arc', 'translate', 'scale', 'rect', 'roundRect']) o[f] = () => {};
  o.stroke = () => { o.trazos++; }; o.fill = () => { o.llenos.push(o.fillStyle); }; o.fillText = t => { o.textos.push([t, o.fillStyle]); };
  return o; };
const recta = [[0, 50], [300, 50]], igual = v => v;
{
  const c = lienzo(), n = flechasRuta(c, recta, igual, 20, 3.4, '#3d362c', 400, 400);
  assert.equal(n, 15, 'una ruta recta de 300 px lleva una flecha cada 20 px (15)');
  assert.equal(c.trazos, n, 'cada flecha es un trazo');
  assert.equal(flechasRuta(lienzo(), [[-500, 50], [-200, 50]], igual, 20, 3.4, '#000', 400, 400), 0, 'fuera del lienzo no se dibuja ninguna');
  assert.equal(flechasRuta(lienzo(), [[0, 0]], igual, 20, 3.4, '#000', 400, 400), 0, 'sin tramo no hay flechas');
  const a = lienzo(); assert.equal(alfilerEn(a, 20, 20, 0.7), 1, 'el alfiler');
  assert.ok(a.llenos.includes('#d6402b'), 'el destino es el alfiler rojo del mapa');
  const azul = lienzo(); placasLinea(azul, recta, igual, 'A', '#1C5C9C', 15, 100, 400, 400);
  const amarilla = lienzo(); placasLinea(amarilla, recta, igual, 'J', '#F6C538', 15, 100, 400, 400);
  assert.ok(azul.textos.length >= 2 && azul.textos.every(([t, f]) => t === 'A' && f === '#ffffff'), 'la línea A (azul) lleva su letra en blanco');
  assert.ok(amarilla.textos.every(([t, f]) => t === 'J' && f === '#111111'), 'la línea J (amarilla) lleva su letra en tinta');
  for (const [color, letra] of [['#1C5C9C', '#ffffff'], ['#F6C538', '#111111'], ['#E38835', '#111111'], ['#743D90', '#ffffff']])
    assert.ok(contraste(color, letra) >= 4.5, `la placa ${color} con su letra se lee (${contraste(color, letra).toFixed(2)})`);
  const gps = leer('juego/src/gps.js');
  assert.ok(/flechasRuta\(ctx,[^;]*'#3d362c'/.test(gps) && /alfilerEn\(ctx,R\+dx,R\+dy/.test(gps), 'el radar dibuja las flechas y el alfiler');
  assert.ok(/flechasRuta\(ctx,pts,[^;]*'#ffffff'/.test(gps) && /placasLinea\(ctx,l\.pts/.test(gps), 'el mapa dibuja las flechas y las placas de las líneas');
}

/* ---------- A‑6 · sin destellos ---------- */
const kCuadro = 1 - Math.exp(-(1 / 60) / TAU_LUCES);
assert.ok(TAU_LUCES >= 0.3 && kCuadro < 0.06, `en un cuadro a 60 Hz una luz recorre a lo sumo el ${(kCuadro * 100).toFixed(1)} % de su cambio`);
assert.equal(acercar(0, 10, 0.25), 2.5, 'acercar va una parte del camino');
/* el peor caso: una meta que se prende y se apaga cada 0,4 s, durante 10 s. Destello (WCAG 2.3.1): un par de cambios opuestos de
   más del 10 % del máximo; se cuentan los cambios de sentido grandes y no pueden ser 3 pares (6 cambios) en un segundo */
{
  let x = 0, meta = 0, t = 0, sube = null, extremo = 0; const cambios = [];
  for (let i = 0; i < 600; i++) {
    t = i / 60; if (i % 24 === 0) meta = meta ? 0 : 34;
    const y = acercar(x, meta, kCuadro), va = y > x ? true : y < x ? false : sube;
    if (va !== sube && sube !== null && Math.abs(x - extremo) >= 3.4) { cambios.push(t); extremo = x; }
    if (sube === null) extremo = x; sube = va; x = y;
  }
  const porSegundo = Math.max(...cambios.map(t0 => cambios.filter(t1 => t1 >= t0 && t1 < t0 + 1).length));
  assert.ok(porSegundo / 2 < 3, `a lo sumo ${porSegundo / 2} destellos por segundo (el límite es 3)`);
  informe.luces = { tau: TAU_LUCES, pasoPorCuadro: +kCuadro.toFixed(4), destellosPorSegundoPeorCaso: porSegundo / 2 };
}
/* los faroles: la luz cuyo farol sigue entre los más cercanos se queda con él; la que lo pierde se apaga y luego pasa al libre */
{
  const A = [1, 0, 1, 0], B = [2, 0, 2, 0], C = [3, 0, 3, 0], D = [4, 0, 4, 0], E5 = [5, 0, 5, 0];
  const amb = { faroles: [{}, {}, {}] }, repartir = cerca => Ambiente.prototype._repartirFaroles.call(amb, cerca);
  repartir([A, B, C, D]);
  assert.deepEqual(amb._farEstado.map(e => [e.f, e.colocar, e.sale]), [[A, true, false], [B, true, false], [C, true, false]], 'al principio, cada luz a uno de los 3 más cercanos');
  amb._farEstado.forEach(e => { e.colocar = false; });
  repartir([B, A, D, C]);
  assert.ok(amb._farEstado.every(e => !e.sale && !e.colocar), 'si su farol sigue entre los 4 más cercanos, ninguna luz salta (aunque cambie el orden)');
  repartir([A, B, D, E5]);
  const sale = amb._farEstado.filter(e => e.sale);
  assert.equal(sale.length, 1, 'cuando un farol se aleja, solo su luz se va');
  assert.equal(sale[0].f, C, 'se apaga donde estaba'); assert.equal(sale[0].siguiente, D, 'y después pasa al más cercano libre');
}
/* las ventanas: al cruzar de barrio, la luz va con el paso del cielo; con suave 1 (o la primera vez) cambia de una */
{
  const fake = { mat: { edificio: { emissiveIntensity: 0 }, plano: { userData: { uEmision: { value: 0 } } } } };
  const zona = e => ({ luz: { emisivo: e }, cielo: { estrellas: 0 } }), luz = (z, k) => MundoOrbe.prototype.luzBarrio.call(fake, zona(z), 0, k);
  luz(0.2, 0.05);
  const v0 = fake.mat.plano.userData.uEmision.value;
  assert.equal(v0, 0.2 * 0.6, 'la primera vez la luz llega de una');
  const kCielo = 1 - Math.exp(-(1 / 60) * 1.2); luz(1.0, kCielo);
  const salto = 1.0 * 0.6 - v0, paso1 = fake.mat.plano.userData.uEmision.value - v0;
  assert.ok(paso1 > 0 && paso1 / salto < 0.03, `al cruzar de barrio, un cuadro mueve el ${(paso1 / salto * 100).toFixed(1)} % de la luz`);
  luz(1.0, 1); assert.equal(fake.mat.plano.userData.uEmision.value, 0.6, 'con suave 1 cambia de una');
  assert.ok(NOCHE.uNoche.value >= 0, 'la noche del barrio también va por el mismo camino');
}

console.log('✓ contraste, formas y luces (A‑3, A‑4 y A‑6): ' + JSON.stringify(informe));
