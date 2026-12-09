/* EnCicla 3D · el puente (§ 3.8): el juego original de EnCicla, entero, con el valle 3D de Run City debajo de su mapa.
   Lo que cambia, y nada más:
   - en el recorrido por la ciudad (Ride en el mapa), el original deja de pintar su suelo vectorial (el fondo y los trozos de 160 m
     de CityMap.chunkG) y su ciudad semi‑3D (draw3D); el valle 3D se ve por debajo, con la misma escala, el mismo centro y el mismo
     giro que el mapa (Valle3D.cenital). Todo lo demás lo dibuja el original igual que siempre: las estaciones con sus bicis, la ruta,
     los carros, la gente, el ciclista, lo que va en alto, la lluvia, la noche, los letreros y su interfaz;
   - la cámara es la del original, cenital y arcade (pedido del 9‑dic): se acerca, se aleja, gira y se inclina con sus mismos gestos
     y sus mismos ángulos («Desde arriba», «Inclinada», «Baja», «Detrás de la bici»). Inclinar corre el nadir del valle 3D hacia abajo
     de la pantalla, como su semi‑3D (Ride.ojo), sin dejar de mirar derecho hacia abajo: los dibujos del original siguen en su sitio;
   - los trenes del viaducto, que el original dibujaba con su pieza del semi‑3D, salen como en su modo pixel, encima del viaducto;
   - si el sector del valle aún no está armado (al llegar lejos de golpe), ese cuadro sale con el mapa del original: nunca un hueco.
   Los menús, los oficios, los minijuegos 2D, los textos, los sonidos y el guardado (juegaencicla.v1) son los del original. */
import { Valle3D, Z_NORTE } from './valle3d.js';

const PXM = 1.6;   // px del mundo de EnCicla por metro (TS / tile = 16 / 10, 74-sistema.js)
const BERRIO = [14563, 26007];   // Parque Berrío en el valle, para empezar a cargar mientras el original arranca
const calidad = (() => { try { const q = JSON.parse(localStorage.getItem('juegaencicla.v1') || '{}').settings?.q; return q === 'low' ? 'baja' : Math.min(innerWidth, innerHeight) < 500 ? 'media' : 'alta'; } catch { return 'media'; } })();
const V3 = window.VALLE3D = new Valle3D({ calidad });
let activo = false, pintando = false;
const VACIO = document.createElement('canvas'); VACIO.width = VACIO.height = 1;

/* ¿está el recorrido en la ciudad, con el mapa a la vista? (lo mismo que miraba el 3D viejo del original, sin su interruptor) */
const enCiudad = R => !!(R && R.mode && R.mode.ride === R && !R.mode.sub && !R.big && View.kind === 'map' && !(typeof panoOn === 'function' && panoOn(R)));
const aValle = (x, y) => [x / PXM, Z_NORTE - y / PXM];

