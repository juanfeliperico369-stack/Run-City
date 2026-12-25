#!/usr/bin/env node
/* Run City · exporta el contenido de Run Scooter a contenido/run-city/*.json (plan § 8 y plano run-scooter.md).
   - La fuente es RunRunZero/src (data.js, story.js, game.js, audio.js y algunas tablas de ui.js), la versión publicada (la lee de src/ui.js).
   - No se copia código: se leen sus tablas en una caja de arena (node:vm) y se escriben como datos que el autor puede editar.
   - Cada archivo anota de dónde sale (archivo:línea y el commit de RunRunZero), para que la ingeniería inversa se pueda revisar.
   - Las fórmulas que no son tablas (la velocidad de la carrera, las lomas…) se exportan como números y se comprueban contra
     la función original con valores conocidos: si Run Scooter cambia, el exportador falla en vez de mentir.
   Uso: node juego/herramientas/exportar-run-scooter.mjs [--desde ../RunRunZero] [--comprobar]
   Con --comprobar no escribe: verifica que contenido/run-city coincide con lo que saldría (lo corren las pruebas). */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DEST = path.join(RAIZ, 'contenido', 'run-city');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const RS = path.resolve(RAIZ, arg('--desde') || '../RunRunZero');
const SRC = path.join(RS, 'src');
const COMPROBAR = process.argv.includes('--comprobar');

if (!fs.existsSync(path.join(SRC, 'data.js'))) {
  console.error('✗ no encuentro Run Scooter en ' + RS + ' (src/data.js). Clona RunRunZero al lado de Run-City o pasa --desde <ruta>.');
  process.exit(COMPROBAR ? 0 : 1);
}
const leer = f => fs.readFileSync(path.join(SRC, f), 'utf8');
let commit = 'desconocido';
try { commit = execFileSync('git', ['-C', RS, 'rev-parse', '--short', 'HEAD']).toString().trim(); } catch (e) { /* sin git: queda como desconocido */ }

/* línea donde se define algo en un archivo de Run Scooter (para las fuentes) */
const lineaDe = (archivo, patron) => {
  const ls = leer(archivo).split('\n');
  const i = ls.findIndex(l => (patron instanceof RegExp ? patron.test(l) : l.includes(patron)));
  if (i < 0) throw new Error('no encuentro «' + patron + '» en ' + archivo);
  return 'RunRunZero/src/' + archivo + ':' + (i + 1);
};

/* 1. Las tablas de Run Scooter, evaluadas en una caja de arena sin navegador */
const nombres = ['VEH', 'COS', 'ACH', 'UPG', 'UPC', 'ZRAW', 'ZORD', 'ZRUTA', 'DRILL', 'MIS', 'RANKS', 'RANKXP', 'CITY', 'TIPS', 'MENT', 'TRK', 'EVT', 'RIV', 'SECT',
  'STORY', 'OT', 'CAT', 'POOL', 'THRAW', 'FLOW', 'DELK', 'DEL', 'TG', 'TY', 'TR', 'NL', 'LW', 'GRAV', 'PH', 'PCH', 'PHW', 'PHD', 'STEP', 'VIEW', 'AU', 'vEst', 'HILL', 'hillK', 'diffAt', 'TUT', 'SOFT', 'STREETX', 'NPCN'];
