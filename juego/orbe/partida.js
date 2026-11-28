/* Run City · juego/orbe/partida.js — la partida de Orbe, con el guardado versionado del motor (nucleo/guardado.js).
   Guarda dónde quedaste, en qué vehículo y lo recorrido en las ciclorrutas. No guarda datos personales.
   - Versión 2. La versión 1 era la de la primera escena (clave «run-city.orbe.v1», sin sobre): se importa una vez. */
import { Almacen } from '../../motor/src/nucleo/guardado.js';

export const CLAVE = 'run-city.orbe', CLAVE_V1 = 'run-city.orbe.v1';
const ANCHO = 3000, ALTO = 2000;

export function validarPartida(d, ids) {
  if (!d || d.mundo !== 'orbe-g0' || !Number.isFinite(d.x) || !Number.isFinite(d.z) || d.x < 0 || d.x >= ANCHO || d.z < 0 || d.z >= ALTO || !Number.isFinite(d.rumbo)) return null;
  if (!ids.includes(d.vehiculo) || !Number.isFinite(d.distancia) || d.distancia < 0 || !Number.isSafeInteger(d.cruces) || d.cruces < 0) return null;
  return { mundo: 'orbe-g0', x: d.x, z: d.z, rumbo: Math.atan2(Math.sin(d.rumbo), Math.cos(d.rumbo)), vehiculo: d.vehiculo, distancia: d.distancia, cruces: d.cruces };
}

export function partida(ids, { almacenamiento } = {}) {
  const almacen = new Almacen({ clave: CLAVE, version: 2, almacenamiento, validar: d => validarPartida(d, ids), migraciones: { 1: d => d } });
  return {
    leer() {
      const d = almacen.leer(); if (d) return d;
      /* la de la primera escena: { version: 1, mundo, x, z, rumbo, vehiculo, distancia, cruces } */
      try {
        const viejo = (almacenamiento === undefined ? globalThis.localStorage : almacenamiento)?.getItem(CLAVE_V1);
        const v = viejo && validarPartida(JSON.parse(viejo), ids);
        if (v && almacen.escribir(v)) return v;
      } catch { /* nada que importar */ }
      return null;
    },
    escribir: d => almacen.escribir(d),
    get persistente() { return almacen.persistente; },
  };
}
