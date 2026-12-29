/* Run City · el guardado versionado del juego (runcity.v1, en el almacenamiento local del navegador; no sale del celular).
   Se mezcla con la base campo por campo y con su tipo, para que un guardado viejo o dañado nunca rompa el juego.
   Cuando el motor traiga su guardado versionado con migraciones, este archivo lo usa por debajo. */
import { BASE_PROGRESO } from './progreso/niveles.js';
export const CLAVE = 'runcity.v1';
export const BASE = Object.freeze({
  v: 1, paginas: 0, hojas: 0, creditos: 0, vehiculo: 'foot', comprados: ['foot'],
  estrellas: 0, logros: [], cosComprados: [], mentoresHechos: [],   // las estrellas: el prestigio de Orbe (decisión del autor del 28-nov); los logros ya premiados y mentores completados
  cos: { casco: 'h0', ropa: 'r0', pintura: 'p0', piel: 's0', pelo: 'k0', estela: 't0', mascota: 'm0', espalda: 'e0' },
  perdidas: [], pistas: [], entregas: 0, distancia_m: 0,
  prologoVisto: false, prologo: { mision: 0, paso: 0, contador: 0, terminado: false },
  racha: { record: 0, partidas: 0, tutorial: false },
  /* N2 (20‑dic): la bici de pedal: la habilidad (0..1), los récords del salto limpio (m) y del caballito (s), y si ya vio la guía */
  bici: { hab: 0, salto: 0, caballito: 0, guia: false },
  /* B8 (21‑dic): las estampillas del álbum del valle ya recogidas (ids de contenido/run-city/album-valle.json) */
  albumValle: [],
  /* 25‑dic: los 100 niveles, las 10 temporadas y lo que es del jugador (progreso/niveles.js) */
  progreso: BASE_PROGRESO,
  /* 13‑dic (N4): las carreras de carros de Orbe (modos/carreras.js). Por modo: las corridas, las ganadas, el mejor puesto y la mejor
     vuelta (s). «ayudas»: el control de tracción y el adelantar solo (se pueden quitar) */
  carreras: { ayudas: true, calle: { corridas: 0, ganadas: 0, mejorPuesto: 0, mejorVuelta: 0 }, pista: { corridas: 0, ganadas: 0, mejorPuesto: 0, mejorVuelta: 0 }, ovalo: { corridas: 0, ganadas: 0, mejorPuesto: 0, mejorVuelta: 0 } },
  ajustes: { palanca: 'flotante', tamano: 116, opacidad: 0.82, zurdo: false, vueloFijo: false, sinPrisa: false, leerEnVoz: false, sonido: true, menosMovimiento: false, calidad: 'auto', seguirSola: false, manejo: 'libre', escalaUi: 1, sensibilidadCamara: 1, invertirCamara: false, autoAlSubir: false, perspectiva: 'justa', hora: 'ciclo', clima: 'cambia', vibrar: true, mundoCurvo: true, idioma: '', musica: true, volumenMusica: 0.7, golpes: true },
  hora: 7.5,   // la hora de Orbe (el día sigue donde quedó)
  pos: null, creado: 0,
  aparcado: { id: '', mundo: '', x: 0, z: 0, rumbo: 0 },
  viajeLlegada: false,   // el viaje del mapa a un punto de la otra ciudad: al llegar, a la calle más cercana de ese punto   // el vehículo dejado al bajarse (id vacío: ninguno; mundo vacío: en la mochila)
  llegarAvion: false,   // ruta 2a: el vuelo al valle aterriza en el aeropuerto de Rionegro (se cumple al llegar y vuelve a false)
  vueloSecuencia: 0, vuelo: { id: 0, origen: '', destino: '' },   // § 2c (#53): el viaje a otro mundo, pendiente hasta llegar (vuelo-persistente.js)
  mundo: 'orbe', posValle: null, posGuatape: null,   // F3/F4: el mundo donde quedó (orbe, valle o guatape) y su lugar; el progreso es uno solo
  valleVistos: [],                 // F3: lo que ya contaron el Señor Lugares, Gómez y Rosalba en el valle
  /* F3: el acto 1 en el valle: su versión (v; el acto de otra versión vuelve a empezar), el paso, las estaciones visitadas,
     los metros de la carrera, las misiones empezadas y cumplidas (el premio se da una vez) y la última llegada en el sistema.
     Todo campo del acto debe estar aquí: la mezcla solo conserva lo que la base conoce */
  acto1: { v: 0, paso: 0, estaciones: [], terminado: false, carrera: 0, empezadas: [], misiones: [], ultima: '' },
  /* F4: implementos de seguridad comprados con Hojas/Créditos, vehículo acuático elegido y Actos 2–3 en el valle */
  seguridad: [], acuatico: 'lancha', encargosHechos: 0, cablesUsados: 0,
  acto2: { v: 0, paso: 0, estaciones: [], terminado: false, carrera: 0, empezadas: [], misiones: [], ultima: '' },
  guatape: { paso: 0, halladas: 0, empezada: false, terminada: false },   // 25‑dic: la misión M‑15 (guatape-mision.js)
  acto3: { v: 0, paso: 0, estaciones: [], terminado: false, carrera: 0, empezadas: [], misiones: [], ultima: '' },
  /* las ediciones EnCicla y El Metro, cada una en su ranura (edicion.js): la misión activa, las cumplidas, lo medido en el valle
     y el récord de cada modo. Hasta el 6‑dic no estaba en la base y la mezcla lo borraba al cargar: cada recarga empezaba las
     misiones de nuevo */
  edicionProg: { activa: '', hechas: [], bienvenidaVista: false, stats: { bici_m: 0, ciclovia_m: 0, viajes: 0, barrios: [], estaciones: [] },
    modos: { maquinista: { turnos: 0, mejor: 0, paradas: 0, perfectas: 0 },
      /* los modos arcade de EnCicla (modos/encicla-arcade.js): los récords de cada uno, y lo abierto en el Apoyo */
      prestamo: { turnos: 0, mejor: 0, renovaciones: 0, amonestaciones: 0, suspensiones: 0 },
      palmas: { bajadas: 0, mejores: { alto: 0, mirador: 0, curvas: 0, poblado: 0 }, medallas: { alto: '', mirador: '', curvas: '', poblado: '' } },
      apoyo: { turnos: 0, temporadas: 0, abiertas: [], zonas: [] },
      /* 7‑dic: la Sala de Control de EnCicla (modos/oficios.js): los turnos, el mejor servicio (%), los días con la meta y lo hecho */
      monitoreo: { turnos: 0, mejor: 0, cumplidos: 0, movidas: 0, reparadas: 0 },
      /* 7‑dic: el Puesto de Control de El Metro (modos/oficios.js): los turnos, la mejor puntualidad (%), los turnos con la meta,
         los trenes despachados y las rutas equivocadas */
      puesto: { turnos: 0, mejor: 0, cumplidos: 0, despachos: 0, faltas: 0 },
      /* 7‑dic: el Técnico y el Balance de EnCicla (modos/encicla-campo.js): los turnos, el mejor (❦), los turnos completos y
         lo hecho (las fallas reparadas y las bicis movidas) */
      tecnico: { turnos: 0, mejor: 0, cumplidos: 0, reparadas: 0 },
      balance: { turnos: 0, mejor: 0, cumplidos: 0, bicis: 0 },
      /* 7‑dic: los oficios de turno corto de EnCicla (modos/oficios.js, OFICIOS_PANEL): los turnos, el mejor (❦), los turnos con
         la meta principal y lo hecho en el Mecánico (bicis reparadas y perfectas), la Bodega (piezas clasificadas y camiones
         llenos) y el Anfitrión (personas atendidas y las que se fueron enojadas) */
      mecanico: { turnos: 0, mejor: 0, cumplidos: 0, reparadas: 0, perfectas: 0 },
      bodega: { turnos: 0, mejor: 0, cumplidos: 0, clasificadas: 0, camiones: 0 },
      anfitrion: { turnos: 0, mejor: 0, cumplidos: 0, atendidos: 0, enojados: 0 },
      /* 7‑dic: los rompecabezas de los juegos originales (modos/rompecabezas.js, ROMPECABEZAS de modos/oficios.js): los turnos, el
         mejor (❦ en EnCicla, ◈ en El Metro), los turnos con la meta principal y lo hecho. EnCicla: el Circuito LED, el Tótem
         Óptico, Moravia, el Semaforero, el Despacho, la Línea A y el Roguelite; El Metro: el Metroplús, el Reparto y el cable */
      circuito: { turnos: 0, mejor: 0, cumplidos: 0, resueltos: 0 },
      laser: { turnos: 0, mejor: 0, cumplidos: 0, resueltos: 0 },
      moravia: { turnos: 0, mejor: 0, cumplidos: 0, resueltos: 0 },
      semaforero: { turnos: 0, mejor: 0, cumplidos: 0, vehiculos: 0, choques: 0 },
      despacho: { turnos: 0, mejor: 0, cumplidos: 0, entregas: 0 },
      lineaA: { turnos: 0, mejor: 0, cumplidos: 0, trenes: 0 },
      roguelite: { turnos: 0, mejor: 0, cumplidos: 0, rondas: 0 },
      metroplus: { turnos: 0, mejor: 0, cumplidos: 0, buses: 0, choques: 0 },
      reparto: { turnos: 0, mejor: 0, cumplidos: 0, trenes: 0 },
      cable: { turnos: 0, mejor: 0, cumplidos: 0, resueltos: 0 } } },
  album: []   // 6‑dic: las vistas del valle ya contempladas (modos/perspectivas.js), en cualquier juego
});
function mezclar(base, dato) {
  if (Array.isArray(base)) return Array.isArray(dato) ? dato.slice(0, 500) : base.slice();
  if (base && typeof base === 'object') { const out = {}; for (const k of Object.keys(base)) out[k] = mezclar(base[k], dato && typeof dato === 'object' ? dato[k] : undefined); return out; }
  if (base === null) return Array.isArray(dato) && dato.length === 2 && dato.every(Number.isFinite) ? dato : null;
  return typeof dato === typeof base && (typeof dato !== 'number' || Number.isFinite(dato)) ? dato : base;
}
/* la ranura: Orbe II guarda aparte, en «runcity.v1.orbe-ii», para que el guardado de
   hoy nunca reciba una posición de la tierra nueva. La primera vez arranca de una copia del de hoy: las mismas coordenadas
   valen en los dos mundos, porque lo de hoy no se movió (O2‑B1: migrar el guardado sin mover lo de hoy) */