function instalar() {
  /* el suelo del original: mientras se pinta el recorrido, los trozos del mapa salen vacíos y el fondo verde, transparente */
  const envolverMapa = M => {
    if (!M || M._puente3d) return; M._puente3d = true;
    const hasG = M.hasG.bind(M), chunkG = M.chunkG.bind(M);
    M.hasG = (cx, cy) => pintando ? true : hasG(cx, cy);
    M.chunkG = (cx, cy) => pintando ? VACIO : chunkG(cx, cy);
  };
  /* el lienzo y el búfer del original existen desde View.init (al arrancar): se montan con el primer cuadro */
  let montado = false;
  const montar = () => {
    if (montado || !View.cv || !View.b) return; montado = true;
    const b = View.b, fr = b.fillRect;
    b.fillRect = function (x, y, w, h) { if (pintando && x === 0 && y === 0 && this.fillStyle === '#2f6b3a') return this.clearRect(x, y, w, h); return fr.call(this, x, y, w, h); };
    V3.montar(View.cv);
  };

  const render0 = Ride.prototype.render;
  Ride.prototype.render = function (V, min) {
    montar();
    const P = this.p, [x, zv] = aValle(P.x, P.y);
    const ciudad = enCiudad(this); activo = ciudad && !V3.apagado && V3.armado(x, zv); if (ciudad && !activo) V3.seguir(x, zv);
    V3.lienzo.style.display = activo ? 'block' : 'none';
    if (!activo) return render0.call(this, V, min);
    envolverMapa(this.map);
    pintando = true; try { return render0.call(this, V, min); } finally { pintando = false; }
  };
  /* la ciudad semi‑3D del original (los edificios, el viaducto y las estaciones en volumen): en su lugar está la del valle. Con
     un accesorio, por si un archivo del original la vuelve a asignar (99v-rendimiento lo hace) */
  let d3 = Ride.prototype.draw3D;
  Object.defineProperty(Ride.prototype, 'draw3D', { configurable: true, get() { return function (c, ox, oy, vw, vh) { if (activo) return trenesPlanos(this, c, ox, oy, vw, vh); return d3 && d3.apply(this, arguments); }; }, set(f) { d3 = f; } });
  /* el lienzo del original ya no es opaco: se limpia antes de poner el búfer */
  const present0 = View.present;
  View.present = function () { if (activo) { const c = this.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); } return present0.apply(this, arguments); };
  /* después de que el original dibuja su cuadro, el valle con la misma cámara */
  const top0 = Ride.prototype.renderTop;
  Ride.prototype.renderTop = function (V) {
    const r = top0.apply(this, arguments);
    if (activo) try { dibujarValle(this, V); } catch (e) { if (!V3._err) { V3._err = 1; (JE.errors || []).push('valle 3D: ' + e.message); } }
    return r;
  };
}

/* los trenes del viaducto como los dibuja el original en su modo pixel (Ride.renderTop0): tres vagones por tren, sobre su línea */
function trenesPlanos(R, c, ox, oy, vw, vh) {
  if (!R.metroOn || !R.metroOn() || !R.trains || typeof Art === 'undefined' || !Art.trainCar || typeof blit !== 'function') return;
  const tc = Art.trainCar(), inV = (x, y, m = 20) => x > ox - m && x < ox + vw + m && y > oy - m && y < oy + vh + m;
  for (const tr of R.trains) for (let j = -1; j <= 1; j++) {
    const s = tr.s + j * 17; if (s < 0 || s > tr.L.len) continue; const q = R.map.at(tr.L, s); if (!inV(q.x, q.y)) continue;
    c.save(); c.translate(q.x - ox, q.y - oy); c.rotate(q.a + Math.PI / 2); blit(c, tc); c.restore();
  }
}

/* la cámara: la misma transformación del mapa (View.present y Ride.mundo): pantalla = giro(−rot)·(mundo − centro)·s + centro de la
   vista. Se busca el punto del mundo que cae en el centro del lienzo y se mira desde arriba con la misma escala */
function dibujarValle(R, V) {
  const s = V.s, rot = V.giro ? (V.rot || 0) : 0, cx0 = V.vw * s / 2, cy0 = V.vh * s / 2;
  const dx = (V.w / 2 - cx0) / s, dy = (V.h / 2 - cy0) / s, c = Math.cos(rot), sn = Math.sin(rot);
  const [x, zv] = aValle(R.ccx + c * dx - sn * dy, R.ccy + sn * dx + c * dy);
  const min = R.min || (R.mode && R.mode.clock) || 600, cie = typeof Art !== 'undefined' && Art.sky ? Art.sky(min) : null;
  V3.luz({ cielo: cie && cie[0], horizonte: cie && cie[1], noche: typeof Art !== 'undefined' && Art.night ? Art.night(min) : 0, oscurecer: 0.55 });   // el original ya oscurece la noche encima
  /* la inclinación del original (Ride.til, de 0 a 1): el nadir de su semi‑3D (Ride.ojo) y una cámara un poco más baja */
  const til = Math.max(0, Math.min(1, R.til || 0)), o = til > 0.005 && typeof R.ojo === 'function' ? R.ojo() : null;
  V3.cenital({ x, zv, pxm: s * PXM, rot, ancho: V.w, alto: V.h, fov: 40 + 24 * til, nadir: o ? aValle(o.x, o.y) : null });
}

/* el original define sus objetos con const en sus scripts: este módulo corre después de ellos */
if (typeof Ride !== 'undefined' && typeof View !== 'undefined') {
  instalar();
  V3.abrir(...BERRIO);
} else console.warn('EnCicla 3D: no encontré el juego original');
