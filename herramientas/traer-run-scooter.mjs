#!/usr/bin/env node
/* Run City · traer el corredor de Run Scooter desde su casa, RunRunZero (B2 del pedido del autor del 12‑dic: «El runner de
   Run Scooter se lleva entero a un módulo común»).
   La lógica de Run Scooter (src/game.js, «independiente del render»: la usan su juego, su portada y su bot) llega ENTERA a
   comun/sin-fin/run-scooter.js, el módulo que usan la carrera de Run City y la Carrera 3D de EnCicla 3D. Nadie lo edita a mano:
   - copia src/game.js completo, con lo que usa de src/data.js (los 18 vehículos, las ediciones, los retos, los trucos, los
     eventos y los rivales) y de src/engine.js (hex, lerp y clamp). Falla si game.js nombra algo de data.js que no se trajo;
   - le pone siete ganchos, y nada más, para correr en el valle de verdad. Cada uno debe aparecer UNA vez en el original, o falla.
     Sin ganchos la partida es exactamente la de Run Scooter (pruebas/sin-fin.mjs lo comprueba con el bot del original):
       1. newGame(o): o.ganchos se copia a la partida antes de generar lo primero;
       2 y 3. la pendiente: g.pend(s), si la hay, en lugar del relieve inventado HILLD(s) (al correr y al espaciar las filas);
       4. las esquinas y los cruces inventados se saltan si la ruta trae los suyos (g.sinEsquinas, g.sinCruces);
       5. una esquina de verdad (c.real) la resuelve g.alDoblar, no turnAt;
       6. el semáforo de verdad: X.fase(t), si la hay, da la fase en vez del desfase inventado;
       7. en un cruce de verdad (X.real) los carros son los del tráfico del valle, no los inventados;
   - termina con export { … } de lo que usan las carreras;
   - escribe en la cabecera el commit de origen y la huella SHA‑256 del cuerpo. Con --comprobar no copia nada: verifica que la
     huella coincide (que nadie lo editó a mano) y, si RunRunZero está al lado, avisa si allá hay una versión más nueva.
   Con --oro corre el ORIGINAL (RunRunZero, tal cual, en una caja de Node) con su bot en 35 partidas y guarda lo que dio en
   pruebas/datos/sin-fin-original.json: pruebas/sin-fin.mjs exige que el módulo dé exactamente lo mismo.
   Uso: node herramientas/traer-run-scooter.mjs [--desde ../RunRunZero] [--comprobar | --oro] */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), DEST = path.join(RAIZ, 'comun', 'sin-fin', 'run-scooter.js');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const huella = t => crypto.createHash('sha256').update(t).digest('hex');
const FIN_CABECERA = '   ============================================================================================================ */\n';

