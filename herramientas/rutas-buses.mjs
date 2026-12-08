#!/usr/bin/env node
/* Run City · El Metro 3D · rutas reales de buses (corredores troncales y alimentadores), calculadas una sola vez.
   - Cada ruta se traza con el GPS común del motor (motor/src/mundo/gps.js) sobre la red de calles del Valle de Aburrá
     (mundo/valle/ciudad/red-gps.json), con las mismas coordenadas que usa el juego.
   - La altura de cada punto sale del relieve de los sectores (comun/sector-formato.js), igual que bajada-palmas.mjs,
     para que el bus y los paraderos queden apoyados sobre el terreno real y la pendiente afecte la conducción.
   - Cubre dos corredores troncales (50 km/h, estacionCorredor) y tres rutas alimentadoras (40 km/h, paraderoAlimentador)
     enlazadas con estaciones reales del Metro en el norte, centro, occidente, suroriente y sur del valle.
   Escribe contenido/metro/rutas-buses.json.
   Uso: node herramientas/rutas-buses.mjs [--comprobar] */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RedGPS } from '../motor/src/mundo/gps.js';
import { decodificar, normalizarIndice } from '../comun/sector-formato.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const MUNDO = join(RAIZ, 'mundo/valle/ciudad/');
const SALIDA = join(RAIZ, 'contenido/metro/rutas-buses.json');
const leer = f => JSON.parse(readFileSync(f, 'utf8'));
const indice = normalizarIndice(leer(MUNDO + 'indice.json'));
const PASO_M = 15;

