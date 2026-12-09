/* El Metro 3D · el puente (§ 3.8): el juego original de El Metro, entero, con el valle 3D de Run City en lugar de su mapa.
   Dos costuras, y nada más:
   1. La Ciudad Libre (y lo que usa su dibujo, como el Bus): su ciudad semi‑3D en 2D (Libre.draw). El original deja de pintar el
      suelo con su ciudad (MAP.drawTop y el fondo), los edificios que van delante (VC.ocluir), los puentes (VC.puentesDib), los hitos
      dibujados y el velo claro de la vista de lejos;
      el valle 3D se ve debajo con la misma escala, el mismo centro y el mismo ángulo de su semi‑3D (Valle3D.oblicua con VC.ob: El
      Metro no gira su mapa, y su ángulo «Clásica», «Más inclinada» o «Casi cenital» sigue sirviendo). Todo lo demás lo
      dibuja el original: las estaciones, los trenes, los buses, los carros, la gente, el jugador, los anillos y los letreros.
   2. Las vistas 3D de manejo (Conducir, Volante, Carrera y el cable: G3.draw): el valle se dibuja con su misma cámara en
      perspectiva y G3 pinta encima, en un lienzo transparente, solo lo que se mueve (opts.dyn). La altura de los dos relieves no
      es idéntica: el valle se corre lo que difieren en el punto que se mira (suave), y así lo de El Metro queda apoyado.
   Si el sector del valle no está armado, o la vista se aleja más de lo que el valle carga, ese cuadro sale con el mapa del original.
   Los menús, los modos, los minijuegos, los textos, los sonidos y el guardado (elmetro.v1) son los del original. */
import { Valle3D, Z_NORTE } from './valle3d.js';

const BERRIO = [14563, 26007];
const calidad = (() => { try { const q = JSON.parse(localStorage.getItem('elmetro.v1') || '{}').settings?.q; return q === 'low' ? 'baja' : Math.min(innerWidth, innerHeight) < 500 ? 'media' : 'alta'; } catch { return 'media'; } })();
const V3 = window.VALLE3D = new Valle3D({ calidad });
let pintando = false, montado = false, dyS = null;
const css = c => 'rgb(' + c.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255)).join(',') + ')';
const montar = () => {
  if (montado) return; const game = document.getElementById('game'); if (!game) return; montado = true;
  game.insertBefore(V3.lienzo, game.firstChild); V3.vigilar();   // el primero del juego: debajo de #g3d y de #gcv
};
const luzDe = hora => { try { const s = SKY.at(hora); V3.luz({ cielo: css(s.top), horizonte: css(s.fog || s.bot), noche: s.night || 0, oscurecer: 0.7 }); } catch { } };