/* lo que game.js usa de data.js y de engine.js (en el orden en que se declaran allá) */
const DE_ENGINE = ['hex', 'lerp', 'clamp'];
const DE_DATA = ['VEH', 'VEHI', 'Z', 'ZRAW', 'ZORD', 'ZONES', 'ZSEQ', 'DRILL', 'TRK', 'EVT', 'RIV'];
const GANCHOS = [
  ['1 · newGame acepta o.ganchos', 'g.p.en = g.enMax; genAhead(g);', 'g.p.en = g.enMax; if (o.ganchos) Object.assign(g, o.ganchos); genAhead(g);'],
  ['2 · step: la pendiente de verdad', 'const sl = P.sl = HILLD(P.s)', 'const sl = P.sl = (g.pend ? g.pend(P.s) : HILLD(P.s))'],
  ['3 · genRow: la pendiente de verdad', 'hillK(g, HILLD(s))', 'hillK(g, g.pend ? g.pend(s) : HILLD(s))'],
  ['4 · genSeg: las esquinas y los cruces de la ruta', 'k = kinds[g.segI % kinds.length];', "k = kinds[g.segI % kinds.length];\n  if ((k === 'corner' && g.sinEsquinas) || (k === 'cross' && g.sinCruces)) { g.segI++; return; }"],
  ['5 · turnAt: la esquina de verdad', 'function turnAt(g, c, dir) {', 'function turnAt(g, c, dir) {\n  if (c.real && g.alDoblar) return g.alDoblar(g, c, dir);'],
  ['6 · lightP: el semáforo de verdad', 'const lightP = (X, t) => ((t + X.off) % CYC + CYC) % CYC;', 'const lightP = (X, t) => X.fase ? X.fase(t) : ((t + X.off) % CYC + CYC) % CYC;'],
  ['7 · step: los carros del cruce de verdad', 'for (const c of crossCars(X, g.t, g._cars))', 'for (const c of (X.real ? [] : crossCars(X, g.t, g._cars)))']
];
const EXPORTA = ['NL', 'LW', 'LX', 'LANES', 'GRAV', 'DT', 'PH', 'PCH', 'PHW', 'PHD', 'STEP', 'VIEW', 'OT', 'CAT', 'POOL', 'TUT', 'TG', 'TY', 'TR', 'CYC', 'DEL', 'WOB', 'CARX', 'DOG',
  'VEH', 'VEHI', 'ZONES', 'ZSEQ', 'ZRUTA', 'EVT', 'RIV', 'TRK', 'DRILL', 'hex', 'lerp', 'clamp', 'rngOf', 'pickW', 'vEst', 'zinfo', 'catAt', 'gateY', 'RAINY', 'HILL', 'HILLD', 'hillK',
  'lightP', 'lightAt', 'crossCars', 'forkAt', 'narAt', 'parkAt', 'laneOk', 'fmtN', 'drillTxt', 'newGame', 'addOb', 'spotOk', 'addCoin', 'coinLine', 'coinArc', 'addNpc', 'genAhead',
  'groundAt', 'ev', 'style', 'deliver', 'chase', 'input', 'smash', 'die', 'stumble', 'revive', 'turnAt', 'step', 'pickup', 'aiLane', 'aiThink', 'simulate'];

/* las declaraciones de nivel superior de un archivo, cada una con el comentario que la antecede */
function declaraciones(txt) {
  const trozos = []; let act = null, coment = [];
  for (const l of txt.split('\n')) {
    const m = /^(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)/.exec(l);
    if (m) { act = { nombre: m[1], lineas: [...coment, l] }; coment = []; trozos.push(act); continue; }
    if (/^(\/\*|\/\/)/.test(l)) { coment.push(l); act = null; continue; }
    if (/^\S/.test(l) && !/^[}\])]/.test(l)) { act = { nombre: null, lineas: [...coment, l] }; coment = []; trozos.push(act); continue; }
    if (act) act.lineas.push(l); else if (coment.length) coment.push(l);
  }
  return trozos;
}
const sinCadenas = t => t.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ').replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g, "''");

