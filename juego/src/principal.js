/* Run City · el arranque: carga el contenido exportado de Run Scooter y la isla de Orbe, arma la escena con lo que trae el
   motor (Three.js, la cámara y el bucle de paso fijo) y lo provisional del juego (entrada, movimiento arcade), y corre.
   Primera escena jugable de la F1 (plan § 10): caminar, correr y rodar en los 17 vehículos por Orbe, recoger páginas,
   encontrar las páginas perdidas y las pistas del Señor Lugares, con el prólogo de la editora de EMSAY.
   window.RUN_CITY expone el estado para las pruebas honestas (que esperan por estado, no por tiempo). */
import { THREE, cargarMotor } from './motor.js';
import { MundoOrbe, CORTE } from './mundo.js';
import { Jugador } from './jugador.js';
import { Entrada } from './provisional/entrada.js';
import { CamaraProvisional } from './provisional/camara.js';
import { CamaraSeccion5 } from './camara-seccion5.js';
import { Hud } from './hud.js';
import { Sonido } from './sonido.js';
import { Coleccionables } from './coleccionables.js';
import { Prologo } from './prologo.js';
import { Carrera } from './carrera.js';
import { Racha } from './racha.js';
import * as G from './guardado.js';
import {pendiente,prepararVuelo,resolverVuelo} from './vuelo-persistente.js';
import { aplicarTema } from './tema.js';
import { Ambiente } from './ambiente.js';
import { Vida } from './vida.js';
import { Vegetacion } from './vegetacion.js';
import { Valle } from './valle.js';
import { vestuarioDe } from '../../comun/modelos/personaje.js';

const $ = id => document.getElementById(id);
const json = r => fetch(r).then(x => { if (!x.ok) throw new Error(r + ': ' + x.status); return x.json(); });
const C = '../contenido/run-city/';

/* los mundos: Orbe (el de hoy, el del jugador) y Orbe II, la expansión de Eón (PR #35), que se prueba con ?mundo=orbe-ii. Es
   un prototipo: guarda en su propia ranura y, si la versión armada no lo trae, el juego sigue en el Orbe de hoy */
const MUNDOS = {
  'orbe-ii': { base: '../mundo/orbe/expansion-v2/ciudad/', nombre: 'Orbe II (prototipo)' },
  /* F3: las primeras zonas del valle, craqueadas del Motor del Valle (mundo/valle/craquear.mjs); otro mapa: no hereda el lugar */
  valle: { base: '../mundo/valle/llegada/', nombre: 'el Valle de Aburrá', compartido: true, campoPos: 'posValle', radio: [340, 440] }
};
async function elegirMundo() {
  /* el mundo: el de la dirección (?mundo=…) o, sin ella, aquel donde quedó el repartidor (F3: después de un viaje se sigue allá) */
  let id = new URLSearchParams(location.search).get('mundo');
  if(!id)try{const g=JSON.parse(localStorage.getItem(G.CLAVE)||'null');id=pendiente(g)?.origen||g?.mundo;}catch(e){id=null;}
  if (!MUNDOS[id]) return null;
  try{const r=await fetch(MUNDOS[id].base+'indice.json',{method:'HEAD'});if(!r.ok)throw Error(String(r.status));}catch(e){if(id==='valle')throw Error('El Valle no está disponible: '+e.message);return null;}
  if (!MUNDOS[id].compartido) G.ranura(id);   // Orbe II (prueba) guarda aparte; el valle comparte el progreso (F3)
  return id;
}

