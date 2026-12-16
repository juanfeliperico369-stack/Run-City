/* Run City · la dinámica de los vehículos con ruedas (el pedido del autor del 3‑dic: «se van mucho para los lados… no se ajustan a
   la física del mundo, carecen de gravedad y realismo… lo único que puede ser arcade… es como se siente la velocidad, porque lo
   ideal es que el marcador muestre los kilómetros tal cual a la realidad»). Lógica pura, sin Three.js, en unidades SI (m, s, rad)
   y con g = 9,81 m/s². La prueba sin navegador: juego/pruebas/dinamica.mjs.
   - Lo longitudinal: la fuerza del que pedalea o del motor (constante al arrancar y de potencia constante arriba de vk; en la
     subida baja de cambio y sube despacio, sin quedarse quieto), el roce de rodadura, el aire (∝ v²), la gravedad en las
     pendientes (g·sen θ) y el freno. La velocidad máxima en plano es la real de cada
     vehículo (km/h en VEHICULOS) y el marcador la muestra tal cual; en bajada se pasa un poco (la gravedad), en subida no llega.
     La palanca pide una velocidad (avance × máxima) y el conductor acelera o frena con suavidad para llevarla, como en la calle.
   - El giro: la rapidez de giro ω no pasa del radio más cerrado del vehículo (v/R) ni del agarre de las llantas (a_lat = v·ω ≤
     agarre) y cambia con inercia (una aceleración angular máxima): sin bandazos ni giros en seco a toda velocidad. Para doblar
     una esquina con la palanca libre, el conductor baja a la velocidad de la curva (√(agarre·R)).
   - La inclinación (para el dibujo): los de dos ruedas se inclinan hacia adentro de la curva lo que pide la física
     (tan φ = v·ω/g); el cuerpo en tablas y patines, menos; el triciclo, los carros y el camión se balancean apenas hacia afuera
     (unos grados por g) y cabecean al frenar y al acelerar.
   El vehículo de vmax 0 no está aquí (a pie, el jetpack, la lancha): esos siguen con el paso arcade. */
export const G = 9.81;
const kmh = v => v / 3.6, limitar = (v, a, b) => (v < a ? a : v > b ? b : v);
/* Los parámetros de cada vehículo:
   - vmax: la velocidad de crucero en plano, en km/h (la que muestra el marcador);
   - acel: la aceleración al arrancar (m/s²); kv: la fracción de vmax hasta donde la fuerza es constante (arriba, potencia
     constante); fis: la máxima física sobre la de crucero (el motor de un carro da para más que la de la ciudad; el que
     pedalea, para un poco más);
   - freno (m/s²) y roce (la rodadura, m/s²);
   - agarre: la aceleración lateral que se usa en la curva, en m/s² (la cómoda de quien maneja en la ciudad, 0,35 a 0,5 g, no
     el límite de las llantas: una moto se inclina unos 26° y un carro se balancea unos 2°);
   - radio: el giro más cerrado (m); man: la rapidez virtual para maniobrar casi quieto (m/s); alfa: la aceleración angular
     máxima (rad/s²);
   - salto: m/s hacia arriba (0: no salta: el triciclo, la moto, el carro y el camión);
   - inclina: 'dos' (hacia adentro de la curva), 'tabla' (hacia adentro, menos) o 'carro' (se balancea hacia afuera);
   - motor: frena para no pasarse de la máxima en bajada (los de fuerza humana se dejan ir hasta 1,45 × vmax);
   - base: la distancia entre los ejes (m), donde se mide la pendiente. */