function generar(RS) {
  const leer = f => fs.readFileSync(path.join(RS, 'src', f), 'utf8');
  const engine = declaraciones(leer('engine.js')), data = declaraciones(leer('data.js'));
  let game = leer('game.js');
  const toma = (trozos, nombres, de, sinComentario) => nombres.map(n => { const t = trozos.find(x => x.nombre === n); if (!t) throw new Error('no encuentro «' + n + '» en ' + de); let L = t.lineas; if (sinComentario) L = L.slice(L.findIndex(l => !/^(\/\*|\/\/|\s)/.test(l))); return L.join('\n').replace(/\s+$/, ''); });
  /* completo: si game.js nombra algo de data.js que no se trajo, falla (así no se cuela un ReferenceError en una rama rara) */
  const usado = sinCadenas(game), faltan = data.filter(t => t.nombre && !DE_DATA.includes(t.nombre) && new RegExp('(^|[^\\w$.])' + t.nombre.replace(/\$/g, '\\$') + '(?![\\w$])').test(usado) && !new RegExp('(const|let|var|function)\\s+' + t.nombre + '\\b').test(game));
  if (faltan.length) throw new Error('game.js usa de data.js ' + faltan.map(t => t.nombre).join(', ') + ' y no está en DE_DATA');
  for (const [nombre, de, a] of GANCHOS) {
    const n = game.split(de).length - 1;
    if (n !== 1) throw new Error('el gancho «' + nombre + '» espera encontrar una vez «' + de + '» en game.js y lo encontró ' + n + ' veces: RunRunZero cambió, revisa el gancho');
    game = game.replace(de, () => a);
  }
  const cuerpo = [
    '/* ---- de RunRunZero/src/engine.js: las ayudas que usa la lógica ---- */', ...toma(engine, DE_ENGINE, 'engine.js', true), '',
    '/* ---- de RunRunZero/src/data.js: los vehículos, las ediciones, los retos, los trucos, los eventos y los rivales ---- */', ...toma(data, DE_DATA, 'data.js'), '',
    '/* ---- RunRunZero/src/game.js, entero (con los siete ganchos de la cabecera) ---- */', game.replace(/\s+$/, ''), '',
    '/* ---- lo que usan las carreras ---- */', 'export { ' + EXPORTA.join(', ') + ' };', ''
  ].join('\n');
  return cuerpo;
}
const cabecera = (commit, h) => [
  '/* ============================================================================================================',
  '   Run City · EL CORREDOR DE RUN SCOOTER, ENTERO (B2 del pedido del autor del 12‑dic). Módulo común: lo usan la carrera de',
  '   Run City (juego/src/carrera.js) y la Carrera 3D de EnCicla 3D, con comun/sin-fin/corredor.js y comun/sin-fin/escena.js.',
  '   ARCHIVO GENERADO por herramientas/traer-run-scooter.mjs desde RunRunZero ' + commit + ': src/game.js entero, con lo que usa',
  '   de src/data.js y src/engine.js. No se edita a mano: los cambios se hacen en RunRunZero y se traen otra vez.',
  '   Siete ganchos para el valle de verdad (sin ellos juega exactamente como Run Scooter; lo prueba pruebas/sin-fin.mjs):',
  '   o.ganchos en newGame, g.pend(s) para la pendiente, g.sinEsquinas y g.sinCruces, c.real con g.alDoblar, X.fase(t) y X.real.',
  '   huella: sha256:' + h,
  FIN_CABECERA
].join('\n');

const RS = path.resolve(RAIZ, arg('--desde') || '../RunRunZero');
/* las partidas de la prueba de igualdad: los 17 vehículos, revivir, la zona libre, la carretera, el tutorial, los eventos del día,
   la mascota, la ruta de impulsores, el bot torpe, las mejoras y las ventajas */
