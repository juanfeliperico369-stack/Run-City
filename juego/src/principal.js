import { THREE, cargarMotor } from './motor.js';
import { GPS, claseIcono } from './gps.js';
import { Cine } from './cine.js';
import { ResolucionDinamica } from './resolucion-dinamica.js';
import { Acabado } from './acabado.js';
import { arteDeBarrios, conEmblematicos } from './valle-compartido.js';
import { MundoOrbe, CORTE } from './mundo.js';
import { Jugador } from './jugador.js';
import { Entrada } from './provisional/entrada.js';
import { CamaraProvisional } from './provisional/camara.js';
import { CamaraSeccion5 } from './camara-seccion5.js';
import { Hud } from './hud.js';
import { pintar, accionPrincipal } from './iconos.js';
import { Sonido } from './sonido.js';
import { Coleccionables } from './coleccionables.js';
import { Prologo } from './prologo.js';
import { verViaje } from './viaje.js';
import { Aparcar } from './aparcar.js';
import { Carrera } from './carrera.js';
import { Racha } from './racha.js';
import * as G from './guardado.js';
import { fijarSinPrisa, factorPlazo } from './tiempo.js';
import { iniciarVoz, fijarLectura, lecturaActiva, vozDisponible } from './voz.js';
import { pendiente, prepararVuelo, resolverVuelo } from './vuelo-persistente.js';
import { aplicarTema } from './tema.js';
import { Ambiente } from './ambiente.js';
import { Vida } from './vida.js';
import { CalleViva } from './calle-viva.js';
import { Personas } from './personas.js';
import { Trenes } from './trenes.js';
import { Cabinas } from './cabinas.js';
import { PaseoCable } from './paseo-cable.js';
import { PaseoRiel } from './paseo-riel.js';
import { ValleLejano } from './valle-lejano.js';
import { Lejos } from './lejos.js';
import { Perspectivas } from './modos/perspectivas.js';
import { Maquinista } from './modos/maquinista.js';
import { EnCiclaArcade, MODOS_ARCADE, MEDALLA, PRESTAMO, TECNICO, BALANCE } from './modos/encicla-arcade.js';
import { Carreras, CARRERAS, reloj as relojCarrera } from './modos/carreras.js';
import { SalaEncicla, PuestoMetro, OficioEncicla, OFICIOS_PANEL, ROMPECABEZAS } from './modos/oficios.js';
import { PUESTO } from './modos/puesto-control.js';
import { SALA, hhmm } from './modos/sala-control.js';
import { TraficoPrincipal, usarCicloCruce } from './trafico-principal.js';
import { TraficoVivo } from './trafico-vivo.js';
import { UtileriaMundo } from './utileria.js';
import { informePrueba, posicionEnIndice } from './diagnostico.js';
import { Vegetacion } from './vegetacion.js';
import { Monte } from './monte.js';
import { Valle } from './valle.js';
import { Interiores } from './interiores.js';
import { EncargosVivos } from './encargos-vivos.js';
import { GuatapePostales, POSTALES_GUATAPE } from './guatape-postales.js';
import { Companero } from './companero.js';
import { fichaLogro, resumenLogros } from './logros.js';
import { AgendaMentores, resumenAgenda, habilidadesDe } from './agenda-mentores.js';
import { filtroPorId, siguienteFiltro, componerPostal } from './postal.js';
import { detectarEdicion, cargarDatosEdicion, EdicionDerivada } from './edicion.js';
import { VARIANTES, detectarVariante, aplicarInicio, vestirPagina } from './variante.js';
import { LucesSemaforo } from './semaforos.js';
import { hoy as hoyEnElValle, horas as horasEvento } from './calendario.js';
import { AlbumValle, PREMIO as PREMIO_ALBUM } from './album-valle.js';
import { vestuarioDe } from '../../comun/modelos/personaje.js';
import { crearMentorValle } from '../../comun/modelos/mentores-valle.js';
import { ICONOS_MONEDA } from '../../comun/ui/valle-hud.js';
const $ = id => document.getElementById(id);
const json = r => fetch(r).then(x => { if (!x.ok) throw new Error(r + ': ' + x.status); return x.json(); });
const C = '../contenido/run-city/';
const MUNDOS = {
'orbe-ii': { base: '../mundo/orbe/expansion-v2/ciudad/', nombre: 'la República Insular de Orbe' },
valle: { base: '../mundo/valle/ciudad/', nombre: 'el Valle de Aburrá', campoPos: 'posValle', radio: [340, 440], semaforos: 'semaforos.json' },
guatape: { base: '../mundo/guatape/ciudad/', nombre: 'Guatapé y la Piedra del Peñol', campoPos: 'posGuatape', radio: [520, 620] }
};
const PRECARGA = { base: null, indice: null };
async function elegirMundo(edCfg = null, variante = VARIANTES.original) {
const isla = document.querySelector('meta[name="run-city-mundo"]')?.content || 'orbe', ranuraIsla = isla === 'orbe' ? '' : isla;
let id = edCfg ? 'valle' : new URLSearchParams(location.search).get('mundo');
if (!id) try { id = JSON.parse(localStorage.getItem(G.claveBase() + (ranuraIsla ? '.' + ranuraIsla : '')) || localStorage.getItem(G.claveBase()) || 'null')?.mundo; } catch (e) { id = null; }
if (!id && variante.mundoInicial) id = variante.mundoInicial;
if (!id || id === 'orbe') id = isla;
G.ranura(edCfg ? edCfg.id : (id === 'valle' || id === 'guatape' ? ranuraIsla : id === 'orbe' ? '' : id));
if (id === 'orbe') return null;
if (!MUNDOS[id]) throw Error('Mundo desconocido: ' + id);
const r = await fetch(MUNDOS[id].base + 'indice.json');
if (!r.ok) throw Error('No se pudo cargar ' + MUNDOS[id].nombre + ': ' + r.status);
const i = await r.json();
if (!Array.isArray(i.sectores) || i.sectores.length === 0 || !Array.isArray(i.limites)) throw Error('Falta parte de ' + MUNDOS[id].nombre);
PRECARGA.base = MUNDOS[id].base; PRECARGA.indice = i;
return id;
}
async function iniciar() {
const edCfg = detectarEdicion();
usarCicloCruce(edCfg?.id || 'run-city');
const variante = edCfg ? VARIANTES.original : detectarVariante();
G.fijarBase(variante.clave); vestirPagina(variante);
const mundoId = await elegirMundo(edCfg, variante);
const hud = new Hud({});
hud.carga(edCfg ? 'Cargando ' + edCfg.nombre + '…' : 'Cargando el motor…', 0.05);
const motor = await cargarMotor();
hud.carga(edCfg ? 'Cargando el diario de ' + edCfg.nombre + '…' : 'Cargando el contenido de Run Scooter…', 0.15);
const [datosEdicion, zonas, vehiculos, cosmeticos, paginas, sonidos, prologo, guion, misiones, pistas, rachaCfg, logrosCat, prestigioCfg, mentoresCat, agendaCfg, sonidosPropios] = await Promise.all([
edCfg ? cargarDatosEdicion(edCfg) : Promise.resolve(null),
...['zonas', 'vehiculos', 'cosmeticos', 'paginas', 'sonidos', 'prologo', 'guion', 'misiones-prologo', 'pistas-senor-lugares', 'racha-editorial'].map(n => json(C + n + '.json')),
json(C + 'logros-estrellas.json').catch(() => null),
json(C + 'prestigio-y-rival-orbe.json').catch(() => null),
json(C + 'mentores.json').catch(() => null),
json(C + 'agenda-mentores-orbe.json').catch(() => null),
json(C + 'sonidos-run-city.json').catch(() => null)
]);
const tema = aplicarTema(await json('../comun/ui/temas.json').catch(() => null));
const partidaNueva = !G.existe();
const guardado = G.cargar();
if (partidaNueva) aplicarInicio(guardado, variante);
fijarSinPrisa(!!guardado.ajustes.sinPrisa); iniciarVoz(); fijarLectura(!!guardado.ajustes.leerEnVoz);
const calidad = guardado.ajustes.calidad === 'auto' ? (Math.min(innerWidth, innerHeight) < 500 ? 'media' : 'alta') : guardado.ajustes.calidad;
const lienzo = $('lienzo');
const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: calidad !== 'baja', powerPreference: 'high-performance' });
render.setPixelRatio(Math.min(devicePixelRatio || 1, calidad === 'alta' ? 2 : calidad === 'media' ? 1.5 : 1));
render.shadowMap.enabled = calidad !== 'baja'; render.shadowMap.type = calidad === 'alta' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
const escena = new THREE.Scene();
const cielo = new THREE.Color('#5fb3c9'), horizonte = new THREE.Color('#e8e4c4');
escena.background = cielo.clone(); escena.fog = new THREE.Fog(horizonte.clone(), 320, 980);
const hemi = new THREE.HemisphereLight('#e8f4ff', '#7a6448', 1.5); escena.add(hemi);
const sol = new THREE.DirectionalLight('#fff3d6', 2.4); sol.castShadow = true; sol.shadow.mapSize.set(calidad === 'alta' ? 2048 : 1024, calidad === 'alta' ? 2048 : 1024);
const lado = calidad === 'alta' ? 90 : 70;
Object.assign(sol.shadow.camera, { left: -lado, right: lado, top: lado, bottom: -lado, near: 10, far: 320 }); sol.shadow.bias = -0.0006; escena.add(sol, sol.target);
const camara3 = new THREE.PerspectiveCamera(46, 1, 0.5, 2200);
const acabado = new Acabado(render, { calidad, firma: new URLSearchParams(location.search).get('firma') || 'run-city' });
hud.carga(mundoId ? 'Armando ' + MUNDOS[mundoId].nombre + '…' : 'Armando la isla de Orbe…', 0.3);
const radioMundo = MUNDOS[mundoId]?.radio ? MUNDOS[mundoId].radio[calidad === 'baja' ? 0 : 1] : calidad === 'baja' ? 620 : 820;
const [piezasValle, arteValle, tipologias, personalidades, vidaCiudad, cfgSeguridad] = await Promise.all([
...(mundoId === 'valle' ? ['hitos-valle', 'arte-barrios-valle', 'tipologias-medellin', 'personalidades-valle'].map(n => json(C + n + '.json').catch(() => null)) : [null, null, null, null]),
json(C + 'vida-ciudad.json').catch(() => null),
json(C + 'implementos-seguridad.json').catch(() => null)
]);
const arteGuatape = mundoId === 'guatape' ? {
'Malecón y Zócalos de Guatapé': { id: 'zocalos_guatape', fachadas: ['#f4efe6', '#f7f3eb', '#1e5aa8', '#f2c14e', '#c95d3c', '#2a9d8f', '#e76f51'], techos: ['#b85032', '#a8442a', '#c96242'] },
'La Piedra del Peñol': { id: 'finca_oriente', fachadas: ['#f2ece0', '#e9dec8', '#d9cbb4'], techos: ['#a64a2e', '#944026'] }
} : null;
const arteBarrios = arteGuatape || arteDeBarrios(arteValle);
const piezasActivas = mundoId === 'valle' && piezasValle ? conEmblematicos(piezasValle) : piezasValle;
const mundo = new MundoOrbe({ escena, zonas, base: mundoId ? MUNDOS[mundoId].base : '../mundo/orbe/ciudad/', radio: radioMundo, piezas: piezasActivas, arteBarrios, tipologias, semaforos: mundoId ? MUNDOS[mundoId].semaforos || null : null });
mundo.decoradoHasta = calidad === 'alta' ? Infinity : calidad === 'media' ? 140 : 70; mundo.sombraHasta = lado + 60;
mundo.detalleExtra = calidad === 'alta' ? 200 : calidad === 'media' ? 120 : 60;
const previo = PRECARGA.base === mundo.base ? PRECARGA.indice : null; PRECARGA.indice = null;
const indice = await mundo.iniciar(previo);
const pideCine = new URLSearchParams(location.search).get('cine');
const conPersonas = mundoId === 'valle' && !!personalidades?.arquetipos?.length && pideCine !== '0' && new URLSearchParams(location.search).get('personas') !== '0';
const cine = new Cine({ render, escena, mundo, calidad, activo: pideCine === '1', gente: pideCine !== '0' && (mundoId === 'valle' || mundoId === 'guatape'), personalidades, peatones: !conPersonas });
const enValle = indice.tipo === 'valle', enGuatape = indice.tipo === 'embalse';
if (enValle && mundo.mar) mundo.mar.visible = false;
if (enGuatape && mundo.mar) { mundo.mar.geometry.dispose(); mundo.mar.geometry = new THREE.PlaneGeometry(5200, 4200, 52, 42); mundo.mar.position.set(2500, -0.05, -2000); }
mundo.conMar = !enValle;
const campoPos = MUNDOS[mundoId]?.campoPos || 'pos';
const aeropuerto = enValle && guardado.llegarAvion ? (indice.puertas || []).find(p => p.id === 'aeropuerto_rionegro') : null;
if (enValle && guardado.llegarAvion) guardado.llegarAvion = false;
const inicioBase = edCfg ? edCfg.inicio : (enValle || enGuatape) ? (aeropuerto ? aeropuerto.posicion : indice.inicio.posicion) : prologo.inicio.posicion;
let inicio = posicionEnIndice(guardado[campoPos], indice) ? guardado[campoPos] : inicioBase;
const armando = (edCfg ? 'Armando ' + edCfg.nombre : mundoId ? 'Armando ' + MUNDOS[mundoId].nombre : 'Armando la isla de Orbe') + '…';
await mundo.asegurar(inicio[0], inicio[1], f => hud.carga(armando, 0.3 + 0.4 * f));
if (guardado.viajeLlegada) { const c = mundo.calleCercana(inicio[0], inicio[1], 400); if (c) inicio = c; guardado.viajeLlegada = false; }
if (mundo.agua(...inicio) && !mundo.superficie(...inicio).puente) { inicio = inicioBase; await mundo.asegurar(...inicio); }
inicio = mundo.resolver(inicio[0], inicio[1], .45, mundo.superficie(...inicio).h);
const ambiente = new Ambiente({ escena, sol, hemi, mundo, calidad, hora: guardado.hora, semilla: 7 });
ambiente.camara = camara3; ambiente.ajustar(guardado.ajustes);
const vida = new Vida({ escena, mundo, calidad });
const calleViva = new CalleViva({ escena, mundo, calidad, semilla: 23, estaciones: indice.estaciones || [], activo: new URLSearchParams(location.search).get('calle') !== '0' && (enValle || enGuatape) });
let tCalleViva = 0;
calleViva.alEvento = (tipo, d) => { if (tipo === 'ladra') sonido.tocar('bark'); else if (d && d.texto && performance.now() > tCalleViva) { tCalleViva = performance.now() + 60000; hud.avisar(d.texto); } };
const personas = new Personas({ escena, mundo, calidad, semilla: 31, personalidades, calleViva, estaciones: indice.estaciones || [], reloj: () => trafico.t, activo: conPersonas });
const trenes = new Trenes({ escena, mundo });
const cabinas = new Cabinas({ escena, mundo });
const paseoCable = new PaseoCable({ cabinas }), paseoRiel = new PaseoRiel({ mundo, trenes }); let paseo = paseoCable;
const valleLejano = enValle ? new ValleLejano({ escena, base: MUNDOS.valle.base }) : null;
const perspectivas = enValle ? new Perspectivas({ mundo, ambiente, hud, lejano: valleLejano, escena, camara3, corte: CORTE, lienzo, guardado, alGuardar: () => G.guardar(guardado) }) : null;
const lejos = enValle ? new Lejos({ escena, mundo, render, base: MUNDOS.valle.base.replace(/ciudad\/$/, 'lejos/'), calidad, lejano: valleLejano, ambiente }) : null;
if (lejos) mundo.sueloFuera = (x, z) => lejos.alturaEn(x, z);
if (lejos) mundo.cajasFuera = (x, z) => lejos.cajasEn(x, z);
const saludo = { t: 0, ya: new Set() };
const vegetacion = new Vegetacion({ escena, mundo, calidad });
const monte = lejos ? new Monte({ escena, mundo, calidad }) : null;
const parquesCerca = (x, z, r) => { const out = []; for (const sd of mundo.datos.values()) for (const h of sd.hitos) if (h.tipo === 'parque' && h.posicion && Math.hypot(h.posicion[0] - x, h.posicion[1] - z) < r) out.push(h); return out.sort((a, b) => Math.hypot(a.posicion[0] - x, a.posicion[1] - z) - Math.hypot(b.posicion[0] - x, b.posicion[1] - z)); };
for (const h of parquesCerca(inicio[0], inicio[1], 700).slice(0, 4)) vida.bandada(h.posicion[0], h.posicion[1], 8);
const costaCerca = (x, z) => { let m = null, d = Infinity; for (const c of indice.costa || []) { const k = Math.hypot(c[0] - x, c[1] - z); if (k < d) { d = k; m = c; } } return m ? { x: m[0], z: m[1], d } : null; };
if (!enValle) { const c = costaCerca(inicio[0], inicio[1]); if (c) vida.gaviotasEn(c.x, c.z); }
let tVida = 0;
const repartirVida = (x, z) => {
for (const h of parquesCerca(x, z, 260)) {
if (vida.bandadas.some(b => Math.hypot(b.x - h.posicion[0], b.z - h.posicion[1]) < 20)) continue;
const lejos = vida.bandadas.find(b => Math.hypot(b.x - x, b.z - z) > 450);
if (lejos) { if (vida.moverBandada(lejos, h.posicion[0], h.posicion[1])) break; }
else if (vida.palomas.length < 32 && vida.bandada(h.posicion[0], h.posicion[1], 8).n) break;
}
const g = vida.centroGaviotas, c = enValle ? null : costaCerca(x, z); if (g && c && c.d < 500 && Math.hypot(g[0] - x, g[1] - z) > 320) vida.moverGaviotas(c.x, c.z);
};
hud.carga(edCfg ? 'Llamando a ' + edCfg.guia + '…' : 'Llamando a la editora de EMSAY…', 0.75);
const vestuario = vestuarioDe(guardado.cos, cosmeticos, prestigioCfg?.pinturas_prestigio);
const jugador = new Jugador({ escena, mundo, vehiculos, vestuario, x: inicio[0], z: inicio[1], rumbo: (prologo.inicio.rumbo_grados || 0) * Math.PI / 180, pasoArcade: motor.pasoArcade, choquePared: motor.choquePared, seguridadSuelo: motor.seguridadSuelo });
const vehInicial = edCfg && guardado.vehiculo === 'foot' && edCfg.vehiculoInicial !== 'foot' ? edCfg.vehiculoInicial : guardado.vehiculo;
if (vehiculos.vehiculos.some(v => v.id === vehInicial)) jugador.cambiarVehiculo(vehInicial);
jugador.aplicarSeguridad(guardado.seguridad);
jugador.elegirAcuatico(guardado.acuatico || 'lancha');
jugador.habBici = guardado.bici.hab || 0; if (jugador.biciJ) jugador.biciJ.hab = jugador.habBici;
const aparcar = new Aparcar({ escena, mundo, jugador, guardado, mundoId: mundoId || 'orbe', boton: $('b-bajarse') });
const trafico=new TraficoPrincipal({motor:motor.Trafico,escena,mundo,calidad,activo:!!mundoId&&new URLSearchParams(location.search).get('trafico')!=='0'});
const vivo=new TraficoVivo({motor:motor.Trafico,escena,mundo,calidad,principal:trafico,personas,activo:trafico.activo&&enValle&&new URLSearchParams(location.search).get('vivo')!=='0'});trafico.vivo=vivo;
if(enValle&&vivo.activo){if(mundo.busLineas?.length)vivo.ponerRutas(mundo.busLineas);else json('../contenido/metro/rutas-buses.json').then(d=>vivo.ponerRutas(d?.rutas)).catch(()=>{});}
if(enValle&&mundo.busLineas?.length){const vistas=[];for(const L of mundo.busLineas)for(const q of L.paradas||[])if(!vistas.some(o=>Math.hypot(o.x-q.p[0],o.z-q.p[1])<30))vistas.push({x:q.p[0],z:q.p[1],nombre:q.nombre});personas.paradasReales=vistas;}
jugador.bloqueaMovimiento=(a,b,r)=>trafico.bloquea(a,b,r)||vivo.bloquea(a,b,r)||personas.bloquea(a,b,r);
const semaforos = new LucesSemaforo(escena, mundo);
const terreno = { getHeight: (x, z) => mundo.superficie(x, -z, 999, true, false).h, getNormal: (x, z) => { const e = 1.5, hx = terreno.getHeight(x + e, z) - terreno.getHeight(x - e, z), hz = terreno.getHeight(x, z + e) - terreno.getHeight(x, z - e); return new THREE.Vector3(-hx, 2 * e, -hz).normalize(); } };
const colisiones = [];
const s5 = motor.CamaraSeccion5;
const camara = s5 ? new CamaraSeccion5({ ...s5, camara3, terreno: (x, z) => mundo.superficie(x, z, 999, true, false).h, aspecto: innerWidth / innerHeight })
: motor.Camara ? new motor.Camara(camara3, { terreno, colisiones }) : new CamaraProvisional(camara3, { terreno, colisiones });
const vertical = () => innerHeight > innerWidth;
if (!s5) { camara.zoom = camara.zoomObj = vertical() ? 0.28 : 0.46; camara.yaw = 0; }
else { camara.perspectiva(guardado.ajustes.perspectiva || 'maqueta'); camara.colocar(jugador.e); }
let sensacionDe = null, lineasK = 0, lineasCuadro = 0;
const lineasVelocidad = k => {
const el = $('lineas-velocidad'); lineasK += (k - lineasK) * 0.12;
if (lineasK < 0.02) { if (!el.hidden) el.hidden = true; return; }
if (el.hidden) el.hidden = false;
el.style.opacity = (lineasK * 0.6).toFixed(2);
if (++lineasCuadro % 3 === 0) el.style.transform = 'rotate(' + (Math.random() * 7.3).toFixed(1) + 'deg) scale(' + (1 + Math.random() * 0.05).toFixed(3) + ')';
};
const ajustarLente = () => { if (!s5 && vertical()) { camara3.fov = Math.max(camara3.fov, 66); camara3.updateProjectionMatrix(); } };
const sonido = new Sonido(sonidosPropios ? { ...sonidos, efectos: { ...sonidosPropios.efectos, ...sonidos.efectos } } : sonidos);
jugador.alGolpe = () => sonido.tocar('stumble');
jugador.alVolverVia = () => hud.avisar('↩ De vuelta a la vía', { ya: true });
const utileria = new UtileriaMundo({ motor: motor.Utileria, escena, mundo, sonido });
sonido.activar(guardado.ajustes.sonido);
const coleccionables = new Coleccionables({ escena, mundo, prologo, guardado });
const [guionValle, guionActo, acto1, actos23, guionActos23] = (enValle || enGuatape) ? await Promise.all([
json(C + 'guion-valle-guatape-extendido.json').then(g => g.lineas || []).catch(() => []),
...(enValle ? [
json(C + 'guion-acto1-valle.json').then(g => g.lineas || []).catch(() => []),
json(C + 'acto1-llegada.json').catch(() => null),
json(C + 'actos-2-3-valle.json').catch(() => null),
json(C + 'guion-actos-2-3-valle.json').then(g => g.lineas || []).catch(() => [])
] : [[], null, null, []])
]) : [[], [], null, null, []];
const valle = enValle ? new Valle({ indice, guardado, hud, guion: guionValle, lineas: [...(Array.isArray(guion) ? guion : []), ...guionActo, ...guionActos23], acto: acto1, actos: actos23?.actos || [], ambiente, cicloviaCerca: (x, z, r) => mundo.ciclovíaCerca(x, z, r), alGuardar: () => G.guardar(guardado) }) : null;
if (valle && mundo.cables) valle.sumarCables(mundo.cables);
if (valle && mundo.busLineas) valle.sumarBuses(mundo.busLineas);
const postalesGuatape = enGuatape ? new GuatapePostales({ escena, guardado, hud, guion: guionValle, alGuardar: () => G.guardar(guardado), alHallar: b => { sonido.tocar('gift'); vida.estallido('papel', b.posicion[0], 0.8, b.posicion[1], 24); } }) : null;
const edicion = datosEdicion ? new EdicionDerivada({ datos: datosEdicion, guardado, hud, alGuardar: () => G.guardar(guardado), alCompletar: () => { sonido.tocar('gift'); vida.estallido('papel', jugador.e.x, jugador.e.y + 0.8, jugador.e.z, 24); } }) : null;
const datosAlbum = enValle ? await json(C + 'album-valle.json').catch(() => null) : null;
const albumValle = datosAlbum ? new AlbumValle({ escena, mundo, datos: datosAlbum, guardado }) : null;
if (albumValle) albumValle.alRecoger = (it, pr) => {
guardado.paginas += PREMIO_ALBUM; hud.billetera(guardado); sonido.tocar('gift');
hud.avisar(`📒 ${it.nombre} (${pr.tiene}/${pr.total}) · ${it.dato}`, { ya: true }); G.guardar(guardado);
};
let calendario = enValle ? hoyEnElValle(new Date(), ambiente.hora) : null, tCalendario = 0;
const activosHoy = new Set((calendario?.eventos || []).filter(e => e.activo).map(e => e.id));
const maquinista = enValle ? new Maquinista({ mundo, trenes, leer: () => entrada.leer(), hud, sonido }) : null;
const mentoresValle = enValle && piezasValle ? (piezasValle.mentores || []).map(m => {
try {
const p = crearMentorValle(m.id); p.raiz.visible = false; p.raiz.rotation.y = -Math.atan2(m.mira[0], m.mira[1]); p.raiz.name = 'mentor:' + m.id;
p.posar({ rapidez: 0, fase: 0, tiempo: 0, enSuelo: true, dt: 0 }); escena.add(p.raiz); return { ...m, p, listo: false };
} catch (e) { console.warn('Mentor ' + m.id + ':', e.message); return null; }
}).filter(Boolean) : [];
const ponerMentores = () => { for (const m of mentoresValle) if (!m.listo && mundo.datos.has(mundo.idSector(m.posicion[0], m.posicion[1]))) { m.p.raiz.position.set(m.posicion[0], mundo.altura(m.posicion[0], m.posicion[1]), -m.posicion[1]); m.p.raiz.visible = true; m.listo = true; } };
for (const [k, svg] of Object.entries(ICONOS_MONEDA)) { const i = document.querySelector('.moneda.' + k + ' > i'); if (i) i.innerHTML = svg; }
if (enValle || enGuatape) { document.body.classList.add('en-valle'); for (const m of document.querySelectorAll('.moneda.hojas, .moneda.creditos')) m.hidden = false; document.querySelector('.moneda.estrellas').hidden = true; }
if (edicion) edicion.aplicarIdentidad();
const prologoJ = new Prologo({ prologo, guion, misiones, pistas, hud, guardado });
const carrera = new Carrera({ escena, mundo, jugador, hud, sonido, camara, lienzo, trafico });
const semilla = Number(new URLSearchParams(location.search).get('semilla')) || Date.now();
const racha = new Racha({ escena, mundo, jugador, hud, sonido, guardado, coleccionables, config: rachaCfg, lanzamiento: prestigioCfg?.lanzamiento_entrega_rodando_b_p7 || null, rival: prestigioCfg?.repartidor_rival_b_p7 || null, semilla, alPausa: si => pausar(si), alGuardar: () => G.guardar(guardado), alFiesta: n => {
vida.estallido('papel', jugador.e.x, jugador.e.y, jugador.e.z, n);
const r = racha.resultado; if (n !== 40 || !r || !r.asegurada) return;
premio('racha-asegurada', 1, 'Primera racha asegurada');
if (bolsillo) premio('racha-bolsillo-asegurada', 1, 'Pulso en 2D');
if (ambiente.noche > 0.5) premio('noche-faroles', 1, 'Edición nocturna');
if (ambiente.clima === 'llovizna') premio('tarde-llovizna', 1, 'Agua de tarde');
if (r.entregas >= 3) premio('racha-larga', 1, 'Racha de ' + r.entregas + ' entregas', true);
if (r.record) premio('racha-record-' + r.ganado, 2, 'Récord de racha');
} });
carrera.alSalir = r => {
if (r.paginas > 0) { guardado.paginas += r.paginas; G.guardar(guardado); }
if (r.distancia >= 1000) premio('carrera-1000', 1, 'Primer kilómetro en la ciclovía');
if (r.distancia >= 2500) premio('carrera-2500', 2, '2,5 km en la ciclovía');
if (r.civico >= 3) premio('carrera-civica', 1, 'Buen ciudadano en la carrera');
};
const premio = (id, n, motivo, repetible = false) => {
if (!repetible && guardado.logros.includes(id)) return false;
if (!repetible) guardado.logros.push(id);
const f = fichaLogro(logrosCat, id);
const et = f?.titulo_aviso || motivo;
guardado.estrellas += n; hud.avisar('★ +' + n + ' · ' + et); G.guardar(guardado); return true;
};
const companero = new Companero({ escena, mundo, id: guardado.cos.mascota || 'm0' });
const aplicarHabilidadesMentores = () => {
const h = !edicion && agendaCfg && mentoresCat ? habilidadesDe(guardado, agendaCfg, mentoresCat).ids : [];
jugador.aplicarHabilidades(h);
racha.brazoCartero = h.includes('brazo');
coleccionables.radioBase = h.includes('ojo') ? 3.2 : 0;
if (h.includes('jetpack') && !guardado.comprados.includes('jetpack')) guardado.comprados.push('jetpack');
return h;
};
aplicarHabilidadesMentores();
const agendaMentores = (!enValle && !enGuatape && !edicion && agendaCfg && mentoresCat)
? new AgendaMentores({ escena, mundo, hud, sonido, guardado, agenda: agendaCfg, mentores: mentoresCat, alGuardar: () => G.guardar(guardado), alFiesta: n => vida.estallido('papel', jugador.e.x, jugador.e.y, jugador.e.z, n), alLogroCompleto: () => premio('mentores-orbe-agenda', 2, 'Escuela completa de Orbe'), alHabilidad: () => aplicarHabilidadesMentores() })
: null;
const COLOR_COS = { m0: '#d8d2c3', t0: '#d8d2c3', t1: '#e6c57a', t2: '#e85d3f', t3: '#26d9f2', t4: '#f7d147' };
const CATS = ['casco', 'ropa', 'pintura', 'piel', 'pelo', 'estela', 'mascota'];
const pinturasExtraPrest = (prestigioCfg?.pinturas_prestigio || []).map(it => ({ id: it.id, nombre: it.nombre, cat: 'pintura', color: (it.colores && it.colores[0]) || '#0e6378', precio: it.precio_estrellas }));
const estelasExtraPrest = (prestigioCfg?.estelas_prestigio_3d || []).map(it => ({ id: it.id, nombre: it.nombre, cat: 'estela', color: (it.colores && it.colores[0]) || '#f4a6c0', precio: it.precio_estrellas }));
const mascotasExtraPrest = (prestigioCfg?.mascotas_prestigio || []).map(it => ({ id: it.id, nombre: it.nombre, cat: 'mascota', color: (it.colores && it.colores[0]) || '#c88d55', precio: it.precio_estrellas }));
const vestuarioPrestigio = () => ({
items: [
...CATS.flatMap(cat => (cosmeticos.categorias[cat] || []).filter(it => it.precio_estrellas_rs > 0).map(it => ({ id: it.id, nombre: it.nombre, cat, color: it.color || (it.colores && it.colores[0]) || COLOR_COS[it.id] || '#cccccc', precio: it.precio_estrellas_rs }))),
...pinturasExtraPrest,
...estelasExtraPrest,
...mascotasExtraPrest
],
estrellas: guardado.estrellas, comprados: guardado.cosComprados, puestos: CATS.map(c => guardado.cos[c]),
alComprar: id => { const it = vestuarioPrestigio().items.find(x => x.id === id); if (!it || guardado.estrellas < it.precio || guardado.cosComprados.includes(id)) return false; guardado.estrellas -= it.precio; guardado.cosComprados.push(id); ponerVestido(it); hud.avisar('★ Estrenaste ' + it.nombre); sonido.tocar('rank'); return true; },
alPoner: id => { const it = vestuarioPrestigio().items.find(x => x.id === id); if (it && guardado.cosComprados.includes(id)) ponerVestido(it); },
refrescar: () => vestuarioPrestigio()
});
const ponerVestido = it => { guardado.cos[it.cat] = it.id; if (it.cat === 'mascota') companero.set(it.id); else if (it.cat !== 'estela') jugador.vestir(vestuarioDe(guardado.cos, cosmeticos, prestigioCfg?.pinturas_prestigio)); G.guardar(guardado); };
let catPersonaje = 'piel';
const CAT_ETIQUETAS = [['piel', 'Piel'], ['pelo', 'Pelo'], ['casco', 'Casco'], ['ropa', 'Ropa'], ['pintura', 'Pintura']];
const elegirCosPaginas = (cat, id, icono) => {
const it = (cosmeticos.categorias[cat] || []).find(x => x.id === id);
if (!it || it.precio_estrellas_rs || it.precio === null) return false;
const gratis = !it.precio || it.precio <= 0;
const tiene = gratis || guardado.cosComprados.includes(id);
if (!tiene) {
if ((guardado.paginas || 0) < it.precio) return false;
guardado.paginas -= it.precio;
guardado.cosComprados.push(id);
hud.avisar(icono + ' Estrenaste ' + it.nombre); sonido.tocar('rank');
} else {
hud.avisar(icono + ' ' + it.nombre); sonido.tocar('click');
}
ponerVestido({ cat, id });
return true;
};
const extrasGaraje = () => ({
...(cfgSeguridad ? {
seguridad: {
items: cfgSeguridad.seguridad || [], hojas: guardado.hojas || 0, creditos: guardado.creditos || 0, comprados: guardado.seguridad || [],
alComprar: id => {
const it = (cfgSeguridad.seguridad || []).find(x => x.id === id);
if (!it || (guardado.seguridad || []).includes(id)) return false;
const mon = it.moneda === 'creditos' ? 'creditos' : 'hojas';
if ((guardado[mon] || 0) < it.precio) return false;
guardado[mon] -= it.precio;
if (!Array.isArray(guardado.seguridad)) guardado.seguridad = [];
guardado.seguridad.push(id);
jugador.aplicarSeguridad(guardado.seguridad);
hud.avisar('🛡 Equipaste ' + it.nombre); sonido.tocar('rank'); G.guardar(guardado); return true;
}
},
acuaticos: {
items: cfgSeguridad.acuaticos || [], actual: jugador.tipoAcuatico || guardado.acuatico || 'lancha',
alElegir: id => {
const it = (cfgSeguridad.acuaticos || []).find(x => x.id === id);
if (!it) return;
guardado.acuatico = id; jugador.elegirAcuatico(id);
hud.avisar('🚤 Flota acuática: ' + it.nombre); G.guardar(guardado);
}
}
} : {}),
personaje: {
paginas: Math.round(guardado.paginas || 0),
catActiva: catPersonaje,
categorias: CAT_ETIQUETAS.map(([id, nombre]) => ({
id, nombre,
items: (cosmeticos.categorias[id] || []).filter(it => !it.precio_estrellas_rs && it.precio !== null)
})),
comprados: guardado.cosComprados,
puestos: { ...guardado.cos },
alTab: cat => { catPersonaje = cat; },
alElegir: (cat, id) => elegirCosPaginas(cat, id, '🧑‍🎨')
},
companeros: {
paginas: Math.round(guardado.paginas || 0),
items: ['mascota', 'estela'].flatMap(cat => (cosmeticos.categorias[cat] || []).filter(it => !it.precio_estrellas_rs && it.precio !== null).map(it => ({ id: it.id, nombre: it.nombre, cat, color: it.color || COLOR_COS[it.id] || '#c9935e', precio: it.precio }))),
comprados: guardado.cosComprados,
puestos: { ...guardado.cos },
alElegir: (cat, id) => elegirCosPaginas(cat, id, cat === 'mascota' ? '🐾' : '✨')
},
refrescar: () => extrasGaraje()
});
const abrirGaraje = alCerrar => { if (circuito?.activo) { hud.avisar('🏁 En la carrera vas en el carro de carreras: termínala para cambiar', { ya: true }); alCerrar?.(); return; } if (arcade?.activo) { hud.avisar((arcade.vehAntes ? '🚚 En medio del modo vas en el camión' : '🚲 En medio del modo vas en la bici') + ' de EnCicla: termínalo para cambiar', { ya: true }); alCerrar?.(); return; } hud.garaje(vehiculos, { vehiculo: jugador.id }, id => { jugador.cambiarVehiculo(id); guardar(); }, vestuarioPrestigio(), extrasGaraje()); hud.alCerrarPanel = alCerrar; };
const camara2d = new THREE.OrthographicCamera(-50, 50, 90, -90, 1, 1200); camara2d.up.set(0, 0, -1);
const pixelNormal = render.getPixelRatio();
const pideResolucion = new URLSearchParams(location.search).get('resolucion');
const resolucion = new ResolucionDinamica({base:pixelNormal,activo:pideResolucion==='auto'||(pideResolucion!=='fija'&&guardado.ajustes.calidad==='auto')});
let bolsillo = false;
const entrarBolsillo = () => { bolsillo = true; document.body.classList.add('bolsillo'); render.setPixelRatio(Math.max(0.2, 160 / Math.min(innerWidth, innerHeight))); tam(); CORTE.uActivo.value = 0; };
const salirBolsillo = () => { if (!bolsillo) return; bolsillo = false; document.body.classList.remove('bolsillo'); render.setPixelRatio(resolucion.ratio); resolucion.limpia(); tam(); CORTE.uActivo.value = 1; };
let pausado = true, enPortada = true, menosMovimiento = guardado.ajustes.menosMovimiento;
let guardadoOK = true;
const guardar = () => { guardado.hora = Math.round(ambiente.hora * 100) / 100; if (jugador.biciJ) guardado.bici.hab = Math.round(jugador.biciJ.hab * 1000) / 1000; guardado.vehiculo = circuito?.activo && circuito.vehAntes ? circuito.vehAntes : arcade?.activo && arcade.vehAntes ? arcade.vehAntes : jugador.id; guardado[campoPos] = [Math.round(jugador.e.x * 10) / 10, Math.round(jugador.e.z * 10) / 10]; const ok = G.guardar(guardado); if (!ok && guardadoOK) hud.avisar('No se pudo guardar. Revisa el almacenamiento antes de cerrar.'); guardadoOK = ok; return ok; };
const tocarCamara = ({ giro = 0, inclinar = 0, zoom = 0, centrar = false, perspectiva = false }) => {
if (centrar) { if (s5) camara.centrar(); else { camara.yaw = -jugador.e.rumbo; camara.pausaManualSeg = 0; if ('pitchOffset' in camara) camara.pitchOffset = 0; } return; }
if (perspectiva) {
if (s5) { const P = camara.perspectiva('siguiente'); guardado.ajustes.perspectiva = P.id; G.guardar(guardado); hud.avisar('Perspectiva: ' + P.nombre); }
else { const zs = [0.28, 0.5, 0.85], i = (zs.findIndex(z => z >= camara.zoomObj - 0.01) + 1) % zs.length; camara.zoomObj = zs[i]; }
return;
}
if (giro || inclinar) { camara.orbitarManual(giro, inclinar); camara.pausaManualSeg = 2.5; }
if (zoom) camara.ajustarZoom(zoom);
};
const entrada = new Entrada({ lienzo, zonaPalanca: $('zona-palanca'), palanca: $('palanca'), perilla: $('perilla'), botones: { saltar: $('b-saltar'), correr: $('b-correr'), freno: $('b-freno'), auto: $('b-auto') }, ajustes: guardado.ajustes, alCamara: tocarCamara });
carrera.entrada = entrada;
const siguienteVehiculo = () => { if (circuito?.activo) { hud.avisar('🏁 En la carrera vas en el carro de carreras: termínala para cambiar', { ya: true }); return; } if (arcade?.activo) { hud.avisar((arcade.vehAntes ? '🚚 En medio del modo vas en el camión' : '🚲 En medio del modo vas en la bici') + ' de EnCicla: termínalo para cambiar', { ya: true }); return; } const lista = vehiculos.vehiculos.map(v => v.id), i = lista.indexOf(jugador.id); jugador.cambiarVehiculo(lista[(i + 1) % lista.length]); hud.avisar(jugador.vehiculo.nombre + ' · ' + jugador.vehiculo.ventaja); sonido.tocar('click'); guardar(); };
const pausar = (si) => { pausado=si; if(si){bucle.pausar();sonido.rodar(0,true);entrada?.soltar();}else bucle.reanudar(); };
let postal = false, filtroPostal = 'natural';
const islaId = document.querySelector('meta[name="run-city-mundo"]')?.content || 'orbe', aquiId = enValle ? 'valle' : enGuatape ? 'guatape' : (mundoId || 'orbe');
const ciudades = [
{ id: islaId, nombre: 'Orbe', icono: '🏝', base: islaId === 'orbe' ? '../mundo/orbe/ciudad/' : MUNDOS[islaId].base },
{ id: 'valle', nombre: 'Valle de Aburrá', icono: '⛰', base: MUNDOS.valle.base },
{ id: 'guatape', nombre: 'Guatapé', icono: '🚤', base: MUNDOS.guatape.base }
];
const gps = new GPS({indice,base:mundoId?MUNDOS[mundoId].base:'../mundo/orbe/ciudad/',hud,posicion:()=>[jugador.e.x,jugador.e.z],pausar,mundos:ciudades,mundoActual:ciudades.some(c=>c.id===aquiId)?aquiId:islaId});
hud.vigilarLetrero(gps.label);
gps.fuenteRadar = p => { const out = gps._radarTramos || (gps._radarTramos = []); out.length = 0; for (const s of mundo.datos.values()) { const T = s.tamano_m || 250, o = s.origen; if (!o || p[0] < o[0] - 200 || p[0] > o[0] + T + 200 || p[1] < o[1] - 200 || p[1] > o[1] + T + 200) continue; const v = s._vial || (s._vial = (s.tramos || []).filter(t => t.red === 'vial')); for (let k = 0; k < v.length; k++) out.push(v[k]); } return out; };
const fondoDe = s => s._fondo || (s._fondo = {
verde: (s.hitos || []).filter(h => (h.tipo === 'parque' || h.tipo === 'verde') && h.poligono?.length > 2).map(h => h.poligono),
agua: (s.agua || []).map(a => a.tipo === 'laguna' && a.poligono ? { poligono: a.poligono } : a.puntos ? { puntos: a.puntos.map(q => [q[0], q[1]]), ancho: a.ancho_m || Math.max(...a.puntos.map(q => q[3] || 0)) || 8 } : null).filter(Boolean),
ciclo: (s.tramos || []).filter(t => t.red === 'ciclovia' && t.puntos?.length > 1),
lugares: (s.hitos || []).map(h => ({ nombre: h.nombre, p: h.posicion, clase: h.nombre && h.posicion ? claseIcono(h.tipo) : null })).filter(l => l.clase) });
gps.fondoRadar = p => { const F = gps._radarFondo || (gps._radarFondo = { verde: [], agua: [], ciclo: [], lugares: [] }); for (const k in F) F[k].length = 0;
for (const s of mundo.datos.values()) { const T = s.tamano_m || 250, o = s.origen; if (!o || p[0] < o[0] - 200 || p[0] > o[0] + T + 200 || p[1] < o[1] - 200 || p[1] > o[1] + T + 200) continue; const f = fondoDe(s); for (const k in F) for (const x of f[k]) F[k].push(x); }
return F; };
gps.piezasMapa = (piezasActivas?.piezas || []).map(q => ({ nombre: q.nombre, p: q.centro, clase: claseIcono(q.modelo) })).filter(l => l.clase && l.p);
const arcade = enValle && edicion?.cfg.id === 'encicla' ? new EnCiclaArcade({ escena, mundo, gps, hud, sonido, vida, guardado, alGuardar: () => G.guardar(guardado), jugador, piezas: piezasValle?.piezas || [], cargarJson: json, guion: edicion.lineas }) : null;
const circuito = !edicion && !enValle && !enGuatape ? new Carreras({ escena, mundo, jugador, hud, sonido, gps, trafico, guardado, alGuardar: () => G.guardar(guardado), alColocar: () => { if (s5) camara.colocar(jugador.e); } }) : null;
const sala = arcade ? new SalaEncicla({ hud, sonido, guardado, alGuardar: () => G.guardar(guardado), piezas: piezasValle?.piezas || [], cargarJson: json }) : null;
const puesto = maquinista && edicion?.cfg.id === 'metro' ? new PuestoMetro({ hud, sonido, guardado, alGuardar: () => G.guardar(guardado) }) : null;
const rompecabezasDe = ed => Object.keys(ROMPECABEZAS).filter(id => ROMPECABEZAS[id].edicion === ed);
const idsOficios = arcade ? [...Object.keys(OFICIOS_PANEL), ...rompecabezasDe('encicla')] : maquinista && edicion?.cfg.id === 'metro' ? rompecabezasDe('metro') : [];
const oficios = Object.fromEntries(idsOficios.map(id => [id, new OficioEncicla(id, { hud, sonido, guardado, alGuardar: () => G.guardar(guardado), piezas: piezasValle?.piezas || [], cargarJson: json, ...(arcade ? {} : { novedades: [] }) })]));
const oficioActivo = () => Object.values(oficios).find(o => o.activo) || null;
const enOficio = () => !!(sala?.activo || puesto?.activo || oficioActivo());
gps.bloqueado=()=>enPortada||postal||bolsillo||carrera.activa||racha.activa||!!arcade?.activo||!!circuito?.activo||enOficio()||pausado;
const aplicarFiltroPostal = id => {
const fl = filtroPorId(id); filtroPostal = fl.id;
lienzo.style.filter = postal && fl.css !== 'none' ? fl.css : '';
const bf = $('postal-filtro'); if (bf) bf.textContent = '🎨 ' + fl.nombre;
};
const capturarPostal = () => {
if (!postal) return false;
try {
acabado.dibujar(escena, bolsillo ? camara2d : camara3);
const barrio = mundo.barrioJugador(jugador.e.x, jugador.e.z)?.nombre || '';
const res = componerPostal({ origen: lienzo, barrio, mundoId: aquiId, filtroId: filtroPostal });
const url = res.lienzo.toDataURL('image/png');
const a = document.createElement('a'); a.href = url; a.download = res.nombre;
document.body.append(a); a.click(); a.remove();
sonido.tocar('click');
const bf = $('postal-foto');
if (bf) { bf.textContent = '✓ Guardada'; setTimeout(() => { if ($('postal-foto')) $('postal-foto').textContent = '📸 Guardar postal'; }, 1200); }
return true;
} catch (e) { registrar('Postal: ' + (e?.message || e)); return false; }
};
const entrarPostal = () => { postal = true; entrada.postal = true; hud.mostrar(false); document.body.classList.add('postal'); $('postal-salir').hidden = false; if ($('postal-barra')) $('postal-barra').hidden = false; aplicarFiltroPostal(filtroPostal); if (!edicion) premio('postal-fotografo-emsay', 1, 'Fotógrafo de EMSAY'); };
const salirPostal = () => { postal = false; entrada.postal = false; $('postal-salir').hidden = true; if ($('postal-barra')) $('postal-barra').hidden = true; lienzo.style.filter = ''; document.body.classList.remove('postal'); hud.mostrar(true); abrirPausa(); };
const abrirPausa = () => {
pausar(true);
const c = hud.pausa(() => pausar(false), () => hud.ajustes(guardado.ajustes, cambiarAjustes, abrirPausa), irPortada, s5 ? entrarPostal : null);
if (edicion) {
const bD = document.createElement('button'); bD.id = 'z-diario'; bD.className = 'b48';
bD.textContent = (edicion.cfg.id === 'encicla' ? '🚲 ' : '🚇 ') + edicion.cfg.historiaTitulo;
c.querySelector('.lista').prepend(bD);
bD.onclick = () => { hud.alCerrarPanel = null; edicion.abrirDiario(() => pausar(false), () => pausar(false)); };
} else {
const bH = document.createElement('button'); bH.id = 'z-historia'; bH.className = 'b48'; bH.textContent = '📖 Historia, Actos y Postales';
c.querySelector('.lista').append(bH);
bH.onclick = () => { hud.alCerrarPanel = null; abrirHistoria(() => pausar(false)); };
}
if (circuito?.activo) {
const b = document.createElement('button'); b.id = 'z-circuito-fin'; b.className = 'b48'; b.textContent = '✕ Terminar la carrera (no cuenta)'; c.querySelector('.lista').append(b);
b.onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); pausar(false); circuito.terminar('salir'); };
} else if (circuito && !carrera.activa && !racha.activa && !paseo.activo && !enOficio()) {
const b = document.createElement('button'); b.id = 'z-circuito'; b.className = 'b48'; b.textContent = '🏁 Carreras · callejera, gran premio y rueda a rueda'; c.querySelector('.lista').append(b);
b.onclick = () => { hud.alCerrarPanel = null; abrirCarreras(() => pausar(false)); };
}
if (arcade?.activo) {
const b = document.createElement('button'); b.id = 'z-arcade-fin'; b.className = 'b48'; b.textContent = '✕ Terminar ' + MODOS_ARCADE[arcade.modo].titulo + ' (no cuenta el récord)'; c.querySelector('.lista').append(b);
b.onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); pausar(false); arcade.terminar('salir'); };
} else if (sala?.activo) {
const b = document.createElement('button'); b.id = 'z-sala-fin'; b.className = 'b48'; b.textContent = '✕ Dejar el turno de la Sala (no cuenta el récord)'; c.querySelector('.lista').append(b);
b.onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); pausar(false); sala.terminar('salir'); };
} else if (oficioActivo()) {
const o = oficioActivo(), b = document.createElement('button'); b.id = 'z-oficio-fin'; b.className = 'b48'; b.textContent = '✕ Dejar el turno de ' + o.ficha.nombre + ' (no cuenta el récord)'; c.querySelector('.lista').append(b);
b.onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); pausar(false); o.terminar('salir'); };
} else if (puesto?.activo) {
const b = document.createElement('button'); b.id = 'z-puesto-fin'; b.className = 'b48'; b.textContent = '✕ Dejar el turno del Puesto (no cuenta el récord)'; c.querySelector('.lista').append(b);
b.onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); pausar(false); puesto.terminar('salir'); };
} else if (arcade && !carrera.activa && !racha.activa && !paseo.activo) { const b = document.createElement('button'); b.id = 'z-arcade'; b.className = 'b48'; b.textContent = '🚲 Arcade · Préstamo, Palmas, oficios y rompecabezas'; c.querySelector('.lista').append(b); b.onclick = () => { hud.alCerrarPanel = null; abrirArcade(() => pausar(false)); }; }
if (!carrera.activa && !racha.activa && !paseo.activo && !arcade?.activo && !circuito?.activo && !enOficio()) {
if (maquinista) { const b = document.createElement('button'); b.id = 'z-maquinista'; b.className = 'b48'; b.textContent = '🎛 Maquinista · conducir el tren'; c.querySelector('.lista').append(b); b.onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); iniciarMaquinista(); }; }
if (puesto) { const b = document.createElement('button'); b.id = 'z-puesto'; b.className = 'b48'; b.textContent = '🚦 Puesto de Control · agujas y despacho'; c.querySelector('.lista').append(b); b.onclick = () => { hud.alCerrarPanel = null; abrirPuesto(() => pausar(false)); }; }
if (!arcade && Object.keys(oficios).length) { const b = document.createElement('button'); b.id = 'z-arcade-metro'; b.className = 'b48'; b.textContent = '🚇 Arcade · Metroplús, reparto y cable'; c.querySelector('.lista').append(b); b.onclick = () => { hud.alCerrarPanel = null; abrirArcadeMetro(() => pausar(false)); }; }
if (perspectivas) { const b = document.createElement('button'); b.id = 'z-contemplar'; b.className = 'b48'; b.textContent = '🏔 Contemplar el valle'; c.querySelector('.lista').append(b); b.onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); contemplar(); }; }
if (albumValle || calendario) { const b = document.createElement('button'); b.id = 'z-hoy'; b.className = 'b48'; b.textContent = '📅 Hoy en el valle y el álbum'; c.querySelector('.lista').append(b); b.onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); abrirHoy(); }; }
}
if (!edicion && !carrera.activa && !racha.activa && !paseo.activo && !circuito?.activo) {
const bE = document.createElement('button'); bE.id = 'z-encargo'; bE.className = 'b48';
bE.textContent = encargosVivos.activo ? '✕ Cancelar encargo · ' + encargosVivos.activo.ficha.titulo : '📦 Encargo al paso (EMSAY)';
c.querySelector('.lista').append(bE);
bE.onclick = () => {
hud.alCerrarPanel = null; hud.cerrarPanel(); pausar(false);
if (encargosVivos.activo) encargosVivos.cancelar('Encargo cancelado');
else if (!encargosVivos.iniciar(jugador.e)) hud.avisar('Acércate a una calle principal para tomar un encargo de EMSAY');
};
}
const bQA=document.createElement('button');bQA.id='z-diagnostico';bQA.className='b48';bQA.textContent='Reportar un problema';c.querySelector('.lista').append(bQA);bQA.onclick=()=>{hud.alCerrarPanel=null;abrirDiagnostico(abrirPausa);};
if (racha.activa) {
const b = document.createElement('button'); b.id = 'z-racha-fin'; b.className = 'b48'; b.textContent = 'Terminar la racha (se pierde lo no asegurado)';
c.querySelector('.lista').append(b); b.onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); racha.terminar(); };
}
};
const AVISO_MANEJO = { libre: 'Manejo libre: la palanca apunta adonde vas', manubrio: 'Manubrio: la palanca de lado gira y hacia arriba acelera', avanza: 'Avanza solo: toca a la izquierda o a la derecha para girar; los dos lados a la vez frenan' };
const aplicarEscala = e => document.documentElement.style.setProperty('--escala-ui', String(Math.max(0.92, Math.min(1.3, +e || 1))));
aplicarEscala(guardado.ajustes.escalaUi);
const alSubir = (antes, ahora) => { if (guardado.ajustes.autoAlSubir && antes === 'foot' && ahora !== 'foot' && !entrada.auto) entrada.alternarAuto(true); };
jugador.alCambiarVehiculo = alSubir;
const cambiarAjustes = (a) => { if ('hora' in a || 'clima' in a) ambiente.ajustar({ hora: a.hora ?? guardado.ajustes.hora, clima: a.clima ?? guardado.ajustes.clima }); if ('escalaUi' in a) aplicarEscala(a.escalaUi); if (s5 && a.perspectiva && a.perspectiva !== guardado.ajustes.perspectiva) camara.perspectiva(a.perspectiva); if (a.manejo && a.manejo !== guardado.ajustes.manejo) hud.avisar(AVISO_MANEJO[a.manejo] || ''); Object.assign(guardado.ajustes, a); entrada.aplicarAjustes(a); sonido.activar(a.sonido); menosMovimiento = a.menosMovimiento; jugador.menosMovimiento = menosMovimiento; if (s5) camara.motor.menosMovimiento = !!menosMovimiento; jugador.vueloFijo = !!guardado.ajustes.vueloFijo; jugador.sosteniendo = false; fijarSinPrisa(!!guardado.ajustes.sinPrisa); fijarLectura(!!guardado.ajustes.leerEnVoz); G.guardar(guardado); };
jugador.menosMovimiento = menosMovimiento; jugador.vueloFijo = !!guardado.ajustes.vueloFijo;
if (s5) camara.motor.menosMovimiento = !!menosMovimiento;
const RANGOS = [[0, 'Novato'], [100, 'Mensajero'], [300, 'Repartidor'], [700, 'Estrella de EMSAY'], [1500, 'Leyenda de Orbe']];
const hoyValle = () => {
const act = valle?.estado()?.acto;
if (!act) return 'Valle libre · recorre de Barbosa a Caldas';
if (act.terminado) return 'Valle libre · Leyenda del Valle';
const todos = [acto1, ...(actos23?.actos || [])].filter(Boolean);
const mis = todos.flatMap(a => a.misiones || []).find(m => m.id === act.mision);
return mis ? `${mis.id} · ${mis.nombre}` : 'Valle de Aburrá · en marcha';
};
const pintarPortada = () => {
const e = prologoJ.estado(), b = mundo.barrioEn(jugador.e.x, jugador.e.z), barrio = b ? b.nombre : enGuatape ? 'Embalse de Guatapé' : enValle ? 'Valle de Aburrá' : 'Orbe';
$('p-fecha').textContent = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long' }) + ' · ' + ambiente.reloj;
if (edicion) { edicion.pintarPortada(barrio, jugador.vehiculo.nombre); return; }
$('p-hoy-t').textContent = enGuatape ? 'Guatapé libre · navega hacia la Piedra' : enValle ? hoyValle() : e.terminado || !e.mision ? 'Orbe libre · el valle espera' : e.mision + ' · ' + e.nombre;
$('p-hoy-d').textContent = barrio;
let n = 0; RANGOS.forEach(([min], i) => { if (guardado.paginas >= min) n = i; });
$('p-nivel').textContent = String(n + 1); $('p-rango').textContent = RANGOS[n][1];
$('p-vehiculo').textContent = (jugador.vehiculo.nombre || 'a pie').toLowerCase();
const barra = (id, k, total) => { $('p-b-' + id).style.setProperty('--p', Math.round(100 * k / total) + '%'); $('p-n-' + id).textContent = k + '/' + total; };
barra('perdidas', guardado.perdidas.length, prologo.paginas_perdidas.length); barra('pistas', guardado.pistas.length, prologoJ.total);
$('p-paginas').textContent = Math.round(guardado.paginas).toLocaleString('es-CO'); $('p-record').textContent = String(guardado.racha?.record || 0); $('p-estrellas').textContent = String(guardado.estrellas);
};
pintarPortada();
const irPortada = () => { if (circuito?.activo) circuito.terminar('salir'); if (arcade?.activo) arcade.terminar('salir'); if (sala?.activo) sala.terminar('salir'); if (puesto?.activo) puesto.terminar('salir'); oficioActivo()?.terminar('salir'); salirBolsillo(); guardar(); enPortada = true; pausar(true); hud.mostrar(false); pintarPortada(); $('portada').hidden = false; };
let ultimaCiclovia = null, tCiclovia = -9;
const GRACIA_S = 1.0;
const cicloviaAMano = () => mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, 4.5) || (tJuego - tCiclovia < GRACIA_S ? ultimaCiclovia : null);
const conAeropuerto = enValle && (indice.puertas || []).some(pu => pu.id === 'aeropuerto_rionegro');
const puertasValle = enValle ? (indice.puertas || [{ posicion: indice.inicio.posicion }]).map(pu => ({ id: pu.id, en: pu.posicion, nombre: pu.nombre, radio: 45, destino: 'orbe',
texto: !conAeropuerto ? '🚌 Volver a Orbe' : pu.id === 'aeropuerto_rionegro' ? '✈ Volar · 🚌 Bus' : '🚌 Bus del aeropuerto',
aviso: pu.id === 'aeropuerto_rionegro' ? '✈ Rionegro → Orbe' : '🚌 Al aeropuerto de Rionegro y ✈ de vuelta a Orbe' })) : null;
if (puertasValle && conAeropuerto && !puertasValle.some(pu => pu.id === 'aeropuerto_olaya')) {
puertasValle.push({ id: 'aeropuerto_olaya', en: [12235, 22500], nombre: 'Aeropuerto Olaya Herrera · Medellín', radio: 55, destino: 'orbe', texto: '✈ Volar · 🚌 Bus', aviso: '✈ Olaya Herrera → Orbe' });
}
const puertas = puertasValle
|| (enGuatape ? (indice.puertas || [{ posicion: indice.inicio.posicion }]).map(pu => ({ id: pu.id, en: pu.posicion, nombre: pu.nombre || 'Muelle de Guatapé', radio: 45, destino: pu.destino || 'valle',
texto: pu.texto || '✈ Volver al Valle de Aburrá', aviso: pu.aviso || '✈ Guatapé → Valle de Aburrá' }))
: [{ en: [2595, 880], nombre: 'Terminal del Aeropuerto de Orbe', radio: 55, texto: '✈ Volar al valle', destino: 'valle', aviso: '✈ Orbe → Rionegro · el vuelo de EMSAY · la bajada por Las Palmas' }]);
aparcar.puedeVolar = (x, z) => puertas.some(pu => (pu.id === 'aeropuerto_rionegro' || /aeropuerto|terminal/i.test(pu.nombre || '')) && Math.hypot(x - pu.en[0], z - pu.en[1]) <= (pu.radio || 45));
const encargosVivos = new EncargosVivos({ datos: vidaCiudad, escena, mundo, hud, guardado, enValle: enValle || enGuatape, alGuardar: () => G.guardar(guardado) });
const puertaCerca = () => (carrera.activa || jugador.avioneta || jugador.parapente) ? null : puertas.find(pu => Math.hypot(jugador.e.x - pu.en[0], jugador.e.z - pu.en[1]) < pu.radio) || null;
let puerta = null;
const enPuerta = () => !!(puerta = puertaCerca());
const mundoDe = id => (id === 'orbe' ? islaId : id), baseDe = id => (mundoDe(id) === 'orbe' ? '../mundo/orbe/ciudad/' : MUNDOS[mundoDe(id)]?.base);
let viajando = false;
const salirA = async (destino, preparar) => {
if (viajando) return false; viajando = true;
try {
const base = baseDe(destino); if (!base) throw Error('Ese destino no está en este paquete');
const r = await fetch(base + 'indice.json'); if (!r.ok) throw Error('El destino no responde (' + r.status + ')');
preparar();
if (!guardar() || !prepararVuelo(guardado, mundoDe(aquiId), mundoDe(destino), g => G.guardar(g))) throw Error('No se pudo guardar el viaje');
return true;
} catch (e) { viajando = false; hud.avisar('✈ ' + e.message + '. Tu partida sigue aquí.'); return false; }
};
const viajar = async () => {
if (conAeropuerto && !puerta.yaElegido) { taquillaBus(puerta); return; }
puerta.yaElegido = false; const pu = puerta;
if (!await salirA(pu.destino, () => { if (pu.destino === 'valle') { guardado.posValle = null; guardado.llegarAvion = true; } })) return;
pausar(true); $('carga').hidden = false; hud.carga(pu.aviso, 0.6);
const q = new URLSearchParams(location.search); q.set('mundo', pu.destino);
setTimeout(() => { location.search = q.toString(); }, 1600);
};
const saltar = async (x, z) => {
const id = mundo.idSector(x, z); if (!id) return false;
const texto = $('carga').hidden ? null : $('carga-texto').textContent;
await mundo.asegurar(x, z, texto == null ? null : f => hud.carga(texto, 0.5 + 0.5 * f)); if (!mundo.datos.has(id)) return false;
const y = mundo.superficie(x, z).h; if (!Number.isFinite(y)) return false;
Object.assign(jugador.e, { x, z, y, vy: 0, velocidad: 0, enSuelo: true }); jugador.prev = { ...jugador.e };
if (s5) camara.colocar(jugador.e);
valle?.reiniciarMedicion?.(); return true;
};
let enBus = false;
const taquillaBus = pu => {
const otras = puertas.filter(q => q !== pu), esAero = pu.id === 'aeropuerto_rionegro' || pu.id === 'aeropuerto_olaya';
const cuerpo = hud.abrirPanel('🚌 ' + pu.nombre.split(' · ')[0] + ' · ¿a dónde vas?',
'<p class="d">Conexiones entre el Centro, el Olaya Herrera, Las Palmas, Rionegro, Guatapé y Orbe.</p>' +
otras.map((q, i) => `<button class="b48 viaje" data-bus="${i}">🚌 ${q.nombre.split(' · ')[0]}</button>`).join('') +
`<button class="b48 viaje" data-destino="guatape">🚤 Ir a Guatapé y la Piedra del Peñol</button>` +
`<button class="b48 viaje" data-destino="orbe">${esAero ? '✈ Volar a Orbe' : '🚌 ✈ Al aeropuerto y a Orbe'}</button>`);
for (const b of cuerpo.querySelectorAll('[data-bus]')) b.onclick = () => { hud.cerrarPanel(); tomarBus(pu, otras[+b.dataset.bus]); };
for (const b of cuerpo.querySelectorAll('[data-destino]')) b.onclick = () => {
const dest = b.dataset.destino; hud.cerrarPanel();
puerta = { ...pu, destino: dest, aviso: dest === 'guatape' ? '🚤 Valle de Aburrá → Guatapé y la Piedra del Peñol' : pu.aviso, yaElegido: true };
viajar();
};
};
const tomarBus = async (desde, hasta) => {
if (enBus) return; enBus = true; pausar(true); $('carga').hidden = false; hud.carga('🚌 ' + desde.nombre.split(' · ')[0] + ' → ' + hasta.nombre.split(' · ')[0], 0.5);
let llego = false;
try { llego = await saltar(hasta.en[0], hasta.en[1]); }
catch (e) { console.warn(e); }
finally { hud.listo(); pausar(false); enBus = false; }
if (llego) { guardar(); hud.avisar('🚌 ' + hasta.nombre.split(' · ')[0]); } else hud.avisar('🚌 El bus no pudo llegar: el lugar no cargó. Sigues en la parada.');
};
let bajada = null;
const estacionCerca = () => (valle && !carrera.activa ? (valle.estacionCerca(jugador.e.x, jugador.e.z) || (bajada && Math.hypot(jugador.e.x - bajada.x, jugador.e.z - bajada.z) < 30 ? bajada.est : null)) : null);
let enMetro = false;
const taquilla = est => {
const ops = valle.opciones(est), cuerpo = hud.abrirPanel(iconoDe(est) + est.nombre + ' · ¿a dónde vas?', '<p class="d">' + (edicion?.cfg.id === 'metro' ? 'El Metro' : 'El Transporte Público') + ': elige la línea y el sentido.</p>' + ops.map((o, i) => `<button class="b48 viaje" data-op="${i}">${o.texto}</button>`).join(''));
for (const b of cuerpo.querySelectorAll('[data-op]')) b.onclick = () => { const o = ops[+b.dataset.op]; valle.elegir(o); hud.cerrarPanel(); tomarMetro(o.desde, o.hasta); };
};
const iconoDe = d => d.cable ? '🚡 ' : d.bus ? '🚌 ' : d.linea === 'T' ? '🚋 ' : '🚇 ';
const vehiculoDe = d => d.cable ? 'la cabina' : d.bus ? 'el bus' : 'el tren';
const contarLlegada = d => { valle.llegarA(d); if (edicion) edicion.registrarViaje(d); guardar(); };
const opcionesEn = (quien, d) => {
const sentido = valle.sentidoDe(d.linea), orden = o => o.linea === d.linea ? (o.paso === sentido ? 0 : 1) : 2;
const ops = valle.opciones(d).sort((a, b) => orden(a) - orden(b));
const texto = o => o.linea === d.linea ? (o.paso === sentido ? '➜ Seguir a ' : '↩ Devolverse a ') + o.hasta.nombre : '🔁 ' + o.texto;
const cuerpo = hud.abrirPanel(iconoDe(d) + d.nombre, '<p class="d">Sigues en ' + vehiculoDe(d) + ': elige a dónde vas o bájate aquí.</p>' + ops.map((o, i) => `<button class="b48 viaje" data-op="${i}">${texto(o)}</button>`).join('') + `<button class="b48 viaje" data-op="bajar">🚶 Bajarse en ${d.nombre}</button>`);
for (const b of cuerpo.querySelectorAll('[data-op]')) b.onclick = () => {
hud.cerrarPanel();
if (b.dataset.op === 'bajar') { quien.bajarse(); return; }
const o = ops[+b.dataset.op];
if (!viajarEn(o.desde, o.hasta)) { quien.bajarse(); hud.avisar(iconoDe(o.hasta) + 'Desde aquí no sale ese viaje: te bajas en ' + d.nombre + '.'); }
};
};
const viajarEn = (est, dest) => {
const quien = dest.cable ? paseoCable : paseoRiel, antes = paseo !== quien && paseo.activo && paseo.enEstacion ? paseo : null;
if (!quien.iniciar(est, dest, camara3)) return false;
if (antes) antes.soltar();
paseo = quien; enMetro = true; bajada = null; quien.contada = false; quien.accion = null; quien.textoAccion = undefined;
valle.elegir({ linea: dest.linea, paso: Math.sign((dest.orden ?? 0) - (est.orden ?? 0)) || 1 });
hud.avisar(iconoDe(dest) + est.nombre + ' → ' + dest.nombre + ': disfruta la vista');
quien.alLlegar = d => { contarLlegada(d); quien.contada = true; quien.accion = () => opcionesEn(quien, d); quien.textoAccion = '🚉 ' + d.nombre + ': seguir o bajarse'; opcionesEn(quien, d); };
quien.alTerminar = async d => {
let llego = false, x, z;
try { [x, z] = d.posicion; await mundo.asegurar(x, z); const c = mundo.calleCercana(x, z, 40) || mundo.calleCercana(x, z, 150); if (c) [x, z] = c; llego = await saltar(x, z); }
finally { enMetro = false; }
if (!llego) { hud.avisar(iconoDe(d) + 'La estación no cargó: sigues donde subiste a ' + vehiculoDe(d) + '.'); return; }
bajada = { est: d, x, z };
if (!quien.contada) contarLlegada(d);
};
return true;
};
const tomarMetro = async (est, elegido = null) => {
const dest = elegido || valle.siguiente(est); if (!dest || enMetro || viajando) return;
if (viajarEn(est, dest)) return;
enMetro = true; pausar(true); $('carga').hidden = false; hud.carga(iconoDe(dest) + est.nombre + ' → ' + dest.nombre, 0.5);
let llego = false;
try {
let [x, z] = dest.posicion; if (dest.cable) { await mundo.asegurar(x, z); const c = mundo.calleCercana(x, z, 40) || mundo.calleCercana(x, z, 150); if (c) [x, z] = c; }
llego = await saltar(x, z); if (llego) bajada = { est: dest, x, z };
}
catch (e) { console.warn(e); }
finally { hud.listo(); pausar(false); enMetro = false; }
if (!llego) { hud.avisar('🚇 El viaje no pudo seguir: la estación no cargó. Sigues aquí.'); return; }
if (!elegido) valle.siguiente(est, true);
valle.llegarA(dest); if (edicion) edicion.registrarViaje(dest); guardar();
};
gps.capasCargadas = () => { const c = { vias: [], edificios: [], parques: [], agua: [], ciclo: [], lugares: [], verdes: [] };
for (const s of mundo.datos.values()) { for (const t of s.tramos) if (t.red === 'vial') c.vias.push(t); else if (t.red === 'ciclovia' && t.puntos?.length > 1) c.ciclo.push(t.puntos); for (const o of s.objetos) { const h = o.huella; if (h && h.pisos === undefined) h.pisos = o.pisos || Math.max(1, Math.round((o.altura_m || 3) / 3)); c.edificios.push(h); }
for (const l of fondoDe(s).lugares) c.lugares.push(l); for (const v of fondoDe(s).verde) c.verdes.push(v);
for (const h of s.hitos) if (h.tipo === 'parque' && h.poligono) c.parques.push(h.poligono);
for (const a of s.agua) { if (a.tipo === 'laguna' && a.poligono) c.agua.push({ poligono: a.poligono }); else if (a.puntos) c.agua.push({ puntos: a.puntos.map(p => [p[0], p[1]]), ancho: a.ancho_m || Math.max(...a.puntos.map(p => p[3] || 0)) || 8 }); } }
return c; };
gps.rumbo = () => jugador.e.rumbo;
gps.viajarA = async ({ mundo: destino, punto, nombre, modo }) => {
if (destino === aquiId) return;
if (!await salirA(destino, () => {
if (punto) { guardado[MUNDOS[destino]?.campoPos || 'pos'] = [Math.round(punto[0] * 10) / 10, Math.round(punto[1] * 10) / 10]; guardado.viajeLlegada = true; }
else if (destino === 'valle') { guardado.posValle = null; guardado.llegarAvion = modo !== 'barco'; }
})) return;
const ranuraDe = id => (id === 'valle' || id === 'guatape') ? (islaId === 'orbe' ? '' : islaId) : (id === 'orbe' ? '' : id);
G.ranura(ranuraDe(destino)); G.guardar(guardado); G.ranura(ranuraDe(aquiId)); G.guardar(guardado); pausar(true); sonido.rodar(0, true);
const nomCorto = id => id === 'valle' ? 'Valle de Aburrá' : id === 'guatape' ? 'Guatapé' : 'Orbe';
await verViaje({ modo, haciaValle: destino === 'valle' || destino === 'guatape', destino: nombre && nombre !== 'el punto marcado' ? nombre : '', tituloDestino: nomCorto(aquiId) + ' → ' + nomCorto(destino) });
$('carga').hidden = false; hud.carga((modo === 'barco' ? '⛴ ' : '✈ ') + 'Llegando a ' + (destino === 'valle' ? 'el Valle de Aburrá' : destino === 'guatape' ? 'Guatapé y la Piedra del Peñol' : 'Orbe') + '…', 0.7);
const q = new URLSearchParams(location.search); q.set('mundo', destino); location.search = q.toString();
};
gps.irAqui = async (p, nombre) => {
if (enMetro) return; enMetro = true; pausar(true); $('carga').hidden = false; const texto = '🚀 ' + (nombre || 'Al punto del mapa'); hud.carga(texto, 0.5); let llego = false;
try {
await mundo.asegurar(p[0], p[1], f => hud.carga(texto, 0.5 + 0.5 * f));
if (nombre && nombre !== 'Punto del mapa') { const c = mundo.calleCercana(p[0], p[1], 300); if (c) p = c; }
const fuera = !mundo.idSector(p[0], p[1]); if (fuera && lejos) await lejos.asegurar(p[0], p[1]);
const h0 = mundo.superficie(p[0], p[1]).h;
if (Number.isFinite(h0) && (!fuera || !lejos || lejos.alturaEn(p[0], p[1]) != null)) {
const [x, z] = mundo.resolver(p[0], p[1], jugador.radio, h0);
Object.assign(jugador.e, { x, z, y: mundo.superficie(x, z).h, vy: 0, velocidad: 0, enSuelo: true }); jugador.prev = { ...jugador.e };
if (s5) camara.colocar(jugador.e);
valle?.reiniciarMedicion?.(); llego = true;
}
} finally { hud.listo(); pausar(false); enMetro = false; }
hud.avisar(llego ? '🚀 ' + (mundo.barrioEn(jugador.e.x, jugador.e.z)?.nombre || nombre || 'Llegaste') : 'Ese punto no cargó: prueba otra vez'); if (llego) guardar();
};
const contemplar = async (id = null) => {
if (!perspectivas || paseo.activo || carrera.activa || racha.activa || arcade?.activo || enMetro) return false;
if (hud.panelAbierto) { hud.alCerrarPanel = null; hud.cerrarPanel(); }
if (enPortada) jugar(); else pausar(false);
agendaMentores?.cancelar(false);
if (!await perspectivas.iniciar(id)) return false;
paseo = perspectivas; perspectivas.alTerminar = () => { if (s5) camara.colocar(jugador.e); };
return true;
};
const cerrarTurno = r => {
const M = guardado.edicionProg.modos.maquinista, perfectas = r.paradas.filter(p => p.nota >= 100).length, record = r.total > M.mejor;
M.turnos++; M.paradas += r.paradas.length; M.perfectas += perfectas; if (record) M.mejor = r.total;
guardado.creditos = (guardado.creditos || 0) + r.creditos; sonido.tocar(record ? 'gift' : 'coin');
for (const q of r.paradas) if (q.nota > 0) edicion?.registrarViaje({ nombre: q.estacion });
guardar(); pausar(true);
const filas = r.paradas.map(q => `<li><b>${q.estacion}</b> · ${q.nota ? q.distancia + ' m de la marca' : 'sin servicio'} · horario ${q.atraso > 0 ? '+' : ''}${q.atraso} s</li>`).join('');
hud.abrirPanel('🎛 Turno terminado · Línea ' + r.linea, `<p class="d">${record ? '🏆 ¡Nuevo récord! ' : ''}Nota del turno: <b>${r.total}</b> de 100 · +${r.creditos} Créditos</p><ul class="mq-paradas">${filas}</ul><p class="d">Precisión ${r.precision} · Puntualidad ${r.puntualidad} · Comodidad ${r.comodidad} · Mejor turno: ${M.mejor}</p>`, () => pausar(false));
};
const iniciarMaquinista = async () => {
if (!maquinista || !valle || paseo.activo || carrera.activa || racha.activa || arcade?.activo || enMetro) return false;
if (hud.panelAbierto) { hud.alCerrarPanel = null; hud.cerrarPanel(); }
const conRiel = q => !q.cable && (mundo.rieles || []).some(L => L.id === q.linea);
let est = null, d = Infinity;
for (const q of valle.estaciones) if (conRiel(q)) { const k = Math.hypot(q.posicion[0] - jugador.e.x, q.posicion[1] - jugador.e.z); if (k < d) { d = k; est = q; } }
if (enPortada) jugar();
if (!est) { hud.avisar('🚇 No hay una línea con rieles en esta parte del valle'); return false; }
const linea = valle.estaciones.filter(q => q.linea === est.linea && !q.cable).sort((a, b) => a.orden - b.orden), i = linea.indexOf(est), sentido = linea.length - 1 - i >= i ? 1 : -1;
const texto = '🎛 Al puesto de mando · ' + est.nombre;
enMetro = true; pausar(true); $('carga').hidden = false; hud.carga(texto, 0.4);
try { await mundo.asegurar(est.posicion[0], est.posicion[1], f => hud.carga(texto, 0.4 + 0.5 * f)); }
finally { hud.listo(); pausar(false); enMetro = false; }
if (!maquinista.iniciarTurno(linea, i, sentido, camara3, 4)) { hud.avisar('🚇 Desde ' + est.nombre + ' no hay vía: prueba desde otra estación'); return false; }
paseo = maquinista; enMetro = true;
maquinista.alTerminar = async hasta => {
let llego = false;
try { let [x, z] = hasta.posicion; await mundo.asegurar(x, z); const c = mundo.calleCercana(x, z, 150); if (c) [x, z] = c; llego = await saltar(x, z); }
finally { enMetro = false; }
if (llego) { valle.llegarA(hasta); guardar(); }
const r = maquinista.resultado; maquinista.resultado = null; if (r) cerrarTurno(r);
};
return true;
};
const filaOficio = (o, atributo) => `<button class="b48 viaje arcade-modo" ${atributo}="${o.id}"><b>${o.ficha.icono} ${o.ficha.nombre}</b><small>${o.ficha.menu}</small><small class="ar-rec">${o.ficha.record(o.registro)}</small></button>`;
const abrirArcade = (alCerrar = null) => {
if (!arcade) return;
const pintar = () => {
const M = guardado.edicionProg.modos, P = M.palmas, sig = arcade.bajada ? arcade.tramoPalmas() : null;
const medallas = Object.values(P.medallas).filter(Boolean).map(m => MEDALLA[m].split(' ')[0]).join('') || 'ninguna todavía';
const fila = (id, extra, mas = '') => { const m = MODOS_ARCADE[id]; return `<button class="b48 viaje arcade-modo" data-arcade="${id}"><b>${m.icono} ${m.titulo}</b><small>${m.sub}</small><small class="ar-rec">${extra}</small></button>${mas}`; };
const tramos = arcade.bajada ? `<div class="ar-tramos" role="group" aria-label="Elegir el tramo de la bajada">${arcade.bajada.tramos.map((t, i) => `<button class="b48" data-tramo="${t.id}" aria-label="Tramo ${i + 1}: ${t.nombre}">${i + 1}${P.medallas[t.id] ? ' ' + MEDALLA[P.medallas[t.id]].split(' ')[0] : ''}</button>`).join('')}</div>` : '';
const cuerpo = hud.abrirPanel('🚲 EnCicla arcade', '<p class="d">Partidas cortas: llega a tiempo, encadena y supera tu récord.</p><h3 class="ar-grupo">En el valle</h3>'
+ fila('prestamo', M.prestamo.turnos ? `Récord: ${M.prestamo.mejor} ❦ · ${M.prestamo.renovaciones} renovaciones` : `${PRESTAMO.tramos} préstamos por turno · sin jugar todavía`)
+ fila('palmas', (sig ? 'Sigue: ' + sig.nombre : 'Cuatro tramos de unos 3 km') + ' · Medallas: ' + medallas, tramos)
+ fila('apoyo', M.apoyo.abiertas.length ? `${M.apoyo.abiertas.length} estaciones abiertas · ${M.apoyo.zonas.length} zonas completas` : 'Tres estaciones por turno · sin jugar todavía')
+ fila('tecnico', M.tecnico.turnos ? `Récord: ${M.tecnico.mejor} ❦ · ${M.tecnico.reparadas} fallas reparadas` : `${TECNICO.fallas} fallas por turno, con su minijuego · sin jugar todavía`)
+ fila('balance', M.balance.turnos ? `Récord: ${M.balance.mejor} ❦ · ${M.balance.bicis} bicis movidas` : `${BALANCE.ordenes} órdenes por turno, en el camión · sin jugar todavía`)
+ '<h3 class="ar-grupo">Oficios</h3>'
+ (sala ? `<button class="b48 viaje arcade-modo" data-sala><b>🖥 Sala de Control</b><small>Un día de servicio en 4 minutos: balance, técnicos y estaciones</small><small class="ar-rec">${sala.registro.turnos ? `Récord: ${pct(sala.registro.mejor)} de servicio · ${sala.registro.cumplidos} de ${sala.registro.turnos} con la meta` : `Meta: ${pct(SALA.objetivo)} de servicio · sin jugar todavía`}</small></button>` : '')
+ Object.values(oficios).filter(o => OFICIOS_PANEL[o.id]).map(o => filaOficio(o, 'data-oficio-panel')).join('')
+ '<h3 class="ar-grupo">Estrategia y rompecabezas</h3><p class="d">Los retos del EnCicla original: circuitos, espejos, jardines, semáforos y desvíos.</p>'
+ Object.values(oficios).filter(o => ROMPECABEZAS[o.id]).map(o => filaOficio(o, 'data-reto')).join(''), alCerrar);
for (const b of cuerpo.querySelectorAll('[data-arcade]')) b.onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); iniciarArcade(b.dataset.arcade); };
const bS = cuerpo.querySelector('[data-sala]'); if (bS) bS.onclick = () => { hud.alCerrarPanel = null; abrirSala(alCerrar); };
for (const b of cuerpo.querySelectorAll('[data-oficio-panel]')) b.onclick = () => { hud.alCerrarPanel = null; abrirOficio(b.dataset.oficioPanel, alCerrar); };
for (const b of cuerpo.querySelectorAll('[data-reto]')) b.onclick = () => { hud.alCerrarPanel = null; abrirOficio(b.dataset.reto, alCerrar); };
for (const b of cuerpo.querySelectorAll('[data-tramo]')) b.onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); iniciarArcade('palmas', { tramo: b.dataset.tramo }); };
return cuerpo;
};
const cuerpo = pintar();
if (!arcade.bajada) arcade.preparar().then(() => { if (!$('panel').hidden && cuerpo.querySelector('[data-arcade]')) pintar(); });
};
const iniciarArcade = async (modo, opciones = {}) => {
if (!arcade || arcade.activo || paseo.activo || carrera.activa || racha.activa || enMetro) return false;
if (hud.panelAbierto) { hud.alCerrarPanel = null; hud.cerrarPanel(); }
if (enPortada) jugar(); else pausar(false);
if (jugador.lancha || jugador.avioneta || jugador.nadando || jugador.parapente) { hud.avisar('🚲 Para empezar, vuelve a tierra firme'); return false; }
agendaMentores?.cancelar(false);
await arcade.preparar();
const plan = arcade.plan(modo, jugador.e, opciones);
if (!plan.ok) { hud.avisar('🚲 ' + plan.motivo); return false; }
if (plan.inicio) {
enMetro = true; pausar(true); $('carga').hidden = false; hud.carga(plan.texto, 0.4); let llego = false;
try { let [x, z] = plan.inicio; await mundo.asegurar(x, z, f => hud.carga(plan.texto, 0.4 + 0.5 * f)); const c = mundo.calleCercana(x, z, 150); if (c) [x, z] = c; llego = await saltar(x, z); }
finally { hud.listo(); pausar(false); enMetro = false; }
if (!llego) { hud.avisar('🚲 No se pudo llegar a la salida: prueba otra vez'); return false; }
}
const veh = MODOS_ARCADE[modo]?.vehiculo || 'bike', antes = jugador.id;
if (jugador.id !== veh) jugador.cambiarVehiculo(veh);
if (plan.rumbo != null) { jugador.e.rumbo = plan.rumbo; jugador.e.velocidad = 0; jugador.prev = { ...jugador.e }; if (s5) camara.colocar(jugador.e); }
arcade.vehAntes = veh === 'bike' ? null : antes;
if (!arcade.iniciar(modo, jugador.e, opciones)) { if (arcade.vehAntes) jugador.cambiarVehiculo(arcade.vehAntes); arcade.vehAntes = null; hud.avisar('🚲 Aquí no se puede empezar: prueba más cerca de una estación'); return false; }
arcade.alTerminar = cerrarArcade;
return true;
};
const cerrarArcade = r => {
if (edicion) edicion._ultimoHud = '';
guardar();
if (!r || r.motivo === 'salir') { hud.avisar('🚲 Modo terminado'); return; }
const mmss = t => Math.floor(t / 60) + ':' + (t % 60).toFixed(1).padStart(4, '0');
let titulo, html, otra = { tramo: null }, siguiente = null;
if (r.modo === 'prestamo') {
titulo = r.motivo === 'suspension' ? '⛔ Suspendido · Préstamo' : '🚲 Turno de préstamo completo';
html = (r.motivo === 'suspension' ? `<p class="d">Tres amonestaciones: te suspendieron, como en el EnCicla original. Llega a tiempo y encadena para el combo.</p>` : '')
+ `<p class="d">${r.record ? '🏆 ¡Nuevo récord! ' : ''}<b>+${r.hojas} ❦</b> · ${r.renovadas} renovaciones · ${r.strikes} amonestaciones</p><p class="d">Récord: ${r.mejor} ❦</p>`;
} else if (r.modo === 'palmas') {
otra = { tramo: r.tramo };
if (r.motivo === 'meta') {
const T = arcade.bajada?.tramos || [], i = T.findIndex(t => t.id === r.tramo); siguiente = T[i + 1] || null;
titulo = '⛰️ ' + r.nombre + ' · ' + MEDALLA[r.medalla];
html = `<p class="d">${r.record ? '🏆 ¡Nuevo récord del tramo! ' : ''}Llegaste a ${r.llegada} en <b>${mmss(r.t)}</b> · ${Math.round(r.metros / r.t * 3.6)} km/h de media</p><p class="d">+${r.hojas} ❦ · Mejor tiempo: ${mmss(r.mejor)}</p>`;
} else {
titulo = '⏱ Se acabó el tiempo · ' + r.nombre;
html = `<p class="d">Pasaste ${r.controles} de ${r.total} controles. Baja sin frenar en las rectas y abre las curvas: cada control suma tiempo.</p>`;
}
} else if (r.modo === 'tecnico' || r.modo === 'balance') {
const tec = r.modo === 'tecnico', mmssR = t => Math.floor(t / 60) + ':' + String(Math.round(t % 60)).padStart(2, '0');
titulo = r.motivo === 'relevo' ? (tec ? '⛔ Relevo · Técnico' : '⛔ Relevo · Balance') : (tec ? '🛠 Turno de técnico' : '🚚 Turno de balance') + (r.vencidas ? ' completo' : ' impecable') + ' · ' + r.zona;
html = (r.motivo === 'relevo' ? `<p class="d">Tres ${tec ? 'fallas vencidas' : 'órdenes vencidas'}: el supervisor mandó el relevo, como en el EnCicla original. Ve primero a la que se vence antes.</p>` : '')
+ `<p class="d">${r.record ? '🏆 ¡Nuevo récord! ' : ''}<b>+${r.hojas} ❦</b> · ${tec ? `${r.reparadas} de ${r.total} fallas reparadas` : `${r.hechas} de ${r.total} órdenes · ${r.movidas} bicis movidas`} · ${r.vencidas} ${r.vencidas === 1 ? 'vencida' : 'vencidas'}${r.bono ? ` · +${r.bono} ❦ de turno impecable` : ''}</p>`
+ `<p class="d">${tec && r.reparadas ? `Respuesta media: ${mmssR(r.respuesta)} · ` : ''}Mejor combo: ×${Math.min(3, r.mejorCombo || 0)} · Récord: ${r.mejor} ❦</p>`;
} else {
titulo = r.motivo === 'completo' ? '🔧 Apoyo · zona ' + r.zona : '⏱ Se acabó el tiempo · ' + r.zona;
html = `<p class="d">Abriste <b>${r.abiertasTurno} de ${r.objetivos}</b> · +${r.hojas} ❦${r.bono ? ' (con ' + r.bono + ' de tiempo sobrante)' : ''}</p><p class="d">Zona ${r.zona}: ${r.abiertas} de ${r.total} estaciones abiertas${r.completa ? ' · ✓ ¡zona completa!' : ''}</p>`;
}
if (r.dicho) html = `<p class="d dicho"><b>${escHtml(r.dicho.personaje)}:</b> «${escHtml(r.dicho.texto)}»</p>` + html;
pausar(true);
const cuerpo = hud.abrirPanel(titulo, html + `<div class="ar-botones"><button class="b48 primario" data-otra>↻ Otra vez</button>${siguiente ? '<button class="b48" data-sig>Siguiente tramo ›</button>' : ''}<button class="b48" data-seguir>Seguir rodando</button></div>`, () => pausar(false));
cuerpo.querySelector('[data-otra]').onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); iniciarArcade(r.modo, otra); };
if (siguiente) cuerpo.querySelector('[data-sig]').onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); iniciarArcade('palmas', { tramo: siguiente.id }); };
cuerpo.querySelector('[data-seguir]').onclick = () => hud.cerrarPanel();
};
const pct = v => Number(v || 0).toLocaleString('es-CO', { maximumFractionDigits: 1 }) + '\u00a0%';
const abrirSala = async (alCerrar = null) => {
if (!sala) return;
await sala.preparar();
const nov = sala.novedadHoy(), R = sala.registro, l = edicion?.lineas.get('encicla_10'), esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const html = (l ? `<p class="d"><b>${esc(l.personaje)}:</b> «${esc(l.texto)}»</p>` : '')
+ `<p class="d">Un día de servicio, de las ${hhmm(SALA.inicio)} a las ${hhmm(SALA.cierre)}, en unos 4 minutos: ${SALA.porZona * 4} estaciones del valle, ${SALA.camiones} camiones de balance y ${SALA.tecnicos} técnicos. Despacha antes de que una estación quede vacía o llena. <b>Meta: ${pct(SALA.objetivo)} de servicio.</b></p>`
+ (nov ? `<p class="d"><b>${esc(nov.icono)} Novedad del día: ${esc(nov.nombre)}</b> · ${esc(sala.textoNovedad(nov))}${nov.que_cambia?.bono_hojas_pct ? ` · +${nov.que_cambia.bono_hojas_pct} % de hojas al cerrar el día` : ''}.</p>` : '')
+ `<p class="d">${R.turnos ? `Tu mejor turno: ${pct(R.mejor)} · ${R.cumplidos} de ${R.turnos} con la meta` : 'Primer turno en la sala.'}</p>`
+ '<div class="ar-botones"><button class="b48 primario" data-empezar>▶ Empezar el turno</button></div>';
const cuerpo = hud.abrirPanel('🖥 Sala de Control', html, alCerrar);
cuerpo.querySelector('[data-empezar]').onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); iniciarSala(); };
};
const iniciarSala = () => {
if (!sala || enOficio() || arcade?.activo || paseo.activo || carrera.activa || racha.activa || enMetro) return false;
if (hud.panelAbierto) { hud.alCerrarPanel = null; hud.cerrarPanel(); }
if (enPortada) jugar(); else pausar(false);
agendaMentores?.cancelar(false);
const corto = Number(new URLSearchParams(location.search).get('sala_s')) || 0;
if (!sala.iniciar({ real_s: corto >= 20 ? Math.min(600, corto) : undefined })) { hud.avisar('🖥 La Sala de Control no encontró estaciones en el valle'); return false; }
sala.alTerminar = cerrarSala;
return true;
};
const cerrarSala = r => {
if (edicion) edicion._ultimoHud = '';
guardar();
if (!r || r.motivo === 'salir') { hud.avisar('🖥 Dejaste el turno de la Sala'); return; }
sonido.tocar(r.cumplio ? 'rank' : 'warn');
const titulo = (r.cumplio ? '🖥 Día cumplido · ' : '🖥 Día cerrado · ') + pct(r.servicio) + ' de servicio';
const consejo = r.cumplio ? '' : '<p class="d">En la mañana se vacían las estaciones de los barrios y se llenan las de los trabajos y las universidades; en la tarde, al revés. Lleva bicis antes del pico, no después.</p>';
const html = `<p class="d">${r.record ? '🏆 ¡Nuevo récord! ' : ''}Servicio <b>${pct(r.servicio)}</b> (meta ${pct(r.objetivo)}) · <b>+${r.hojas} ❦</b>${r.bono ? ` (con ${r.bono} de bono)` : ''}${r.pct ? ` · +${r.pct} % por ${r.novedad}` : ''}</p>`
+ `<p class="d">${r.movidas} bicis movidas · ${r.reparadas} reparadas · ${r.abiertas} abiertas · ${r.viajes} viajes en el día</p>`
+ `<p class="d">${r.sinBici} personas se quedaron sin bici y ${r.sinAnclaje} sin anclaje para devolverla. Récord: ${pct(r.mejor)}</p>` + consejo
+ '<div class="ar-botones"><button class="b48 primario" data-otra>↻ Otro turno</button><button class="b48" data-seguir>Seguir rodando</button></div>';
pausar(true);
const cuerpo = hud.abrirPanel(titulo, html, () => pausar(false));
cuerpo.querySelector('[data-otra]').onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); iniciarSala(); };
cuerpo.querySelector('[data-seguir]').onclick = () => hud.cerrarPanel();
};
const abrirHoy = () => {
const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
const cal = calendario = hoyEnElValle(new Date(), ambiente.hora);
let html = '<h3 class="ar-grupo">Hoy' + (cal.festivo ? ' · festivo: ' + esc(cal.festivo) : '') + '</h3>';
html += cal.eventos.length ? '<ul class="hoy-lista">' + cal.eventos.map(e => `<li><b>${e.icono} ${esc(e.nombre)}</b> · ${horasEvento(e)} ${e.activo ? '· <b>ahora</b>' : ''}<br><span class="d">${esc(e.texto)}</span></li>`).join('') + '</ul>'
: '<p class="d">Hoy es un día normal en el valle. Los domingos y festivos, de 7 a 13, hay ciclovía; los sábados, mercado campesino.</p>';
if (albumValle) {
const al = albumValle.album, pr = al.progreso, tipos = al.porTipo(), cerca = al.masCercano(jugador.e.x, jugador.e.z);
html += `<h3 class="ar-grupo">El álbum · ${pr.tiene} de ${pr.total}</h3><p class="d">${Object.values(tipos).map(t => `${esc(t.nombre)} ${t.tiene}/${t.total}`).join(' · ')}</p>`;
if (cerca) html += `<p class="d">La más cercana que te falta: <b>${esc(cerca.item.nombre)}</b>, a ${cerca.d < 1000 ? Math.round(cerca.d) + ' m' : (cerca.d / 1000).toFixed(1).replace('.', ',') + ' km'}. Busca la estampilla que gira sobre el sitio (+${PREMIO_ALBUM} páginas).</p>`;
else html += '<p class="d">🏆 ¡Álbum completo! Conoces el valle de punta a punta.</p>';
const mios = al.items.filter(it => al.tiene(it.id));
if (mios.length) html += '<ul class="hoy-lista">' + mios.map(it => `<li><b>${esc(it.nombre)}</b><br><span class="d">${esc(it.dato)}</span></li>`).join('') + '</ul>';
}
pausar(true);
hud.abrirPanel('📅 Hoy en el valle', html, () => pausar(false));
};
const abrirOficio = async (id, alCerrar = null) => {
const o = oficios[id]; if (!o) return;
await o.preparar();
const F = o.ficha, nov = o.novedadHoy(), R = o.registro, sim = F.simbolo || '❦';
const html = `<p class="d">${F.intro()}</p>`
+ (nov?.que_cambia?.bono_hojas_pct ? `<p class="d"><b>${escHtml(nov.icono)} Novedad del día: ${escHtml(nov.nombre)}</b> · +${nov.que_cambia.bono_hojas_pct} % de hojas al cerrar el turno.</p>` : '')
+ `<p class="d">${R.turnos ? `Tu mejor turno: ${R.mejor} ${sim} · ${R.cumplidos} de ${R.turnos} con la meta` : F.primera ? escHtml(F.primera) : 'Primer turno de ' + escHtml(F.nombre.toLowerCase()) + '.'}</p>`
+ '<div class="ar-botones"><button class="b48 primario" data-empezar>▶ Empezar el turno</button></div>';
const cuerpo = hud.abrirPanel(F.icono + ' ' + F.nombre, html, alCerrar);
cuerpo.querySelector('[data-empezar]').onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); iniciarOficio(id); };
};
const iniciarOficio = id => {
const o = oficios[id];
if (!o || enOficio() || arcade?.activo || paseo.activo || carrera.activa || racha.activa || enMetro) return false;
if (hud.panelAbierto) { hud.alCerrarPanel = null; hud.cerrarPanel(); }
if (enPortada) jugar(); else pausar(false);
agendaMentores?.cancelar(false);
const corto = Number(new URLSearchParams(location.search).get('oficio_s')) || 0;
if (!o.iniciar({ cerca: [jugador.e.x, jugador.e.z], dur_s: corto >= 20 ? Math.min(600, corto) : null })) return false;
o.alTerminar = cerrarOficio;
return true;
};
const cerrarOficio = r => {
if (edicion) edicion._ultimoHud = '';
guardar();
const o = r?.oficio && oficios[r.oficio]; if (!o) return;
const F = o.ficha, sim = F.simbolo || '❦';
if (r.motivo === 'salir') { hud.avisar(F.icono + ' ' + (F.dejar || 'Dejaste el turno de ' + F.nombre.toLowerCase())); return; }
const todas = r.metas.every(m => m.ok);
sonido.tocar(todas ? 'rank' : r.cumplio ? 'gift' : 'warn');
const titulo = F.icono + ' ' + F.nombre + (todas ? ' · ¡las tres metas!' : r.cumplio ? ' · turno cumplido' : ' · turno cerrado');
const metas = '<ul class="d">' + r.metas.map(m => `<li>${m.ok ? '✓' : '✗'} ${escHtml(m.texto)} · <b>${escHtml(m.valor)}</b></li>`).join('') + '</ul>';
const consejo = F.consejo(r);
const html = `<p class="d">${r.record ? '🏆 ¡Nuevo récord! ' : ''}<b>+${r.hojas} ${sim}</b>${r.bono ? ` (con ${r.bono} de bono)` : ''}${r.pct ? ` · +${r.pct} % por ${escHtml(r.novedad)}` : ''} · ${F.resumen(r)}</p>`
+ metas + (consejo ? `<p class="d">${consejo}</p>` : '') + `<p class="d">Récord: ${r.mejor} ${sim} · mejor racha: ${r.mejorRacha}</p>`
+ `<div class="ar-botones"><button class="b48 primario" data-otra>↻ Otro turno</button><button class="b48" data-seguir>${F.seguir || 'Seguir rodando'}</button></div>`;
pausar(true);
const cuerpo = hud.abrirPanel(titulo, html, () => pausar(false));
cuerpo.querySelector('[data-otra]').onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); iniciarOficio(r.oficio); };
cuerpo.querySelector('[data-seguir]').onclick = () => hud.cerrarPanel();
};
const escHtml = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const dichoRosalba = id => { const l = edicion?.lineas.get(id); return l ? `<p class="d"><b>${escHtml(l.personaje)}:</b> «${escHtml(l.texto)}»</p>` : ''; };
const abrirPuesto = (alCerrar = null) => {
if (!puesto) return;
const R = puesto.registro;
const html = dichoRosalba('metro_pc_01')
+ `<p class="d">El turno de la mañana, de las ${hhmm(PUESTO.inicio)} a las ${hhmm(PUESTO.fin)}, en 6 minutos: cada segundo es un minuto. La línea A, la B y el tranvía, cada una con su patio, su aguja y su señal.</p>`
+ '<p class="d">▶ <b>Despachar</b> saca el tren del patio: el puesto pone la aguja en Desvío y los trenes de la línea esperan en la señal. Después de cada tren, la aguja vuelve sola a Recto y la señal a Vía libre.</p>'
+ '<p class="d">⑂ <b>Guardar un tren</b> (un refuerzo cuando pasa la hora pico, o uno que reporte una falla): aguja en Desvío y señal abierta cuando sea el próximo en llegar. Si entra al patio uno en servicio, es una ruta equivocada; a la tercera, el supervisor toma el turno.</p>'
+ `<p class="d"><b>Meta: ${pct(PUESTO.objetivo)} de puntualidad.</b> ${R.turnos ? `Tu mejor turno: ${pct(R.mejor)} · ${R.cumplidos} de ${R.turnos} con la meta` : 'Primer turno en el puesto.'}</p>`
+ `<div class="ar-botones"><button class="b48 primario" data-empezar>▶ Empezar el turno</button>${Object.keys(oficios).length ? '<button class="b48" data-arcade-metro>🚇 Más retos del Arcade</button>' : ''}</div>`;
const cuerpo = hud.abrirPanel('🚦 Puesto de Control', html, alCerrar);
cuerpo.querySelector('[data-empezar]').onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); iniciarPuesto(); };
const bA = cuerpo.querySelector('[data-arcade-metro]'); if (bA) bA.onclick = () => { hud.alCerrarPanel = null; abrirArcadeMetro(alCerrar); };
};
const iniciarPuesto = () => {
if (!puesto || puesto.activo || paseo.activo || carrera.activa || racha.activa || enMetro) return false;
if (hud.panelAbierto) { hud.alCerrarPanel = null; hud.cerrarPanel(); }
if (enPortada) jugar(); else pausar(false);
agendaMentores?.cancelar(false);
const corto = Number(new URLSearchParams(location.search).get('puesto_s')) || 0;
if (!puesto.iniciar({ real_s: corto >= 20 ? Math.min(600, corto) : undefined })) return false;
puesto.alTerminar = cerrarPuesto;
return true;
};
const cerrarPuesto = r => {
if (edicion) edicion._ultimoHud = '';
guardar();
if (!r || r.motivo === 'salir') { hud.avisar('🚦 Dejaste el turno del Puesto de Control'); return; }
sonido.tocar(r.cumplio ? 'rank' : 'warn');
const relevo = r.motivo === 'relevo', mon = edicion?.cfg.monedaSimbolo || '◈';
const titulo = relevo ? '🚦 Relevo · el supervisor tomó el turno' : (r.cumplio ? '🚦 Turno cumplido · ' : '🚦 Turno cerrado · ') + pct(r.puntualidad) + ' de puntualidad';
const html = `<p class="d">${r.record ? '🏆 ¡Nuevo récord! ' : ''}Puntualidad <b>${pct(r.puntualidad)}</b> (meta ${pct(r.objetivo)}) · <b>+${r.creditos} ${mon}</b>${r.bono ? ` (con ${r.bono} de bono)` : ''}</p>`
+ `<p class="d">${r.despachos} trenes despachados · ${r.puntuales} de ${r.llegadas} llegadas a tiempo · ${r.guardados} de ${r.refuerzos} refuerzos de vuelta al patio · ${r.fallasAtendidas} de ${r.fallas} fallas atendidas${r.faltas ? ` · ${r.faltas} ${r.faltas === 1 ? 'ruta equivocada' : 'rutas equivocadas'}` : ''}</p>`
+ dichoRosalba(relevo ? 'metro_pc_04' : r.cumplio ? 'metro_pc_03' : 'metro_pc_02')
+ `<p class="d">Récord: ${pct(r.mejor)} de puntualidad</p>`
+ '<div class="ar-botones"><button class="b48 primario" data-otra>↻ Otro turno</button><button class="b48" data-seguir>Seguir en el valle</button></div>';
pausar(true);
const cuerpo = hud.abrirPanel(titulo, html, () => pausar(false));
cuerpo.querySelector('[data-otra]').onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); iniciarPuesto(); };
cuerpo.querySelector('[data-seguir]').onclick = () => hud.cerrarPanel();
};
const abrirArcadeMetro = (alCerrar = null) => {
const retos = Object.values(oficios).filter(o => ROMPECABEZAS[o.id]?.edicion === 'metro'); if (!retos.length) return;
const R = puesto?.registro;
const cuerpo = hud.abrirPanel('🚇 El Metro arcade', '<p class="d">Retos cortos para jugar en familia, como en El Metro original. Lo que ganas son créditos.</p>'
+ (puesto ? `<button class="b48 viaje arcade-modo" data-puesto><b>🚦 Puesto de Control</b><small>El despacho: agujas, señales y el turno de la mañana</small><small class="ar-rec">${R.turnos ? `Récord: ${pct(R.mejor)} de puntualidad` : `Meta: ${pct(PUESTO.objetivo)} de puntualidad · sin jugar todavía`}</small></button>` : '')
+ retos.map(o => filaOficio(o, 'data-reto')).join(''), alCerrar);
const bP = cuerpo.querySelector('[data-puesto]'); if (bP) bP.onclick = () => { hud.alCerrarPanel = null; abrirPuesto(alCerrar); };
for (const b of cuerpo.querySelectorAll('[data-reto]')) b.onclick = () => { hud.alCerrarPanel = null; abrirOficio(b.dataset.reto, alCerrar); };
};
const interiores = new Interiores({ escena, mundo, jugador, hud, sonido, guardado, alGuardar: () => guardar(), vida });
const accion = () => { if (circuito?.activo) return; if (interiores.activo) { interiores.accion(jugador.e, true); return; } if (paseo.activo) { if (paseo.accion) paseo.accion(); else paseo.terminar(); return; } if (arcade?.activo || enOficio()) return; if (racha.activa && racha.puedeLanzar()) { racha.lanzarSobre(); return; } if (enPuerta()) viajar(); else { const est = estacionCerca(); if (est) { if (valle.esTransbordo(est)) taquilla(est); else tomarMetro(est); } else if (carrera.activa) carrera.salir('tú decidiste salir'); else { const men = !racha.activa && agendaMentores ? agendaMentores.mentorCerca(jugador.e) : null; if (men) { agendaMentores.iniciar(men.act.actividad_id, ambiente.hora); return; } if (!racha.activa && interiores.accion(jugador.e, jugador.perfil().pie)) return; const c = cicloviaAMano(); if (c) { agendaMentores?.cancelar(false); carrera.entrar(c); } } } };
entrada.alTecla = (k) => { if (postal) { if (k === 'KeyP' || k === 'Escape') salirPostal(); else if (k === 'KeyF') { aplicarFiltroPostal(siguienteFiltro(filtroPostal).id); sonido.tocar('click'); } else if (k === 'KeyC') capturarPostal(); return; } if (k === 'KeyV') siguienteVehiculo(); if (k === 'KeyP' || k === 'Escape') { if (hud.panelAbierto) hud.cerrarPanel(); else if (!enPortada) abrirPausa(); } if (k === 'KeyR') accion(); if (k === 'KeyM') gps.abrir(); if (k === 'KeyG') bajarseOSubirse(); if (k === 'KeyE' && racha.activa && racha.puedeLanzar()) { racha.lanzarSobre(); return; } if (k === 'KeyE' && !edicion && !enPortada && !pausado && !carrera.activa && !racha.activa && !paseo.activo && !circuito?.activo) { if (encargosVivos.activo) encargosVivos.cancelar('Encargo cancelado'); else if (!encargosVivos.iniciar(jugador.e)) hud.avisar('Acércate a una calle principal para tomar un encargo de EMSAY'); } };
Object.assign(hud, {});
$('b-pausa').onclick = abrirPausa; $('b-camara').onclick = () => { tocarCamara({ centrar: true }); sonido.tocar('click'); }; $('b-vehiculo').onclick = () => { pausar(true); abrirGaraje(() => pausar(false)); };
$('b-accion').onclick = accion;
for (const b of document.querySelectorAll('#hud [data-icono-ini]')) pintar(b, b.dataset.iconoIni);
$('hud').addEventListener('pointerdown', e => { if (guardado.ajustes.vibrar !== false && e.target.closest?.('button')) navigator.vibrate?.(10); }, { passive: true });
let principalAntes = '';
const bajarseOSubirse = () => { if (enPortada || postal || pausado || carrera.activa || racha.activa || arcade?.activo || circuito?.activo || enOficio()) return; const q = aparcar.oferta(), enLancha = !!jugador.lancha, enAvioneta = !!jugador.avioneta; if (!aparcar.alternar()) return; sonido.tocar('click');
const nomAcua = { lancha: 'Lancha rápida', moto_agua: 'Moto de agua', kayak: 'Kayak', pedales: 'Bote de pedales' }[jugador.tipoAcuatico] || 'Lancha rápida';
hud.avisar(q === 'lancha' ? '🚤 ' + nomAcua + ': por el agua y a tu ritmo; 🚶 para bajarte' : enLancha ? 'Al agua: nadando' : q === 'avioneta' ? (jugador.vueloFijo ? '✈ En la avioneta: toca saltar para despegar y otra vez para planear; 🚶 para bajarte' : '✈ En la avioneta: sostén saltar para despegar; 🚶 para bajarte') : enAvioneta ? (jugador.parapente ? '🪂 Saltaste en parapente' : 'A pie · avioneta estacionada') : q === 'subirse' ? jugador.vehiculo.nombre + ' · de vuelta en marcha' : 'A pie · el vehículo queda aquí; vuelve a él para subirte'); guardar(); };
$('b-bajarse').onclick = bajarseOSubirse;
{ const b = $('b-saltar'), vuela = () => jugador.vehiculo.id === 'jetpack' || !!jugador.avioneta, modal = () => !!document.querySelector('[aria-modal="true"]:not([hidden])');
const bajar = () => { if (!jugador.vueloFijo) jugador.sosteniendo = true; else if (vuela()) jugador.sosteniendo = !jugador.sosteniendo; };
const subir = () => { if (!jugador.vueloFijo) jugador.sosteniendo = false; };
b.addEventListener('pointerdown', bajar); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, subir);
addEventListener('keydown', e => { if (e.code !== 'Space' || modal() || (e.repeat && jugador.vueloFijo)) return; bajar(); }); addEventListener('keyup', e => { if (e.code === 'Space') subir(); });
addEventListener('blur', subir); }
$('b-perspectiva').onclick = () => { tocarCamara({ perspectiva: true }); sonido.tocar('click'); };
$('postal-salir').onclick = salirPostal;
if ($('postal-filtro')) $('postal-filtro').onclick = () => { aplicarFiltroPostal(siguienteFiltro(filtroPostal).id); sonido.tocar('click'); };
if ($('postal-foto')) $('postal-foto').onclick = capturarPostal;
const sugerirGiro = () => { if (innerHeight > innerWidth && innerWidth < 500 && !sessionStorage.getItem('girar-visto')) { sessionStorage.setItem('girar-visto', '1'); hud.avisar('Gira el celular para ver más ciudad (o sigue así: la interfaz se acomoda)'); } };
const jugar = () => {
enPortada = false; sugerirGiro(); $('portada').hidden = true; hud.mostrar(true); sonido.iniciar(); pausar(false);
if (edicion) edicion.alEntrar();
else if (enValle) valle.llegada();
else if (enGuatape) {
guardado.valleVistos = guardado.valleVistos || [];
if (!guardado.valleVistos.includes('llegada_guatape_muelle')) {
const bienv = guionValle.filter(l => l.id === 'guatape_ext_01' || l.id === 'guatape_ext_02');
if (bienv.length) hud.hablar(bienv.map(l => ({ personaje: l.personaje, texto: l.texto })));
guardado.valleVistos.push('llegada_guatape_muelle'); G.guardar(guardado);
}
}
else if (!guardado.prologoVisto) { prologoJ.empezar(); guardado.prologoVisto = true; G.guardar(guardado); }
else prologoJ.retomar();
if (edicion) return;
if (enValle) hud.avisar('El Valle de Aburrá: las calles, el relieve y los edificios de verdad');
else if (enGuatape) hud.avisar('🚤 Guatapé · entra al agua para navegar hacia La Piedra del Peñol');
else if (mundoId) hud.avisar('Orbe · descubre Brisamar, sus playas y las carreteras de la isla');
};
const abrirCarreras = alCerrar => {
if (!circuito) return;
const R = guardado.carreras, conAyudas = () => R.ayudas !== false;
const fila = id => { const m = CARRERAS[id], r = R[id];
return `<button class="b48 viaje arcade-modo" data-circuito="${id}"><b>${m.icono} ${m.titulo}</b><small>${m.sub}</small><small class="ar-rec">${r.corridas ? `Mejor puesto: ${r.mejorPuesto}.º · ${r.ganadas} ${r.ganadas === 1 ? 'ganada' : 'ganadas'}${r.mejorVuelta ? ' · vuelta en ' + relojCarrera(r.mejorVuelta) : ''}` : 'Sin correr todavía'}</small></button>`; };
const pintar = () => {
const cuerpo = hud.abrirPanel('🏁 Carreras', '<p class="d">Un circuito cerrado en las avenidas de aquí cerca, contra cinco rivales. El tráfico se aparta mientras corres.</p>'
+ Object.keys(CARRERAS).map(fila).join('')
+ `<button class="b48" data-ayudas aria-pressed="${conAyudas()}">${conAyudas() ? '✓ Con ayudas: control de tracción y adelantar solo' : '✕ Sin ayudas: la tracción y el adelantar van por tu cuenta'}</button>`, alCerrar);
for (const b of cuerpo.querySelectorAll('[data-circuito]')) b.onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); iniciarCircuito(b.dataset.circuito, alCerrar); };
cuerpo.querySelector('[data-ayudas]').onclick = () => { R.ayudas = !conAyudas(); G.guardar(guardado); sonido.tocar('click'); hud.alCerrarPanel = null; pintar(); };
};
pintar();
};
const iniciarCircuito = async (tipo, alCerrar) => {
if (!circuito || circuito.activo || carrera.activa || racha.activa || paseo.activo || arcade?.activo || enOficio() || jugador.nadando || jugador.lancha || jugador.avioneta || jugador.parapente) {
hud.avisar('🏁 Termina lo que estás haciendo para correr', { ya: true }); alCerrar?.(); return false;
}
agendaMentores?.cancelar(false); if (encargosVivos.activo) encargosVivos.cancelar('Encargo cancelado');
if (pausado) pausar(false);
const ok = await circuito.empezar(tipo);
if (!ok) alCerrar?.();
return ok;
};
$('p-jugar').onclick = jugar;
if (circuito) $('p-circuito').onclick = () => { jugar(); abrirCarreras(null); };
$('p-circuito').hidden = !circuito;
$('p-carrera').onclick=()=>{jugar();agendaMentores?.cancelar(false);const c=mundo.ciclovíaCerca(jugador.e.x,jugador.e.z,4.5);if(!c||!carrera.entrar(c))hud.avisar('Acércate a una ciclorruta verde para correr. No necesitas cambiar de mundo.');};
$('p-garaje').onclick = () => abrirGaraje(() => pintarPortada());
$('p-racha').onclick = () => { jugar(); agendaMentores?.cancelar(false); racha.iniciar(); };
$('p-bolsillo').onclick = () => { jugar(); agendaMentores?.cancelar(false); racha.iniciar(); entrarBolsillo(); };
if (maquinista || perspectivas) {
const fila = document.querySelector('#portada .fila'), antes = $('p-bolsillo');
const icono = d => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const nuevo = (id, d, titulo, sub, alClic) => { const b = document.createElement('button'); b.id = id; b.className = 'b48 papel'; b.innerHTML = `<span class="et-ico">${icono(d)}${titulo}</span><small>${sub}</small>`; b.onclick = alClic; fila.insertBefore(b, antes); };
if (maquinista) nuevo('p-maquinista', 'M4 17a8 8 0 0 1 16 0M12 17l4.5-5M12 17h.01', 'Maquinista', 'Conduce el tren y el tranvía', () => iniciarMaquinista());
if (perspectivas) nuevo('p-contemplar', 'M2 20l6.5-11 4 6 3-4.5L22 20zM15.5 6.5h.01', 'Miradores', 'Contempla el valle', () => contemplar());
if (puesto) { nuevo('p-puesto', 'M9 2h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 18v4M12 6h.01M12 10h.01M12 14h.01', 'Puesto de Control', 'Despacho, agujas y el Arcade', () => abrirPuesto()); $('p-bolsillo')?.classList.remove('ancho'); }
}
if (arcade) {
const nArcade = Object.keys(MODOS_ARCADE).length + (sala ? 1 : 0) + Object.keys(oficios).length;
const subArcade = sala ? `Préstamo, Palmas, Sala de Control y ${nArcade - 3} más` : `Préstamo, Palmas y ${nArcade - 2} más`;
const b = document.createElement('button'); b.id = 'p-arcade'; b.className = 'b48 papel ancho';
b.innerHTML = '<span class="et-ico"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>Arcade</span><small>' + subArcade + '</small>';
b.onclick = () => abrirArcade(); document.querySelector('#portada .fila').insertBefore(b, $('p-bolsillo'));
}
const rutaPrologo = () => { const e = guardado.prologo || { mision: 0 }; return prologo.misiones.map((m, i) => ({ id: m.id, nombre: prologoJ.nombre(m), objetivo: prologoJ.fichas.get(m.id)?.objetivo, estado: e.terminado || i < e.mision ? 'hecha' : i === e.mision ? 'actual' : 'pendiente' })); };
const cronicaHistoria = () => {
const vistos = guardado.valleVistos || [];
const actActual = valle?.estado()?.acto || null;
const actosLista = [acto1 ? { id: 'acto1', nombre: 'Acto 1 · El recién llegado', ...acto1 } : null, ...(actos23?.actos || [])].filter(Boolean);
const actosValle = actosLista.map(a => {
const clave = a.id || 'acto1', prog = guardado[clave] || {};
const hechaAct = !!prog.terminado;
const misHechas = new Set(prog.misiones || []);
return {
id: clave,
titulo: a.nombre || clave,
misiones: (a.misiones || []).map(m => {
const estado = hechaAct || misHechas.has(m.id) ? 'hecha' : actActual && actActual.actoId === clave && actActual.mision === m.id ? 'actual' : 'pendiente';
const paso = (a.pasos || []).find(p => p.mision === m.id);
return { id: m.id, nombre: m.nombre, mentor: m.mentor || 'EMSAY', detalle: paso?.texto || '', estado };
})
};
});
const postalesGuatape = POSTALES_GUATAPE.map(b => {
const hallada = vistos.includes(b.clave);
const ln = guionValle.find(l => l.id === b.linea);
const lugar = b.lugar || (b.nombre && b.nombre.includes('·') ? b.nombre.split('·')[1].trim() : 'aguas abiertas');
return { id: b.id, nombre: b.nombre, lugar, hallada, texto: ln ? `${ln.personaje}: «${ln.texto}»` : b.nombre };
});
const agenda = (!edicion && agendaCfg && mentoresCat) ? resumenAgenda(agendaCfg, mentoresCat, guardado, ambiente.hora) : null;
const alGuiarMentor = agendaMentores ? (actId => { if (enPortada) jugar(); else pausar(false); agendaMentores.guiarHacia(actId); }) : null;
return { prioridad: enGuatape ? 'guatape' : enValle ? 'valle' : 'orbe', actosValle, postalesGuatape, agenda, alGuiarMentor, logros: resumenLogros(logrosCat, guardado) };
};
const abrirHistoria = (alCerrar = null) => { hud.historia(paginas, prologo, guardado, prologoJ.total, rutaPrologo(), cronicaHistoria()); hud.alCerrarPanel = alCerrar; };
$('p-historia').onclick = () => { if (edicion) edicion.abrirDiario(() => pintarPortada(), () => { if (enPortada) jugar(); }); else abrirHistoria(); };
const build=document.querySelector('meta[name="run-city-build"]')?.content||'desarrollo';
const fallosQA=[];const registrar=e=>{fallosQA.push(String(e?.message||e||'Error').slice(0,250));if(fallosQA.length>8)fallosQA.shift();};
addEventListener('error',e=>registrar(e.message));addEventListener('unhandledrejection',e=>registrar(e.reason));
const abrirDiagnostico=alCerrar=>{
const c=hud.abrirPanel('Reportar un problema','<p>Datos locales del juego. Copia y comparte sólo si quieres reportar un problema.</p><textarea id="qa-informe" readonly rows="9" aria-label="Informe técnico" style="width:100%;font-size:12px;resize:vertical"></textarea><div class="lista"><button id="qa-copiar" class="b48">Copiar informe</button><button id="qa-reiniciar" class="b48">Guardar y reiniciar (aplica calidad)</button></div><p id="qa-aviso" role="status"></p>',alCerrar);
const area=c.querySelector('#qa-informe');area.value=JSON.stringify(informePrueba({estado:window.RUN_CITY?.estado(),build,motor:motor.origen.commit,pantalla:{ancho:innerWidth,alto:innerHeight,dpr:devicePixelRatio||1},calidad:{activa:calidad,configurada:guardado.ajustes.calidad},fallos:fallosQA}),null,2);
c.querySelector('#qa-copiar').onclick=async()=>{try{await navigator.clipboard.writeText(area.value);c.querySelector('#qa-aviso').textContent='Informe copiado.';}catch{area.focus();area.select();c.querySelector('#qa-aviso').textContent='Selecciona y copia el texto.';}};
c.querySelector('#qa-reiniciar').onclick=()=>{if(guardar())location.reload();else c.querySelector('#qa-aviso').textContent='No se pudo guardar. No se reinició.';};
};
$('p-ajustes').onclick = () => hud.ajustes(guardado.ajustes, cambiarAjustes);
lienzo.addEventListener('webglcontextlost',ev=>{ev.preventDefault();registrar('Contexto WebGL perdido');guardar();pausar(true);mostrarFallo('Se perdió el contexto gráfico. Se guardó la partida si el almacenamiento estaba disponible. Reinicia el juego.');});
addEventListener('pagehide', guardar);
document.addEventListener('visibilitychange', () => { if (document.hidden) { guardar(); if (!enPortada && !pausado) abrirPausa(); } });
let vAntes = 0;
let estadoVuelo = '', tJuego = 0, tDibujo = 0, cuadros = 0, fpsT = performance.now(), fps = 0, pasosCamara = 0, refYaw = null, refDir = 0;
if (new URLSearchParams(location.search).has('sin-sombras')) { render.shadowMap.enabled = false; sol.castShadow = false; }
const stats = { pagina: 0, perdidas: 0, pistas: 0 };
const bucle = new motor.Bucle({
actualizar(dt) {
tJuego += dt;
{ const mb = jugador.biciActiva; if (entrada.modoBici !== mb) { entrada.modoBici = mb; const bc = $('b-correr');
if (mb) { entrada.correrFijo = false; bc.classList.remove('activo'); pintar(bc, 'pedalear', 'Pedalear: toca seguido para arrancar');
if (!guardado.bici.guia) { guardado.bici.guia = true; hud.avisar('En la bici: toca seguido el pedal para arrancar; sostén el botón grande rodando para levantar la rueda'); } }
else pintar(bc, 'correr', 'Correr'); } }
{ const ap = accionPrincipal(jugador), k = ap.icono + '|' + ap.etiqueta; if (k !== principalAntes) { principalAntes = k; pintar($('b-saltar'), ap.icono, ap.etiqueta); } }
const ctrl = hud.panelAbierto || paseo.activo || arcade?.congelado || enOficio() ? { mx: 0, my: 0, correr: false, freno: false, saltar: false } : entrada.leer();
const mag = Math.hypot(ctrl.mx, ctrl.my), dir = Math.atan2(ctrl.mx, ctrl.my);
if (mag < 0.12 || refYaw === null || Math.abs(Math.atan2(Math.sin(dir - refDir), Math.cos(dir - refDir))) > 0.7) { refYaw = bolsillo ? 0 : camara.yaw; refDir = dir; }
if(carrera.activa){const anterior={...jugador.e};carrera.paso(dt,ctrl);if(carrera.activa&&(trafico.bloquea(anterior,jugador.e,jugador.radio)||vivo.bloquea(anterior,jugador.e,jugador.radio)))carrera.choqueTrafico();}
else if (circuito?.activo) { circuito.antes(dt, ctrl); jugador.paso(dt, circuito.control(ctrl), refYaw); circuito.despues(dt); }
else jugador.paso(dt, ctrl, refYaw);
trafico.paso(dt,jugador.e,jugador.radio);
vivo.paso(dt,jugador.e,jugador.radio,ambiente.hora);
utileria.paso(dt, jugador);
if (s5) camara.paso(dt, jugador.e);
guardado.distancia_m += jugador.e.velocidad * dt;
},
dibujar(alfa, dtReal) {
const ahora = performance.now();
cuadros++; if (ahora - fpsT > 1000) { fps = cuadros * 1000 / (ahora - fpsT); cuadros = 0; fpsT = ahora; }
if (paseo.activo) paseo.paso(pausado ? 0 : Math.min(dtReal, 0.25));
if (sala?.activo) sala.cuadro(dtReal, { pausado });
if (puesto?.activo) puesto.cuadro(dtReal, { pausado });
oficioActivo()?.cuadro(dtReal, { pausado });
const p = paseo.activo ? paseo.punto() : carrera.activa ? carrera.dibujar(alfa, dtReal) : jugador.dibujar(alfa, dtReal);
if (++pasosCamara % 8 === 0) { colisiones.length = 0; colisiones.push(...mundo.cajasCerca(p.x, p.z, 60)); }
if (paseo.activo) paseo.camara(camara3);
else if (s5 && !carrera.activa) { camara.obstaculosDe(mundo, jugador.e); if (enPortada && !menosMovimiento) camara.orbitarManual(Math.min(dtReal, 0.05) * 0.08, 0); if (postal || enPortada) camara.paso(Math.min(dtReal, 0.05), jugador.e); camara.dibujar(alfa); }
else if (!carrera.activa) {
camara.actualizar(Math.min(dtReal, 0.05), jugador.objetivo(p));
const b = camara.blanco, k = (vertical() ? 1.7 : 1.9) - 0.9 * camara.zoom * camara.zoom;
if (b) { camara3.position.sub(b).multiplyScalar(k).add(b); const hT = mundo.superficie(camara3.position.x, -camara3.position.z, 999, true, false).h; if (camara3.position.y < hT + 3) camara3.position.y = hT + 3; camara3.lookAt(b); }
} else carrera.camara(dtReal);
ajustarLente();
if (menosMovimiento && !s5) { camara3.fov = Math.min(camara3.fov, vertical() ? 66 : 48); camara3.updateProjectionMatrix(); }
CORTE.uCam.value.copy(camara3.position); CORTE.uJug.value.set(p.x, p.y + 1.0, -p.z);
mundo.tapar(CORTE.uCam.value, CORTE.uJug.value);
mundo.actualizar(p.x, p.z);
if (lejos) lejos.paso(Math.min(dtReal, 0.25), camara3, p, { contemplando: !!perspectivas?.activo });
let dtAmb = 0;
if (!pausado) {
const evs = paseo.activo ? [] : coleccionables.actualizar(p, Math.min(dtReal, 0.1), tJuego);
for (const ev of evs) {
if (ev.tipo === 'pagina') { guardado.paginas++; stats.pagina++; sonido.tocar('coin'); prologoJ.alRecoger('paginas'); vida.estallido('papel', p.x, p.y, p.z, 8); }
else if (ev.tipo === 'perdida') { guardado.perdidas.push(ev.n); stats.perdidas++; sonido.tocar('clue'); vida.estallido('papel', p.x, p.y, p.z, 24); premio('perdida-' + ev.n, 1, 'Página perdida'); if (guardado.perdidas.length >= prologo.paginas_perdidas.length) premio('perdidas-todas', 3, 'Edición de colección'); const pg = paginas.paginas[ev.n - 1]; hud.avisar('¡Página perdida ' + ev.n + '! «' + pg.titulo + '»'); pausar(true); hud.pagina({ ...pg, n: ev.n }); hud.alCerrarPanel = () => pausar(false); G.guardar(guardado); }
else if (ev.tipo === 'pista') { guardado.pistas.push(ev.id); stats.pistas++; sonido.tocar('gift'); vida.estallido('papel', p.x, p.y, p.z, 14); premio('pista-' + ev.id, 2, 'Pista del Señor Lugares'); prologoJ.pista(ev.id); G.guardar(guardado); }
}
const dtJuego = Math.min(0.25, Math.max(0, tJuego - tDibujo)); tDibujo = tJuego; dtAmb = dtJuego;
if (valle && !edicion) valle.cuadro(jugador.e, jugador.id, dtJuego, carrera.estado());
if (mentoresValle.length) ponerMentores();
if (agendaMentores) agendaMentores.pasoPasivo(Math.min(dtReal, 0.05), jugador.e, ambiente.hora, menosMovimiento, camara3);
if (racha.activa) racha.cuadro(dtJuego);
else if (agendaMentores?.activa) agendaMentores.cuadro(dtJuego, jugador.e, ambiente.hora);
else if (!enValle && !enGuatape) prologoJ.cuadro(p, { sonido, dt: dtJuego, recompensa: n => { guardado.paginas += n; G.guardar(guardado); premio('mision-' + (guardado.prologo?.mision ?? 0), 3, 'Misión cumplida'); } });
const v = jugador.e.velocidad; if (jugador.id !== 'foot' && jugador.e.enSuelo && v > 2.5 && vAntes - v > 0.18) vida.estallido('polvo', p.x, p.y, p.z, 1); vAntes = v;
hud.lugar(mundo.barrioJugador(p.x, p.z), paseo.activo && paseo.q ? paseo.q.rumbo : jugador.e.rumbo, enGuatape ? 'Embalse de Guatapé' : enValle ? 'Valle de Aburrá' : 'Orbe');
hud.velocidad(v);
const vueloOn = jugador.vueloFijo && (jugador.vehiculo.id === 'jetpack' || jugador.avioneta) ? String(!!jugador.sosteniendo) : '';
if (vueloOn !== estadoVuelo) { estadoVuelo = vueloOn; const bs = $('b-saltar'); if (vueloOn) bs.setAttribute('aria-pressed', vueloOn); else bs.removeAttribute('aria-pressed'); bs.classList.toggle('activo', vueloOn === 'true'); }
const D = jugador.dinamica();
{ const bs = $('b-saltar'), sin = !jugador.avioneta && D?.salto === 0; if (bs.hidden !== sin) bs.hidden = sin; }
if (s5 && sensacionDe !== jugador.id) { sensacionDe = jugador.id; camara.sensacion(D ? { desde: D.vmax * 0.35, hasta: D.vmax, distancia: 0.14, fov: 8 } : null); }
lineasVelocidad(D && !menosMovimiento && jugador.e.enSuelo && !carrera.activa ? Math.min(1, Math.max(0, (v - 0.55 * D.vmax) / (0.45 * D.vmax))) : 0);
const justo = !carrera.activa && mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, 4.5);
if (justo) { ultimaCiclovia = justo; tCiclovia = tJuego; }
const cerca = !carrera.activa && (justo || (tJuego - tCiclovia < GRACIA_S ? ultimaCiclovia : null));
const est = enPuerta() ? null : estacionCerca();
const menCerca = !racha.activa && !carrera.activa && !paseo.activo && !enPuerta() && !est && agendaMentores ? agendaMentores.mentorCerca(jugador.e) : null;
if (edicion) edicion.cuadro({ dt: dtJuego, vehiculo: jugador.id, velocidad: v, enCiclovia: !!justo || carrera.activa, barrio: mundo.barrioEn(p.x, p.z)?.id || null, estacion: est?.nombre || null });
if (arcade?.activo) arcade.cuadro(dtJuego, jugador.e);
interiores.cuadro(dtJuego, jugador.e);
const txtInterior = racha.activa || carrera.activa || paseo.activo || arcade?.activo ? null : interiores.texto(jugador.e, jugador.perfil().pie);
aparcar.actualizar(carrera.activa || racha.activa || !!arcade?.activo);
const lanz = racha.activa ? racha.puedeLanzar() : null;
hud.accion(interiores.activo ? txtInterior : paseo.activo ? (paseo.llegando ? null : paseo.textoAccion !== undefined ? paseo.textoAccion : '⏭ Bajarse en ' + paseo.P.hasta.nombre) : arcade?.activo ? null : lanz ? (lanz.tipo === 'entregar' ? '✉️ Lanzar sobre (+25 %)' : '✉️ Lanzar al buzón') : carrera.activa ? '✕ Salir de la carrera' : puerta && enPuerta() ? puerta.texto : est ? valle.textoAccion(est) : menCerca ? '🤝 Hablar con ' + menCerca.act.nombre_mentor : txtInterior ? txtInterior : cerca ? '➜ Seguir la ciclorruta' : null);
sonido.rodar(v, jugador.perfil().pie, jugador.vehiculo.tipo);
}
if (pausado) lineasVelocidad(0);
ambiente.paso(dtAmb, mundo.zonaJugador(p.x, p.z), { x: p.x, y: p.y, z: p.z, rumbo: jugador.e.rumbo, vehiculo: jugador.id }, Math.min(dtReal, 0.1));
jugador.oscuro = !!ambiente.noche;
jugador.lluvia = ambiente.clima === 'llovizna' || ambiente.clima === 'neblina';
trafico.dibujar(p,ambiente.noche);
vivo.dibujar(p,ambiente.noche,camara3);
utileria.dibujar();
semaforos.actualizar(Math.min(dtReal, 0.1), trafico.activo ? trafico.t : null, p);
if(!pausado){
const ocup = !!edicion || carrera.activa || racha.activa || paseo.activo || !!agendaMentores?.activa || (valle && !guardado.acto1?.terminado) || (!enValle && !enGuatape && !guardado.prologo?.terminado);
const resEnc = encargosVivos.paso(Math.min(dtReal, 0.05), { x: p.x, z: p.z, rumbo: jugador.e.rumbo }, ocup);
if (resEnc?.resultado === 'completado') {
sonido.tocar('gift'); vida.estallido('papel', p.x, p.y, p.z, 16);
if (!edicion) {
if (ambiente.noche > 0.5) premio('noche-faroles', 1, 'Edición nocturna');
if (ambiente.clima === 'llovizna') premio('tarde-llovizna', 1, 'Agua de tarde');
}
}
if (postalesGuatape) postalesGuatape.paso(Math.min(dtReal, 0.05), p);
vida.paso(Math.min(dtReal, 0.05), { x: p.x, y: p.y, z: p.z, rumbo: jugador.e.rumbo, velocidad: jugador.e.velocidad, vehiculo: jugador.id, enSuelo: jugador.e.enSuelo, nadando: jugador.nadando, lancha: jugador.lancha, avioneta: jugador.avioneta, estela: guardado.cos.estela || 't0', menosMovimiento });
if (!edicion && !enPortada && vida.cuenta.vuelos > 0) premio('palomas-plaza', 1, 'Vuelo de mañana');
companero.paso(Math.min(dtReal, 0.05), { x: p.x, y: p.y, z: p.z, rumbo: jugador.e.rumbo, velocidad: jugador.e.velocidad, lancha: jugador.lancha }, menosMovimiento);
}
if(!pausado)trenes.paso(Math.min(dtReal,0.05),{x:p.x,z:p.z});
if(!pausado)cabinas.paso(Math.min(dtReal,paseo.activo?0.25:0.05),{x:p.x,z:p.z});
if(!pausado&&!paseo.activo&&!arcade?.activo&&(saludo.t-=Math.min(dtReal,.1))<=0){saludo.t=.5;const gente=personas.activo?personas:cine,q=gente.cercana({x:p.x,z:p.z},3.4);if(q&&!saludo.ya.has(q.persona.semilla)&&Math.abs(jugador.e.velocidad||0)<1){saludo.ya.add(q.persona.semilla);saludo.t=60;if(personas.activo)personas.saludar(q);hud.avisar('💬 '+q.persona.nombre+', '+q.persona.oficio+' ('+(personas.activo?personas.haciendo(q):cine.haciendo(q.persona))+'): «'+q.persona.frase+'»');}}
vegetacion.paso(Math.min(dtReal, 0.05), { x: p.x, z: p.z });
monte?.paso(Math.min(dtReal, 0.05), { x: p.x, z: p.z });
if ((tVida -= Math.min(dtReal, 0.1)) <= 0) { tVida = 3; repartirVida(p.x, p.z); }
if(!pausado)mundo.animar(Math.min(dtReal,.1));
hud.billetera(guardado); hud.cuadro(ahora);
if (bolsillo && !racha.activa) salirBolsillo();
if (bolsillo) {
const asp = innerWidth / innerHeight, alto = asp < 1 ? 150 : 96;
Object.assign(camara2d, { top: alto / 2, bottom: -alto / 2, left: -alto * asp / 2, right: alto * asp / 2 });
camara2d.position.set(p.x, p.y + 150, -p.z); camara2d.lookAt(p.x, p.y, -p.z); camara2d.updateProjectionMatrix();
}
gps.paso(Math.min(dtReal,.1),[p.x,p.z],paseo.activo&&paseo.q?paseo.q.rumbo:jugador.e.rumbo,!enPortada&&!postal&&!bolsillo&&!racha.activa&&!(paseo.activo&&paseo.contemplativo),pausado,camara.yaw,carrera.activa);
cine.paso(dtAmb, { x:p.x, z:p.z, velocidad:jugador.e.velocidad }, ambiente, { bolsillo, menosMovimiento });
personas.paso(dtAmb, { x: p.x, z: p.z, velocidad: jugador.e.velocidad }, ambiente, { bolsillo, menosMovimiento });
if (jugador.biciActiva) jugador.biciJ.lideres = calleViva.ciclistasCerca(p.x, p.z);
calleViva.paso(dtAmb, { x: p.x, z: p.z, velocidad: jugador.e.velocidad, enSuelo: jugador.e.enSuelo !== false && !jugador.nadando && !jugador.lancha && !jugador.avioneta && !jugador.parapente }, ambiente,
{ bolsillo, menosMovimiento, hablar: !pausado && !enPortada && !postal && !paseo.activo && !arcade?.activo && !racha.activa && !carrera.activa && !enOficio(), sinDeportistas: carrera.activa });
if (albumValle) albumValle.paso(dtAmb, { x: p.x, z: p.z }, { menosMovimiento });
if (calendario && (tCalendario += dtReal) > 1) {
tCalendario = 0; calendario = hoyEnElValle(new Date(), ambiente.hora); calleViva.fiesta = calendario.efectos.deportistas;
for (const e of calendario.eventos) {
if (e.activo && !activosHoy.has(e.id)) { activosHoy.add(e.id); if (!enPortada && !pausado) hud.avisar(`${e.icono} Empezó: ${e.nombre} · ${e.texto}`); }
else if (!e.activo) activosHoy.delete(e.id);
}
}
if (!enOficio()) acabado.dibujar(escena, bolsillo ? camara2d : camara3);
const contextoRes=pausado||enPortada||postal||bolsillo||document.hidden||enOficio()?null:(carrera.activa?'carrera':(s5?camara.perspectivaActual:'libre'));
const ratioNuevo=resolucion.cuadro(performance.now(),contextoRes);
if(ratioNuevo!==null)render.setPixelRatio(ratioNuevo);
}
});
let tRebufo = 0;
jugador.alBici = ev => {
const R = guardado.bici, cm = a => Math.round(a * 100) + ' cm', seg = t => t.toFixed(1).replace('.', ',') + ' s';
if (ev.k === 'limpio' && ev.alto >= 0.35) { const rec = ev.alto > R.salto + 0.005; if (rec) R.salto = Math.round(ev.alto * 100) / 100; hud.avisar('Salto limpio · ' + cm(ev.alto) + (rec ? ' · récord' : '')); sonido.tocar('coin'); }
else if (ev.k === 'baja' && ev.por !== 'tope' && ev.t >= 2) { const rec = ev.t > R.caballito + 0.05; if (rec) R.caballito = Math.round(ev.t * 10) / 10; hud.avisar('Caballito · ' + seg(ev.t) + (rec ? ' · récord' : '')); if (rec) sonido.tocar('rank'); }
else if (ev.k === 'caida') sonido.tocar('stumble');
else if (ev.k === 'sin-aliento') hud.avisar('Sin aliento: rueda sin tocar el pedal para recuperarlo');
else if (ev.k === 'rebufo' && performance.now() > tRebufo) { tRebufo = performance.now() + 20000; hud.avisar('Rebufo · pegado a la rueda, el aire empuja menos'); }
};
jugador.alSaltar = () => sonido.tocar('jump'); jugador.alCaer = () => { sonido.tocar('land'); vida.estallido(jugador.nadando || jugador.lancha ? 'agua' : 'polvo', jugador.e.x, jugador.e.y, jugador.e.z, 8); };
function tam() { const w = innerWidth, h = innerHeight; render.setSize(w, h, false); camara3.aspect = w / h; camara3.updateProjectionMatrix(); if (s5) camara.aspecto = w / h; }
addEventListener('resize', tam); tam();
if (resolverVuelo(guardado, mundoDe(aquiId), g => G.guardar(g)) === 'error') throw Error('No se pudo guardar la llegada');
bucle.iniciar(); bucle.pausar();
hud.carga('¡Listo!', 1); hud.listo();
setInterval(() => { if (!pausado) guardar(); }, 10000);
window.RUN_CITY = {
listo: true, motor: motor.origen, mundo: mundoId || 'orbe',
arteValle: () => enValle ? { mentores: mentoresValle.map(m => ({ id: m.id, visible: m.p.raiz.visible, posicion: m.posicion })), conHitos: [...mundo.sectores.entries()].filter(([, g]) => g.userData.hitos > 0).map(([k, g]) => k + ':' + g.userData.hitos) } : null,
valle: () => { if (!valle) return null; const est = estacionCerca(); return { ...valle.estado(), estacion: est?.nombre || null, linea: est?.linea || null, opciones: est ? valle.opciones(est).map(o => o.texto) : [] }; }, puerta: () => { const pu = puertaCerca() || puertas[0]; return pu ? { id: pu.id || null, en: pu.en, nombre: pu.nombre, radio: pu.radio, destino: pu.destino, cerca: !!puertaCerca() } : null; },
estado: () => ({
listo: true, mundo: mundoId || 'orbe', build, bici: jugador.biciActiva ? jugador.biciJ.estado() : null, calidad, guardadoOK, pausa: pausado, portada: enPortada, menosMovimiento, vueloFijo: !!jugador.vueloFijo, sosteniendo: !!jugador.sosteniendo, sinPrisa: factorPlazo() > 1, factorPlazo: factorPlazo(), leerEnVoz: lecturaActiva(), vozDisponible: vozDisponible(), combustible: jugador.combustible === undefined ? null : +jugador.combustible.toFixed(2), x: jugador.e.x, z: jugador.e.z, y: jugador.e.y, rumbo: jugador.e.rumbo, velocidad: jugador.e.velocidad, enSuelo: jugador.e.enSuelo,
vehiculo: jugador.id, nadando: !!jugador.nadando, lancha: !!jugador.lancha, acuatico: jugador.lancha ? jugador.tipoAcuatico : null, flotaAcuatica: jugador.tipoAcuatico, seguridad: [...(guardado.seguridad || [])], parapente: !!jugador.parapente, avioneta: !!jugador.avioneta, caida: +(jugador.e.caida || 0).toFixed(2), vueltasVia: jugador.vueltasVia || 0, muroSuelo: (jugador.e.muroSuelo || 0) > 0, aparcado: aparcar.estado(), paginas: guardado.paginas, hojas: guardado.hojas, creditos: guardado.creditos, perdidas: guardado.perdidas.length, pistas: guardado.pistas.length, pasos: bucle.pasos, fps, camara: { yaw: camara.yaw, zoom: camara.zoom, x: camara3.position.x, y: camara3.position.y, z: camara3.position.z, fov: camara3.fov },
barrio: mundo.barrioEn(jugador.e.x, jugador.e.z)?.id || null, barrioNombre: mundo.barrioEn(jugador.e.x, jugador.e.z)?.nombre || null, sectores: [...mundo.sectores.keys()], lejos: lejos ? lejos.estado() : null, monte: monte ? monte.estado() : null, triangulos: render.info.render.triangles, dibujos: render.info.render.calls, acabado: acabado.activo ? acabado.paso || 'completo' : 'directo', firma: acabado.firma, variante: variante.id,
album: albumValle ? albumValle.estado() : null, calendario: calendario ? { fecha: calendario.fecha, festivo: calendario.festivo, activos: calendario.eventos.filter(e => e.activo).map(e => e.id), fiesta: calleViva.fiesta } : null, trenes: trenes.estado(), cabinas: cabinas.estado(), paseo: paseo.estado(), circuito: circuito ? circuito.estado() : null, arcade: arcade ? arcade.estado() : null, sala: sala ? sala.estado() : null, puesto: puesto ? puesto.estado() : null, oficios: Object.keys(oficios).length ? Object.fromEntries(Object.entries(oficios).map(([k, o]) => [k, o.estado()])) : null, encargos: encargosVivos.estado(), guatape: postalesGuatape ? postalesGuatape.estado(jugador.e) : null, companero: companero.estado(), agendaMentores: agendaMentores ? agendaMentores.estado(ambiente.hora) : null, habilidades: [...jugador.habilidades], edicion: edicion ? edicion.estado() : null, memoria: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, carrera: carrera.estado(), mision: prologoJ.estado(), tema: tema.aplicados, motor: motor.origen, manejo: guardado.ajustes.manejo || 'libre', auto: entrada.auto, mando: entrada.mandoConectado, postal, filtroPostal, racha: racha.estado(), perspectiva: s5 ? camara.perspectivaActual : null, distanciaCamara: s5 ? (camara.estado().distancia || null) : null, fallos: bucle.fallos || 0, ultimoFallo: bucle.ultimoFallo ? String(bucle.ultimoFallo) : null, sonido: sonido.estado, cicloviaCerca: !!mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, 4.5), ambiente: ambiente.estado(), trafico:trafico.estado(),vivo:vivo.estado(),semaforos:semaforos.estado(), utileria: utileria.estado(), vida: vida.estado(), vegetacion: vegetacion.estado(), fachadas: [...mundo.sectores.values()].filter(g => (g.userData.fachadas || []).some(m => m.visible)).length, estrellas: guardado.estrellas, logros: guardado.logros.length, vestuario: { ...guardado.cos }, bolsillo, gps: gps.estado(), cine: cine.estado(), calle: calleViva.estado(), personas: personas.estado(), resolucion: resolucion.estado(), pixeles: render.getPixelRatio()
}),
paginaMasCercana: () => coleccionables.masCercana(jugador.e),
...(new URLSearchParams(location.search).has('depurar') ? { _escena: escena, _mundo: mundo, _jugador: jugador, _render: render, _camara3: camara3, _utileria: utileria, _interiores: interiores, _gps: gps, _lejos: lejos, _monte: monte, _calle: calleViva, _personas: personas, _trafico: trafico, _vivo: vivo, _acabado: acabado } : {}),
ruta: (x, z) => mundo.rutaVial([jugador.e.x, jugador.e.z], [x, z]),
rutaGPS: () => gps.ruta?.puntos?.length ? [...gps.ruta.puntos, ...(gps.destino?.p ? [gps.destino.p] : [])].map(q => [q[0], q[1]]) : null,
cicloviaMasCercana: (r = 200) => { const c = mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, r); return c ? { d: c.d, punto: c.tramo.puntos[c.i - 1], tramo: c.tramo.id } : null; }
};
}
function mostrarFallo(texto){const c=$('carga'),t=$('carga-texto'),b=$('carga-reintentar');if(c)c.hidden=false;if(t)t.textContent=texto;if(b){b.hidden=false;b.onclick=()=>location.reload();}}
iniciar().catch(e=>{console.error(e);mostrarFallo('No se pudo cargar Run City: '+e.message);
let v=null;try{v=pendiente(G.cargar());}catch(err){v=null;}
const t=document.querySelector('#carga .tarjeta');
if(v&&t&&!document.getElementById('vuelo-regresar')){const b=document.createElement('button');b.id='vuelo-regresar';b.className='b48';b.textContent='Regresar al origen';b.onclick=()=>{const q=new URLSearchParams(location.search);q.set('mundo',v.origen);location.search=q.toString();};t.append(b);}
});