let ranuraActual = '';
/* (15‑dic) la segunda versión del juego (Run City Directo, variante.js) guarda en su propia clave, «runcity-directo.v1», con las
   mismas ranuras: las dos versiones nunca se pisan la partida. La original sigue en «runcity.v1», como siempre */
let base = CLAVE;
export function fijarBase(b = CLAVE) { base = b || CLAVE; return base; }
export const claveBase = () => base;
export function ranura(nombre = '') { ranuraActual = nombre ? '.' + nombre : ''; return base + ranuraActual; }
const clave = () => base + ranuraActual;
/* si ya hay una partida en esta clave y ranura (o en la de la clave sin ranura, de donde arranca la primera vez) */
export function existe(almacen = globalThis.localStorage) {
  try { return almacen.getItem(clave()) !== null || (!!ranuraActual && almacen.getItem(base) !== null); } catch (e) { return false; }
}
const poner = (a, k, v) => { try { a.setItem(k, v); return true; } catch (e) { return false; } }, hay = (a, k) => { try { return a.getItem(k) !== null; } catch (e) { return false; } };
/* cómo salió la última carga: dañada y, si se pudo, recuperada de la copia */
export const carga = { danada: false, recuperada: false };
function sistemaPideMenosMovimiento() { try { return !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches; } catch (err) { return false; } }
export function cargar(almacen = globalThis.localStorage) {
  let dato = null; carga.danada = carga.recuperada = false;
  /* (29‑dic, H08 de la auditoría) una partida dañada no se pierde en silencio: se intenta con la última copia buena (la que se deja en cada
     carga que sale bien), lo dañado queda aparte por si se puede rescatar, y el juego lo cuenta (principal.js) */
  const leer = k => { const t = almacen.getItem(k); if (!t) return null; const d = JSON.parse(t); if (!d || typeof d !== 'object' || Array.isArray(d)) throw Error('dañada'); return d; };
  const lugares = ranuraActual && !hay(almacen, clave()) ? [base] : [clave()];
  try { dato = leer(lugares[0]); if (dato) poner(almacen, lugares[0] + '.copia', almacen.getItem(lugares[0])); }
  catch (e) {
    dato = null; carga.danada = true; try { poner(almacen, lugares[0] + '.danada', almacen.getItem(lugares[0])); } catch (err) { /* sin almacén */ }
    try { dato = leer(lugares[0] + '.copia'); carga.recuperada = !!dato; } catch (err) { dato = null; }
  }
  const e = mezclar(BASE, dato);
  /* A‑2 (F7): mientras el guardado no diga nada, «Menos movimiento» empieza como lo pida el sistema (prefers-reduced-motion) */
  if (typeof dato?.ajustes?.menosMovimiento !== 'boolean') e.ajustes.menosMovimiento = sistemaPideMenosMovimiento();
  if (!e.creado) e.creado = Date.now();
  if (!e.comprados.includes('foot')) e.comprados.unshift('foot');
  for (const k of ['paginas', 'hojas', 'creditos', 'estrellas']) e[k] = Math.max(0, Math.floor(e[k]));
  return e;
}
export function guardar(e, almacen = globalThis.localStorage) { if (!esMia(almacen)) return false; try { almacen.setItem(clave(), JSON.stringify(e)); return true; } catch (err) { return false; } }