const CASOS = [
  ...['foot', 'quad', 'inline', 'skate', 'long', 'scooter', 'uni', 'bike', 'trike', 'ebike', 'escooter', 'euc', 'moped', 'moto', 'auto', 'camion', 'jetpack'].map((veh, i) => ({ seed: 1000 + i * 7, veh, maxT: 150 })),
  ...[1, 2, 3, 4, 5, 6].map(seed => ({ seed, veh: 'foot', maxT: 200, revive: true })),
  { seed: 77, veh: 'bike', free: true, maxT: 120 }, { seed: 78, veh: 'skate', free: true, maxT: 120 },
  { seed: 91, veh: 'foot', ruta: true, maxT: 150 }, { seed: 92, veh: 'moto', ruta: true, maxT: 150 },
  { seed: 31, veh: 'bike', tut: true, maxT: 90 }, { seed: 32, veh: 'foot', evt: 'maraton', maxT: 120 }, { seed: 33, veh: 'bike', evt: 'cometas', boost: true, maxT: 120 },
  { seed: 34, veh: 'trike', evt: 'dominical', maxT: 120 }, { seed: 41, veh: 'bike', pet: true, padRoute: true, maxT: 120 }, { seed: 42, veh: 'skate', skill: 0.6, maxT: 120 },
  { seed: 51, veh: 'bike', perks: { parkour: 1, trucos: 1, freno: 1, brazo: 1, ojo: 1 }, up: { magnet: 2, turbo: 1, en: 2, rue: 1, fre: 1, mor: 1, gift: 2 }, fit: 80, maxT: 120 },
  { seed: 52, veh: 'escooter', inj: 1, fit: 10, vup: { v: 2, h: 1, b: 1 }, maxT: 120 }
];
if (process.argv.includes('--oro')) {
  if (!fs.existsSync(path.join(RS, 'src', 'game.js'))) { console.error('✗ --oro necesita RunRunZero al lado (' + RS + ')'); process.exit(1); }
  const vm = await import('node:vm'), leer = f => fs.readFileSync(path.join(RS, 'src', f), 'utf8');
  const ayudas = declaraciones(leer('engine.js')).filter(t => DE_ENGINE.includes(t.nombre)).map(t => t.lineas.join('\n')).join('\n');
  const t0 = Date.now(), res = JSON.parse(vm.runInContext(ayudas + '\n' + leer('data.js') + '\n' + leer('game.js') + '\n;JSON.stringify(__CASOS.map(o => simulate(o)))', vm.createContext({ __CASOS: CASOS })));
  let commit = 'desconocido'; try { commit = execFileSync('git', ['-C', RS, 'rev-parse', '--short', 'HEAD']).toString().trim(); } catch (e) { /* sin git */ }
  const F = path.join(RAIZ, 'pruebas', 'datos', 'sin-fin-original.json'); fs.mkdirSync(path.dirname(F), { recursive: true });
  fs.writeFileSync(F, JSON.stringify({ origen: 'RunRunZero ' + commit + ' (src/engine.js, src/data.js y src/game.js tal cual, con su bot: simulate)', casos: CASOS.map((o, i) => ({ o, r: res[i] })) }, null, 1) + '\n');
  console.log('✓ pruebas/datos/sin-fin-original.json: ' + CASOS.length + ' partidas del original ' + commit + ' en ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s · ' + res.map(r => r.dist).reduce((a, b) => a + b, 0) + ' m en total');
  process.exit(0);
}
if (process.argv.includes('--comprobar')) {
  if (!fs.existsSync(DEST)) { console.log('· comun/sin-fin/run-scooter.js todavía no se ha traído: nada que comprobar'); process.exit(0); }
  const txt = fs.readFileSync(DEST, 'utf8'), i = txt.indexOf(FIN_CABECERA), m = /huella: sha256:([0-9a-f]{64})/.exec(txt), c = /desde RunRunZero (\S+):/.exec(txt);
  if (i < 0 || !m) { console.log('✗ comun/sin-fin/run-scooter.js no tiene su cabecera con la huella: tráelo con node herramientas/traer-run-scooter.mjs'); process.exit(1); }
  const cuerpo = txt.slice(i + FIN_CABECERA.length);
  if (huella(cuerpo) !== m[1]) { console.log('✗ comun/sin-fin/run-scooter.js fue editado a mano (la huella no coincide con RunRunZero ' + (c ? c[1] : '?') + ').\n  Los cambios del corredor se hacen en RunRunZero/src/game.js y se traen con: node herramientas/traer-run-scooter.mjs'); process.exit(1); }
  let nota = '';
  if (fs.existsSync(path.join(RS, 'src', 'game.js'))) { try { if (generar(RS) !== cuerpo) nota = ' · ⚠ RunRunZero, al lado, tiene una versión distinta: tráela si es la nueva'; } catch (e) { nota = ' · ⚠ RunRunZero, al lado, ya no encaja con los ganchos: ' + e.message; } }
  console.log('✓ comun/sin-fin/run-scooter.js es la copia exacta de Run Scooter ' + (c ? c[1] : '') + nota);
  process.exit(0);
}
if (!fs.existsSync(path.join(RS, 'src', 'game.js'))) { console.error('✗ no encuentro Run Scooter en ' + RS + ' (src/game.js). Clona RunRunZero al lado de Run-City o pasa --desde <ruta>.'); process.exit(1); }
let commit = 'desconocido';
try { commit = execFileSync('git', ['-C', RS, 'rev-parse', '--short', 'HEAD']).toString().trim(); if (execFileSync('git', ['-C', RS, 'status', '--porcelain', '--', 'src/game.js', 'src/data.js', 'src/engine.js']).toString().trim()) { console.warn('⚠ RunRunZero tiene cambios sin guardar en src/: súbelos allá antes de traerlos (se anota «+cambios»)'); commit += '+cambios'; } } catch (e) { /* sin git: se anota como desconocido */ }
const cuerpo = generar(RS);
fs.mkdirSync(path.dirname(DEST), { recursive: true });
fs.writeFileSync(DEST, cabecera(commit, huella(cuerpo)) + cuerpo);
console.log('✓ comun/sin-fin/run-scooter.js: el corredor de Run Scooter ' + commit + ' (' + Math.round(Buffer.byteLength(cuerpo) / 1024) + ' KB), con ' + GANCHOS.length + ' ganchos');