async function iniciar() {
  const mundoId = await elegirMundo();
  const hud = new Hud({});
  hud.carga('Cargando el motor…', 0.05);
  const motor = await cargarMotor();
  hud.carga('Cargando el contenido de Run Scooter…', 0.15);
  const [zonas, vehiculos, cosmeticos, paginas, sonidos, prologo, guion, misiones, pistas, rachaCfg] = await Promise.all(['zonas', 'vehiculos', 'cosmeticos', 'paginas', 'sonidos', 'prologo', 'guion', 'misiones-prologo', 'pistas-senor-lugares', 'racha-editorial'].map(n => json(C + n + '.json')));
  /* los tokens de la interfaz (G‑5): si no cargan, quedan los de estilos.css, que son los mismos */
  const tema = aplicarTema(await json('../comun/ui/temas.json').catch(() => null));
  const guardado = G.cargar();
  const calidad = guardado.ajustes.calidad === 'auto' ? (Math.min(innerWidth, innerHeight) < 500 ? 'media' : 'alta') : guardado.ajustes.calidad;

  /* la escena: el lienzo, el cielo y la luz del barrio, el sol con sombras cerca del jugador */
  const lienzo = $('lienzo');
  const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: calidad !== 'baja', powerPreference: 'high-performance' });
  render.setPixelRatio(Math.min(devicePixelRatio || 1, calidad === 'alta' ? 2 : calidad === 'media' ? 1.5 : 1));
  render.shadowMap.enabled = calidad !== 'baja'; render.shadowMap.type = THREE.PCFSoftShadowMap;
  const escena = new THREE.Scene();
  const cielo = new THREE.Color('#5fb3c9'), horizonte = new THREE.Color('#e8e4c4');
  escena.background = cielo.clone(); escena.fog = new THREE.Fog(horizonte.clone(), 320, 980);
  const hemi = new THREE.HemisphereLight('#e8f4ff', '#7a6448', 1.5); escena.add(hemi);
  const sol = new THREE.DirectionalLight('#fff3d6', 2.4); sol.castShadow = true; sol.shadow.mapSize.set(calidad === 'alta' ? 2048 : 1024, calidad === 'alta' ? 2048 : 1024);
  const lado = calidad === 'alta' ? 90 : 70;   /* las sombras cubren lo que se ve en la Maqueta */
  Object.assign(sol.shadow.camera, { left: -lado, right: lado, top: lado, bottom: -lado, near: 10, far: 320 }); sol.shadow.bias = -0.0006; escena.add(sol, sol.target);
  const camara3 = new THREE.PerspectiveCamera(46, 1, 0.5, 2200);

  hud.carga(mundoId ? 'Armando ' + MUNDOS[mundoId].nombre + '…' : 'Armando la isla de Orbe…', 0.3);
  /* el radio de carga: en el valle (F3) la ciudad real es mucho más densa que Orbe (hasta 1000 edificios por sector), así
     que se carga menos lejos; la niebla tapa el borde */
  const radioMundo = MUNDOS[mundoId]?.radio ? MUNDOS[mundoId].radio[calidad === 'baja' ? 0 : 1] : calidad === 'baja' ? 620 : 820;
  const mundo = new MundoOrbe({ escena, zonas, base: mundoId ? MUNDOS[mundoId].base : '../mundo/orbe/ciudad/', radio: radioMundo });
  const indice = await mundo.iniciar();
  /* el valle (F3): sin mar alrededor (el borde de la zona es tierra), sin el prólogo de Orbe y con su propio inicio */
  const enValle = indice.tipo === 'valle';
  if (enValle && mundo.mar) mundo.mar.visible = false;
  const campoPos = MUNDOS[mundoId]?.campoPos || 'pos';   // cada mundo guarda su lugar (pos en Orbe, posValle en el valle)
  const defecto=enValle?indice.inicio.posicion:prologo.inicio.posicion;
  let inicio=guardado[campoPos]||defecto;if(!mundo.idSector(...inicio))inicio=defecto;
  await mundo.asegurar(...inicio);
  if(mundo.agua(...inicio)&&!mundo.superficie(...inicio).puente){inicio=defecto;await mundo.asegurar(...inicio);}
  // Una partida antigua puede estar dentro de la huella de la terminal. Resolver antes de mostrar la portada.
  inicio=mundo.resolver(inicio[0],inicio[1],.45,mundo.superficie(...inicio).h);
  /* el ambiente (el día y la noche, el tiempo y las luces de verdad) y la vida (palomas, gaviotas y partículas) */
  const ambiente = new Ambiente({ escena, sol, hemi, mundo, calidad, hora: guardado.hora, semilla: 7 });
  ambiente.camara = camara3; ambiente.ajustar(guardado.ajustes);
  const vida = new Vida({ escena, mundo, calidad });
  const vegetacion = new Vegetacion({ escena, mundo, calidad });   /* el pasto y las flores en 3D alrededor del repartidor */
  const parquesCerca = (x, z, r) => { const out = []; for (const sd of mundo.datos.values()) for (const h of sd.hitos) if (h.tipo === 'parque' && h.posicion && Math.hypot(h.posicion[0] - x, h.posicion[1] - z) < r) out.push(h); return out.sort((a, b) => Math.hypot(a.posicion[0] - x, a.posicion[1] - z) - Math.hypot(b.posicion[0] - x, b.posicion[1] - z)); };
  for (const h of parquesCerca(inicio[0], inicio[1], 700).slice(0, 4)) vida.bandada(h.posicion[0], h.posicion[1], 8);
  const costaCerca = (x, z) => { let m = null, d = Infinity; for (const c of indice.costa || []) { const k = Math.hypot(c[0] - x, c[1] - z); if (k < d) { d = k; m = c; } } return m ? { x: m[0], z: m[1], d } : null; };
  if (!enValle) { const c = costaCerca(inicio[0], inicio[1]); if (c) vida.gaviotasEn(c.x, c.z); }
  /* cada 3 s: una bandada que quedó lejos se muda al parque más cercano sin palomas, y las gaviotas siguen la costa */
  let tVida = 0;
  const repartirVida = (x, z) => {
    for (const h of parquesCerca(x, z, 260)) {
      if (vida.bandadas.some(b => Math.hypot(b.x - h.posicion[0], b.z - h.posicion[1]) < 20)) continue;
      const lejos = vida.bandadas.find(b => Math.hypot(b.x - x, b.z - z) > 450); if (lejos) vida.moverBandada(lejos, h.posicion[0], h.posicion[1]); break;
    }
    const g = vida.centroGaviotas, c = enValle ? null : costaCerca(x, z); if (g && c && c.d < 500 && Math.hypot(g[0] - x, g[1] - z) > 320) vida.moverGaviotas(c.x, c.z);
  };
  hud.carga('Llamando a la editora de EMSAY…', 0.75);

  const vestuario = vestuarioDe(guardado.cos, cosmeticos);
  const jugador = new Jugador({ escena, mundo, vehiculos, vestuario, x: inicio[0], z: inicio[1], rumbo: (prologo.inicio.rumbo_grados || 0) * Math.PI / 180, pasoArcade: motor.pasoArcade });
  if (vehiculos.vehiculos.some(v => v.id === guardado.vehiculo)) jugador.cambiarVehiculo(guardado.vehiculo);
  const terreno = { getHeight: (x, z) => mundo.superficie(x, -z, 999).h, getNormal: (x, z) => { const e = 1.5, hx = terreno.getHeight(x + e, z) - terreno.getHeight(x - e, z), hz = terreno.getHeight(x, z + e) - terreno.getHeight(x, z - e); return new THREE.Vector3(-hx, 2 * e, -hz).normalize(); } };
  const colisiones = [];
  /* la cámara única del § 5 del motor (Claude A) si la copia la trae; si no, la anterior del motor o la provisional */
  const s5 = motor.CamaraSeccion5;
  const camara = s5 ? new CamaraSeccion5({ ...s5, camara3, terreno: (x, z) => mundo.superficie(x, z, 999).h, aspecto: innerWidth / innerHeight })
    : motor.Camara ? new motor.Camara(camara3, { terreno, colisiones }) : new CamaraProvisional(camara3, { terreno, colisiones });
  /* § 5: base cenital y panorámica, mirando al norte al empezar. En vertical (celular parado) se ve poco a los lados:
     la cámara se aleja y abre el lente para que se vea la calle completa (y se recomienda girar el celular) */
  const vertical = () => innerHeight > innerWidth;
  if (!s5) { camara.zoom = camara.zoomObj = vertical() ? 0.28 : 0.46; camara.yaw = 0; }
  else { camara.perspectiva(guardado.ajustes.perspectiva || 'maqueta'); camara.colocar(jugador.e); }   /* la vista de pájaro por defecto (PAKO 2, pedido del autor), ya puesta sobre el jugador: la portada la muestra */
  /* con la cámara del § 5, el lente lo decide el motor según la pantalla; con las anteriores, el juego lo abre en vertical */
  const ajustarLente = () => { if (!s5 && vertical()) { camara3.fov = Math.max(camara3.fov, 66); camara3.updateProjectionMatrix(); } };
  const sonido = new Sonido(sonidos);
  sonido.activar(guardado.ajustes.sonido);
  const coleccionables = new Coleccionables({ escena, mundo, prologo, guardado });
  /* F3: lo propio del valle (Las Bicis, El Transporte Público y el Señor Lugares), con el guion de la llegada de Gemini */
  const [guionValle, acto1] = enValle ? await Promise.all([json(C + 'guion-valle-guatape-extendido.json').then(g => g.lineas || []).catch(() => []), json(C + 'acto1-llegada.json').catch(() => null)]) : [[], null];
  const valle = enValle ? new Valle({ indice, guardado, hud, guion: guionValle, acto: acto1, alGuardar: () => G.guardar(guardado) }) : null;
  /* las 3 monedas del valle (§ 14): Páginas, Hojas y Créditos; las estrellas son el prestigio de Orbe y se quedan allá */
  if (enValle) { document.body.classList.add('en-valle'); for (const m of document.querySelectorAll('.moneda.hojas, .moneda.creditos')) m.hidden = false; document.querySelector('.moneda.estrellas').hidden = true; }
  const prologoJ = new Prologo({ prologo, guion, misiones, pistas, hud, guardado });
  const carrera = new Carrera({ escena, mundo, jugador, hud, sonido, camara });
  /* la Racha editorial (modo agregado, PAKO 2 como norte); ?semilla=N repite la misma partida */
  const semilla = Number(new URLSearchParams(location.search).get('semilla')) || Date.now();
  const racha = new Racha({ escena, mundo, jugador, hud, sonido, guardado, coleccionables, config: rachaCfg, semilla, alPausa: si => pausar(si), alGuardar: () => G.guardar(guardado), alFiesta: n => {
    vida.estallido('papel', jugador.e.x, jugador.e.y, jugador.e.z, n);
    const r = racha.resultado; if (n !== 40 || !r || !r.asegurada) return;   /* asegurada: la primera, las largas y el récord */
    premio('racha-asegurada', 1, 'Primera racha asegurada');
    if (r.entregas >= 3) premio('racha-larga', 1, 'Racha de ' + r.entregas + ' entregas', true);
    if (r.record) premio('racha-record-' + r.ganado, 2, 'Récord de racha');
  } });
  carrera.alSalir = r => {   /* la carrera en la ciclovía: los primeros 1000 y 2500 m, y el buen ciudadano */
    if (r.distancia >= 1000) premio('carrera-1000', 1, 'Primer kilómetro en la ciclovía');
    if (r.distancia >= 2500) premio('carrera-2500', 2, '2,5 km en la ciclovía');
    if (r.civico >= 3) premio('carrera-civica', 1, 'Buen ciudadano en la carrera');
  };

  /* las estrellas: el prestigio de Orbe (decisión del autor del 28‑nov: «las estrellas continúan, pero solo en Orbe; pasan a
     ser prestigio exclusivo que se gasta en Orbe»). Cada logro se premia una vez (guardado.logros), salvo la racha larga. */
  const premio = (id, n, motivo, repetible = false) => {
    if (!repetible && guardado.logros.includes(id)) return false;
    if (!repetible) guardado.logros.push(id);
    guardado.estrellas += n; hud.avisar('★ +' + n + ' · ' + motivo); G.guardar(guardado); return true;
  };
  const CATS = ['casco', 'ropa', 'pintura', 'piel', 'pelo'];
  const vestuarioPrestigio = () => ({
    items: CATS.flatMap(cat => (cosmeticos.categorias[cat] || []).filter(it => it.precio_estrellas_rs > 0).map(it => ({ id: it.id, nombre: it.nombre, cat, color: it.color || (it.colores && it.colores[0]) || '#cccccc', precio: it.precio_estrellas_rs }))),
    estrellas: guardado.estrellas, comprados: guardado.cosComprados, puestos: CATS.map(c => guardado.cos[c]),
    alComprar: id => { const it = vestuarioPrestigio().items.find(x => x.id === id); if (!it || guardado.estrellas < it.precio || guardado.cosComprados.includes(id)) return false; guardado.estrellas -= it.precio; guardado.cosComprados.push(id); ponerVestido(it); hud.avisar('★ Estrenaste ' + it.nombre); sonido.tocar('rank'); return true; },
    alPoner: id => { const it = vestuarioPrestigio().items.find(x => x.id === id); if (it && guardado.cosComprados.includes(id)) ponerVestido(it); },
    refrescar: () => vestuarioPrestigio()
  });
  const ponerVestido = it => { guardado.cos[it.cat] = it.id; jugador.vestir(vestuarioDe(guardado.cos, cosmeticos)); G.guardar(guardado); };
  const abrirGaraje = alCerrar => { hud.garaje(vehiculos, { vehiculo: jugador.id }, id => { jugador.cambiarVehiculo(id); guardar(); }, vestuarioPrestigio()); hud.alCerrarPanel = alCerrar; };

  /* la Racha de bolsillo: la misma racha en 2D (la vista cenital, con el norte arriba) y con píxeles. Pedido del autor del
     28‑nov: «en EnCicla y El Metro hay modos en los que todo cambia a 2D y hasta a píxeles; añádelo donde convenga para la
     jugabilidad»: desde arriba se lee mejor el camino entre los aros. Solo en este modo; al terminar la racha vuelve la
     cámara única en 3D. */
  const camara2d = new THREE.OrthographicCamera(-50, 50, 90, -90, 1, 1200); camara2d.up.set(0, 0, -1);
  const pixelNormal = render.getPixelRatio();
  let bolsillo = false;
  const entrarBolsillo = () => { bolsillo = true; document.body.classList.add('bolsillo'); render.setPixelRatio(Math.max(0.2, 160 / Math.min(innerWidth, innerHeight))); tam(); CORTE.uActivo.value = 0; };
  const salirBolsillo = () => { if (!bolsillo) return; bolsillo = false; document.body.classList.remove('bolsillo'); render.setPixelRatio(pixelNormal); tam(); CORTE.uActivo.value = 1; };

  let pausado = true, enPortada = true, menosMovimiento = guardado.ajustes.menosMovimiento;
  const guardar = () => { guardado.hora = Math.round(ambiente.hora * 100) / 100; guardado.vehiculo = jugador.id; guardado[campoPos] = [Math.round(jugador.e.x * 10) / 10, Math.round(jugador.e.z * 10) / 10]; return G.guardar(guardado); };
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
  const siguienteVehiculo = () => { const lista = vehiculos.vehiculos.map(v => v.id), i = lista.indexOf(jugador.id); jugador.cambiarVehiculo(lista[(i + 1) % lista.length]); hud.avisar(jugador.vehiculo.nombre + ' · ' + jugador.vehiculo.ventaja); sonido.tocar('click'); guardar(); };
  const pausar = (si) => { pausado = si; if (si) bucle.pausar(); else bucle.reanudar(); };
  /* el Modo Postal: la física quieta, sin interfaz; los dedos (o el ratón y la rueda) giran y acercan la cámara */
  let postal = false;
  const entrarPostal = () => { postal = true; entrada.postal = true; hud.mostrar(false); document.body.classList.add('postal'); $('postal-salir').hidden = false; };
  const salirPostal = () => { postal = false; entrada.postal = false; $('postal-salir').hidden = true; document.body.classList.remove('postal'); hud.mostrar(true); abrirPausa(); };
  /* Ajustes abiertos desde la pausa vuelven a la pausa al cerrarse (si no, el juego quedaba quieto y sin panel) */
  const abrirPausa = () => {
    pausar(true);
    const c = hud.pausa(() => pausar(false), () => hud.ajustes(guardado.ajustes, cambiarAjustes, abrirPausa), irPortada, s5 ? entrarPostal : null);
    if (racha.activa) {   /* terminar la racha a mitad: se pierde lo que no se aseguró */
      const b = document.createElement('button'); b.id = 'z-racha-fin'; b.className = 'b48'; b.textContent = 'Terminar la racha (se pierde lo no asegurado)';
      c.querySelector('.lista').append(b); b.onclick = () => { hud.alCerrarPanel = null; hud.cerrarPanel(); racha.terminar(); };
    }
  };
  const AVISO_MANEJO = { libre: 'Manejo libre: la palanca apunta adonde vas', manubrio: 'Manubrio: la palanca de lado gira y hacia arriba acelera', avanza: 'Avanza solo: toca a la izquierda o a la derecha para girar; los dos lados a la vez frenan' };
  /* el tamaño de la interfaz (Ajustes): escala botones, paneles y textos; nunca por debajo de 0,92 (48 px × 0,92 ≥ 44 px) */
  const aplicarEscala = e => document.documentElement.style.setProperty('--escala-ui', String(Math.max(0.92, Math.min(1.3, +e || 1))));
  aplicarEscala(guardado.ajustes.escalaUi);
  /* el avance automático al subir a un vehículo (Ajustes): se enciende solo al pasar de a pie a ruedas */
  const alSubir = (antes, ahora) => { if (guardado.ajustes.autoAlSubir && antes === 'foot' && ahora !== 'foot' && !entrada.auto) entrada.alternarAuto(true); };
  jugador.alCambiarVehiculo = alSubir;
  const cambiarAjustes = (a) => { if ('hora' in a || 'clima' in a) ambiente.ajustar({ hora: a.hora ?? guardado.ajustes.hora, clima: a.clima ?? guardado.ajustes.clima }); if ('escalaUi' in a) aplicarEscala(a.escalaUi); if (s5 && a.perspectiva && a.perspectiva !== guardado.ajustes.perspectiva) camara.perspectiva(a.perspectiva); if (a.manejo && a.manejo !== guardado.ajustes.manejo) hud.avisar(AVISO_MANEJO[a.manejo] || ''); Object.assign(guardado.ajustes, a); entrada.aplicarAjustes(a); sonido.activar(a.sonido); menosMovimiento = a.menosMovimiento; G.guardar(guardado); };
  /* la portada con los datos de verdad: HOY (la misión o Orbe libre, y el barrio), el rango del repartidor por sus páginas,
     el vehículo, las barras de páginas perdidas y pistas, y el récord de la racha */
  const RANGOS = [[0, 'Novato'], [100, 'Mensajero'], [300, 'Repartidor'], [700, 'Estrella de EMSAY'], [1500, 'Leyenda de Orbe']];
  const pintarPortada = () => {
    const e = prologoJ.estado(), b = mundo.barrioEn(jugador.e.x, jugador.e.z), barrio = b ? b.nombre : 'Orbe';
    $('p-fecha').textContent = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long' }) + ' · ' + ambiente.reloj;
    $('p-hoy-t').textContent = e.terminado || !e.mision ? 'Orbe libre · el valle espera' : e.mision + ' · ' + e.nombre;
    $('p-hoy-d').textContent = barrio;
    let n = 0; RANGOS.forEach(([min], i) => { if (guardado.paginas >= min) n = i; });
    $('p-nivel').textContent = String(n + 1); $('p-rango').textContent = RANGOS[n][1];
    $('p-vehiculo').textContent = (jugador.vehiculo.nombre || 'a pie').toLowerCase();
    const barra = (id, k, total) => { $('p-b-' + id).style.setProperty('--p', Math.round(100 * k / total) + '%'); $('p-n-' + id).textContent = k + '/' + total; };
    barra('perdidas', guardado.perdidas.length, prologo.paginas_perdidas.length); barra('pistas', guardado.pistas.length, prologoJ.total);
    $('p-paginas').textContent = Math.round(guardado.paginas).toLocaleString('es-CO'); $('p-record').textContent = String(guardado.racha?.record || 0); $('p-estrellas').textContent = String(guardado.estrellas);
  };
  pintarPortada();
  const irPortada = () => { salirBolsillo(); guardar(); enPortada = true; pausar(true); hud.mostrar(false); pintarPortada(); $('portada').hidden = false; };
  /* «➜ Seguir la ciclorruta» sigue a mano 1 s después de pasar por el borde (el «coyote time» de los juegos de plataformas):
     quien va rápido y toca un instante tarde igual entra, desde el último punto en que estuvo cerca */
  let ultimaCiclovia = null, tCiclovia = -9;
  const GRACIA_S = 1.0;
  const cicloviaAMano = () => mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, 4.5) || (tJuego - tCiclovia < GRACIA_S ? ultimaCiclovia : null);
  /* F3‑B2 · los viajes: en Orbe, el vuelo sale de la Terminal del Aeropuerto; en el valle, mientras el Motor del Valle no traiga
     Rionegro, se llega y se vuelve en el bus del aeropuerto, que en Medellín sale del Centro, a dos cuadras del Parque Berrío. Se guarda
     el lugar del mundo que se deja, el progreso sigue siendo uno y la página se vuelve a armar en el otro mundo */
  /* las puertas: en Orbe, la terminal; en el valle, las del índice (el Alto de Las Palmas, donde deja el bus del aeropuerto, y
     la parada de los buses al aeropuerto, junto al Parque Berrío), todas de vuelta a Orbe */
  const puertas = enValle ? (indice.puertas || [{ posicion: indice.inicio.posicion }]).map(pu => ({ en: pu.posicion, nombre: pu.nombre, radio: 45, texto: '🚌 Volver a Orbe', destino: 'orbe', aviso: '🚌 Al aeropuerto de Rionegro y ✈ de vuelta a Orbe' }))
    : mundoId ? [] : [{ en: [2595, 880], nombre: 'Terminal del Aeropuerto de Orbe', radio: 55, texto: '✈ Volar al valle', destino: 'valle', aviso: '✈ Orbe → Rionegro · el vuelo de EMSAY · la bajada por Las Palmas' }];
  const puertaCerca = () => carrera.activa ? null : puertas.find(pu => Math.hypot(jugador.e.x - pu.en[0], jugador.e.z - pu.en[1]) < pu.radio) || null;
  let puerta = null;
  const enPuerta = () => !!(puerta = puertaCerca());
  let viajando=false;
  const viajar=async()=>{
    if(viajando||enMetro||!puerta)return;const {destino,aviso}=puerta,origen=mundoId||'orbe';viajando=true;pausar(true);
    try{
      const base=destino==='valle'?MUNDOS.valle.base:'../mundo/orbe/ciudad/';
      const r=await fetch(base+'indice.json',{method:'HEAD'});if(!r.ok)throw Error('Destino sin datos');
      if(!guardar()||!prepararVuelo(guardado,origen,destino,g=>G.guardar(g)))throw Error('No se pudo guardar el viaje');
      $('carga').hidden=false;hud.carga(aviso,.6);const q=new URLSearchParams(location.search);q.set('mundo',destino);
      setTimeout(()=>{location.search=q.toString();},1600);
    }catch(e){viajando=false;pausar(false);$('carga').hidden=true;hud.avisar(e.message+'. Tu partida permanece en el origen.');}
  };
  /* El Transporte Público (F3): junto a una estación, el botón lleva a la siguiente de su línea; mientras tanto se carga el
     lugar de llegada y el jugador queda en la calle, junto a la estación */
  const estacionCerca = () => (valle && !carrera.activa ? valle.estacionCerca(jugador.e.x, jugador.e.z) : null);
  let enMetro = false;
  const tomarMetro = async est => {
    const dest=valle.siguiente(est);if(!dest||enMetro||viajando)return;
    enMetro=true;pausar(true);$('carga').hidden=false;hud.carga('🚇 '+est.nombre+' → '+dest.nombre,.5);
    try{
      const id=mundo.idSector(...dest.posicion);if(!id)throw Error('Estación fuera de la zona');
      await mundo.asegurar(...dest.posicion);if(!mundo.sectores.has(id))throw Error('Sector no disponible');
      const y=mundo.superficie(...dest.posicion).h;if(!Number.isFinite(y))throw Error('Rasante no disponible');
      valle.siguiente(est,true);Object.assign(jugador.e,{x:dest.posicion[0],z:dest.posicion[1],y,vy:0,velocidad:0,enSuelo:true});jugador.prev={...jugador.e};
      valle.reiniciarMedicion();if(s5)camara.colocar(jugador.e);valle.llegarA(dest);guardar();
    }catch(e){hud.avisar('Viaje no disponible: '+e.message);}
    finally{hud.listo();pausar(false);enMetro=false;}
  };
  const accion = () => { if (enPuerta()) viajar(); else { const est = estacionCerca(); if (est) tomarMetro(est); else if (carrera.activa) carrera.salir('tú decidiste salir'); else { const c = cicloviaAMano(); if (c) carrera.entrar(c); } } };
  entrada.alTecla = (k) => { if (postal) { if (k === 'KeyP' || k === 'Escape') salirPostal(); return; } if (k === 'KeyV') siguienteVehiculo(); if (k === 'KeyP' || k === 'Escape') { if (hud.panelAbierto) hud.cerrarPanel(); else if (!enPortada) abrirPausa(); } if (k === 'KeyR') accion(); };
  Object.assign(hud, {});
  $('b-pausa').onclick = abrirPausa; $('b-camara').onclick = () => tocarCamara({ centrar: true }); $('b-vehiculo').onclick = () => { pausar(true); abrirGaraje(() => pausar(false)); };
  $('b-accion').onclick = accion;
  $('b-perspectiva').onclick = () => tocarCamara({ perspectiva: true });
  $('postal-salir').onclick = salirPostal;
  /* la sugerencia de girar el celular: una vez por sesión, ya jugando y con los avisos del juego (antes se asomaba bajo la portada) */
  const sugerirGiro = () => { if (innerHeight > innerWidth && innerWidth < 500 && !sessionStorage.getItem('girar-visto')) { sessionStorage.setItem('girar-visto', '1'); hud.avisar('Gira el celular para ver más ciudad (o sigue así: la interfaz se acomoda)'); } };
  const jugar = () => { enPortada = false; sugerirGiro(); $('portada').hidden = true; hud.mostrar(true); sonido.iniciar(); pausar(false); if (enValle) valle.llegada();   /* el valle (F3): la bienvenida del Señor Lugares en el Alto de Las Palmas */ else if (!guardado.prologoVisto) { prologoJ.empezar(); guardado.prologoVisto = true; G.guardar(guardado); } else prologoJ.retomar(); if (mundoId) hud.avisar(enValle ? MUNDOS[mundoId].nombre + ': las calles, el relieve y los edificios de verdad, del Motor del Valle' : MUNDOS[mundoId].nombre + ': la isla crece al norte y al oriente (Brisamar, sus playas y los corredores)'); };
  $('p-jugar').onclick = jugar;
  $('p-carrera').onclick = () => { jugar(); const c = mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, 60) || null; if (c) { jugador.e.x = c.tramo.puntos[c.i - 1][0]; jugador.e.z = c.tramo.puntos[c.i - 1][1]; carrera.entrar(mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, 4.5)); } else hud.avisar('Acércate a una ciclovía coral para correr'); };
  $('p-garaje').onclick = () => abrirGaraje(() => pintarPortada());
  $('p-racha').onclick = () => { jugar(); racha.iniciar(); };
  $('p-bolsillo').onclick = () => { jugar(); racha.iniciar(); entrarBolsillo(); };
  const rutaPrologo = () => { const e = guardado.prologo || { mision: 0 }; return prologo.misiones.map((m, i) => ({ id: m.id, nombre: prologoJ.nombre(m), objetivo: prologoJ.fichas.get(m.id)?.objetivo, estado: e.terminado || i < e.mision ? 'hecha' : i === e.mision ? 'actual' : 'pendiente' })); };
  $('p-historia').onclick = () => hud.historia(paginas, prologo, guardado, prologoJ.total, rutaPrologo());
  $('p-ajustes').onclick = () => hud.ajustes(guardado.ajustes, cambiarAjustes);
  addEventListener('pagehide', guardar);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { guardar(); if (!enPortada && !pausado) abrirPausa(); } });

  /* el cielo y la luz: los pone el ambiente (ambiente.js) sobre la paleta de cada barrio, con la hora y el tiempo */
  let vAntes = 0;

  /* el bucle de paso fijo (el del motor): la física a 60 Hz, el dibujo interpolado */
  let tJuego = 0, tDibujo = 0, cuadros = 0, fpsT = performance.now(), fps = 0, pasosCamara = 0, refYaw = null, refDir = 0;
  if (new URLSearchParams(location.search).has('sin-sombras')) { render.shadowMap.enabled = false; sol.castShadow = false; }
  const stats = { pagina: 0, perdidas: 0, pistas: 0 };
  const bucle = new motor.Bucle({
    actualizar(dt) {
      tJuego += dt;
      const ctrl = hud.panelAbierto ? { mx: 0, my: 0, correr: false, freno: false, saltar: false } : entrada.leer();
      /* el marco de la palanca se fija mientras se empuja (si no, al ir hacia la cámara se gira en círculos con ella) */
      const mag = Math.hypot(ctrl.mx, ctrl.my), dir = Math.atan2(ctrl.mx, ctrl.my);
      if (mag < 0.12 || refYaw === null || Math.abs(Math.atan2(Math.sin(dir - refDir), Math.cos(dir - refDir))) > 0.7) { refYaw = bolsillo ? 0 : camara.yaw; refDir = dir; }
      if (carrera.activa) carrera.paso(dt, ctrl);
      else jugador.paso(dt, ctrl, refYaw);
      if (s5) camara.paso(dt, jugador.e);
      guardado.distancia_m += jugador.e.velocidad * dt;
    },
    dibujar(alfa, dtReal) {
      const ahora = performance.now();
      cuadros++; if (ahora - fpsT > 1000) { fps = cuadros * 1000 / (ahora - fpsT); cuadros = 0; fpsT = ahora; }
      const p = carrera.activa ? carrera.dibujar(alfa, dtReal) : jugador.dibujar(alfa, dtReal);
      if (++pasosCamara % 8 === 0) { colisiones.length = 0; colisiones.push(...mundo.cajasCerca(p.x, p.z, 60)); }
      /* en la portada la cámara gira despacio alrededor del Kilómetro Cero (una postal de fondo); en el Modo Postal, a mano */
      if (s5) { camara.obstaculosDe(mundo); if (enPortada) camara.orbitarManual(Math.min(dtReal, 0.05) * 0.08, 0); if (postal || enPortada) camara.paso(Math.min(dtReal, 0.05), jugador.e); camara.dibujar(alfa); }
      else if (!carrera.activa) {
        camara.actualizar(Math.min(dtReal, 0.05), jugador.objetivo(p));
        /* § 5 panorámica: la cámara del motor llega a 46 m como máximo; el juego alarga su brazo según el acercamiento
           (de lejos ≈ 85 m, a media ≈ 50 m, cerca ≈ tercera persona) hasta que llegue la cámara nueva del motor */
        const b = camara.blanco, k = (vertical() ? 1.7 : 1.9) - 0.9 * camara.zoom * camara.zoom;
        if (b) { camara3.position.sub(b).multiplyScalar(k).add(b); const hT = mundo.superficie(camara3.position.x, -camara3.position.z, 999).h; if (camara3.position.y < hT + 3) camara3.position.y = hT + 3; camara3.lookAt(b); }
      } else carrera.camara(dtReal);
      ajustarLente();
      if (menosMovimiento && !s5) { camara3.fov = Math.min(camara3.fov, vertical() ? 66 : 48); camara3.updateProjectionMatrix(); }
      CORTE.uCam.value.copy(camara3.position); CORTE.uJug.value.set(p.x, p.y + 1.0, -p.z);
      mundo.actualizar(p.x, p.z);
      let dtAmb = 0;
      if (!pausado) {
        const evs = coleccionables.actualizar(p, Math.min(dtReal, 0.1), tJuego);
        for (const ev of evs) {
          if (ev.tipo === 'pagina') { guardado.paginas++; stats.pagina++; sonido.tocar('coin'); prologoJ.alRecoger('paginas'); vida.estallido('papel', p.x, p.y, p.z, 8); }
          else if (ev.tipo === 'perdida') { guardado.perdidas.push(ev.n); stats.perdidas++; sonido.tocar('clue'); vida.estallido('papel', p.x, p.y, p.z, 24); premio('perdida-' + ev.n, 1, 'Página perdida'); const pg = paginas.paginas[ev.n - 1]; hud.avisar('¡Página perdida ' + ev.n + '! «' + pg.titulo + '»'); pausar(true); hud.pagina({ ...pg, n: ev.n }); hud.alCerrarPanel = () => pausar(false); G.guardar(guardado); }
          else if (ev.tipo === 'pista') { guardado.pistas.push(ev.id); stats.pistas++; sonido.tocar('gift'); vida.estallido('papel', p.x, p.y, p.z, 14); premio('pista-' + ev.id, 2, 'Pista del Señor Lugares'); prologoJ.pista(ev.id); G.guardar(guardado); }
        }
        /* los relojes (la racha y las misiones con tiempo) cuentan el tiempo del juego, el de la física: en un celular lento
           los cuadros se alargan, pero el reloj no corre más rápido que el repartidor */
        const dtJuego = Math.min(0.25, Math.max(0, tJuego - tDibujo)); tDibujo = tJuego; dtAmb = dtJuego;
        if (valle) valle.cuadro(jugador.e, jugador.id, dtJuego);
        if (racha.activa) racha.cuadro(dtJuego);
        else if (!enValle) prologoJ.cuadro(p, { sonido, dt: dtJuego, recompensa: n => { guardado.paginas += n; G.guardar(guardado); premio('mision-' + (guardado.prologo?.mision ?? 0), 3, 'Misión cumplida'); } });
        /* el polvo al frenar duro sobre ruedas */
        const v = jugador.e.velocidad; if (jugador.id !== 'foot' && jugador.e.enSuelo && v > 2.5 && vAntes - v > 0.18) vida.estallido('polvo', p.x, p.y, p.z, 1); vAntes = v;
        hud.lugar(mundo.barrioEn(p.x, p.z), jugador.e.rumbo);
        const justo = !carrera.activa && mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, 4.5);
        if (justo) { ultimaCiclovia = justo; tCiclovia = tJuego; }
        const cerca = !carrera.activa && (justo || (tJuego - tCiclovia < GRACIA_S ? ultimaCiclovia : null));
        const est = enPuerta() ? null : estacionCerca();
        hud.accion(carrera.activa ? '✕ Salir de la carrera' : puerta && enPuerta() ? puerta.texto : est ? valle.textoAccion(est) : cerca ? '➜ Seguir la ciclorruta' : null);
        sonido.rodar(jugador.e.velocidad, jugador.perfil().pie);
      }
      ambiente.paso(dtAmb, mundo.zonaEn(p.x, p.z), { x: p.x, y: p.y, z: p.z, rumbo: jugador.e.rumbo, vehiculo: jugador.id }, Math.min(dtReal, 0.1));
      vida.paso(Math.min(dtReal, 0.05), { x: p.x, z: p.z, velocidad: jugador.e.velocidad });
      vegetacion.paso(Math.min(dtReal, 0.05), { x: p.x, z: p.z });
      if ((tVida -= Math.min(dtReal, 0.1)) <= 0) { tVida = 3; repartirVida(p.x, p.z); }
      mundo.animar(Math.min(dtReal, 0.1));
      hud.billetera(guardado); hud.cuadro(ahora);
      if (bolsillo && !racha.activa) salirBolsillo();
      if (bolsillo) {
        const asp = innerWidth / innerHeight, alto = asp < 1 ? 150 : 96;
        Object.assign(camara2d, { top: alto / 2, bottom: -alto / 2, left: -alto * asp / 2, right: alto * asp / 2 });
        camara2d.position.set(p.x, p.y + 150, -p.z); camara2d.lookAt(p.x, p.y, -p.z); camara2d.updateProjectionMatrix();
      }
      render.render(escena, bolsillo ? camara2d : camara3);
    }
  });
  jugador.alSaltar = () => sonido.tocar('jump'); jugador.alCaer = () => { sonido.tocar('land'); vida.estallido('polvo', jugador.e.x, jugador.e.y, jugador.e.z, 8); };
  function tam() { const w = innerWidth, h = innerHeight; render.setSize(w, h, false); camara3.aspect = w / h; camara3.updateProjectionMatrix(); if (s5) camara.aspecto = w / h; }
  addEventListener('resize', tam); tam();
  // Confirmar sólo después de montar el destino; volver al origen cancela la operación pendiente.
  const confirmacion=resolverVuelo(guardado,mundoId||'orbe',g=>G.guardar(g));if(confirmacion==='error')throw Error('No se pudo confirmar la llegada');
  bucle.iniciar(); bucle.pausar();
  hud.carga('¡Listo!', 1); hud.listo();
  setInterval(() => { if (!pausado) guardar(); }, 10000);

  /* para las pruebas honestas: el estado real del juego (nada se teletransporta desde aquí) */
  window.RUN_CITY = {
    listo: true, motor: motor.origen, mundo: mundoId || 'orbe', valle: () => (valle ? { ...valle.estado(), estacion: estacionCerca()?.nombre || null } : null), puerta: () => { const pu = puertaCerca() || puertas[0]; return pu ? { en: pu.en, nombre: pu.nombre, radio: pu.radio, destino: pu.destino, cerca: !!puertaCerca() } : null; },
    estado: () => ({
      listo: true, pausa: pausado, portada: enPortada, x: jugador.e.x, z: jugador.e.z, y: jugador.e.y, rumbo: jugador.e.rumbo, velocidad: jugador.e.velocidad, enSuelo: jugador.e.enSuelo,
      vehiculo: jugador.id, paginas: guardado.paginas, hojas: guardado.hojas, creditos: guardado.creditos, perdidas: guardado.perdidas.length, pistas: guardado.pistas.length, pasos: bucle.pasos, fps, camara: { yaw: camara.yaw, zoom: camara.zoom, x: camara3.position.x, y: camara3.position.y, z: camara3.position.z, fov: camara3.fov },
      barrio: mundo.barrioEn(jugador.e.x, jugador.e.z)?.id || null, barrioNombre: mundo.barrioEn(jugador.e.x, jugador.e.z)?.nombre || null, sectores: [...mundo.sectores.keys()], triangulos: render.info.render.triangles, dibujos: render.info.render.calls,
      memoria: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, carrera: carrera.estado(), mision: prologoJ.estado(), tema: tema.aplicados, motor: motor.origen, manejo: guardado.ajustes.manejo || 'libre', auto: entrada.auto, mando: entrada.mandoConectado, postal, racha: racha.estado(), perspectiva: s5 ? camara.perspectivaActual : null, distanciaCamara: s5 ? (camara.estado().distancia || null) : null, fallos: bucle.fallos || 0, ultimoFallo: bucle.ultimoFallo ? String(bucle.ultimoFallo) : null, sonido: sonido.estado, cicloviaCerca: !!mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, 4.5), ambiente: ambiente.estado(), vida: vida.estado(), vegetacion: vegetacion.estado(), fachadas: [...mundo.sectores.values()].filter(g => g.userData.fachadas && g.userData.fachadas.visible).length, estrellas: guardado.estrellas, logros: guardado.logros.length, vestuario: { ...guardado.cos }, bolsillo, pixeles: render.getPixelRatio()
    }),
    paginaMasCercana: () => coleccionables.masCercana(jugador.e),
    ...(new URLSearchParams(location.search).has('depurar') ? { _escena: escena, _mundo: mundo, _jugador: jugador, _render: render, _camara3: camara3 } : {}),
    /* la ruta por las calles hasta [x, z] (A* sobre la red vial cargada): la sigue el bot de las pruebas, con teclas */
    ruta: (x, z) => mundo.rutaVial([jugador.e.x, jugador.e.z], [x, z]),
    cicloviaMasCercana: (r = 200) => { const c = mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, r); return c ? { d: c.d, punto: c.tramo.puntos[c.i - 1], tramo: c.tramo.id } : null; }
  };
}

iniciar().catch(e=>{
 console.error(e);const t=$('carga-texto');if(t)t.textContent='No se pudo cargar Run City: '+e.message;
 const panel=$('carga');if(!panel)return;panel.hidden=false;const tarjeta=panel.querySelector('.tarjeta');if(!tarjeta)return;
 const boton=(id,txt,fn)=>{let b=$(id);if(!b){b=document.createElement('button');b.id=id;b.className='b48';tarjeta.append(b);}b.hidden=false;b.textContent=txt;b.onclick=fn;};
 boton('vuelo-reintentar','Reintentar carga',()=>location.reload());const v=pendiente(G.cargar());
 if(v)boton('vuelo-regresar','Regresar al origen',()=>{const q=new URLSearchParams(location.search);q.set('mundo',v.origen);location.search=q.toString();});
});
