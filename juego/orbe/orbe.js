/* Run City · juego/orbe/orbe.js — la primera escena jugable de Orbe (F1): caminar, correr y los 17 vehículos de Run Scooter
   por la isla de EMSAY, y la carrera por sus ciclovías. Todo sale del motor exportado (motor/, que no se edita aquí):
   la cámara única del § 5, la palanca y los gestos, la física con la sensación del § 12, la transparencia de lo que tapa,
   los sectores por cercanía, el guardián del sonido y el guardado versionado. Los datos de la isla llegan por parámetro
   (iniciar({ datos })): los arma herramientas/construir-orbe.mjs desde mundo/orbe/.
   La primera versión la armó Codex dentro del motor (motorcity PR #42); el Claude A la pasó al juego, con el motor nuevo.
   Es la escena de prueba de F1: la trama, las entregas y las páginas llegan en F2 (Claude B). */
import * as THREE from '../../motor/src/render/three.js';
import { MundoSectores } from '../../motor/src/mundo/sectores-3d.js';
import { Bucle, mezclar } from '../../motor/src/nucleo/bucle.js';
import { Camara } from '../../motor/src/camara/camara.js';
import { aplicarPose } from '../../motor/src/camara/three.js';
import { Obstaculos, proyectar } from '../../motor/src/camara/geometria.js';
import { crearOclusion } from '../../motor/src/render/oclusion.js';
import { Controles } from '../../motor/src/entrada/controles.js';
import { ajustesControl } from '../../motor/src/entrada/preferencias.js';
import { ESQUEMAS } from '../../motor/src/entrada/esquemas.js';
import { moverArcade, adaptarVelocidad } from '../../motor/src/fisica/arcade.js';
import { crearRedCiclo } from '../../motor/src/mundo/red-ciclo.js';
import { candidatoCarrera, iniciarCarrera, posicionCarrera, pasoCarrera } from '../../motor/src/fisica/carrera.js';
import { prepararSuperficies, superficie } from '../../motor/src/mundo/superficie.js';
import { crearAmbiente } from '../../motor/src/mundo/ambiente.js';
import { SonidoRodar } from '../../motor/src/sonido/rodar.js';
import { guardian } from '../../motor/src/sonido/guardian.js';
import { Calidad } from '../../motor/src/nucleo/calidad.js';
import { crearIluminacion, PERFIL_LUZ } from '../../motor/src/render/iluminacion.js';
import { VEHICULOS, perfilVehiculo, radioVehiculo, admiteCarrera, conMotor, aPie } from './vehiculos.js';
import { crearGaraje } from './garaje-3d.js';
import { partida } from './partida.js';
import { genericoDeOrbe } from './ciudad.js';
import { VidaUrbana } from '../../motor/src/mundo/vida-urbana.js';
import { muestraVial } from '../../motor/src/fisica/trafico.js';

const $ = id => document.getElementById(id);
const SALIDA = Object.freeze({ x: 1350, z: 1110, rumbo: 0 });   // el Kilómetro Cero, de frente a la sede de EMSAY (diseño G-0: su fachada está 40 m al norte)
const LUCES = { verde: 'Verde: sigue', ambar: 'Ámbar: frena', rojo: 'Rojo: espera', ninguno: '' };
const NOMBRE_ESQUEMA = { directo: 'directo', manubrio: 'manubrio', avanza: 'avanza solo' };

