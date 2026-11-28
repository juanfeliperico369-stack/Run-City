/* Run City · movimiento arcade PROVISIONAL con las cifras del § 12 del plan (R10: nada se siente lento).
   Misma interfaz que pasoArcade de Codex (motorcity PR #42, motor-v6/src/fisica/arcade.js), para cambiarlo por el del motor
   en juego/src/motor.js cuando llegue la copia: estado { x, z, velocidad, rumbo }, mando { avance 0..1, giro −1..1, freno }.
   - En ruedas llega a la velocidad máxima en 1,8 s; a pie en 0,25 s; frena a fondo en 0,7 s y rueda hasta parar en 1,35 s.
   - Gira 90° en 0,5 s a media velocidad (π rad/s × manejo); la primera respuesta llega en el primer paso.
   - Coordenadas del mapa: x al este, z al norte; rumbo 0 = norte y π/2 = este (x += sen(rumbo)·d, z += cos(rumbo)·d).
   Fuente de las fórmulas: cinemática con aceleración constante, v = v0 + a·t y x = x0 + (v0 + v)·t / 2. */
export const TIEMPOS = Object.freeze({ arranque: 1.8, arranquePie: 0.25, freno: 0.7, rodar: 1.35, giro90: 0.5 });
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

export function pasoArcade(estado, control, dt, { velocidadMax = 11, pie = false, manejo = 1 } = {}) {
  const { x = 0, z = 0, velocidad = 0, rumbo = 0 } = estado;
  const avance = limitar(control.avance ?? 0, 0, 1), giro = limitar(control.giro ?? 0, -1, 1);
  const meta = control.freno ? 0 : velocidadMax * avance;
  const tiempo = control.freno ? TIEMPOS.freno : avance === 0 ? TIEMPOS.rodar : pie ? TIEMPOS.arranquePie : TIEMPOS.arranque;
  const cambio = velocidadMax * dt / tiempo;
  const v0 = velocidad;
  const v = v0 + limitar(meta - v0, -cambio, cambio);
  const rumboNuevo = rumbo + giro * (Math.PI / 2 / TIEMPOS.giro90) * dt * manejo;
  const activo = Math.min(dt, Math.abs(meta - v0) * tiempo / velocidadMax);
  const distancia = (v0 + v) * activo / 2 + v * (dt - activo);
  const ang = (rumbo + rumboNuevo) / 2;
  return { ...estado, x: x + Math.sin(ang) * distancia, z: z + Math.cos(ang) * distancia, velocidad: Math.max(0, v), rumbo: rumboNuevo };
}