/* (H09) dos ventanas con la misma partida se pisaban el avance. Ahora la partida es de la última que se abrió (o de la que diga «Jugar
   aquí»): lo anota en «<clave>.duena», y las demás dejan de guardar y avisan */
const yo = Math.random().toString(36).slice(2) + Date.now().toString(36); let tomada = false;
const claveDuena = () => base + '.duena';
export function tomar(almacen = globalThis.localStorage) { tomada = poner(almacen, claveDuena(), yo); return tomada; }
export function esMia(almacen = globalThis.localStorage) { if (!tomada) return true; try { const d = almacen.getItem(claveDuena()); return d === null || d === yo; } catch (e) { return true; } }
export function alPerderla(f, ventana = globalThis) { ventana.addEventListener?.('storage', e => { if (e.key === claveDuena() && e.newValue && e.newValue !== yo) f(); }); }

/* (H10) la copia que se lleva el jugador: un texto con su partida entera. No lleva nada personal, y al traerla se revisa campo por campo */
export const exportar = (e) => JSON.stringify({ juego: 'run-city', v: 1, fecha: new Date().toISOString().slice(0, 10), partida: e });
export function leerCopia(texto) {
  let o = null; try { o = JSON.parse(String(texto).trim()); } catch (e) { return null; }
  if (o?.juego !== 'run-city' || !o.partida || typeof o.partida !== 'object' || Array.isArray(o.partida)) return null;
  return mezclar(BASE, o.partida);
}
export function traer(partida, almacen = globalThis.localStorage) { try { const t = almacen.getItem(clave()); if (t) poner(almacen, clave() + '.antes', t); } catch (e) { /* sin almacén */ } return guardar(partida, almacen); }

/* el idioma elegido se anota también aparte (25‑dic): hay que saberlo antes de abrir la partida, y vale para las dos versiones y los mundos */
export const leerIdioma = (a = globalThis.localStorage) => a?.getItem('runcity.idioma') || '';
export const anotarIdioma = (id, a = globalThis.localStorage) => { try { a?.setItem('runcity.idioma', id); return true; } catch { return false; } };