export async function iniciar({ datos }) {
  const base = datos instanceof URL ? datos : new URL(datos, location.href);
  const leer = async f => { const r = await fetch(new URL(f, base)); if (!r.ok) throw new Error('falta ' + f); return r.json(); };
  const [indice, topologia, ambiente, paletas] = await Promise.all(['indice.json', 'red-ciclo.json', 'ambiente.json', 'paletas.json'].map(leer));
  /* el inventario de la plaza (mobiliario, señales y adoquín: mundo/tuberia/mobiliario_orbe.py); si la versión armada no lo
     trae, la isla sigue sin vida urbana */
  const inventario = await fetch(new URL('mobiliario.json', base)).then(r => (r.ok ? r.json() : null)).catch(() => null);
  const red = crearRedCiclo(topologia, { completo: true }), vias = prepararSuperficies(topologia);
  const colores = new Map(paletas.barrios_orbe.map(p => [p.id, p]));

  /* ---- el dibujo ---- */
  const renderer = new THREE.WebGLRenderer({ canvas: $('cv'), antialias: false, powerPreference: 'high-performance' });
  /* el regulador de calidad: si los cuadros van lentos, se dibuja con menos píxeles (nunca se toca la fluidez del juego) */
  /* las sombras van con la resolución: de 2048 con la máxima, de 1024 al bajar, y ninguna si el celular no da más */
  const nivelLuz = v => (v >= 1 ? 'alta' : v >= 0.75 ? 'media' : 'baja');
  let luz = null;
  const calidad = new Calidad({ maximo: Math.min(1.5, devicePixelRatio || 1), alCambiar: v => { renderer.setPixelRatio(v); renderer.setSize(innerWidth, innerHeight, false); luz?.calidad(nivelLuz(v)); } });
  renderer.setPixelRatio(calidad.valor);
  /* la luz del motor (render/iluminacion.js): el sol con sombras que siguen al jugador, el rebote del cielo y el suelo, el tono
     fílmico, la niebla del aire y el cielo con degradado */
  const escena = new THREE.Scene();
  const norteCorrecto = new URLSearchParams(location.search).get('norte') === 'correcto';
  const marco = norteCorrecto ? new (await import('../../motor/src/mundo/marco-territorial.js')).MarcoTerritorial({norteCorrecto:true}) : null;
  const mundoEscena = marco ? marco.raiz(THREE, escena) : escena;
  const dir = PERFIL_LUZ.sol.direccion;
  luz = crearIluminacion({ renderer, escena, ...(marco ? { perfil: {sol:{direccion:[dir[0],dir[1],-dir[2]]}} } : {}) }); luz.calidad(nivelLuz(calidad.valor));
  /* la calidad a gusto del jugador (flexibilidad, pedido del autor): automática (el regulador decide), o fija en alta
     (sombras de 2048), media (1024) o baja (sin sombras y menos resolución); se recuerda en este celular */
  const CALIDADES = [null, 'alta', 'media', 'baja'], RESOLUCION = { alta: Math.min(1.5, devicePixelRatio || 1), media: 1, baja: 0.7 };
  let calidadFija = null; try { calidadFija = CALIDADES.includes(localStorage.getItem('run-city.calidad')) ? localStorage.getItem('run-city.calidad') : null; } catch { /* sin almacenamiento */ }
  const fijarCalidad = c => {
    calidadFija = c; try { if (c) localStorage.setItem('run-city.calidad', c); else localStorage.removeItem('run-city.calidad'); } catch { /* sin almacenamiento */ }
    renderer.setPixelRatio(c ? RESOLUCION[c] : calidad.valor); renderer.setSize(innerWidth, innerHeight, false);
    luz.calidad(c || nivelLuz(calidad.valor));
  };
  if (calidadFija) fijarCalidad(calidadFija);
  const oc = crearOclusion(THREE);
  const mundo = new MundoSectores({ indice, paletas: colores, opcionesCarga: { baseURL: base, preferirBinario: true, tope: Math.min(32, indice.sectores.length), concurrencia: 2 }, generico: genericoDeOrbe(ambiente),   /* la isla entera: 24 sectores de ~5 KB */
    alCrearMalla: (tipo, malla) => { if (tipo === 'edificio') oc.fantasma(malla); } });
  mundoEscena.add(mundo.raiz, crearAmbiente(ambiente, topologia));
  /* ---- la vida urbana del motor (Codex, #45): carros por los carriles viales, que respetan los semáforos (el mismo reloj
     de la carrera) y le ceden el paso al jugador; las bancas, los faroles, las señales y el adoquín de la Plaza de la
     Rotativa. El jugador no atraviesa ni los carros ni los muebles. ---- */
  let vida = null;
  try { if (inventario) { vida = new VidaUrbana({ topologia, inventario, maxActores: 10, ...(marco ? {marco,raizModelos:escena} : {}) }); mundoEscena.add(vida.raiz); } } catch (e) { console.warn('Orbe sigue sin vida urbana:', e.message); vida = null; }
  const carriles = vida ? [...vida.red.carriles.values()].filter(c => c.ancho_m >= 1.8 && c.largo - 2 * c.transicion_m > 14) : [];
  const medios = carriles.map(c => muestraVial(c, c.largo / 2));
  let siguienteCoche = 0, coches = 0, vidaVisual = null;
  const sueloVida = { cuadros: 0, lecturas: 0, peor: -Infinity };   // lo más hundido que quedó un carro bajo la vía que se ve

  /* ---- el jugador y el garaje ---- */
  const garaje = crearGaraje(), ids = VEHICULOS.map(v => v.id), guardado = partida(ids, { limites: indice.limites });   /* los límites del índice, no 3000 × 2000 fijos (O2‑A1) */
  const correr = VEHICULOS.find(v => v.id === 'correr');
  let modo = 0, estado = { ...SALIDA, velocidad: 0, w: 0 }, anterior = { ...estado }, y = 15, yAnterior = 15;
  const previa = guardado.leer();
  if (previa) { estado = { x: previa.x, z: previa.z, rumbo: previa.rumbo, velocidad: 0, w: 0 }; anterior = { ...estado }; modo = Math.max(0, ids.indexOf(previa.vehiculo)); }
  let distanciaUltima = previa?.distancia || 0, crucesUltimos = previa?.cruces || 0, porValidar = !!previa, salidaCarrera = null;
  const V = () => VEHICULOS[modo];
  const avatar = new THREE.Group(); let modelo = garaje.get(V().id); avatar.add(modelo); escena.add(avatar);
  const conSombra = o => o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  conSombra(avatar); if (vida) { conSombra(vida.raiz); if(marco) conSombra(vida.coches.raiz); }
  let vuelo = 0, velVertical = 0, impulsos = 4, carrera = null, rama = null, choques = 0, listo = false, jugo = false, primerSuelo = true, estadoMundo = { listo: false };

  /* ---- la cámara, con los edificios cargados como obstáculos ---- */
  const threeCam = new THREE.PerspectiveCamera(50, 1, 0.3, 2000), obst = new Obstaculos(), troncos = new Obstaculos({ celda: 16 });
  const cam = new Camara({ colisiones: obst, terreno: (x, z) => mundo.altura(x, z), aspecto: innerWidth / innerHeight, norteCorrecto });
  let revisionObst = -1;
  function actualizarObstaculos() {
    if (mundo.revision === revisionObst) return; revisionObst = mundo.revision; obst.limpiar(); troncos.limpiar();
    /* un solo registro: los edificios de los datos y los genéricos (lo que se ve choca); los troncos, solo para el jugador */
    for (const o of mundo.objetos()) if (Number.isFinite(o.base_m) && Number.isFinite(o.altura_m) && o.altura_m > 0) obst.agregar(o);
    for (const a of mundo.arboles()) troncos.agregar({ huella: [[a.x - 0.3, a.z - 0.3], [a.x + 0.3, a.z - 0.3], [a.x + 0.3, a.z + 0.3], [a.x - 0.3, a.z + 0.3]], base: a.y - 0.5, tope: a.y + 2.2 });
  }
  const medir = () => { renderer.setSize(innerWidth, innerHeight, false); cam.aspecto = innerWidth / innerHeight; threeCam.aspect = cam.aspecto; threeCam.updateProjectionMatrix(); };
  addEventListener('resize', medir); medir();

  /* ---- el suelo: el relieve, el agua y los puentes (mundo/superficie.js) ---- */
  const pisoInfo = (x, z, ref = y) => superficie(ambiente, vias, x, z, mundo.altura(x, z), ref);
  const piso = (x, z, ref = y) => pisoInfo(x, z, ref)?.y;
  const sueloCarros = (x, z, ref) => piso(x, z, ref);   // el suelo de los carros: la vía que se ve, al nivel de cada carro (puentes incluidos)
  const nivel = () => pisoInfo(estado.x, estado.z)?.nivel ?? 0;
  const celda = (x, z) => indice.sectores.find(s => Math.abs(x - s.x) <= indice.tamano_m / 2 && Math.abs(z - s.z) <= indice.tamano_m / 2);
  const choca = (x, h, z) => obst.contiene({ x, y: h + 0.9, z }, radioVehiculo(V()) * 0.75) !== null || troncos.contiene({ x, y: h + 0.9, z }, radioVehiculo(V()) * 0.5) !== null;
  /* el cuerpo del jugador para el tráfico y los muebles (choques del motor: fisica/choques-trafico.js) */
  const cuerpo = (x, yy, z) => ({ x, y: yy, z, radio: radioVehiculo(V()) * 0.6, alto: 1.7 });
  const atropella = (x, yy, z) => !!vida?.bloquear(cuerpo(estado.x, y, estado.z), cuerpo(x, yy, z));
  /* el tráfico de ambiente: hasta 8 carros, que nacen en un carril a 50–240 m del jugador (fuera de la vista inmediata) con
     un destino a menos de 420 m, y se van al llegar */
  function trafico(dt, t) {
    if (!vida) return;
    for (const a of vida.actual.actores) if (a.terminado) vida.quitar(a.id);
    if (t >= siguienteCoche && vida.actual.actores.length < 8 && carriles.length) {
      siguienteCoche = t + 0.7;
      const cerca = carriles.filter((c, i) => { const d = Math.hypot(medios[i].x - estado.x, medios[i].z - estado.z); return d > 50 && d < 240; });
      const c = cerca[Math.floor(Math.random() * cerca.length)], destinos = c ? carriles.filter(d => d !== c && Math.hypot(d.x - c.x, d.z - c.z) < 420) : [];
      const d = destinos[Math.floor(Math.random() * destinos.length)], min = c ? c.transicion_m + 4 : 0, max = c ? c.largo - c.transicion_m - 2.5 : 0;
      if (c && d && max > min) try { vida.agregar({ id: 'carro' + (++coches), inicio: c.id, destino: d.id, s: min + Math.random() * (max - min), jugador: cuerpo(estado.x, y, estado.z) }); } catch { /* ese carril no da para el alta: el próximo intento elige otro */ }
    }
    vida.paso(dt, t, cuerpo(estado.x, y, estado.z));
  }

  /* ---- los controles ---- */
  const ajustes = ajustesControl({ clave: 'run-city.controles' });
  let frenoTactil = false, impulsoTactil = false, impulsoAntes = false;
  const controles = new Controles({ superficie: $('cv'), camara: cam, ajustes, alRecomendar: (r, aplicar) => avisar(r.texto, aplicar), alPulsar: codigo => {
    if (codigo === 'KeyP' || codigo === 'Escape') pausar();
    else if (pausa) return;
    else if (codigo === 'KeyV') seleccionar((modo + 1) % VEHICULOS.length);
    else if (codigo === 'KeyR') alternarCarrera();
    else if (carrera && /^Digit[1-9]$/.test(codigo)) { const o = carrera.opciones[Number(codigo.slice(-1)) - 1]; if (o) rama = o.tramo; }
  } });
  const objetivo = () => ({ x: estado.x, y, z: estado.z, rumbo: estado.rumbo, rapidez: estado.velocidad, rumboVia: carrera ? estado.rumbo : undefined });
  cam.colocar(objetivo());

  /* ---- el paso fijo (60 Hz) ---- */
  function paso(dt) {
    anterior = { ...estado }; yAnterior = y;
    const c = controles.paso(dt, { aPie: aPie(V()) });
    if (!listo || mundo.cargador.fatal) { estado = { ...estado, velocidad: 0 }; cam.paso(dt, objetivo()); return; }
    const frenar = frenoTactil || (c.accion && !aPie(V()));
    if (carrera) {
      /* la carrera de Run Scooter sobre la ciclorruta real: la palanca de lado (o una mitad de la pantalla en «avanza») cambia
         de carril, a la derecha de la pantalla; abajo, o las dos mitades, frena */
      const k = pasoCarrera(red, carrera, { lateral: (norteCorrecto ? 1 : -1) * (c.vector?.x || 0), freno: frenar || (c.vector?.y || 0) < -0.5 || !!c.vector?.freno, rama }, dt, perfilVehiculo(V()), bucle.t);
      const p = posicionCarrera(red, k);
      const yPiso = piso(p.x, p.z, p.y);   /* la ciclorruta pegada al relieve (motor: lo que se ve es lo que se pisa) */
      if (yPiso !== undefined && !choca(p.x, p.y, p.z) && !atropella(p.x, p.y, p.z)) { carrera = k; estado = { ...estado, x: p.x, z: p.z, rumbo: p.rumbo, velocidad: k.velocidad, w: 0 }; y = Math.max(p.y, yPiso); if (!k.opciones.some(o => o.tramo === rama)) rama = null; }
      else { carrera = { ...carrera, velocidad: 0 }; estado = { ...estado, velocidad: 0 }; }
      if (carrera.fase === 'fin') { distanciaUltima = carrera.distancia; crucesUltimos = carrera.cruces; }
      trafico(dt, bucle.t); cam.paso(dt, objetivo()); return;
    }
    const P = V().id === 'foot' && c.correr ? perfilVehiculo(correr) : perfilVehiculo(V());
    const nuevo = moverArcade(estado, frenar ? { ...c.mover, freno: true } : c.mover, dt, P);
    /* el jetpack: cuatro impulsos hasta volver a tocar el suelo */
    const impulso = impulsoTactil || c.accion;
    if (V().id === 'jetpack') {
      if (impulso && !impulsoAntes && impulsos > 0) { velVertical = 4; impulsos--; }
      velVertical = Math.max(-2.2, velVertical - 4 * dt); vuelo = Math.max(0, Math.min(8, vuelo + velVertical * dt));
      if (vuelo === 0) { velVertical = 0; impulsos = 4; } if (vuelo === 8) velVertical = Math.min(0, velVertical);
    } else { vuelo = 0; velVertical = 0; impulsos = 4; }
    impulsoAntes = impulso;
    /* el suelo y los edificios: no al agua, no escalones de más de medio metro, y se desliza por las paredes */
    const intento = (x, z) => { const h = piso(x, z); if (h === undefined) return null; const salto = Math.abs(h - y), d = Math.hypot(x - estado.x, z - estado.z); if (vuelo === 0 && salto > Math.max(0.5, d * 0.65)) return null; return choca(x, Math.min(y, h + vuelo), z) || atropella(x, Math.min(y, h + vuelo), z) ? null : h; };
    let h = intento(nuevo.x, nuevo.z);
    if (h !== null) estado = nuevo;
    else if ((h = intento(nuevo.x, estado.z)) !== null) estado = { ...nuevo, z: estado.z, velocidad: nuevo.velocidad * 0.75 };
    else if ((h = intento(estado.x, nuevo.z)) !== null) estado = { ...nuevo, x: estado.x, velocidad: nuevo.velocidad * 0.75 };
    else { if (nuevo.velocidad > 0.3) choques++; estado = { ...estado, velocidad: 0, rumbo: nuevo.rumbo, w: nuevo.w }; h = piso(estado.x, estado.z); }
    if (h !== null && h !== undefined) y = h + vuelo;
    trafico(dt, bucle.t); cam.paso(dt, objetivo());
  }

  /* ---- el dibujo de cada cuadro ---- */
  const hud = { barrio: '', vel: '', carrera: null, freno: null, impulso: null, carga: 'Cargando Orbe…', cuadros: 0 };
  /* lo que impide seguir cargando, dicho al jugador: el trabajador caído, un sector que hace falta y no llegó (ya con su
     reintento: sin red o el servidor falló) o datos de la isla que no se pueden armar. Sin red, la isla vuelve a pedirlo
     sola (cada 8 s y al volver la conexión) y «Reintentar» lo pide ya, sin recargar; lo demás necesita recargar. */
  function fallaCarga(e) {
    const c = e.carga;
    if (c?.fatal) return { tipo: 'cargador', texto: 'No se pudo cargar la isla: el cargador se detuvo. Toca Reintentar.' };
    if (c?.faltantes?.some(id => c.fallos.includes(id))) return { tipo: 'red', texto: 'No se pudo cargar esta parte de la isla. Se vuelve a intentar sola; también puedes tocar Reintentar.' };
    if (e.errores?.length) return { tipo: 'datos', texto: 'No se pudo cargar la isla: hay un error en sus datos.' };
    return null;
  }
  let reintentoEn = 0;   // cuándo vuelve a pedir sola lo que no llegó por la red
  const poner = (clave, el, f, v) => { if (hud[clave] !== v) { hud[clave] = v; f(el, v); } };
  let cuadros = 0, ultimoCandidato = 0, hayCandidato = false;
  const medidas = { cuadros: 0, dentro: 0, fuera: 0, tapado: 0, tiempos: [], ultimo: 0 };
  function dibujar(alfa, dt) {
    if (listo && !pausa && !calidadFija) calidad.cuadro(dt * 1000);
    const radioVisible = Math.max(260, Math.min(620, (cam.estado().distancia || 36) * 3 + 160));
    if (mundo.cargador.fatal) estadoMundo = mundo.estado();             // el trabajador se cayó: ya no se le pide nada (ni un error por cuadro)
    else { mundo.actualizar({ ...estado, radio: radioVisible + 250, radioVisible }); estadoMundo = mundo.procesar({ maxLotes: listo ? 2 : 4 }); }
    actualizarObstaculos();
    if (vida) {
      const plaza = vida.inventario.sector;
      vida.sincronizarPlaza(mundo.lotes.has('suelo:' + plaza) ? mundo.cargador.cache.get(plaza) : null);
      /* A‑R8 (motorcity #56): los carros se apoyan en la vía que se ve, pegada al relieve (mundo/superficie.js, la misma que
         pisa el jugador), y se inclinan con la pendiente; cuadro a cuadro se mide cuánto queda el más hundido (para la prueba) */
      vidaVisual = vida.dibujar({ x: estado.x, z: estado.z, radio: 260, suelo: sueloCarros });
      for (const a of vida.coches.actores) { const g = piso(a.x, a.z, a.y); if (g !== undefined) { sueloVida.peor = Math.max(sueloVida.peor, g - a.y); sueloVida.lecturas++; } }
      sueloVida.cuadros++;
      if (vida.adoquin && !vida.adoquin.malla.receiveShadow) vida.adoquin.malla.receiveShadow = true;
    }
    const h = piso(estado.x, estado.z, porValidar || primerSuelo ? null : y);
    listo = estadoMundo.listo && h !== undefined; if (listo) jugo = true;
    if (listo && porValidar) {                                         // la partida guardada cae en el agua o en un edificio: a la sede
      if (choca(estado.x, h, estado.z)) { estado = { ...SALIDA, velocidad: 0, w: 0 }; listo = false; primerSuelo = true; }
      else { y = yAnterior = h; anterior = { ...estado }; cam.colocar(objetivo()); }
      porValidar = false;
    } else if (listo && primerSuelo) { y = yAnterior = h; primerSuelo = false; cam.colocar(objetivo()); }
    const pAvatar = {x:mezclar(anterior.x, estado.x, alfa),y:mezclar(yAnterior, y, alfa),z:mezclar(anterior.z, estado.z, alfa)};
    if (marco) marco.colocarModelo(avatar,pAvatar,estado.rumbo); else { avatar.position.set(pAvatar.x,pAvatar.y,pAvatar.z); avatar.rotation.y = estado.rumbo; }
    const pose = cam.pose(alfa); aplicarPose(threeCam, pose,{marco}); oc.actualizar(marco ? marco.oclusion(pose.oclusion) : pose.oclusion);
    luz.seguir(avatar.position.x, avatar.position.y, avatar.position.z, threeCam);
    renderer.render(escena, threeCam); cuadros++;
    /* las medidas honestas de cada cuadro: la cámara dentro de un edificio y el jugador fuera de la pantalla */
    if (listo) {
      if (obst.contiene(pose.ojo, 0) !== null) medidas.dentro++;
      const pr = proyectar(marco ? marco.pose(pose) : pose, { x: avatar.position.x, y: avatar.position.y + 0.9, z: avatar.position.z }, cam.aspecto);
      if (!(pr.prof > 0 && Math.abs(pr.x) < 1 && Math.abs(pr.y) < 1)) medidas.fuera++;
      if (pose.oclusion.activa) medidas.tapado++; medidas.cuadros++;
      const ahora = performance.now(); if (medidas.ultimo) { medidas.tiempos.push(ahora - medidas.ultimo); if (medidas.tiempos.length > 600) medidas.tiempos.shift(); } medidas.ultimo = ahora;
    }
    sonido.actualizar(pausa ? 0 : estado.velocidad, conMotor(V()));
    /* la interfaz solo se toca cuando algo cambia (no en cada cuadro) */
    const s = celda(estado.x, estado.z), sector = s && mundo.cargador.cache.get(s.id);
    poner('barrio', $('barrio'), (el, v) => { el.textContent = v; }, sector?.barrio || 'Orbe');
    const falla = fallaCarga(estadoMundo);
    poner('vel', $('vel'), (el, v) => { el.textContent = v; }, listo ? `${Math.round(estado.velocidad * 3.6)} km/h · ${V().nombre}` : falla ? 'La isla no cargó' : 'Cargando la isla…');
    if (cuadros - ultimoCandidato > 10) { ultimoCandidato = cuadros; hayCandidato = listo && !carrera && admiteCarrera(V()) && vuelo === 0 && !!candidatoCarrera(red, { ...estado, nivel: nivel() }); }
    poner('carrera', $('carrera'), (el, v) => { el.hidden = v === 'no'; el.textContent = v === 'salir' ? '■ Salir de la carrera' : '➜ Seguir la ciclorruta'; el.setAttribute('aria-pressed', String(v === 'salir')); }, carrera ? 'salir' : hayCandidato ? 'entrar' : 'no');
    poner('freno', $('freno'), (el, v) => { el.hidden = !v; }, !aPie(V()) && listo);
    poner('impulso', $('impulso'), (el, v) => { el.hidden = !v; }, V().id === 'jetpack' && !carrera);
    $('carga').hidden = listo || pausa;
    poner('carga', $('cargaTexto'), (el, v) => { el.textContent = v; $('reintentar').hidden = !falla; }, listo ? '' : falla?.texto || 'Cargando Orbe…');
    if (falla?.tipo !== 'red') reintentoEn = 0;
    else if (!reintentoEn) reintentoEn = performance.now() + 8000;
    else if (performance.now() > reintentoEn) { reintentoEn = performance.now() + 8000; mundo.cargador.reintentar(); }
    if (carrera) pintarCarrera();
  }
  function pintarCarrera() {
    $('panelCarrera').hidden = false;
    $('distancia').textContent = `${Math.floor(carrera.distancia)} m · ${carrera.cruces} cruces seguros`;
    $('mensajeCarrera').textContent = carrera.fase === 'entrada' ? 'Entrando a la ciclorruta…' : carrera.fase === 'fin' ? 'Fin de la vía: sal para explorar.' : carrera.sem !== 'ninguno' ? 'Semáforo · ' + LUCES[carrera.sem] : carrera.opciones.length > 1 ? 'Elige el camino' : 'Sigue la ciclorruta';
    const firma = carrera.opciones.map(o => o.tramo).join('|'), panel = $('ramas');
    if (panel.dataset.firma !== firma) {
      panel.dataset.firma = firma; panel.replaceChildren();
      for (const [i, o] of carrera.opciones.entries()) { const b = document.createElement('button'); b.textContent = o.angulo > 0.35 ? '◀ Izquierda' : o.angulo < -0.35 ? 'Derecha ▶' : '▲ Sigue'; b.dataset.rama = o.tramo; b.setAttribute('aria-label', b.textContent + ' (' + (i + 1) + ')'); b.onclick = () => { rama = o.tramo; }; panel.append(b); }
    }
    for (const b of panel.children) b.setAttribute('aria-pressed', String(b.dataset.rama === rama));
  }

  const bucle = new Bucle({ actualizar: paso, dibujar });
  const sonido = new SonidoRodar({ guardian: guardian() });
  let pausa = false;
  function pausar(si = !pausa) {
    pausa = si; if (pausa) { bucle.pausar(); sonido.actualizar(0, conMotor(V())); } else bucle.reanudar();
    controles.pausar(pausa); frenoTactil = impulsoTactil = false; anterior = { ...estado }; yAnterior = y;
    $('pausa').setAttribute('aria-pressed', String(pausa)); $('pausa').textContent = pausa ? '▶' : '❚❚'; $('pausa').setAttribute('aria-label', pausa ? 'Seguir' : 'Pausa'); $('velo').hidden = !pausa;
  }
  function seleccionar(i) {
    if (pausa || carrera || vuelo > 0 || !VEHICULOS[i]) return false;
    const antes = modo; modo = i; if (choca(estado.x, y, estado.z)) { modo = antes; return false; }
    estado = adaptarVelocidad(estado, perfilVehiculo(V()));
    avatar.remove(modelo); modelo = garaje.get(V().id); avatar.add(modelo); conSombra(modelo); $('garaje').textContent = aPie(V()) ? '🚶' : V().id === 'jetpack' ? '🎒' : '🚲';
    return true;
  }
  function alternarCarrera() {
    if (pausa || !listo) return;
    if (carrera) {
      const suelo = piso(estado.x, estado.z);
      if (suelo === undefined || Math.abs(suelo - y) > 0.65) { $('mensajeCarrera').textContent = 'Sal de la vía elevada antes de explorar.'; return; }
      distanciaUltima = carrera.distancia; crucesUltimos = carrera.cruces; carrera = null; rama = null;
      salidaCarrera = { x: estado.x, z: estado.z };   /* dónde la dejó la carrera: de aquí no se mueve al salir */
      estado = { ...estado, velocidad: 0, w: 0 }; anterior = { ...estado }; yAnterior = y; cam.salirCarrera(); $('panelCarrera').hidden = true; return;
    }
    if (!admiteCarrera(V()) || vuelo > 0) return;
    const k = iniciarCarrera(red, { ...estado, y, nivel: nivel() }); if (!k) return;
    carrera = k; rama = null; estado = { ...estado, velocidad: 0, w: 0 }; cam.entrarCarrera();
  }
  const escribirPartida = () => guardado.escribir({ mundo: 'orbe-g0', x: estado.x, z: estado.z, rumbo: estado.rumbo, vehiculo: V().id, distancia: distanciaUltima, cruces: crucesUltimos });
  function guardar() {
    if (!listo || carrera || vuelo > 0) return false;
    const ok = escribirPartida();
    $('guardar').textContent = ok ? (guardado.persistente ? 'Guardado ✓' : 'Guardado (solo esta vez)') : 'No se pudo guardar'; return ok;
  }
  /* Reintentar: sin red, vuelve a pedir lo que falta sin recargar (motor: CargadorSectores.reintentar). Si el cargador se
     cayó o los datos fallan, guarda dónde iba (si ya jugaba, en el suelo y fuera de la carrera; al volver se valida) y recarga */
  $('reintentar').onclick = () => {
    if (fallaCarga(estadoMundo)?.tipo === 'red' && mundo.cargador.reintentar()) { reintentoEn = performance.now() + 8000; return; }   // en el sitio
    if (jugo && !carrera && vuelo === 0) escribirPartida(); location.reload();
  };
  addEventListener('online', () => { if (fallaCarga(estadoMundo)?.tipo === 'red') mundo.cargador.reintentar(); });
  /* el prólogo de Claude B (juego/index.html) es otra escena: se guarda dónde iba, como al reintentar, y se va */
  const NOMBRE_CALIDAD = { alta: 'alta', media: 'media', baja: 'baja' };
  const pintarCalidad = () => { $('oCalidad').textContent = 'Calidad: ' + (calidadFija ? NOMBRE_CALIDAD[calidadFija] : 'automática'); };
  $('oCalidad').onclick = () => { fijarCalidad(CALIDADES[(CALIDADES.indexOf(calidadFija) + 1) % CALIDADES.length]); pintarCalidad(); };
  pintarCalidad();
  $('oPrologo').onclick = () => { if (listo && !carrera && vuelo === 0) escribirPartida(); location.href = new URL('../?mundo=orbe', location.href).href; };
  function avisar(texto, aplicar) {
    $('avisoTexto').textContent = texto; $('aviso').hidden = false; $('avisoBotones').hidden = !aplicar;
    $('avisoSi').onclick = () => { aplicar?.(); $('aviso').hidden = true; pintarOpciones(); }; $('avisoNo').onclick = () => { $('aviso').hidden = true; };
    if (!aplicar) setTimeout(() => { $('aviso').hidden = true; }, 2200);
  }

  /* ---- los botones (todos de 48 px o más) ---- */
  const sostener = (el, poner) => {
    el.addEventListener('pointerdown', e => { e.preventDefault(); if (pausa) return; try { el.setPointerCapture(e.pointerId); } catch { /* ya suelto */ } poner(true); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, () => poner(false));
  };
  sostener($('freno'), v => { frenoTactil = v; }); sostener($('impulso'), v => { impulsoTactil = v; });
  $('pausa').onclick = () => pausar(); $('centrar').onclick = () => cam.centrar(); $('carrera').onclick = alternarCarrera;
  const cerrarPaneles = () => { $('panelGaraje').hidden = $('panelOpciones').hidden = true; };
  $('garaje').onclick = () => { if (carrera || pausa) return; const abrir = $('panelGaraje').hidden; cerrarPaneles(); $('panelGaraje').hidden = !abrir; controles.limpiar(); };
  $('ajustes').onclick = () => { const abrir = $('panelOpciones').hidden; cerrarPaneles(); $('panelOpciones').hidden = !abrir; controles.limpiar(); pintarOpciones(); };
  $('cerrarGaraje').onclick = cerrarPaneles; $('cerrarOpciones').onclick = cerrarPaneles;
  for (const [i, v] of VEHICULOS.entries()) { const b = document.createElement('button'); b.textContent = v.nombre; b.dataset.vehiculo = v.id; b.onclick = () => { if (seleccionar(i)) cerrarPaneles(); }; $('listaGaraje').append(b); }
  $('guardar').onclick = guardar;
  $('sonido').onclick = async () => { const on = await sonido.alternar(); $('sonido').textContent = on ? 'Sonido: activo' : 'Sonido: apagado'; $('sonido').setAttribute('aria-pressed', String(on)); };
  const cambiar = p => { ajustes.cambiar(p); controles.aplicarAjustes(); pintarOpciones(); };
  function pintarOpciones() {
    const v = ajustes.valores;
    $('oModo').textContent = 'Palanca: ' + v.palanca.modo; $('oLado').textContent = 'Mano: ' + v.palanca.lado; $('oEsquema').textContent = 'Vehículo: ' + (NOMBRE_ESQUEMA[v.esquemaVehiculo] || v.esquemaVehiculo);
    $('oSeguir').setAttribute('aria-pressed', String(v.camara.seguirRumbo)); $('oMovimiento').setAttribute('aria-pressed', String(v.camara.menosMovimiento));
  }
  $('oModo').onclick = () => cambiar({ palanca: { modo: ajustes.valores.palanca.modo === 'fija' ? 'flotante' : 'fija' } });
  $('oLado').onclick = () => cambiar({ palanca: { lado: ajustes.valores.palanca.lado === 'izquierda' ? 'derecha' : 'izquierda' } });
  $('oMenos').onclick = () => cambiar({ palanca: { tamano: ajustes.valores.palanca.tamano - 0.1 } });
  $('oMas').onclick = () => cambiar({ palanca: { tamano: ajustes.valores.palanca.tamano + 0.1 } });
  /* el manejo de los vehículos: directo (como EnCicla), manubrio, o avanza solo (el arcade de persecución que pidió el autor:
     se avanza solo, una mitad de la pantalla gira y las dos frenan) */
  $('oEsquema').onclick = () => {
    const e = ESQUEMAS[(ESQUEMAS.indexOf(ajustes.valores.esquemaVehiculo) + 1) % ESQUEMAS.length]; cambiar({ esquemaVehiculo: e });
    if (e === 'avanza') avisar('Avanza solo: toca la mitad izquierda o la derecha para girar, y las dos para frenar.');
  };
  $('oSeguir').onclick = () => cambiar({ camara: { seguirRumbo: !ajustes.valores.camara.seguirRumbo } });
  $('oMovimiento').onclick = () => cambiar({ camara: { menosMovimiento: !ajustes.valores.camara.menosMovimiento } });
  $('oReiniciar').onclick = () => { if (carrera) alternarCarrera(); estado = { ...SALIDA, velocidad: 0, w: 0 }; anterior = { ...estado }; primerSuelo = true; listo = false; cerrarPaneles(); };
  addEventListener('blur', () => pausar(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(true); });
  seleccionar(modo); pintarOpciones();

  /* ---- para las pruebas honestas: solo se lee el estado (nada se mueve por aquí) ---- */
  window.RUN_CITY_MOTOR = { estado: () => ({
    x: estado.x, z: estado.z, y, rumbo: estado.rumbo, velocidad: estado.velocidad, modo: V().nombre, vehiculo: V().id, vuelo, impulsos, pausa, listo, choques,
    carrera: carrera ? { fase: carrera.fase, distancia: carrera.distancia, cruces: carrera.cruces, evento: carrera.evento, tramo: carrera.ruta.tramo, sem: carrera.sem, opciones: carrera.opciones.map(o => o.tramo), carril: carrera.carril } : null,
    distanciaUltima, crucesUltimos, salidaCarrera, sonido: sonido.activo, camara: cam.estado(), camYaw: cam.guinada, camZoom: cam.zoom, palanca: controles.tactil.vector(),
    cuadros, pasos: bucle.pasos, fallos: bucle.fallos || 0, calidad: calidad.valor, luz: luz.nivel, calidadFija, carga: estadoMundo, nivel: pisoInfo(estado.x, estado.z)?.nivel ?? null, obstaculos: obst.tamano, arboles: troncos.tamano, genericos: [...mundo.objetos()].filter(o => o.generico).length, fantasmas: oc.fantasmas, drawCalls: renderer.info.render.calls, triangulos: renderer.info.render.triangles,
    orientacion: {norteCorrecto, raizZ:mundoEscena.scale.z, avatarZ:avatar.position.z, modeloDet:avatar.matrixWorld.determinant(), traficoDet:vida?.coches.raiz.matrixWorld.determinant()??null},
    ajustes: ajustes.valores, ambiente: { rio: true, mar: true, puente: true },
    vida: vida ? { carros: vida.actual.actores.length, creados: coches, cruces: vida.actual.cruces, visibles: vidaVisual?.coches?.visibles ?? 0, muebles: vidaVisual?.muebles ?? 0, senales: vidaVisual?.senales?.estados?.length ?? 0, adoquin: vidaVisual?.adoquin ?? 0, suelo: { ...sueloVida }, posiciones: vida.actual.actores.map(a => [a.id, Math.round(a.x * 10) / 10, Math.round(a.z * 10) / 10]) } : null, medidas: { cuadros: medidas.cuadros, dentro: medidas.dentro, fuera: medidas.fuera, tapado: medidas.tapado } }),
    tiempos: () => [...medidas.tiempos], reiniciarMedidas: () => { medidas.cuadros = medidas.dentro = medidas.fuera = medidas.tapado = 0; medidas.tiempos = []; medidas.ultimo = 0; } };
  bucle.iniciar();
}
