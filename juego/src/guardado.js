import { BASE_PROGRESO } from './progreso/niveles.js';
export const CLAVE = 'runcity.v1';
export const BASE = Object.freeze({
v: 1, paginas: 0, hojas: 0, creditos: 0, vehiculo: 'foot', comprados: ['foot'],
estrellas: 0, logros: [], cosComprados: [], mentoresHechos: [],
cos: { casco: 'h0', ropa: 'r0', pintura: 'p0', piel: 's0', pelo: 'k0', estela: 't0', mascota: 'm0', espalda: 'e0' },
perdidas: [], pistas: [], entregas: 0, distancia_m: 0,
prologoVisto: false, prologo: { mision: 0, paso: 0, contador: 0, terminado: false },
racha: { record: 0, partidas: 0, tutorial: false },
bici: { hab: 0, salto: 0, caballito: 0, guia: false },
albumValle: [],
progreso: BASE_PROGRESO,
carreras: { ayudas: true, calle: { corridas: 0, ganadas: 0, mejorPuesto: 0, mejorVuelta: 0 }, pista: { corridas: 0, ganadas: 0, mejorPuesto: 0, mejorVuelta: 0 }, ovalo: { corridas: 0, ganadas: 0, mejorPuesto: 0, mejorVuelta: 0 } },
ajustes: { palanca: 'flotante', tamano: 116, opacidad: 0.82, zurdo: false, vueloFijo: false, sinPrisa: false, leerEnVoz: false, sonido: true, menosMovimiento: false, calidad: 'auto', seguirSola: false, manejo: 'libre', escalaUi: 1, sensibilidadCamara: 1, invertirCamara: false, autoAlSubir: false, perspectiva: 'justa', hora: 'ciclo', clima: 'cambia', vibrar: true, mundoCurvo: true, idioma: '', musica: true, volumenMusica: 0.7, golpes: true },
hora: 7.5,
pos: null, creado: 0,
aparcado: { id: '', mundo: '', x: 0, z: 0, rumbo: 0 },
viajeLlegada: false,
llegarAvion: false,
vueloSecuencia: 0, vuelo: { id: 0, origen: '', destino: '' },
mundo: 'orbe', posValle: null, posGuatape: null,
valleVistos: [],
acto1: { v: 0, paso: 0, estaciones: [], terminado: false, carrera: 0, empezadas: [], misiones: [], ultima: '' },
seguridad: [], acuatico: 'lancha', encargosHechos: 0, cablesUsados: 0,
acto2: { v: 0, paso: 0, estaciones: [], terminado: false, carrera: 0, empezadas: [], misiones: [], ultima: '' },
guatape: { paso: 0, halladas: 0, empezada: false, terminada: false },
acto3: { v: 0, paso: 0, estaciones: [], terminado: false, carrera: 0, empezadas: [], misiones: [], ultima: '' },
edicionProg: { activa: '', hechas: [], bienvenidaVista: false, stats: { bici_m: 0, ciclovia_m: 0, viajes: 0, barrios: [], estaciones: [] },
modos: { maquinista: { turnos: 0, mejor: 0, paradas: 0, perfectas: 0 },
prestamo: { turnos: 0, mejor: 0, renovaciones: 0, amonestaciones: 0, suspensiones: 0 },
palmas: { bajadas: 0, mejores: { alto: 0, mirador: 0, curvas: 0, poblado: 0 }, medallas: { alto: '', mirador: '', curvas: '', poblado: '' } },
apoyo: { turnos: 0, temporadas: 0, abiertas: [], zonas: [] },
monitoreo: { turnos: 0, mejor: 0, cumplidos: 0, movidas: 0, reparadas: 0 },
puesto: { turnos: 0, mejor: 0, cumplidos: 0, despachos: 0, faltas: 0 },
tecnico: { turnos: 0, mejor: 0, cumplidos: 0, reparadas: 0 },
balance: { turnos: 0, mejor: 0, cumplidos: 0, bicis: 0 },
mecanico: { turnos: 0, mejor: 0, cumplidos: 0, reparadas: 0, perfectas: 0 },
bodega: { turnos: 0, mejor: 0, cumplidos: 0, clasificadas: 0, camiones: 0 },
anfitrion: { turnos: 0, mejor: 0, cumplidos: 0, atendidos: 0, enojados: 0 },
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
album: []
});
function mezclar(base, dato) {
if (Array.isArray(base)) return Array.isArray(dato) ? dato.slice(0, 500) : base.slice();
if (base && typeof base === 'object') { const out = {}; for (const k of Object.keys(base)) out[k] = mezclar(base[k], dato && typeof dato === 'object' ? dato[k] : undefined); return out; }
if (base === null) return Array.isArray(dato) && dato.length === 2 && dato.every(Number.isFinite) ? dato : null;
return typeof dato === typeof base && (typeof dato !== 'number' || Number.isFinite(dato)) ? dato : base;
}
let ranuraActual = '';
let base = CLAVE;
export function fijarBase(b = CLAVE) { base = b || CLAVE; return base; }
export const claveBase = () => base;
export function ranura(nombre = '') { ranuraActual = nombre ? '.' + nombre : ''; return base + ranuraActual; }
const clave = () => base + ranuraActual;
export function existe(almacen = globalThis.localStorage) {
try { return almacen.getItem(clave()) !== null || (!!ranuraActual && almacen.getItem(base) !== null); } catch (e) { return false; }
}
const poner = (a, k, v) => { try { a.setItem(k, v); return true; } catch (e) { return false; } }, hay = (a, k) => { try { return a.getItem(k) !== null; } catch (e) { return false; } };
export const carga = { danada: false, recuperada: false };
function sistemaPideMenosMovimiento() { try { return !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches; } catch (err) { return false; } }
export function cargar(almacen = globalThis.localStorage) {
let dato = null; carga.danada = carga.recuperada = false;
const leer = k => { const t = almacen.getItem(k); if (!t) return null; const d = JSON.parse(t); if (!d || typeof d !== 'object' || Array.isArray(d)) throw Error('dañada'); return d; };
const lugares = ranuraActual && !hay(almacen, clave()) ? [base] : [clave()];
try { dato = leer(lugares[0]); if (dato) poner(almacen, lugares[0] + '.copia', almacen.getItem(lugares[0])); }
catch (e) {
dato = null; carga.danada = true; try { poner(almacen, lugares[0] + '.danada', almacen.getItem(lugares[0])); } catch (err) { }
try { dato = leer(lugares[0] + '.copia'); carga.recuperada = !!dato; } catch (err) { dato = null; }
}
const e = mezclar(BASE, dato);
if (typeof dato?.ajustes?.menosMovimiento !== 'boolean') e.ajustes.menosMovimiento = sistemaPideMenosMovimiento();
if (!e.creado) e.creado = Date.now();
if (!e.comprados.includes('foot')) e.comprados.unshift('foot');
for (const k of ['paginas', 'hojas', 'creditos', 'estrellas']) e[k] = Math.max(0, Math.floor(e[k]));
return e;
}
export function guardar(e, almacen = globalThis.localStorage) { if (!esMia(almacen)) return false; try { almacen.setItem(clave(), JSON.stringify(e)); return true; } catch (err) { return false; } }
const yo = Math.random().toString(36).slice(2) + Date.now().toString(36); let tomada = false;
const claveDuena = () => base + '.duena';
export function tomar(almacen = globalThis.localStorage) { tomada = poner(almacen, claveDuena(), yo); return tomada; }
export function esMia(almacen = globalThis.localStorage) { if (!tomada) return true; try { const d = almacen.getItem(claveDuena()); return d === null || d === yo; } catch (e) { return true; } }
export function alPerderla(f, ventana = globalThis) { ventana.addEventListener?.('storage', e => { if (e.key === claveDuena() && e.newValue && e.newValue !== yo) f(); }); }
export const exportar = (e) => JSON.stringify({ juego: 'run-city', v: 1, fecha: new Date().toISOString().slice(0, 10), partida: e });
export function leerCopia(texto) {
let o = null; try { o = JSON.parse(String(texto).trim()); } catch (e) { return null; }
if (o?.juego !== 'run-city' || !o.partida || typeof o.partida !== 'object' || Array.isArray(o.partida)) return null;
return mezclar(BASE, o.partida);
}
export function traer(partida, almacen = globalThis.localStorage) { try { const t = almacen.getItem(clave()); if (t) poner(almacen, clave() + '.antes', t); } catch (e) { } return guardar(partida, almacen); }
export const leerIdioma = (a = globalThis.localStorage) => a?.getItem('runcity.idioma') || '';
export const anotarIdioma = (id, a = globalThis.localStorage) => { try { a?.setItem('runcity.idioma', id); return true; } catch { return false; } };