export const VEHICULOS = Object.freeze({
  /* (15‑dic, el pedido del autor del 14‑dic: «el manejo y la velocidad de todos los vehículos, más rápidos y mejor llevados»,
     y la R10 del plan: nada se siente lento). Medido con la misma dinámica, de 0 al 90 % de la máxima y 90° de giro al 70 %:
     la bici, de 30 a 35 km/h, llega en 5,8 s (antes 7,9) y dobla en 1,7 s (antes 2,5); el carro y la moto, de 90 a 110 km/h,
     llegan a 99 km/h en 6 a 7 s (antes a 81 km/h en 7 a 8 s); el camión, de 70 a 80. El agarre pasa del cómodo de la ciudad
     (0,35 a 0,5 g) al de quien maneja con ganas (0,65 a 0,8 g) y la aceleración angular sube un 40 a 60 %: responde al
     instante, sin bandazos (el giro sigue con inercia y sin pasar del agarre). El marcador sigue mostrando los km/h reales.
     La bici sube una calle de 26 % a unos 13 km/h (antes 7,5): más potencia, como pide un juego que no se siente lento */
  quad:     { vmax: 26, acel: 3.0, kv: 0.4,  fis: 1.15, freno: 3.4, roce: 0.22, agarre: 6.8, radio: 1.5, man: 1.6, alfa: 10,  salto: 3.0, inclina: 'tabla', base: 0.25 },
  inline:   { vmax: 32, acel: 3.2, kv: 0.4,  fis: 1.15, freno: 3.6, roce: 0.18, agarre: 7.0, radio: 1.5, man: 1.6, alfa: 10,  salto: 3.0, inclina: 'tabla', base: 0.3 },
  skate:    { vmax: 26, acel: 3.0, kv: 0.4,  fis: 1.15, freno: 3.0, roce: 0.2,  agarre: 6.6, radio: 1.8, man: 1.6, alfa: 9,   salto: 3.2, inclina: 'tabla', base: 0.45 },
  long:     { vmax: 30, acel: 2.9, kv: 0.4,  fis: 1.15, freno: 3.0, roce: 0.16, agarre: 6.6, radio: 2.3, man: 1.6, alfa: 8,   salto: 2.8, inclina: 'tabla', base: 0.75 },
  scooter:  { vmax: 24, acel: 3.0, kv: 0.4,  fis: 1.15, freno: 3.8, roce: 0.22, agarre: 6.8, radio: 1.5, man: 1.6, alfa: 10,  salto: 2.9, inclina: 'dos',   base: 0.7 },
  uni:      { vmax: 20, acel: 2.6, kv: 0.4,  fis: 1.15, freno: 3.2, roce: 0.25, agarre: 6.2, radio: 1.0, man: 1.4, alfa: 11,  salto: 2.6, inclina: 'dos',   base: 0.3 },
  bike:     { vmax: 35, acel: 3.2, kv: 0.32, fis: 1.15, freno: 5.5, roce: 0.14, agarre: 7.2, radio: 2.4, man: 1.7, alfa: 9,   salto: 3.0, inclina: 'dos',   base: 1.05 },
  trike:    { vmax: 26, acel: 2.8, kv: 0.32, fis: 1.15, freno: 5.0, roce: 0.2,  agarre: 5.2, radio: 2.4, man: 1.7, alfa: 7.5, salto: 0,   inclina: 'carro', base: 1.1 },
  ebike:    { vmax: 38, acel: 3.4, kv: 0.55, fis: 1.15, freno: 5.5, roce: 0.14, agarre: 7.2, radio: 2.4, man: 1.7, alfa: 9,   salto: 2.4, inclina: 'dos',   base: 1.1 },
  escooter: { vmax: 30, acel: 3.2, kv: 0.55, fis: 1.15, freno: 4.4, roce: 0.18, agarre: 6.8, radio: 1.7, man: 1.6, alfa: 10,  salto: 2.2, inclina: 'dos',   base: 0.9 },
  euc:      { vmax: 38, acel: 3.2, kv: 0.55, fis: 1.15, freno: 4.2, roce: 0.18, agarre: 6.8, radio: 1.1, man: 1.6, alfa: 10,  salto: 2.2, inclina: 'dos',   base: 0.4 },
  moped:    { vmax: 60, acel: 4.0, kv: 0.42, fis: 1.25, freno: 7.0, roce: 0.25, agarre: 7.2, radio: 2.6, man: 1.8, alfa: 7.5, salto: 0,   inclina: 'dos',   base: 1.25, motor: true },
  moto:     { vmax: 110, acel: 7.0, kv: 0.38, fis: 1.6, freno: 8.5, roce: 0.3,  agarre: 8.2, radio: 2.8, man: 1.8, alfa: 7,   salto: 0,   inclina: 'dos',   base: 1.4,  motor: true },
  auto:     { vmax: 110, acel: 5.8, kv: 0.42, fis: 1.6, freno: 8.0, roce: 0.3,  agarre: 7.8, radio: 5.0, man: 2.3, alfa: 5,   salto: 0,   inclina: 'carro', base: 2.6,  motor: true, rolido: 0.0065 },
  camion:   { vmax: 80, acel: 2.8, kv: 0.45, fis: 1.3,  freno: 6.2, roce: 0.35, agarre: 4.6, radio: 8.5, man: 2.2, alfa: 3,   salto: 0,   inclina: 'carro', base: 3.8,  motor: true },
  /* los de las carreras (N4 del pedido del 13‑dic), solo en los circuitos cerrados: la máxima es la física (fis 1), así el
     rebufo y el nitro la suben como pide el aire (motor-v6/src/fisica/manejo-carrera.js). El agarre es el del límite, no el
     cómodo de la ciudad. Del orden de los reales: un deportivo de calle llega a 100 km/h en unos 4,5 s y se agarra a 0,9 g; un
     monoplaza, en unos 2,6 s, con 1,6 g sin carga (la carga del perfil «pista» lo lleva a 4 g); uno de óvalo, en unos 3,4 s y 1,1 g.
     La suspensión de carreras es dura: se balancean menos que el carro de calle (rolido, en rad por m/s² de lateral) */
  deportivo: { vmax: 200, acel: 6.5, kv: 0.3, fis: 1,   freno: 9,   roce: 0.25, agarre: 9,   radio: 5.5, man: 2.0, alfa: 4.5, salto: 0,   inclina: 'carro', base: 2.6,  motor: true, rolido: 0.005 },
  formula:   { vmax: 280, acel: 10,  kv: 0.3, fis: 1,   freno: 14,  roce: 0.2,  agarre: 16,  radio: 4.5, man: 2.0, alfa: 6,   salto: 0,   inclina: 'carro', base: 3.6,  motor: true, rolido: 0.0015 },
  stock:     { vmax: 250, acel: 8,   kv: 0.3, fis: 1,   freno: 10,  roce: 0.3,  agarre: 11,  radio: 6,   man: 2.0, alfa: 4,   salto: 0,   inclina: 'carro', base: 2.8,  motor: true, rolido: 0.004 }
});
/* los parámetros en m/s de un vehículo (con las mejoras de la racha: extraVel sube la máxima y la potencia, extraManejo el
   agarre); null si el vehículo no rueda con esta dinámica */