const codigo = ['engine.js', 'data.js', 'story.js', 'game.js', 'audio.js'].map(leer).join('\n;\n') + '\n;({' + nombres.join(',') + '})';
const RSD = vm.runInNewContext(codigo, { window: {}, console, Math, Date, Object, Array, JSON, Number, String, Float32Array, Uint8Array, Set, Map }, { filename: 'run-scooter.js' });
/* tablas sueltas de ui.js (la interfaz se evalúa aparte: solo sus literales) */
const ui = leer('ui.js');
const versionRS = (ui.match(/const VERSION = '([\d.]+)'/) || [])[1] || '2.x';   /* la versión de Run Scooter, para las fuentes */
const literal = (re) => { const m = ui.match(re); if (!m) throw new Error('no encuentro ' + re + ' en ui.js'); return vm.runInNewContext('(' + m[1] + ')'); };
const MREW = literal(/MREW = (\[[^\]]*\])/), MXP = literal(/MXP = (\[[^\]]*\])/), DAILY = literal(/DAILY = (\[[^\]]*\])/);
const VUP = literal(/const VUP = (\[\[.*?\]\]);/), DNAME = literal(/const DNAME = (\{[^}]*\})/);
const DSVG = {};
for (const m of ui.matchAll(/^\s+(\w+): '(<svg[^']*<\/svg>)'/gm)) DSVG[m[1]] = m[2];
/* desde Run Scooter 3.0 los íconos de las entregas se dibujan en trazo.js (ICO) y ui.js solo los nombra: se evalúa ese bloque, con el trazo vectorial */
const usos = [...ui.matchAll(/get (\w+)\(\) \{ return ICO\.svg\('(\w+)'\)/g)];
if (usos.length) {
  const tz = leer('trazo.js'), i = tz.indexOf('const ICO = (() => {'), fin = tz.indexOf('\n})();', i);
  if (i < 0 || fin < 0) throw new Error('no encuentro ICO en trazo.js');
  const ICO = vm.runInNewContext('const PIXEL = () => false, esc = s => String(s), clamp = (v, a, b) => Math.max(a, Math.min(b, v));\n' + tz.slice(i, fin + 6) + '\n;ICO', { Math, Object, Array, RegExp, Set, Map, String });
  for (const [, id, nombre] of usos) DSVG[id] = ICO.svg(nombre);
}
for (const id of Object.keys(RSD.DEL)) if (!/^<svg[\s\S]*<\/svg>$/.test(DSVG[id] || '')) throw new Error('no encuentro el ícono de la entrega «' + id + '» en Run Scooter');

/* 2. Ayudas */
const aHex = c => '#' + c.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
const color = v => Array.isArray(v) && typeof v[0] === 'number' ? aHex(v) : v;
const igual = (a, b, msg) => { if (Math.abs(a - b) > 1e-9) throw new Error('la fórmula exportada no coincide con Run Scooter: ' + msg + ' (' + a + ' ≠ ' + b + ')'); };
const fuente = (extra = {}) => ({ origen: 'Run Scooter ' + versionRS + ' (RunRunZero ' + commit + ')', ...extra });

/* 3. Las monedas de Run City (R5 y § 14 del plan): las monedas de Run Scooter pasan a ser páginas de revista */
const monedas = {
  version: 1,
  descripcion: 'Las monedas de Run City (plan R5 y § 14). En Run Scooter había monedas y estrellas; en Run City las monedas de la carrera son las páginas de revista de EMSAY, y las estrellas quedan como el prestigio de Orbe (decisión del autor del 28-nov-2026).',
  monedas: [
    { id: 'paginas', nombre: 'Páginas de revista', organizacion: 'EMSAY', se_gana: 'recogiéndolas en el camino y en las entregas de EMSAY', sirve_para: 'avanzar en la historia y comprar los vehículos del garaje de Run Scooter', equivale_en_run_scooter: 'las monedas (coins)' },
    { id: 'hojas', nombre: 'Hojas', organizacion: 'Las Bicis', se_gana: 'rodando en bici, con Las Bicis y en los oficios', sirve_para: 'los implementos de seguridad (casco, luces y chaleco, que sirven de verdad) y los accesorios de la bici', equivale_en_run_scooter: null },
    { id: 'creditos', nombre: 'Créditos', organizacion: 'El Transporte Público', se_gana: 'usando y operando El Transporte Público, con bonificaciones por puntualidad, frenar con precisión y ayudar a los pasajeros', sirve_para: 'los pasajes, los atajos por el sistema y los diseños del transporte', equivale_en_run_scooter: null }
  ],
  paginas_perdidas: 'Las 112 «Páginas perdidas de EMSAY» (paginas.json) no son una moneda: son la trama. Aparecen escondidas en Orbe y luego en el valle.',
  /* la decisión del autor del 28-nov-2026 sobre lo que estaba pendiente (los cosméticos de estrellas de Run Scooter) */
  estrellas_de_orbe: {
    id: 'estrellas', nombre: 'Estrellas', organizacion: 'EMSAY en Orbe',
    decision_del_autor: '28-nov-2026: «sí continúa con las estrellas, pero solo en Orbe; después seguirán las otras monedas, mientras que las estrellas pasarán a ser prestigio exclusivo que se puede gastar en Orbe».',
    se_gana: 'con logros en Orbe, cada uno una vez: página perdida (+1), pista del Señor Lugares (+2), misión del prólogo cumplida (+3), primera racha asegurada (+1), racha de 3 entregas o más (+1, cada vez), récord de racha (+2), primer kilómetro en la ciclovía (+1), 2,5 km en la ciclovía (+2) y buen ciudadano en la carrera (+1)',
    sirve_para: 'el vestuario de prestigio de Orbe (los cosméticos que Run Scooter vendía con estrellas: precio_estrellas_rs), en el garaje',
    donde: 'solo en Orbe: no viajan al valle, donde llegan las hojas y los créditos',
    en_la_billetera: 'en Orbe se ven las páginas y las estrellas; las hojas y los créditos aparecen en el valle (F3)',
    codigo: 'juego/src/principal.js (premio y vestuarioPrestigio), juego/src/guardado.js (estrellas, logros y cosComprados)'
  },
  resuelto: 'Lo que estaba pendiente (los cosméticos de estrellas de Run Scooter) lo decidió el autor el 28-nov-2026: se pagan con las estrellas de Orbe.',
  fuente: fuente({ archivos: [lineaDe('data.js', 'const VEH'), lineaDe('ui.js', 'const VERSION')] })
};

/* 4. Los 17 vehículos */
const tipoVeh = { h: 'humano', e: 'electrico', m: 'motor', f: 'vuelo' };
const BICI = 11, CAMINAR = 3.5, CORRER = 7;
const vehiculos = {
  version: 1,
  descripcion: 'Los 17 vehículos de Run Scooter con sus números tal cual (multiplicadores de la carrera) y cómo se mueven en el mundo abierto de Run City (§ 12 del plan: la bici rueda a 11 m/s y los demás con su multiplicador; a pie se camina a 3,5 m/s y se corre a 7 m/s).',
  unidades: { precio: 'páginas de revista', velocidad_mundo_m_s: 'metros por segundo', multiplicadores: 'sin unidad, sobre la base de la carrera de Run Scooter' },
  base_mundo_abierto: { bici_m_s: BICI, caminar_m_s: CAMINAR, correr_m_s: CORRER, regla: 'velocidad = 11 m/s × (multiplicador ÷ 0,96), la bicicleta de Run Scooter es la vara' },
  vehiculos: RSD.VEH.map((v, i) => ({
    orden: i + 1, id: v.id, nombre: v.name, precio: v.price, tipo: tipoVeh[v.kind], ventaja: v.perk, descripcion: v.desc,
    carrera: { velocidad: v.spd, salto: v.jmp, manejo: v.hnd, impulso: v.boost },
    mundo_abierto: {
      por_donde: v.street ? ['calle'] : v.id === 'jetpack' ? ['anden', 'ciclovia', 'parque', 'aire'] : ['anden', 'ciclovia', 'parque'],
      velocidad_m_s: v.id === 'foot' ? { caminar: CAMINAR, correr: CORRER } : Math.round(BICI * v.spd / 0.96 * 100) / 100
    },
    trucos: RSD.TRK[v.id] || RSD.TRK.foot
  })),
  mejoras_por_vehiculo: VUP.map(([id, nombre, por_nivel, descripcion]) => ({ id, nombre, por_nivel, descripcion })),
  fuente: fuente({ tabla: lineaDe('data.js', 'const VEH'), trucos: lineaDe('data.js', 'const TRK'), mejoras: lineaDe('ui.js', 'const VUP') })
};

/* 5. Las 15 zonas (los barrios de Orbe) con sus paletas */
const barrioDe = i => i <= 10 ? RSD.ZRAW[i].sub : null;
const zonas = {
  version: 1,
  descripcion: 'Las 15 ediciones o zonas de Run Scooter con su paleta, su cielo y su clima. En Run City son los barrios de Orbe (plan § 4.0) y, después, los temas que cambian por tramos en lo genérico del valle.',
  paleta: { via: '5 colores de la vía: calzada, andén, borde, líneas y detalles', escenario: '5 colores del escenario: vegetación, tierra o madera, acento 1, acento 2 y luces' },
  orden_de_la_revista: RSD.ZORD,
  orden_de_la_carretera: [11, 12, 13, 14],
  zonas: RSD.ZRAW.map((z, i) => ({
    indice: i, id: 'zona_' + String(i + 1).padStart(2, '0'), edicion: z.name, barrio_orbe: barrioDe(i), subtitulo_original: i <= 10 ? null : z.sub,
    cartel: z.bill, cielo: { arriba: color(z.top), horizonte: color(z.hor), sol: color(z.sunC), direccion_sol: z.sun, estrellas: z.stars },
    luz: { ambiente: z.amb, sol: z.sunI, emisivo: z.emit }, niebla_m: z.fog, tunel: !!z.tun,
    via: z.road.map(color), escenario: z.scen.map(color), acento_ui: color(z.ui),
    categoria_obstaculos: ({ c: 'ciudad', n: 'naturaleza', b: 'playa', d: 'desierto', i: 'hielo', f: 'bosque' })[RSD.CAT[RSD.ZORD.indexOf(i) >= 0 ? RSD.ZORD.indexOf(i) : 11 + [11, 12, 13, 14].indexOf(i)]],
    flujo_trafico: RSD.FLOW[RSD.ZORD.indexOf(i) >= 0 ? RSD.ZORD.indexOf(i) : 11 + [11, 12, 13, 14].indexOf(i)],
    entregas: RSD.DELK[RSD.ZORD.indexOf(i) >= 0 ? RSD.ZORD.indexOf(i) : 11 + [11, 12, 13, 14].indexOf(i)],
    decorado: (() => { const t = i <= 10 ? RSD.THRAW[i] : null; return t ? { cerca: t.near, lejos: t.far, mar: !!t.sea, baranda: !!t.rail } : null; })()
  })),
  fuente: fuente({ tabla: lineaDe('data.js', 'const ZRAW'), barrios: lineaDe('data.js', "['Centro de Orbe'"), categorias: lineaDe('game.js', 'const CAT'), decorado: lineaDe('game.js', 'const THRAW') })
};
/* la carretera (índices 11–14) no está en ZORD: su decorado está al final de THEMES */
const temasCarretera = [
  { near: [['palm', 4], ['lamp', 1], ['bush', 1.5]], far: [['palm', 3], ['mount', 1.5]], sea: 1 },
  { near: [['bush', 1.2], ['fence', 2], ['lamp', 0.8]], far: [['hill', 4], ['mount', 3.5]] },
  { near: [['pine', 4], ['fence', 1.5]], far: [['pine', 3], ['mount', 4.5]] },
  { near: [['pine', 4.5], ['tree', 2], ['bush', 1.5]], far: [['pine', 4], ['mount', 2]], sea: 1 }
];
temasCarretera.forEach((t, k) => { zonas.zonas[11 + k].decorado = { cerca: t.near, lejos: t.far, mar: !!t.sea, baranda: false }; });

/* 6. Las 112 páginas perdidas, con los lugares de Orbe que nombran */
const LUGARES = ['Malecón', 'Pequeña Lagos', 'Avenida Neón', 'Puente del Río Mundo', 'Alto Andino', 'Medina', 'Puerto Nórdico', 'Barrio Sakura', 'Sabana Dorada', 'Bosque Nublado', 'Centro de Orbe', 'Kilómetro Cero', 'EMSAY', 'ciclovía'];
const paginas = {
  version: 1,
  descripcion: 'Las 112 «Páginas perdidas de EMSAY»: la trama principal de Run City (R3). El texto va tal cual. «lugares» son los sitios de Orbe que nombra cada página, para esconderla allá.',
  secciones: RSD.SECT,
  paginas: RSD.STORY.map(([titulo, texto, s], i) => ({ n: i + 1, titulo, texto, seccion: RSD.SECT[s], lugares: LUGARES.filter(l => texto.includes(l) || titulo.includes(l)) })),
  fuente: fuente({ tabla: lineaDe('story.js', 'const STORY') })
};

/* 7. Obstáculos, poderes, entregas y la carrera */
const necesita = { jump: 'saltar', duck: 'agacharse', ramp: 'rampa', block: 'esquivar', gate: 'talanquera', free: 'libre' };
const obstaculos = {
  version: 1,
  descripcion: 'Los 30 obstáculos de la carrera de Run Scooter. Medidas en unidades de Run Scooter (aprox. metros): medio ancho, medio largo y alto de abajo a arriba.',
  obstaculos: Object.entries(RSD.OT).map(([id, T]) => ({
    id, nombre: T.name, necesita: necesita[T.need] || T.need, medio_ancho: T.hw, medio_largo: T.hd, y_min: T.y0, y_max: T.y1,
    tumba: !!T.fatal, leve: !!T.minor, se_sube: !!T.land, a_ras_del_suelo: !!T.ground, parkour_lo_salta: !!T.vault, golpe_duro: !!T.hard,
    se_mueve: !!T.moving, rampa: !!T.ramp, arena: !!T.sand, hielo: !!T.ice, resalto: !!T.bump
  })),
  por_categoria: Object.fromEntries(Object.entries(RSD.POOL).map(([k, v]) => [({ c: 'ciudad', n: 'naturaleza', b: 'playa', d: 'desierto', i: 'hielo', f: 'bosque' })[k], { a_los_lados: v.e, en_medio: v.m }])),
  suaves_para_empezar: RSD.SOFT, en_la_calle: RSD.STREETX,
  fuente: fuente({ tabla: lineaDe('game.js', 'const OT'), categorias: lineaDe('game.js', 'const POOL') })
};
/* duraciones base de los poderes (newGame) y las mejoras del taller */
const poderes = {
  version: 1,
  descripcion: 'Los poderes y objetos de la carrera. Duraciones base en segundos; cada nivel de mejora suma «por_nivel».',
  poderes: [
    { id: 'magnet', nombre: 'Imán', efecto: 'atrae las páginas cercanas (16 m adelante)', duracion_s: 8, por_nivel_s: 2 },
    { id: 'turbo', nombre: 'Turbo', efecto: '×1,4 de velocidad y rompe lo que toca', duracion_s: 4.5, por_nivel_s: 1 },
    { id: 'x2', nombre: 'Puntos ×2', efecto: 'dobla los puntos y las páginas de las entregas', duracion_s: 10, por_nivel_s: 3 },
    { id: 'shield', nombre: 'Escudo', efecto: 'aguanta un golpe', duracion_s: null, por_nivel_s: 0 },
    { id: 'glide', nombre: 'Paraguas planeador', efecto: 'vuela a 6,2 m sobre una línea de páginas', duracion_s: 6, por_nivel_s: 0 },
    { id: 'gift', nombre: 'Regalo', efecto: 'páginas (48 %), un poder (22 %), una estrella (16 %), un cosmético (10 %) o un premio grande (4 %)', duracion_s: null, por_nivel_s: 0 },
    { id: 'clue', nombre: 'Página perdida', efecto: 'una de las 112 páginas de la historia', duracion_s: null, por_nivel_s: 0 },
    { id: 'letter', nombre: 'Letra de EMSAY', efecto: 'deletrea EMSAY para el premio del día', duracion_s: null, por_nivel_s: 0 },
    { id: 'pad', nombre: 'Impulsor', efecto: '+60 % de impulso y +25 % de aliento', duracion_s: 2.5, por_nivel_s: 0 }
  ],
  la_bateria_del_monopatin_electrico: 'los poderes duran ×1,35',
  mejoras_del_taller: RSD.UPG.map(u => ({ id: u.id, nombre: u.name, base: u.base, por_nivel: u.per, icono: u.icon, porcentaje: !!u.pct })),
  costo_por_nivel: RSD.UPC,
  fuente: fuente({ duraciones: lineaDe('game.js', 'dur: { magnet'), recoger: lineaDe('game.js', 'function pickup'), mejoras: lineaDe('data.js', 'const UPG') })
};
const entregas = {
  version: 1,
  descripcion: 'Las entregas de EMSAY: se hacen con los botones izquierda o derecha cuando el buzón está a tiro (hasta 22 m, 28 m con el Brazo de cartero). Perfecta = ×2.',
  tipos: Object.entries(RSD.DEL).map(([id, [puntos, paginas, nombre]]) => ({ id, nombre, nombre_corto: DNAME[id], puntos, paginas, icono_svg: DSVG[id] || null })),
  alcance_m: 22, alcance_brazo_m: 28, perfecta: { desde_m: 2, hasta_m: 9.5, desde_brazo_m: 0.5, hasta_brazo_m: 13 },
  multiplicadores: { triciclo: 2, moto: 1.25, edicion_dominical: 1.5, jueves_de_correo_en_correo: 2, racha: '+10 % por entrega seguida, hasta +100 %' },
  fuente: fuente({ tabla: lineaDe('game.js', 'const DEL'), entregar: lineaDe('game.js', 'function deliver'), iconos: lineaDe('ui.js', 'const DSVG') })
};
/* la velocidad de la carrera y las lomas: se comprueban contra las funciones originales */
const g0 = { veh: { spd: 1, id: 'bike', kind: 'h' }, free: 0 };
for (const s of [0, 500, 2600, 9000]) igual(RSD.vEst(g0, s), 14 + 21 * (1 - Math.exp(-s / 2600)), 'vEst(' + s + ')');
for (const s of [100, 300, 1000]) igual(RSD.HILL(s), Math.min(1, Math.max(0, (s - 150) / 250)) * (6.0 * Math.sin(s * 0.0105) + 2.2 * Math.sin(s * 0.027 + 1.7)), 'HILL(' + s + ')');
const carrera = {
  version: 1,
  descripcion: 'Los números de la carrera de Run Scooter (game.js), en unidades de Run Scooter (aprox. metros) y segundos. En Run City la carrera va sobre la ciclovía real (§ 6): los carriles salen del ancho real.',
  carriles: { cantidad: RSD.NL, ancho: RSD.LW, regla: 'los carriles 0 y 1 vienen de frente; 2 y 3 son tu sentido' },
  cuerpo: { alto: RSD.PH, agachado: RSD.PCH, medio_ancho: RSD.PHW, medio_fondo: RSD.PHD, escalon: RSD.STEP },
  gravedad: RSD.GRAV, vista_adelante: RSD.VIEW,
  velocidad: { formula: 'v = (v0 + dv × (1 − e^(−s / escala))) × multiplicador del vehículo', v0: 14, dv: 21, escala: 2600, zona_libre_hasta: 1400 },
  lomas: { formula: 'altura = rampa × (6 × sen(0,0105 s) + 2,2 × sen(0,027 s + 1,7)), rampa = (s − 150) / 250 entre 0 y 1', en_run_city: 'salen de la pendiente real de la ciclovía' },
  semaforo_s: { verde: RSD.TG, amarillo: RSD.TY, rojo: RSD.TR },
  dificultad: 'd = (s − 150) / 6500 entre 0 y 1',
  tambaleo_s: { normal: 3.0, monopatin: 2.2 },
  edicion_cada_m: 1000,
  tutorial: RSD.TUT.map(t => ({ necesita: t.need, mensaje: t.msg, teclas: t.pc })),
  personas_que_cruzan: RSD.NPCN.filter(Boolean),
  fuente: fuente({ constantes: lineaDe('game.js', 'const NL'), velocidad: lineaDe('game.js', 'const vEst'), lomas: lineaDe('game.js', 'const HILL'), semaforo: lineaDe('game.js', 'const TG') })
};

/* 8. Misiones, retos, logros, mentores, cosméticos y la ciudad */
const misiones = {
  version: 1,
  descripcion: 'El tablero de misiones de Run Scooter (3 activas, 5 niveles cada una), los retos de la zona libre y el regalo diario.',
  misiones: RSD.MIS.map(m => ({ id: m.k, texto: m.t, metas: m.n, en_una_partida: !!m.run })),
  premio_por_nivel: { paginas: MREW, experiencia: MXP },
  regalo_diario: DAILY,
  retos_zona_libre: RSD.DRILL.map(d => ({ id: d.k, meta: d.n, texto: d.t, absoluto: !!d.abs })),
  fuente: fuente({ misiones: lineaDe('data.js', 'const MIS'), retos: lineaDe('data.js', 'const DRILL'), premios: lineaDe('ui.js', 'const MREW') })
};
const logros = {
  version: 1,
  descripcion: 'Los 30 logros de Run Scooter. «condicion» es la regla original, para rehacerla igual.',
  logros: RSD.ACH.map(([id, nombre, descripcion, estrellas, cond, regalo]) => ({ id, nombre, descripcion, estrellas, regalo: regalo || null, condicion: String(cond) })),
  fuente: fuente({ tabla: lineaDe('data.js', 'const ACH') })
};
const mentores = {
  version: 1,
  descripcion: 'Los 8 mentores de Run Scooter: los personajes de Orbe que acompañan a la editora de EMSAY en el prólogo (R12). Enseñan una habilidad por un favor o por una clase pagada.',
  mentores: RSD.MENT.map(m => ({ id: m.id, nombre: m.name, barrio: m.barrio, vehiculo_favorito: m.vfav, frase: m.frase, biografia: m.bio, aspecto: m.look, habilidad: m.hab, efecto: m.desc, ventaja: m.perk || null, regala_vehiculo: m.veh || null, favor: { texto: m.favor, contador: m.key, meta: m.n }, precio_clase: m.price, color: m.col })),
  fuente: fuente({ tabla: lineaDe('data.js', 'const MENT') })
};
const cosmeticos = {
  version: 1,
  descripcion: 'El vestuario de Run Scooter: casco, ropa, pintura, estela, piel, pelo y mascota. «precio» va en páginas; «precio_estrellas_rs» se paga con las estrellas de Orbe (decisión del autor del 28-nov-2026, ver monedas.json) y «logro» es de Run Scooter.',
  categorias: Object.fromEntries(Object.entries(RSD.COS).map(([cat, items]) => [cat, items.map(c => ({ id: c.id, nombre: c.name, color: c.c || null, colores: c.a ? [c.a, c.b] : null, pelo: c.hair || null, precio: c.p ?? null, precio_estrellas_rs: c.st ?? null, logro: c.ach || null, especial: !!c.e }))])),
  fuente: fuente({ tabla: lineaDe('data.js', 'const COS') })
};
const ciudad = {
  version: 1,
  descripcion: 'La vida de Orbe en Run Scooter: el escalafón, el ranking de la ciudad, los rivales, los eventos de cada día y los consejos.',
  escalafon: RSD.RANKS.map((nombre, i) => ({ nivel: i + 1, nombre, experiencia: RSD.RANKXP[i] })),
  ranking: RSD.CITY.map(([nombre, puntos]) => ({ nombre, puntos })),
  rivales: RSD.RIV.map(([nombre, color]) => ({ nombre, color })),
  eventos_por_dia: RSD.EVT.map((e, dia) => ({ dia, id: e.id, nombre: e.name, efecto: e.desc, cartel: e.bill })),
  consejos: RSD.TIPS,
  fuente: fuente({ escalafon: lineaDe('data.js', 'const RANKS'), ranking: lineaDe('data.js', 'const CITY'), rivales: lineaDe('data.js', 'const RIV'), eventos: lineaDe('data.js', 'const EVT'), consejos: lineaDe('data.js', 'const TIPS') })
};

/* 9. Los sonidos: cada efecto se graba como una receta de capas (tono o ruido) llamando a su versión original sin sonar */
const recetas = {};
const AU = RSD.AU;
AU.ctx = { currentTime: 0, state: 'running' }; AU.sfxOn = 1; AU.combo = 0; AU.comboT = -9; AU.pumpLv = 0;
const capas = [];
AU.tone = (f, t, dur, type = 'square', vol = 0.15, f2 = 0) => capas.push({ capa: 'tono', hz: +f.toFixed(2), inicio_s: +t.toFixed(3), dura_s: dur, onda: type, volumen: vol, hz_final: f2 || null });
AU.noise = (t, dur, vol, fc, type = 'bandpass', dest = null, q = 1) => capas.push({ capa: 'ruido', inicio_s: +t.toFixed(3), dura_s: dur, volumen: vol, filtro: type, hz_filtro: fc, q });
for (const m of leer('audio.js').matchAll(/case '(\w+)':/g)) {
  capas.length = 0; AU.combo = 0; AU.comboT = -9; AU.sfx(m[1]);
  recetas[m[1]] = capas.map(c => ({ ...c, inicio_s: +(c.inicio_s - 0.005).toFixed(3) }));
}
const sonidos = {
  version: 1,
  descripcion: 'Los efectos de Run Scooter, todos sintetizados con WebAudio (sin archivos). Cada uno es una lista de capas que suenan juntas. «coin» sube un semitono por cada página seguida (hasta 12); «pump» sube con el impulso.',
  efectos: recetas,
  musica: {
    tempo_base: AU.tempo, estilos: ['rock', 'electronica', 'mezcla'],
    descripcion: 'Rock (guitarra con distorsión, bajo y batería) y electrónica (bombo a negras, bajo y arpegios); en «mezcla» alterna por edición. Pasos de semicorchea; la tonalidad cambia por zona.',
    ...(() => { const s = leer('audio.js'); const lit = re => vm.runInNewContext('(' + s.match(re)[1] + ')'); return { progresion_rock: lit(/RP = (\[\[.*?\]\])/), progresion_electronica: lit(/EP = (\[\[.*?\]\])/), tonalidades: lit(/KEY = (\[[^\]]*\])/), riff: lit(/RIFF = (\[[^\]]*\])/), arpegio: lit(/ARP = (\[[^\]]*\])/) }; })()
  },
  fuente: fuente({ efectos: lineaDe('audio.js', 'sfx(k)'), musica: lineaDe('audio.js', 'sched()') })
};