/* Definición de las 5 rutas reales del valle (coordenadas de contenido/run-city/hitos-valle.json e indice.json). */
const DEFINICIONES = [
  {
    id: 'corredor_1',
    codigo: 'C1',
    nombre: 'Corredor Troncal 1 · Belén — Aranjuez',
    tipo: 'corredor',
    vmax_kmh: 50,
    modeloBus: 'corredor',
    modeloParadero: 'estacionCorredor',
    color: '#0077b6',
    zona: 'Centro y Nororiente',
    descripcion: 'Corredor troncal de carril exclusivo entre Belén, Industriales, el Centro, Hospital y Aranjuez.',
    paradas: [
      { id: 'belen', nombre: 'Parque de Belén', p: [10597.5, 23932], transbordo: null, demanda: 'alta' },
      { id: 'industriales', nombre: 'Estación Industriales', p: [13909.0, 23832.7], transbordo: 'A', demanda: 'alta' },
      { id: 'san_antonio', nombre: 'Estación San Antonio', p: [14362.6, 25583.9], transbordo: 'A/B/T', demanda: 'alta' },
      { id: 'hospital', nombre: 'Estación Hospital', p: [15091.8, 27469.6], transbordo: 'A', demanda: 'media' },
      { id: 'aranjuez', nombre: 'Parque de Aranjuez', p: [15977.2, 29643.8], transbordo: null, demanda: 'alta' }
    ]
  },
  {
    id: 'corredor_2',
    codigo: 'C2',
    nombre: 'Corredor Troncal 2 · Laureles — Centro',
    tipo: 'corredor',
    vmax_kmh: 50,
    modeloBus: 'corredor',
    modeloParadero: 'estacionCorredor',
    color: '#0077b6',
    zona: 'Occidente y Centro',
    descripcion: 'Recorrido troncal entre los parques de Laureles, el Estadio, Cisneros y Parque Berrío.',
    paradas: [
      { id: 'laureles_2', nombre: 'Segundo Parque de Laureles', p: [11610.7, 25136.9], transbordo: null, demanda: 'media' },
      { id: 'laureles_1', nombre: 'Primer Parque de Laureles', p: [12008.7, 25762.5], transbordo: null, demanda: 'media' },
      { id: 'estadio', nombre: 'Estación Estadio', p: [12400.0, 26482.5], transbordo: 'B', demanda: 'alta' },
      { id: 'cisneros', nombre: 'Plaza Cisneros', p: [14075.9, 25615.9], transbordo: 'B', demanda: 'alta' },
      { id: 'berrio', nombre: 'Parque Berrío', p: [14627.8, 26012.0], transbordo: 'A', demanda: 'alta' }
    ]
  },
  {
    id: 'alimentador_poblado',
    codigo: 'A1',
    nombre: 'Alimentador Suroriental · El Poblado',
    tipo: 'alimentador',
    vmax_kmh: 40,
    modeloBus: 'alimentador',
    modeloParadero: 'paraderoAlimentador',
    color: '#1b8a5a',
    zona: 'El Poblado',
    descripcion: 'Ruta alimentadora por las lomas de El Poblado, enlazando las estaciones Poblado y Aguacatala.',
    paradas: [
      { id: 'est_poblado', nombre: 'Estación Poblado', p: [13513.6, 21840.7], transbordo: 'A', demanda: 'alta' },
      { id: 'parque_poblado', nombre: 'Parque del Poblado', p: [14201.8, 21480.5], transbordo: null, demanda: 'media' },
      { id: 'lleras', nombre: 'Parque Lleras', p: [14782.4, 21512.6], transbordo: null, demanda: 'media' },
      { id: 'provenza', nombre: 'Provenza', p: [14933.2, 21283.5], transbordo: null, demanda: 'media' },
      { id: 'est_aguacatala', nombre: 'Estación Aguacatala', p: [13080.3, 19726.6], transbordo: 'A', demanda: 'alta' }
    ]
  },
  {
    id: 'alimentador_sur',
    codigo: 'A2',
    nombre: 'Alimentador Sur · Envigado — Sabaneta',
    tipo: 'alimentador',
    vmax_kmh: 40,
    modeloBus: 'alimentador',
    modeloParadero: 'paraderoAlimentador',
    color: '#1b8a5a',
    zona: 'Envigado y Sabaneta',
    descripcion: 'Conexión alimentadora entre los parques principales de Envigado y Sabaneta con la Línea A.',
    paradas: [
      { id: 'est_envigado', nombre: 'Estación Envigado', p: [11664.7, 17749.1], transbordo: 'A', demanda: 'alta' },
      { id: 'parque_envigado', nombre: 'Parque de Envigado', p: [12362.0, 17428.1], transbordo: null, demanda: 'alta' },
      { id: 'las_vegas', nombre: 'Sabaneta Las Vegas', p: [10090.8, 15606.9], transbordo: null, demanda: 'media' },
      { id: 'parque_sabaneta', nombre: 'Parque de Sabaneta', p: [9372.2, 15118.6], transbordo: null, demanda: 'alta' },
      { id: 'est_sabaneta', nombre: 'Estación Sabaneta', p: [9208.1, 15723.6], transbordo: 'A', demanda: 'alta' }
    ]
  },
  {
    id: 'alimentador_norte',
    codigo: 'A3',
    nombre: 'Alimentador Norte · Bello — Niquía',
    tipo: 'alimentador',
    vmax_kmh: 40,
    modeloBus: 'alimentador',
    modeloParadero: 'paraderoAlimentador',
    color: '#1b8a5a',
    zona: 'Bello y Niquía',
    descripcion: 'Ruta alimentadora del norte del valle conectando Madera, Calle 44, el Parque de Bello y Niquía.',
    paradas: [
      { id: 'est_madera', nombre: 'Estación Madera', p: [15986.8, 33274.1], transbordo: 'A', demanda: 'alta' },
      { id: 'calle_44', nombre: 'Calle 44 · Bello', p: [15664.5, 33904.9], transbordo: null, demanda: 'media' },
      { id: 'est_bello', nombre: 'Estación Bello', p: [16158.1, 34954.5], transbordo: 'A', demanda: 'alta' },
      { id: 'parque_bello', nombre: 'Parque de Bello', p: [15896.5, 35545.5], transbordo: null, demanda: 'alta' },
      { id: 'est_niquia', nombre: 'Estación Niquía', p: [17275.6, 35745.6], transbordo: 'A', demanda: 'alta' }
    ]
  }
];

