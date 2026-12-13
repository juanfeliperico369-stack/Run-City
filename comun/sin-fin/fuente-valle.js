/* El sin fin común · la fuente de la ruta en el valle (B2 del pedido del autor del 12‑dic). Es la misma para la carrera de Run City
   (juego/src/carrera.js) y para la Carrera 3D de EnCicla 3D (BicicletasUno, src/3d/sinfin3d.js): las dos corren por las mismas
   calles con las mismas esquinas y los mismos semáforos.
   Alarga la carrera tramo a tramo por la red de ciclorrutas del mundo, y por la calle donde la ciclorruta se acaba. Le anuncia al
   corredor las esquinas de verdad (donde hay más de una salida) y los cruces con semáforo de verdad.
   No importa nada de ningún juego. Quien la usa le pasa:
   - mundo: el mundo del valle de Run City (nodos y _tramosDeNodo; si los tiene, superficie, datos e idSector, para la cota del
     piso de verdad donde el sector ya llegó);
   - alturas(t, h0, reves): la cota de cada punto de un tramo, como la dibuja el mundo (alturasTramo, de juego/src/calzadas.js);
   - ciclo(): el ciclo del semáforo del juego, { ciclo, verde, ambar } (CICLOS_CRUCE, de juego/src/trafico-principal.js);
   - trafico (opcional): el tráfico del valle, { t, activo }. Con el tráfico encendido, los carros que cruzan son los del valle
     (X.real) y la luz va con su reloj. Sin él, cruzan los carros de Run Scooter;
   - semaforo(nodo) (opcional): si en ese nodo hay semáforo. Por defecto, el del mundo (cruce === 'semaforo'). EnCicla 3D pone
     los suyos en la ciudad y vuelve cebras los del valle, pero en la carrera valen los del valle (los marca semaforoValle).
   - eje(nodo, dx, dz) (opcional, 13‑dic): el eje del cruce por donde llega el corredor, 0 (la avenida) o 1 (la calle que la cruza),
     como lo ven los carros y las luces del valle (ejeCruce, de juego/src/trafico-principal.js). Por defecto 0: el corredor tiene
     la fase de la avenida, la de siempre (así la usa EnCicla 3D, que dibuja sus propias luces y no tiene carros del valle).
   Coordenadas del mapa: x al este y z al norte; en la escena el norte es −Z. */
import { RS } from './corredor.js';

const angulo = a => Math.atan2(Math.sin(a), Math.cos(a));

/* la fase del semáforo del valle (la que ven los carros y las luces de la esquina, como faseEje) puesta en la escala de Run
   Scooter: verde de 0 a 6,5 s, ámbar de 6,5 a 7,8 s y rojo de 7,8 a 12,4 s. En el verde se conserva lo que le falta, porque el bot
   frena si queda poco, como en el original. El eje 1 (13‑dic) es el mismo reloj corrido hasta su verde, que empieza después del
   ámbar del eje 0 y un rojo total (C.todoRojo, medio segundo si el ciclo no lo trae), y dura lo que queda del ciclo */
export function faseRS(t, pos, C, eje = 0) {
  const L = C.ciclo; let f = (t + (pos[0] * 7 + pos[1] * 3) % L) % L; if (f < 0) f += L;
  let verde = C.verde;
  if (eje === 1) { const r = C.todoRojo ?? 0.5; f = ((f - C.verde - C.ambar - r) % L + L) % L; verde = L - C.verde - 2 * C.ambar - 2 * r; }
  if (f < verde) return Math.max(0, RS.TG - (verde - f));
  if (f < verde + C.ambar) return RS.TG + (f - verde) / C.ambar * RS.TY;
  return RS.TG + RS.TY + (f - verde - C.ambar) / (L - verde - C.ambar) * RS.TR;
}

