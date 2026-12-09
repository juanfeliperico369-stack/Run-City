/* Run City · el puente 3D de las ediciones (§ 3.8 del pedido del autor del 7‑dic y su pedido del 9‑dic: «EnCicla 3D y El Metro 3D,
   con todo lo de su versión original, cambiando el mapa vectorial al 3D jugable»).
   El mundo 3D del valle de Run City se dibuja en un lienzo DEBAJO del juego original, con la misma cámara que el original. El
   original no se reescribe: conserva sus modos, sus menús, su interfaz, sus textos, sus sonidos y su guardado, y solo deja de
   pintar su mapa (cada puente dice cómo: encicla.js y metro.js). Nada de Run City entra: ni su interfaz, ni Orbe, ni sus marcas.
   Las coordenadas: los dos originales usan la proyección del valle (lon0 = −75,70 y latN = 6,46, con las mismas constantes), así
   que la x es la misma y el norte del valle queda en zValle = Z_NORTE − ySur. En la escena de Three, z = −zValle. */
import { THREE } from '../../juego/src/motor.js';
import { MundoOrbe, NOCHE } from '../../juego/src/mundo.js';
import { arteDeBarrios, conEmblematicos } from '../../juego/src/valle-compartido.js';
import { Acabado } from '../../juego/src/acabado.js';

export { THREE };
export const Z_NORTE = (6.46 - 6.015) * 110574;
const OBL_ALTO = 1500;   // m sobre el suelo del centro, la cámara de la vista oblicua   // 49 205,43 m: el borde norte de los mapas de los originales, en el eje z del valle
const json = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });

export class Valle3D {
  /* raiz: la carpeta de Run City vista desde la página; quitar: las piezas del valle que el original ya dibuja a su manera */
  constructor({ raiz = '../../', calidad = 'media', quitar = ['estacion_bicis'] } = {}) {
    this.raiz = raiz; this.calidad = calidad; this.quitar = new Set(quitar); this.listo = false; this.error = null; this.cuadros = 0;
    const lienzo = this.lienzo = document.createElement('canvas'); lienzo.id = 'valle3d'; lienzo.setAttribute('aria-hidden', 'true');
    lienzo.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:none;pointer-events:none';
    const r = this.render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: calidad !== 'baja', powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, calidad === 'alta' ? 2 : 1.5));
    r.shadowMap.enabled = calidad !== 'baja'; r.shadowMap.type = THREE.PCFShadowMap;
    const e = this.escena = new THREE.Scene();
    e.background = new THREE.Color('#5fb3c9'); e.fog = new THREE.Fog(new THREE.Color('#e8e4c4'), 700, 2600);
    this.hemi = new THREE.HemisphereLight('#e8f4ff', '#7a6448', 1.5); e.add(this.hemi);
    const sol = this.sol = new THREE.DirectionalLight('#fff3d6', 2.4); sol.castShadow = calidad !== 'baja'; sol.shadow.mapSize.set(1024, 1024);
    Object.assign(sol.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, near: 10, far: 900 }); sol.shadow.bias = -0.0008; e.add(sol, sol.target);
    this.camara = new THREE.PerspectiveCamera(40, 1, 1, 4000);
    this.orto = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000); this._sesgo = new THREE.Matrix4();
    /* el acabado del 9‑dic (el estilo híbrido, siempre encendido): el mismo de Run City */
    this.acabado = new Acabado(r, { calidad });
  }
  /* el lienzo va antes del lienzo del original, en su mismo contenedor: queda debajo */
  montar(antesDe) {
    const p = antesDe.parentNode; if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
    p.insertBefore(this.lienzo, antesDe); this.vigilar();
  }
  /* si el original deja de pedir el valle (otro modo, un menú, un minijuego), el lienzo se esconde solo: nada viejo queda debajo */
  vigilar() {
    if (this._vigila) return; this._vigila = true;
    const mirar = () => { if (this.lienzo.style.display !== 'none' && performance.now() - (this.ultimo || 0) > 300) this.lienzo.style.display = 'none'; requestAnimationFrame(mirar); };
    requestAnimationFrame(mirar);
  }
  async abrir(x, zv, progreso) {
    try {
      const C = this.raiz + 'contenido/run-city/';
      const [zonas, hitos, tipologias, arte] = await Promise.all([json(C + 'zonas.json'), json(C + 'hitos-valle.json').catch(() => null), json(C + 'tipologias-medellin.json').catch(() => null), json(C + 'arte-barrios-valle.json').catch(() => null)]);
      let piezas = conEmblematicos(hitos);
      if (piezas) piezas = { ...piezas, piezas: (piezas.piezas || []).filter(p => !this.quitar.has(p.modelo)) };
      const m = this.mundo = new MundoOrbe({ escena: this.escena, zonas, base: this.raiz + 'mundo/valle/ciudad/', radio: this.calidad === 'baja' ? 360 : 460, piezas, arteBarrios: arteDeBarrios(arte), tipologias, semaforos: 'semaforos.json' });
      m.decoradoHasta = this.calidad === 'alta' ? Infinity : 160; m.sombraHasta = 240; m.detalleExtra = 140;
      await m.iniciar();
      if (m.mar) m.mar.visible = false; m.conMar = false;
      await m.asegurar(x, zv, progreso);
      this.listo = true;
    } catch (err) { this.error = err; console.error('valle 3D:', err); }
  }
  /* ¿ya está armado el sector de este punto? (si no, el original sigue con su mapa en ese cuadro: nunca un hueco) */
  armado(x, zv) { const m = this.mundo; return !!(this.listo && m && m.sectores.get(m.idSector(x, zv))); }
  /* mientras el original dibuja su mapa (el sector aún no está), el valle sigue cargando hacia donde va */
  seguir(x, zv) { if (this.listo && this.mundo) this.mundo.actualizar(x, zv, 4); }
  altura(x, zv) { return this.mundo ? this.mundo.altura(x, zv) : 0; }
  /* la luz de la hora del original: el color del cielo, el del horizonte y cuánto es de noche (0 a 1) */
  luz({ cielo, horizonte, noche = 0, oscurecer = 1 } = {}) {
    if (cielo) this.escena.background.set(cielo);
    if (horizonte) this.escena.fog.color.set(horizonte);
    const d = 1 - noche * oscurecer; this.sol.intensity = 0.25 + 2.15 * d; this.hemi.intensity = 0.5 + 1.0 * d; NOCHE.uNoche.value = noche;
  }
  _tam(ancho, alto) {
    const r = this.render, s = r.getSize(this._v2 || (this._v2 = new THREE.Vector2()));
    if (Math.round(s.x) !== Math.round(ancho) || Math.round(s.y) !== Math.round(alto)) { r.setSize(ancho, alto, false); this.acabado.tam(ancho, alto); }
  }
  _sol(x, y, zs) { const s = this.sol; s.target.position.set(x, y, zs); s.position.set(x - 150, y + 320, zs - 110); s.target.updateMatrixWorld(); }
  _dibujar(x, zv, cam = this.camara, tinta) {
    this.mundo.actualizar(x, zv, 6);
    /* la niebla mide desde la cámara: en la oblicua la cámara está a 1500 m, y la niebla se corre con ella */
    const f = this.escena.fog, orto = !!cam.isOrthographicCamera; f.near = orto ? OBL_ALTO + 900 : 700; f.far = orto ? OBL_ALTO + 2800 : 2600;
    this.acabado.dibujar(this.escena, cam, tinta); this.cuadros++; this.ultimo = performance.now();
  }
  /* la cámara cenital de un mapa 2D (EnCicla): el punto del centro del lienzo (x, zValle), los px de pantalla por metro y el giro
     del mapa (la pantalla gira −rot). Mirando derecho hacia abajo, el suelo se ve con la misma escala y el mismo giro que el mapa
     2D: los dibujos del original (los carros, la gente, el ciclista, las estaciones y los letreros) caen en su sitio */
  cenital({ x, zv, pxm, rot = 0, ancho, alto, fov = 40, nadir = null }) {
    if (!this.listo) return; this._tam(ancho, alto);
    const c = this.camara, H = alto / (2 * pxm * Math.tan(fov * Math.PI / 360)), suelo = this.altura(x, zv), [nx, nz] = nadir || [x, zv];
    c.fov = fov; c.aspect = ancho / alto; c.near = Math.max(1, H * 0.04); c.far = H + 1200;
    /* el nadir (el punto justo debajo de la cámara) puede no ser el centro: así se «inclina» sin dejar de mirar derecho hacia abajo
       (el suelo se sigue viendo con la misma escala y el mismo giro, y lo alto se ve caer lejos del nadir, como en el semi‑3D de
       EnCicla). El centro del lienzo sigue mostrando (x, zv): se corre la ventana de la cámara lo que el centro dista del nadir */
    const cr = Math.cos(rot), sr = Math.sin(rot), dx = x - nx, dz = nz - zv, dR = dx * cr + dz * sr, dU = dx * sr - dz * cr;
    if (Math.abs(dR) + Math.abs(dU) > 0.01) c.setViewOffset(ancho, alto, dR * pxm, -dU * pxm, ancho, alto); else { c.clearViewOffset(); }
    c.updateProjectionMatrix();
    c.up.set(sr, 0, -cr); c.position.set(nx, suelo + H, -nz); c.lookAt(nx, suelo, -nz); c.updateMatrixWorld();
    this._sol(x, suelo, -zv); this._dibujar(x, zv);
  }
  /* la cámara oblicua de un mapa 2D en semi‑3D (El Metro: VC.ob, «Clásica» 0,45): el suelo con la misma escala y el mismo centro que
     el mapa, y lo que está alto se corre hacia arriba de la pantalla ob metros por metro de altura, igual que lo dibuja el original
     (S(x, y − h·ob)): las fachadas que miran al sur se ven, y los trenes del viaducto, los cables y los puentes del original caen
     sobre los del valle. Es una proyección paralela con sesgo: ortográfica, mirando derecho hacia abajo desde OBL_ALTO sobre el
     suelo del centro, con y' = y + ob·(z + OBL_ALTO) en el espacio de la cámara (en el suelo del centro, z = −OBL_ALTO: no se corre) */
  oblicua({ x, zv, pxm, rot = 0, ancho, alto, ob = 0.45 }) {
    if (!this.listo) return; this._tam(ancho, alto);
    const c = this.orto, A = OBL_ALTO, suelo = this.altura(x, zv), w = ancho / 2 / pxm, h = alto / 2 / pxm;
    c.left = -w; c.right = w; c.top = h; c.bottom = -h; c.near = 1; c.far = A + 1800; c.updateProjectionMatrix();
    c.projectionMatrix.multiply(this._sesgo.set(1, 0, 0, 0, 0, 1, ob, ob * A, 0, 0, 1, 0, 0, 0, 0, 1)); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.up.set(Math.sin(rot), 0, -Math.cos(rot)); c.position.set(x, suelo + A, -zv); c.lookAt(x, suelo, -zv); c.updateMatrixWorld();
    this._sol(x, suelo, -zv); this._dibujar(x, zv, c);
  }
  /* la cámara en perspectiva de un original 3D (El Metro): el ojo y el punto que mira en metros del original [x, y, zSur] */
  perspectiva({ ojo, mira, fov = 1.05, cerca = 1.2, lejos = 26000, ancho, alto, dy = 0 }) {
    if (!this.listo) return; this._tam(ancho, alto);
    const c = this.camara, aZ = z => z - Z_NORTE;   // z de la escena = −zValle = ySur − Z_NORTE
    c.clearViewOffset(); c.fov = fov * 180 / Math.PI; c.aspect = ancho / alto; c.near = cerca; c.far = Math.min(lejos, 6000); c.updateProjectionMatrix();
    c.up.set(0, 1, 0); c.position.set(ojo[0], ojo[1] + dy, aZ(ojo[2])); c.lookAt(mira[0], mira[1] + dy, aZ(mira[2])); c.updateMatrixWorld();
    const zv = Z_NORTE - mira[2]; this._sol(mira[0], mira[1] + dy, aZ(mira[2])); this._dibujar(mira[0], zv);
  }
}