/* 1) Red del GPS común del motor sobre mundo/valle/ciudad/red-gps.json */
const red = RedGPS.desdeArchivo(leer(MUNDO + 'red-gps.json'));

/* 2) Relieve de los sectores (igual que mundo.js y bajada-palmas.mjs) */
const T = indice.tamano_m;
const cache = new Map();
function sector(x, z) {
  const id = 'V' + Math.floor(x / T) + '_' + Math.floor(z / T);
  if (!cache.has(id)) {
    const f = MUNDO + id + '.json';
    cache.set(id, existsSync(f) ? decodificar(leer(f)) : null);
  }
  return cache.get(id);
}
function altura(x, z) {
  const s = sector(x, z);
  if (!s?.relieve) return null;
  const r = s.relieve;
  const paso = (s.tamano_m || T) / Math.max(1, r.nx - 1);
  const u = (x - s.origen[0]) / paso;
  const v = (z - s.origen[1]) / paso;
  const i = Math.max(0, Math.min(r.nx - 2, Math.floor(u)));
  const j = Math.max(0, Math.min(r.nz - 2, Math.floor(v)));
  const f = Math.min(1, Math.max(0, u - i));
  const g = Math.min(1, Math.max(0, v - j));
  const h = r.alturas_m;
  const k = j * r.nx + i;
  const ha = h[k], hb = h[k + 1], hc = h[k + r.nx], hd = h[k + r.nx + 1];
  return f + g <= 1
    ? ha + (hb - ha) * f + (hc - ha) * g
    : hd + (hc - hd) * (1 - f) + (hb - hd) * (1 - g);
}
const red1 = n => Math.round(n * 10) / 10;
const red3 = n => Math.round(n * 1000) / 1000;