export class FuenteValle {
  constructor({ mundo, alturas, ciclo, trafico = null, semaforo = n => n.cruce === 'semaforo', eje = () => 0 }) {
    if (typeof alturas !== 'function' || typeof ciclo !== 'function') throw new Error('FuenteValle necesita alturas(t, h0) y ciclo()');
    Object.assign(this, { mundo, alturas, ciclo, trafico, semaforo, eje }); this.fin = null;
  }
  empezar(tramo, alFrente) { this.fin = { tramo, nodo: alFrente ? tramo.hasta : tramo.desde }; }
  /* la cota de cada punto como la dibuja el mundo (desde el nodo inicial del tramo) y, donde el sector ya llegó, la del piso de
     verdad (las calles a nivel, los andenes altos y los puentes) */
  perfil(t, reves = false) {
    const M = this.mundo, n0 = M.nodos.get(t.desde);
    let p3 = this.alturas(t, n0 && Number.isFinite(n0.altura_m) ? n0.altura_m : 0);
    if (reves) p3 = p3.slice().reverse();
    if (M.superficie && M.datos && M.idSector) for (const q of p3) {
      if (!M.datos.has(M.idSector(q[0], q[2]))) continue;
      const s = M.superficie(q[0], q[2], q[1] + 1.5); if (s && Number.isFinite(s.h) && Math.abs(s.h - q[1]) < 4) q[1] = s.h;
    }
    return p3;
  }
  /* las salidas de un nodo sin el tramo por el que se llega: las ciclorrutas y, si no hay, las calles */
  _salidas(nodo, llega) {
    const todos = this.mundo._tramosDeNodo(nodo).filter(t => t !== llega && t.puntos && t.puntos.length >= 2 && (t.desde === nodo || t.hasta === nodo));
    const ciclo = todos.filter(t => t.red === 'ciclovia');
    return ciclo.length ? ciclo : todos.filter(t => t.red === 'vial');
  }
  /* una salida: hacia dónde va (el punto a unos 6 m del nodo) y cuánto gira respecto a como se llega (izquierda −) */
  _opcion(t, nodo, rumbo) {
    const reves = t.desde !== nodo, pts = reves ? [...t.puntos].reverse() : t.puntos;
    let k = 1; while (k < pts.length - 1 && Math.hypot(pts[k][0] - pts[0][0], pts[k][1] - pts[0][1]) < 6) k++;
    const giro = angulo(Math.atan2(pts[k][0] - pts[0][0], pts[k][1] - pts[0][1]) - rumbo);
    return { tramo: t, reves, giro, nodo, nombre: t.nombre || '' };
  }
  /* se pega el tramo de la salida elegida desde el nodo */
  _seguir(co, op) {
    co.ruta.agregar(this.perfil(op.tramo, op.reves).slice(1));
    this.fin = { tramo: op.tramo, nodo: op.reves ? op.tramo.desde : op.tramo.hasta };
  }
  extender(co) {
    const R = co.ruta, F = this.fin; if (!F || R.n < 2) return false;
    const u = R.p[R.n - 1], a = R.punto(R.L - 6), rumbo = Math.atan2(u[0] - a[0], u[2] - a[2]), nodo = F.nodo, N = this.mundo.nodos.get(nodo);
    let salidas = this._salidas(nodo, F.tramo).map(t => this._opcion(t, nodo, rumbo));
    if (!salidas.length) salidas = [this._opcion(F.tramo, nodo, rumbo)];   /* sin salida (o sin el sector de adelante todavía): se devuelve */
    const defecto = salidas.reduce((m, o) => Math.abs(o.giro) < Math.abs(m.giro) ? o : m), sNodo = R.L, iNodo = R.n - 1;
    this._seguir(co, defecto);
    if (salidas.length > 1) co.esquina(sNodo, iNodo, salidas, defecto);
    if (N && this.semaforo(N) && Array.isArray(N.posicion)) {
      const pos = N.posicion, tr = this.trafico, e = this.eje(N, Math.sin(rumbo), Math.cos(rumbo)) === 1 ? 1 : 0;   // el eje por donde se llega
      co.cruce(sNodo, { fase: t => faseRS(tr ? tr.t : t, pos, this.ciclo(), e), real: !!(tr && tr.activo), pos, nodo, eje: e });
    }
    return true;
  }
  /* al doblar: la ruta ya viene cortada en la esquina y sigue por la salida elegida */
  tomar(co, c, op) { this._seguir(co, op); }
}