/* ---------- 1 · la Ciudad Libre en 2D ---------- */
function costura2D() {
  const envolver = (obj, nombre, vacio) => { const f = obj && obj[nombre]; if (typeof f !== 'function') return; obj[nombre] = function () { return pintando ? vacio : f.apply(this, arguments); }; };
  envolver(MAP, 'drawTop', undefined);
  envolver(VC, 'ocluir', []);
  envolver(VC, 'puentesDib', undefined);
  envolver(Ciudad, 'landmarks', undefined);
  const fr = CanvasRenderingContext2D.prototype.fillRect;
  const draw0 = Libre.draw;
  Libre.draw = function (g, st, vp) {
    montar();
    const cv = document.getElementById('gcv'), ancho = (cv && cv.clientWidth) || innerWidth, alto = (cv && cv.clientHeight) || innerHeight, k = st && st.cam ? st.cam.k : 0;
    const x = st && st.cam ? st.cam.x : 0, zv = Z_NORTE - (st && st.cam ? st.cam.y : 0);
    const cerca = !!(k > 0 && !(this.gl && this.gl(st)) && alto / 2 / k < 470), activo = cerca && !V3.apagado && V3.armado(x, zv); if (cerca && !activo) V3.seguir(x, zv);
    V3.lienzo.style.display = activo ? 'block' : 'none';
    if (!activo) return draw0.call(this, g, st, vp);
    /* el fondo verde del original (el primer rectángulo, a pantalla llena) sale transparente */
    let primero = true;
    g.fillRect = function (a, b, w, h) {
      if (a === 0 && b === 0) { if (primero) { primero = false; return this.clearRect(a, b, w, h); } if (/^rgba\(246, 243, 236/.test(this.fillStyle)) return; }   // el velo claro (Libre.clara)
      return fr.call(this, a, b, w, h);
    };
    pintando = true;
    try { return draw0.call(this, g, st, vp); }
    finally {
      pintando = false; delete g.fillRect;
      try { luzDe(typeof Mundo !== 'undefined' && Mundo.hour ? Mundo.hour() : 12); V3.oblicua({ x, zv, pxm: k, rot: 0, ancho, alto, ob: VC.ob == null ? 0.45 : VC.ob }); } catch (e) { if (!V3._err) { V3._err = 1; console.error('valle 3D:', e); } }
    }
  };
}

/* ---------- 2 · las vistas 3D de manejo (G3) ---------- */
function costura3D() {
  /* el lienzo de G3, transparente (el original lo pedía opaco) */
  const init0 = G3.init;
  G3.init = function () {
    if (this.tried) return init0.apply(this, arguments);
    const gc = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, o) { if (this.id === 'g3d' && /webgl/.test(t)) o = { ...(o || {}), alpha: true, premultipliedAlpha: true }; return gc.call(this, t, o); };
    try { return init0.apply(this, arguments); } finally { HTMLCanvasElement.prototype.getContext = gc; }
  };
  const draw0 = G3.draw;
  G3.draw = function (cam, opts = {}) {
    montar();
    const zv = Z_NORTE - cam.at[2], gl = this.gl;
    if (!gl || V3.apagado || !V3.armado(cam.at[0], zv)) { V3.lienzo.style.display = 'none'; V3.seguir(cam.at[0], zv); return draw0.call(this, cam, opts); }
    /* la ventana cercana del original se rehace aquí, antes de vaciar su ciudad (así lo nuevo no se pierde al devolverla) */
    if (!this.win || Math.hypot(cam.eye[0] - this.win.cx, cam.eye[2] - this.win.cz) > Math.min(1000, this.win.s * .2)) this.buildNear(cam.eye[0], cam.eye[2]);
    V3.lienzo.style.display = 'block';
    /* el valle, con la misma cámara, corrido lo que difieren los relieves en el punto que se mira */
    const dy = V3.altura(cam.at[0], zv) - (MAP.ready ? MAP.elevM(cam.at[0], cam.at[2]) : V3.altura(cam.at[0], zv));
    dyS = dyS == null || Math.abs(dy - dyS) > 40 ? dy : dyS + (dy - dyS) * 0.08;
    const cv = this.cv, ancho = cv.clientWidth || innerWidth, alto = cv.clientHeight || innerHeight;
    luzDe(opts.hour != null ? opts.hour : 12);
    V3.perspectiva({ ojo: cam.eye, mira: cam.at, fov: cam.fov || 1.05, cerca: opts.cerca || 1.2, ancho, alto, dy: dyS });
    /* G3: sin su cielo ni su ciudad; solo lo que se mueve, encima */
    const guarda = { stat: this.stat, bld: this.bld, near: this.near, far: this.far, wires: this.wires }, da = gl.drawArrays;
    let cielo = true;
    gl.drawArrays = function (m, f, n) { if (cielo && n === 3) { cielo = false; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return; } return da.call(gl, m, f, n); };
    this.stat = []; this.bld = []; this.near = []; this.far = []; this.wires = null;
    try { return draw0.call(this, cam, opts); }
    finally { Object.assign(this, guarda); gl.drawArrays = da; }
  };
}

if (typeof Libre !== 'undefined' && typeof MAP !== 'undefined' && typeof VC !== 'undefined' && typeof Ciudad !== 'undefined') costura2D(); else console.warn('El Metro 3D: no encontré la Ciudad Libre');
if (typeof G3 !== 'undefined') costura3D();
V3.abrir(...BERRIO);
