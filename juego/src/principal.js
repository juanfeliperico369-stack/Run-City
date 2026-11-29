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
import { aplicarTema } from './tema.js';
import { vestuarioDe } from '../../comun/modelos/personaje.js';

const $ = id => document.getElementById(id);
const json = r => fetch(r).then(x => { if (!x.ok) throw new Error(r + ': ' + x.status); return x.json(); });
const C = '../contenido/run-city/';

async function iniciar() {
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
  Object.assign(sol.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 10, far: 300 }); sol.shadow.bias = -0.0006; escena.add(sol, sol.target);
  const camara3 = new THREE.PerspectiveCamera(46, 1, 0.5, 2200);

  hud.carga('Armando la isla de Orbe…', 0.3);
  const mundo = new MundoOrbe({ escena, zonas, base: '../mundo/orbe/ciudad/', radio: calidad === 'baja' ? 620 : 820 });
  const indice = await mundo.iniciar();
  const inicio = guardado.pos || prologo.inicio.posicion;
  await mundo.asegurar(inicio[0], inicio[1]);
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
  const prologoJ = new Prologo({ prologo, guion, misiones, pistas, hud, guardado });
  const carrera = new Carrera({ escena, mundo, jugador, hud, sonido, camara });
  /* la Racha editorial (modo agregado, PAKO 2 como norte); ?semilla=N repite la misma partida */
  const semilla = Number(new URLSearchParams(location.search).get('semilla')) || Date.now();
  const racha = new Racha({ escena, mundo, jugador, hud, sonido, guardado, coleccionables, config: rachaCfg, semilla, alPausa: si => pausar(si), alGuardar: () => G.guardar(guardado) });

  let pausado = true, enPortada = true, menosMovimiento = guardado.ajustes.menosMovimiento;
  const guardar = () => { guardado.vehiculo = jugador.id; guardado.pos = [Math.round(jugador.e.x * 10) / 10, Math.round(jugador.e.z * 10) / 10]; G.guardar(guardado); };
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
  const cambiarAjustes = (a) => { if ('escalaUi' in a) aplicarEscala(a.escalaUi); if (s5 && a.perspectiva && a.perspectiva !== guardado.ajustes.perspectiva) camara.perspectiva(a.perspectiva); if (a.manejo && a.manejo !== guardado.ajustes.manejo) hud.avisar(AVISO_MANEJO[a.manejo] || ''); Object.assign(guardado.ajustes, a); entrada.aplicarAjustes(a); sonido.activar(a.sonido); menosMovimiento = a.menosMovimiento; G.guardar(guardado); };
  /* la portada con los datos de verdad: HOY (la misión o Orbe libre, y el barrio), el rango del repartidor por sus páginas,
     el vehículo, las barras de páginas perdidas y pistas, y el récord de la racha */
  const RANGOS = [[0, 'Novato'], [100, 'Mensajero'], [300, 'Repartidor'], [700, 'Estrella de EMSAY'], [1500, 'Leyenda de Orbe']];
  const pintarPortada = () => {
    const e = prologoJ.estado(), b = mundo.barrioEn(jugador.e.x, jugador.e.z), barrio = b ? b.nombre : 'Orbe';
    $('p-fecha').textContent = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long' });
    $('p-hoy-t').textContent = e.terminado || !e.mision ? 'Orbe libre · el valle espera' : e.mision + ' · ' + e.nombre;
    $('p-hoy-d').textContent = barrio;
    let n = 0; RANGOS.forEach(([min], i) => { if (guardado.paginas >= min) n = i; });
    $('p-nivel').textContent = String(n + 1); $('p-rango').textContent = RANGOS[n][1];
    $('p-vehiculo').textContent = (jugador.vehiculo.nombre || 'a pie').toLowerCase();
    const barra = (id, k, total) => { $('p-b-' + id).style.setProperty('--p', Math.round(100 * k / total) + '%'); $('p-n-' + id).textContent = k + '/' + total; };
    barra('perdidas', guardado.perdidas.length, prologo.paginas_perdidas.length); barra('pistas', guardado.pistas.length, prologoJ.total);
    $('p-paginas').textContent = Math.round(guardado.paginas).toLocaleString('es-CO'); $('p-record').textContent = String(guardado.racha?.record || 0);
  };
  pintarPortada();
  const irPortada = () => { guardar(); enPortada = true; pausar(true); hud.mostrar(false); pintarPortada(); $('portada').hidden = false; };
  /* «➜ Seguir la ciclorruta» sigue a mano 1 s después de pasar por el borde (el «coyote time» de los juegos de plataformas):
     quien va rápido y toca un instante tarde igual entra, desde el último punto en que estuvo cerca */
  let ultimaCiclovia = null, tCiclovia = -9;
  const GRACIA_S = 1.0;
  const cicloviaAMano = () => mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, 4.5) || (tJuego - tCiclovia < GRACIA_S ? ultimaCiclovia : null);
  const accion = () => { if (carrera.activa) carrera.salir('tú decidiste salir'); else { const c = cicloviaAMano(); if (c) carrera.entrar(c); } };
  entrada.alTecla = (k) => { if (postal) { if (k === 'KeyP' || k === 'Escape') salirPostal(); return; } if (k === 'KeyV') siguienteVehiculo(); if (k === 'KeyP' || k === 'Escape') { if (hud.panelAbierto) hud.cerrarPanel(); else if (!enPortada) abrirPausa(); } if (k === 'KeyR') accion(); };
  Object.assign(hud, {});
  $('b-pausa').onclick = abrirPausa; $('b-camara').onclick = () => tocarCamara({ centrar: true }); $('b-vehiculo').onclick = () => { pausar(true); hud.garaje(vehiculos, { vehiculo: jugador.id }, id => { jugador.cambiarVehiculo(id); guardar(); }); hud.alCerrarPanel = () => pausar(false); };
  $('b-accion').onclick = accion;
  $('b-perspectiva').onclick = () => tocarCamara({ perspectiva: true });
  $('postal-salir').onclick = salirPostal;
  /* la sugerencia de girar el celular: una vez por sesión, ya jugando y con los avisos del juego (antes se asomaba bajo la portada) */
  const sugerirGiro = () => { if (innerHeight > innerWidth && innerWidth < 500 && !sessionStorage.getItem('girar-visto')) { sessionStorage.setItem('girar-visto', '1'); hud.avisar('Gira el celular para ver más ciudad (o sigue así: la interfaz se acomoda)'); } };
  const jugar = () => { enPortada = false; sugerirGiro(); $('portada').hidden = true; hud.mostrar(true); sonido.iniciar(); pausar(false); if (!guardado.prologoVisto) { prologoJ.empezar(); guardado.prologoVisto = true; G.guardar(guardado); } else prologoJ.retomar(); };
  $('p-jugar').onclick = jugar;
  $('p-carrera').onclick = () => { jugar(); const c = mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, 60) || null; if (c) { jugador.e.x = c.tramo.puntos[c.i - 1][0]; jugador.e.z = c.tramo.puntos[c.i - 1][1]; carrera.entrar(mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, 4.5)); } else hud.avisar('Acércate a una ciclovía coral para correr'); };
  $('p-garaje').onclick = () => hud.garaje(vehiculos, { vehiculo: jugador.id }, id => { jugador.cambiarVehiculo(id); guardar(); });
  $('p-racha').onclick = () => { jugar(); racha.iniciar(); };
  const rutaPrologo = () => { const e = guardado.prologo || { mision: 0 }; return prologo.misiones.map((m, i) => ({ id: m.id, nombre: prologoJ.nombre(m), objetivo: prologoJ.fichas.get(m.id)?.objetivo, estado: e.terminado || i < e.mision ? 'hecha' : i === e.mision ? 'actual' : 'pendiente' })); };
  $('p-historia').onclick = () => hud.historia(paginas, prologo, guardado, prologoJ.total, rutaPrologo());
  $('p-ajustes').onclick = () => hud.ajustes(guardado.ajustes, cambiarAjustes);
  addEventListener('pagehide', guardar);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { guardar(); if (!enPortada && !pausado) abrirPausa(); } });

  /* el cielo y la luz cambian suave al pasar de un barrio a otro (las paletas de Run Scooter) */
  const colorCielo = new THREE.Color(), colorHor = new THREE.Color();
  function luzDe(zona, dt) {
    const k = 1 - Math.exp(-dt * 1.2);
    colorCielo.set(zona.cielo.arriba); colorHor.set(zona.cielo.horizonte);
    escena.background.lerp(colorCielo, k); escena.fog.color.lerp(colorHor, k);
    hemi.color.lerp(colorCielo.clone().lerp(new THREE.Color('#ffffff'), 0.6), k); hemi.intensity += (0.9 + zona.luz.ambiente - hemi.intensity) * k;
    sol.color.lerp(new THREE.Color(zona.cielo.sol), k); sol.intensity += ((zona.luz.sol * 5.2) - sol.intensity) * k;
    mundo.luzBarrio(zona);
  }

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
      if (mag < 0.12 || refYaw === null || Math.abs(Math.atan2(Math.sin(dir - refDir), Math.cos(dir - refDir))) > 0.7) { refYaw = camara.yaw; refDir = dir; }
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
      sol.position.set(p.x - 40, p.y + 120, -p.z + 70); sol.target.position.set(p.x, p.y, -p.z);
      mundo.actualizar(p.x, p.z);
      if (!pausado) {
        const evs = coleccionables.actualizar(p, Math.min(dtReal, 0.1), tJuego);
        for (const ev of evs) {
          if (ev.tipo === 'pagina') { guardado.paginas++; stats.pagina++; sonido.tocar('coin'); prologoJ.alRecoger('paginas'); }
          else if (ev.tipo === 'perdida') { guardado.perdidas.push(ev.n); stats.perdidas++; sonido.tocar('clue'); const pg = paginas.paginas[ev.n - 1]; hud.avisar('¡Página perdida ' + ev.n + '! «' + pg.titulo + '»'); pausar(true); hud.pagina({ ...pg, n: ev.n }); hud.alCerrarPanel = () => pausar(false); G.guardar(guardado); }
          else if (ev.tipo === 'pista') { guardado.pistas.push(ev.id); stats.pistas++; sonido.tocar('gift'); prologoJ.pista(ev.id); G.guardar(guardado); }
        }
        /* los relojes (la racha y las misiones con tiempo) cuentan el tiempo del juego, el de la física: en un celular lento
           los cuadros se alargan, pero el reloj no corre más rápido que el repartidor */
        const dtJuego = Math.min(0.25, Math.max(0, tJuego - tDibujo)); tDibujo = tJuego;
        if (racha.activa) racha.cuadro(dtJuego);
        else prologoJ.cuadro(p, { sonido, dt: dtJuego, recompensa: n => { guardado.paginas += n; G.guardar(guardado); } });
        const zona = mundo.zonaEn(p.x, p.z); luzDe(zona, Math.min(dtReal, 0.1));
        hud.lugar(mundo.barrioEn(p.x, p.z), jugador.e.rumbo);
        const justo = !carrera.activa && mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, 4.5);
        if (justo) { ultimaCiclovia = justo; tCiclovia = tJuego; }
        const cerca = !carrera.activa && (justo || (tJuego - tCiclovia < GRACIA_S ? ultimaCiclovia : null));
        hud.accion(carrera.activa ? '✕ Salir de la carrera' : cerca ? '➜ Seguir la ciclorruta' : null);
        sonido.rodar(jugador.e.velocidad, jugador.perfil().pie);
      }
      mundo.animar(Math.min(dtReal, 0.1));
      hud.billetera(guardado); hud.cuadro(ahora);
      render.render(escena, camara3);
    }
  });
  jugador.alSaltar = () => sonido.tocar('jump'); jugador.alCaer = () => sonido.tocar('land');
  function tam() { const w = innerWidth, h = innerHeight; render.setSize(w, h, false); camara3.aspect = w / h; camara3.updateProjectionMatrix(); if (s5) camara.aspecto = w / h; }
  addEventListener('resize', tam); tam();
  bucle.iniciar(); bucle.pausar();
  hud.carga('¡Listo!', 1); hud.listo();
  setInterval(() => { if (!pausado) guardar(); }, 10000);

  /* para las pruebas honestas: el estado real del juego (nada se teletransporta desde aquí) */
  window.RUN_CITY = {
    listo: true, motor: motor.origen,
    estado: () => ({
      listo: true, pausa: pausado, portada: enPortada, x: jugador.e.x, z: jugador.e.z, y: jugador.e.y, rumbo: jugador.e.rumbo, velocidad: jugador.e.velocidad, enSuelo: jugador.e.enSuelo,
      vehiculo: jugador.id, paginas: guardado.paginas, perdidas: guardado.perdidas.length, pistas: guardado.pistas.length, pasos: bucle.pasos, fps, camara: { yaw: camara.yaw, zoom: camara.zoom, x: camara3.position.x, y: camara3.position.y, z: camara3.position.z, fov: camara3.fov },
      barrio: mundo.barrioEn(jugador.e.x, jugador.e.z)?.id || null, sectores: [...mundo.sectores.keys()], triangulos: render.info.render.triangles, dibujos: render.info.render.calls,
      memoria: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, carrera: carrera.estado(), mision: prologoJ.estado(), tema: tema.aplicados, motor: motor.origen, manejo: guardado.ajustes.manejo || 'libre', auto: entrada.auto, mando: entrada.mandoConectado, postal, racha: racha.estado(), perspectiva: s5 ? camara.perspectivaActual : null, distanciaCamara: s5 ? (camara.estado().distancia || null) : null, fallos: bucle.fallos || 0, ultimoFallo: bucle.ultimoFallo ? String(bucle.ultimoFallo) : null, sonido: sonido.estado, cicloviaCerca: !!mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, 4.5)
    }),
    paginaMasCercana: () => coleccionables.masCercana(jugador.e),
    ...(new URLSearchParams(location.search).has('depurar') ? { _escena: escena, _mundo: mundo, _jugador: jugador, _render: render } : {}),
    /* la ruta por las calles hasta [x, z] (A* sobre la red vial cargada): la sigue el bot de las pruebas, con teclas */
    ruta: (x, z) => mundo.rutaVial([jugador.e.x, jugador.e.z], [x, z]),
    cicloviaMasCercana: (r = 200) => { const c = mundo.ciclovíaCerca(jugador.e.x, jugador.e.z, r); return c ? { d: c.d, punto: c.tramo.puntos[c.i - 1], tramo: c.tramo.id } : null; }
  };
}

iniciar().catch(e => { console.error(e); const t = document.getElementById('carga-texto'); if (t) t.textContent = 'No se pudo cargar Run City: ' + e.message; });