export function perfilDinamico(id, extraVel = 1, extraManejo = 1) {
  const V = VEHICULOS[id]; if (!V) return null;
  const vmax = kmh(V.vmax) * extraVel, acel = V.acel * extraVel;
  const vk = vmax * V.kv, vfis = vmax * (V.fis || 1.15);
  return { ...V, id, vmax, acel, vk, aire: Math.max(0, (acel * vk / vfis - V.roce) / (vfis * vfis)), agarre: V.agarre * extraManejo };
}
/* la rapidez de giro máxima a la velocidad v: el radio más cerrado y el agarre (casi quieto, la de maniobrar) */
export const omegaMax = (P, v) => Math.min(Math.max(v, P.man) / P.radio, P.agarre / Math.max(v, 0.5));
/* la velocidad con la que se dobla un cambio de rumbo err (rad) con la palanca libre: derecho, sin límite; una esquina (90°)
   con un radio de unos 7 m; para dar la vuelta, casi quieto */
export function velocidadCurva(P, err) {
  const a = Math.abs(err); if (a <= 0.35) return Infinity;
  if (a > 1.9) return 2.5;
  const R = Math.max(P.radio, 7 + 45 * Math.pow(limitar((1.6 - a) / 1.25, 0, 1), 2));
  return Math.sqrt(P.agarre * R);
}
/* la fuerza del motor o del que pedalea, por kg, a la velocidad v con el acelerador u (0..1): constante (acel) hasta vk y de
   potencia constante (acel·vk) arriba. En una subida se baja de cambio (el piñón grande, la primera): con la misma potencia, la
   fuerza a poca velocidad sube hasta lo que pide la pendiente y un poco más (para arrancar en ella), sin pasar de SUBE (0,43 g:
   lo de una persona en el piñón más grande o un motor en primera; con eso se sube cualquier calle de hasta 40 %). Así, en lo
   empinado se va despacio, a la velocidad que da la potencia (la bici sube una calle de 26 % a unos 7 km/h), y nunca se queda
   quieto. En plano y en bajada es la de siempre */
const SUBE = 4.2;
const empuje = (P, v, u, pend = 0) => {
  const cuesta = pend > 0 ? P.roce + G * pend / Math.sqrt(1 + pend * pend) + 0.3 : 0;
  return u * Math.min(Math.max(P.acel, Math.min(SUBE, cuesta)), P.acel * P.vk / Math.max(v, 0.1));
};
/* lo que frena solo (rodadura y aire) y la gravedad en la pendiente (tan θ = pend) */
const resistencia = (P, v, pend) => (v > 0.02 ? P.roce + P.aire * v * v : 0) + G * pend / Math.sqrt(1 + pend * pend);