/* 10. Escribir o comprobar */
const salida = { 'monedas.json': monedas, 'vehiculos.json': vehiculos, 'zonas.json': zonas, 'paginas.json': paginas, 'obstaculos.json': obstaculos, 'poderes.json': poderes, 'entregas.json': entregas, 'carrera.json': carrera, 'misiones.json': misiones, 'logros.json': logros, 'mentores.json': mentores, 'cosmeticos.json': cosmeticos, 'ciudad.json': ciudad, 'sonidos.json': sonidos };
const texto = o => JSON.stringify(o, null, 1) + '\n';
if (COMPROBAR) {
  /* lo que se compara son los datos. No cuentan la versión ni el commit de la fuente, ni las líneas de archivo:línea: si Run Scooter
     avanzó o movió su código sin cambiar los datos, sigue bien. Las líneas se ponen al día al volver a exportar; aquí solo se avisa */
  const sinFuente = t => t.replace(/Run Scooter [^"(]*\(RunRunZero [^)"]*\)/g, 'Run Scooter (RunRunZero)');
  const sinLineas = t => sinFuente(t).replace(/(RunRunZero\/src\/[\w.\/-]+):\d+/g, '$1');
  const actual = f => fs.existsSync(path.join(DEST, f)) ? fs.readFileSync(path.join(DEST, f), 'utf8') : null;
  const mal = Object.entries(salida).filter(([f, o]) => actual(f) === null || sinLineas(actual(f)) !== sinLineas(texto(o))).map(([f]) => f);
  const movidas = Object.entries(salida).filter(([f, o]) => !mal.includes(f) && sinFuente(actual(f)) !== sinFuente(texto(o))).map(([f]) => f);
  console.log(mal.length ? '✗ contenido/run-city no coincide con Run Scooter ' + versionRS + ' (' + commit + '): ' + mal.join(', ') + '\n  Vuelve a exportar: node juego/herramientas/exportar-run-scooter.mjs'
    : '✓ contenido/run-city coincide con Run Scooter ' + versionRS + ' (' + commit + ', ' + Object.keys(salida).length + ' archivos)'
      + (movidas.length ? '\n  · las líneas de las fuentes se movieron en ' + movidas.join(', ') + ': se ponen al día con node juego/herramientas/exportar-run-scooter.mjs' : ''));
  process.exit(mal.length ? 1 : 0);
}
fs.mkdirSync(DEST, { recursive: true });
for (const [f, o] of Object.entries(salida)) fs.writeFileSync(path.join(DEST, f), texto(o));
console.log('✓ exportado de Run Scooter ' + commit + ': ' + Object.keys(salida).join(', ') + ' → contenido/run-city/');
console.log('  ' + vehiculos.vehiculos.length + ' vehículos, ' + zonas.zonas.length + ' zonas, ' + paginas.paginas.length + ' páginas, ' + obstaculos.obstaculos.length + ' obstáculos, ' + Object.keys(recetas).length + ' sonidos, ' + misiones.misiones.length + ' misiones, ' + logros.logros.length + ' logros, ' + mentores.mentores.length + ' mentores');
