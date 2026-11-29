/* Run City · juego/orbe/ciudad.js — cómo se llena Orbe con lo genérico del motor (motor/src/mundo/generico.js).
   El motor pone las reglas (nada sobre vías, ciclorrutas, agua ni hitos; anclado a la ladera; con una semilla y sin
   guardarse); aquí va lo que es de Orbe: el estilo de manzana de cada barrio (sus zonas de Run Scooter, plan § 4.0) y
   dónde no se construye: el río con sus orillas, el mar y la playa, el aeropuerto, la Plaza de la Rotativa y los hitos
   (las pistas del Señor Lugares tienen que poderse encontrar). Cambiar un estilo es cambiar una palabra. */
import { generarGenerico } from '../../motor/src/mundo/generico.js';
import { alturaSector } from '../../motor/src/mundo/sectores-3d.js';

/** El estilo de manzana de cada barrio de Orbe (docs/arte/paletas-run-city.json, barrios_orbe). */
export const ESTILO_POR_ZONA = Object.freeze({
  zona_01: 'centro',  // Plaza de la Rotativa: la Portada, el centro editorial
  zona_02: 'barrio',  // Barrio Tinta
  zona_03: 'puerto',  // Puerto Viejo: bodegas
  zona_04: 'barrio',  // Barrio Brújula
  zona_05: 'barrio',  // Pequeña Lagos
  zona_06: 'parque',  // Parque de las Hojas
  zona_07: 'centro',  // Alameda del Correo
  zona_08: 'costa',   // Malecón del Caribe: casas bajas de playa
  zona_09: 'loma',    // Loma Alta
  zona_10: 'loma',    // Mirador del Río
  zona_11: 'centro',  // Ribera Central
  zona_12: 'campo',   // Ruta de la Costa
  zona_13: 'ninguno', // Distrito Pista: el aeropuerto queda despejado
  zona_14: 'campo',   // Colina del Viento
  zona_15: 'parque',  // Bosque de Lagos
  mar: 'ninguno',
});

function distanciaPolilinea(x, z, ps) {
  let d = Infinity;
  for (let i = 1; i < ps.length; i++) {
    const [ax, az] = ps[i - 1], [bx, bz] = ps[i], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
    const t = l2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)) : 0;
    d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return d;
}

/** Dónde no se construye en Orbe. ambiente: docs/orbe/ambiente-v1.json; hitos: los de los sectores. */
export function prohibidoEnOrbe(ambiente, hitos = []) {
  const rio = ambiente.rio, mar = ambiente.mar, orilla = rio.ancho_m / 2 + rio.banco_m + 6;
  const puntos = hitos.filter(h => Array.isArray(h.posicion)).map(h => h.posicion);
  return (x, z) => {
    if (distanciaPolilinea(x, z, rio.puntos) < orilla) return true;                       // el río y sus orillas
    if (z < mar.franja_sur_m + 45) return true;                                           // el mar y la playa del sur
    if (x > 2500 && (z > 1500 || z < 500)) return true;                                   // las celdas de mar del oriente
    if (x > 2480 && x < 2920 && z > 540 && z < 1440) return true;                         // el aeropuerto y su pista
    if (Math.hypot(x - 1350, z - 1110) < 36) return true;                                 // la Plaza de la Rotativa (rodeada de edificios)
    for (const [hx, hz] of puntos) if (Math.hypot(x - hx, z - hz) < 15) return true;     // los hitos y las pistas del Señor Lugares
    return false;
  };
}

function dentroPoligono(x, z, pol) {
  let ok = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const [ax, az] = pol[i], [bx, bz] = pol[j];
    if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) ok = !ok;
  }
  return ok;
}

/** La función que MundoSectores llama, una vez por versión de cada celda visible. */
export function genericoDeOrbe(ambiente, { semilla = 'orbe-g0' } = {}) {
  return ({ sector, vecinos, celda }) => {
    const todos = [sector, ...vecinos];
    const hitos = todos.flatMap(s => s.hitos || []);
    const huellasHitos = hitos.filter(h => Array.isArray(h.huella)).map(h => ({ id: h.id, huella: h.huella }));
    const altura = (x, z) => { for (const s of todos) { const h = alturaSector(s, x, z); if (h !== undefined) return h >= 1 ? h : undefined; } return undefined; };
    const tramos = todos.flatMap(s => s.tramos);
    const objetosBase = [...todos.flatMap(s => s.objetos), ...huellasHitos];
    const r = generarGenerico({
      id: sector.id, celda, semilla, estilo: ESTILO_POR_ZONA[sector.zona] ?? 'barrio', altura,
      tramos, objetos: objetosBase, prohibido: prohibidoEnOrbe(ambiente, hitos),
    });
    /* la Plaza de la Rotativa: el cruce de tres vías en el Kilómetro Cero, con un anillo de árboles libre de vías y muros (V6) */
    if (celda[0] <= 1350 && 1350 < celda[2] && celda[1] <= 1110 && 1110 < celda[3]) {
      const libreDeVias = (x, z) => tramos.every(t => distanciaPolilinea(x, z, t.puntos) > t.ancho_m / 2 + 2.5);
      const todosEdif = [...objetosBase, ...r.objetos];
      const libreDeMuros = (x, z) => !todosEdif.some(o => o.huella && (dentroPoligono(x, z, o.huella) || distanciaPolilinea(x, z, [...o.huella, o.huella[0]]) < 2.5));
      for (const radio of [24, 31]) for (let k = 0; k < 24; k++) {
        const a = (k + (radio === 31 ? 0.5 : 0)) / 24 * Math.PI * 2, x = 1350 + Math.cos(a) * radio, z = 1110 + Math.sin(a) * radio, y = altura(x, z);
        if (y !== undefined && libreDeVias(x, z) && libreDeMuros(x, z)) r.arboles.push({ x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100, y: Math.round(y * 100) / 100, escala: 1.05, tipo: k % 3 === 0 ? 1 : 0 });
      }
    }
    return r;
  };
}