/* un paso de dt. s: { x, z, v, rumbo, w } (w: rapidez de giro, rad/s, + a la derecha); c: { avance 0..1 (la velocidad pedida,
   fracción de vmax), freno (bool), giro −1..1 (manubrio) o err (rad: el rumbo que pide la palanca libre, relativo), pend }.
   Devuelve el estado nuevo con a (aceleración longitudinal, m/s²), lat (aceleración lateral, m/s², + hacia la derecha) y u (el
   acelerador que se usó, 0..1) */
export function pasoDinamico(s, c, dt, P) {
  let v = Math.max(0, s.v), w = s.w || 0;
  const pend = limitar(c.pend || 0, -0.45, 0.45), libre = Number.isFinite(c.err);
  /* la velocidad que se pide: la palanca, o la de la curva con la palanca libre */
  let vObj = limitar(c.avance || 0, 0, 1) * P.vmax;
  if (libre) vObj = Math.min(vObj, velocidadCurva(P, c.err));
  /* lo que se deja pasar en bajada: el motor frena en la máxima; la fuerza humana se deja ir hasta 1,45 × vmax */
  const tope = vObj < 0.05 ? 0 : P.motor ? vObj + 0.6 : vObj >= P.vmax * 0.99 ? P.vmax * 1.45 : vObj + 0.6;
  const fuerte = libre && Math.abs(c.err) > 0.9 ? 0.8 : P.motor ? 0.55 : 0.5;   /* para una esquina frena más; si solo suelta, con calma */
  const res = resistencia(P, v, pend), aMax = empuje(P, v, 1, pend);
  let a, u = 0;   /* u: el acelerador que se usa (0..1); en 0 el que pedalea deja de pedalear y el de la tabla deja de empujar */
  if (c.freno) a = -P.freno - res;
  else if (v < vObj) {
    /* acelera hacia la pedida: con lo que haga falta para sostenerla (u de equilibrio) y un poco más para llegar */
    u = limitar((res + 2.2 * (vObj - v)) / Math.max(aMax, 1e-6), 0, 1);
    a = empuje(P, v, u, pend) - res;
  } else if (v > tope) a = -Math.min(P.freno * fuerte, 0.6 + 2 * (v - tope)) - res;   /* frena con suavidad hasta la pedida */
  else a = -res;                                                                      /* la lleva: se deja ir (sin pedalear) */
  let v2 = v + a * dt;
  if (v2 < 0) v2 = 0;
  /* el giro con inercia: ω va hacia la pedida sin pasarse de la máxima ni de lo que se alcanza a frenar antes del rumbo */
  const vm = (v + v2) / 2, wMax = omegaMax(P, vm);
  let wObj;
  if (libre) { const e = c.err, ae = Math.abs(e); wObj = Math.sign(e) * Math.min(wMax, 4.5 * ae, Math.sqrt(2 * P.alfa * 0.8 * ae)); }
  else wObj = limitar(c.giro || 0, -1, 1) * wMax;
  const dw = P.alfa * dt; w = w + limitar(wObj - w, -dw, dw);
  w = limitar(w, -wMax, wMax);
  const rumbo = s.rumbo + w * dt, rm = s.rumbo + w * dt / 2, d = vm * dt;
  return { x: s.x + Math.sin(rm) * d, z: s.z + Math.cos(rm) * d, v: v2, rumbo, w, a: (v2 - v) / dt, lat: vm * w, u };
}

/* la pose del dibujo (lo que se inclina y cabecea), suavizada: q { alabeo, cabeceo } se actualiza. Ángulos para la raíz del
   modelo (orden YXZ, el frente hacia −Z): cabeceo + levanta la nariz; alabeo + tumba hacia la izquierda del que va encima */
export function poseDinamica(q, P, { v, w, a, pend }, dt, menosMovimiento = false) {
  const lat = v * w;
  let alabeo = 0, cab = Math.atan(limitar(pend || 0, -0.45, 0.45)), tau = 0.16;
  if (P.inclina === 'dos') { alabeo = -Math.atan(lat / G); cab += limitar(a, -8, 4) * 0.004; tau = 0.18; }
  else if (P.inclina === 'tabla') { alabeo = -0.6 * Math.atan(lat / G); tau = 0.14; }
  else { alabeo = limitar(lat, -9, 9) * (P.rolido ?? (P.id === 'camion' ? 0.011 : 0.008)); cab += limitar(a, -8, 4) * 0.006; tau = 0.22; }
  if (menosMovimiento) alabeo *= 0.5;
  alabeo = limitar(alabeo, -0.55, 0.55);
  const k = 1 - Math.exp(-dt / tau);
  q.alabeo += (alabeo - q.alabeo) * k; q.cabeceo += (cab - q.cabeceo) * Math.min(1, k * 1.4);
  return q;
}