function construirRuta(def) {
  const camino = [];
  const marcasParadas = [];
  for (let i = 0; i < def.paradas.length - 1; i++) {
    const origen = i === 0 ? def.paradas[0].p : camino[camino.length - 1];
    const destino = def.paradas[i + 1].p;
    const tramo = red.ruta(origen, destino);
    if (!tramo?.puntos?.length) {
      throw new Error(`El GPS no encontró ruta para ${def.id} entre ${def.paradas[i].nombre} y ${def.paradas[i + 1].nombre}`);
    }
    if (i === 0) {
      camino.push(tramo.puntos[0]);
      marcasParadas.push({ parada: def.paradas[0], indiceCrudo: 0 });
    }
    for (let k = 1; k < tramo.puntos.length; k++) {
      const p = tramo.puntos[k];
      const u = camino[camino.length - 1];
      if (Math.hypot(p[0] - u[0], p[1] - u[1]) > 0.5) camino.push(p);
    }
    marcasParadas.push({ parada: def.paradas[i + 1], indiceCrudo: camino.length - 1 });
  }

  /* Remuestrear cada <= PASO_M metros conservando los índices exactos de cada parada */
  const fino = [camino[0]];
  const idxFinoParada = new Map([[0, 0]]);
  for (let i = 1; i < camino.length; i++) {
    const p = camino[i - 1], q = camino[i];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const n = Math.max(1, Math.ceil(L / PASO_M));
    for (let k = 1; k <= n; k++) {
      fino.push([p[0] + (q[0] - p[0]) * (k / n), p[1] + (q[1] - p[1]) * (k / n)]);
    }
    idxFinoParada.set(i, fino.length - 1);
  }

  let acum = 0;
  const puntos = fino.map((p, i) => {
    if (i) acum += Math.hypot(p[0] - fino[i - 1][0], p[1] - fino[i - 1][1]);
    const y = altura(p[0], p[1]);
    return [red1(p[0]), red1(p[1]), y == null ? null : red1(y), Math.round(acum)];
  });

  const paradas = marcasParadas.map(({ parada, indiceCrudo }) => {
    const idx = idxFinoParada.get(indiceCrudo) ?? 0;
    const pt = puntos[idx];
    let dx = 0, dz = 0;
    if (idx > 0) {
      for (let k = idx - 1; k >= 0; k--) {
        const vx = pt[0] - puntos[k][0], vz = pt[1] - puntos[k][1];
        if (Math.hypot(vx, vz) >= 0.5) { dx = vx; dz = vz; break; }
      }
    }
    if (Math.hypot(dx, dz) < 0.5 && idx < puntos.length - 1) {
      for (let k = idx + 1; k < puntos.length; k++) {
        const vx = puntos[k][0] - pt[0], vz = puntos[k][1] - pt[1];
        if (Math.hypot(vx, vz) >= 0.5) { dx = vx; dz = vz; break; }
      }
    }
    const rumbo = Math.atan2(dx, dz);
    return {
      id: parada.id,
      nombre: parada.nombre,
      transbordo: parada.transbordo,
      demanda: parada.demanda,
      p: [pt[0], pt[1]],
      y: pt[2],
      metros: pt[3],
      rumbo_rad: red3(rumbo)
    };
  });

  /* Desnivel acumulado positivo y negativo para caracterizar las lomas */
  let sube = 0, baja = 0;
  for (let i = 1; i < puntos.length; i++) {
    const ya = puntos[i - 1][2], yb = puntos[i][2];
    if (ya == null || yb == null) continue;
    const d = yb - ya;
    if (d > 0) sube += d;
    else baja += -d;
  }

  const sinAltura = puntos.filter(p => p[2] == null).length;
  return {
    id: def.id,
    codigo: def.codigo,
    nombre: def.nombre,
    tipo: def.tipo,
    vmax_kmh: def.vmax_kmh,
    modeloBus: def.modeloBus,
    modeloParadero: def.modeloParadero,
    color: def.color,
    zona: def.zona,
    descripcion: def.descripcion,
    metros: Math.round(acum),
    desnivel_sube_m: Math.round(sube),
    desnivel_baja_m: Math.round(baja),
    paradas,
    puntos,
    _sinAltura: sinAltura
  };
}

const rutasBrutas = DEFINICIONES.map(construirRuta);
const sinAlturaTotal = rutasBrutas.reduce((s, r) => s + r._sinAltura, 0);
const rutas = rutasBrutas.map(({ _sinAltura, ...r }) => r);

const salida = {
  version: 1,
  fuente: 'herramientas/rutas-buses.mjs: trazadas con el GPS común del motor (motor/src/mundo/gps.js) sobre mundo/valle/ciudad/red-gps.json y el relieve real de los sectores del Valle de Aburrá',
  nota: 'Rutas de buses de El Metro 3D (juego/src/modos/rutas-buses.js). Cada punto es [x, z, altura_m, metros desde el origen]; z al norte.',
  rutas
};

const texto = JSON.stringify(salida).replace(/\],\[/g, '],\n[') + '\n';

if (process.argv.includes('--comprobar')) {
  const viejo = existsSync(SALIDA) ? readFileSync(SALIDA, 'utf8') : '';
  if (viejo !== texto) {
    console.error('contenido/metro/rutas-buses.json no está al día: corre node herramientas/rutas-buses.mjs');
    process.exit(1);
  }
  console.log(`rutas-buses.json al día (${rutas.length} rutas, ${sinAlturaTotal} puntos sin altura)`);
} else {
  writeFileSync(SALIDA, texto);
  console.log(`rutas-buses.json generado: ${rutas.length} rutas (${Math.round(Buffer.byteLength(texto) / 1024)} KB, ${sinAlturaTotal} sin altura)`);
  for (const r of rutas) {
    console.log(`  [${r.codigo}] ${r.nombre} · ${r.metros} m · ${r.paradas.length} paradas · +${r.desnivel_sube_m} m / -${r.desnivel_baja_m} m · ${r.puntos.length} pts`);
  }
}
