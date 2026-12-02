/* Run City · la avioneta (ruta 4 del reparto: «volar con un vehículo de aire: el jetpack ya existe; faltan la avioneta y el
   parapente»; la hizo el Claude central el 2‑dic). No es uno de los 17 vehículos del catálogo: se toma en la pista de un aeropuerto
   del valle (el Olaya Herrera o el de Rionegro; Orbe no tiene pista) con «✈ Avioneta», como la lancha en el agua.
   - Se maneja como el jetpack: la palanca da el rumbo (relativo a la cámara) y sostener ⤒ sube mientras haya combustible
     (jugador.sosteniendo y avioneta.combustible: 60 s, que se recarga planeando); al soltar, baja planeando a 2,6 m/s.
   - En la pista acelera hasta 34 m/s (122 km/h) mientras se empuje la palanca o se sostenga ⤒, y despega pasando los 24 m/s
     si se sostiene ⤒. En el aire va a 34 m/s, o a 44 corriendo, y sube hasta 350 m sobre el suelo.
   - Aterriza sola donde toque un suelo casi plano (menos del 15 % de pendiente) bajando a menos de 9 m/s, también en una azotea;
     si toca mal, o se mete contra un edificio, el repartidor salta en parapente y la avioneta se esfuma en humo (es arcade).
   - Al borde del mundo da la vuelta sola. Sobre un sector que no ha cargado no baja: espera a ver el suelo.
   - 🚶 en tierra y despacio la deja; en el aire, el repartidor salta en parapente.
   pasoAvioneta es lógica pura (la prueba sin navegador: juego/pruebas/avioneta.mjs); crearAvioneta arma el modelo.
   Coordenadas del sector (x al este, z al norte); en la escena el norte es −z. El frente del modelo mira hacia −z, como el repartidor. */
import { THREE } from './motor.js';

export const CRUCERO = 34, RAPIDO = 44, DESPEGUE = 24, SUBE = 7, PLANEO = 2.6, TECHO = 350, COMBUSTIBLE = 60, RADIO_AV = 2.4;
const angDif = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

export function nuevaAvioneta() { return { combustible: COMBUSTIBLE, alabeo: 0, cabeceo: 0, helice: 0, enAire: false, despegues: 0, aterrizajes: 0, alto: 0 }; }

/* un paso fijo. A: la avioneta; e: el estado del jugador (x, z, y, vy, rumbo, velocidad, enSuelo); control: la palanca (mx, my,
   correr); yaw: el giro de la cámara; sostener: si se sostiene ⤒; M: el mundo (superficie, resolver, enIsla, agua, cargado).
   Devuelve lo que pasó: null, 'despego', 'aterrizo', 'choco' o 'agua' */
export function pasoAvioneta(A, e, control, yaw, dt, M, sostener) {
  const cargado = M.cargado ? M.cargado(e.x, e.z) : true;
  const suelo = M.superficie(e.x, e.z, e.y + 1).h;
  /* el rumbo: hacia donde apunta la palanca (relativo a la cámara); al borde del mundo, de vuelta hacia adentro */
  const mag = Math.min(1, Math.hypot(control.mx || 0, control.my || 0));
  let deseado = e.rumbo;
  if (mag > 0.12) { const dx = -Math.sin(yaw) * control.my + Math.cos(yaw) * control.mx, dz = Math.cos(yaw) * control.my + Math.sin(yaw) * control.mx; deseado = Math.atan2(dx, dz); }
  const adelante = [e.x + Math.sin(e.rumbo) * 120, e.z + Math.cos(e.rumbo) * 120];
  if (M.enIsla && !e.enSuelo && !M.enIsla(adelante[0], adelante[1])) { deseado = e.rumbo + Math.PI * 0.75; A.borde = true; } else A.borde = false;
  const tasa = e.enSuelo ? 0.55 : 0.8, giro = limitar(angDif(e.rumbo, deseado) * 2, -tasa, tasa);
  if (!e.enSuelo || e.velocidad > 1) e.rumbo += giro * dt;
  A.alabeo += (limitar(-giro * 0.9, -0.7, 0.7) * (e.enSuelo ? 0 : 1) - A.alabeo) * Math.min(1, dt * 4);
  /* la velocidad: en tierra acelera mientras se empuje o se sostenga ⤒, y frena si no; en el aire, a crucero */
  const vObj = e.enSuelo ? (mag > 0.12 || sostener ? CRUCERO : 0) : (control.correr ? RAPIDO : CRUCERO);
  e.velocidad += limitar(vObj - e.velocidad, -(e.enSuelo ? 8 : 5) * dt, 6 * dt);
  /* lo vertical: sostener sube (con combustible y ya rápida), soltar planea; sobre un sector sin cargar, no baja */
  let vyObj = e.enSuelo ? 0 : -PLANEO;
  if (sostener && A.combustible > 0 && e.velocidad > DESPEGUE && e.y < suelo + TECHO) { vyObj = SUBE * Math.min(1, (suelo + TECHO - e.y) / 12); A.combustible = Math.max(0, A.combustible - dt); }   /* frena la subida en los últimos 12 m */
  else A.combustible = Math.min(COMBUSTIBLE, A.combustible + dt * (e.enSuelo ? 4 : 0.5));
  if (!cargado && vyObj < 0) vyObj = 0;
  let evento = null;
  if (e.enSuelo && vyObj > 0) { e.enSuelo = false; A.enAire = true; A.despegues++; evento = 'despego'; }
  e.vy += limitar(vyObj - e.vy, -12 * dt, 12 * dt);
  A.cabeceo += (Math.atan2(e.vy, Math.max(8, e.velocidad)) - A.cabeceo) * Math.min(1, dt * 5);
  A.helice += dt * (20 + e.velocidad * 1.5);
  /* moverse; los edificios: si la avioneta se mete contra una pared (más baja que su techo), se estrella */
  let nx = e.x + Math.sin(e.rumbo) * e.velocidad * dt, nz = e.z + Math.cos(e.rumbo) * e.velocidad * dt, ny = e.y + e.vy * dt;
  if (e.enSuelo && M.agua(nx, nz) && !M.superficie(nx, nz, ny).puente) { nx = e.x; nz = e.z; e.velocidad = 0; }
  const h = M.superficie(nx, nz, ny + 1).h;
  /* la pared: con la altura ya sobre lo que pisa (al posarse en una azotea, el paso puede quedar unos centímetros por debajo) */
  const [rx, rz] = M.resolver(nx, nz, RADIO_AV, Math.max(ny, h));
  if (Math.hypot(rx - nx, rz - nz) > 0.05) return 'choco';
  if (ny <= h) {
    if (!e.enSuelo) {
      if (M.agua(nx, nz) && !M.superficie(nx, nz, ny).puente) { e.x = nx; e.z = nz; e.y = h; return 'agua'; }
      /* la pendiente, 3 m adelante y atrás; un escalón de más de 1,5 m (el borde de una azotea) no es pendiente */
      const d = 3; let pend = 0;
      for (const s of [1, -1]) { const dh = Math.abs(M.superficie(nx + s * Math.sin(e.rumbo) * d, nz + s * Math.cos(e.rumbo) * d, ny + 1).h - h); if (dh < 1.5) pend = Math.max(pend, dh / d); }
      if (e.vy < -9 || pend > 0.15) return 'choco';
      e.enSuelo = true; A.enAire = false; A.aterrizajes++; evento = 'aterrizo';
    }
    ny = h; e.vy = 0;
  } else if (e.enSuelo && ny > h + 0.5) { e.enSuelo = false; A.enAire = true; }   /* rodó por el borde de algo: ya va en el aire */
  e.x = nx; e.z = nz; e.y = e.enSuelo ? h : ny; A.alto = e.y - h;
  return evento;
}

/* el modelo: fuselaje blanco con su franja, la cabina oscura, el ala alta con sus montantes, la cola, la hélice y el tren de
   aterrizaje fijo (8,3 m de largo y 11 m de envergadura, como una de escuela); el origen, en el suelo bajo las ruedas */
export function crearAvioneta(escena) {
  const g = new THREE.Group(); g.name = 'avioneta';
  const mat = c => new THREE.MeshLambertMaterial({ color: c });
  const blanco = mat('#f3f1ea'), franja = mat('#0e7a8c'), vidrio = mat('#22313c'), gris = mat('#4a5058'), negro = mat('#1c1f23'), rojo = mat('#d9483b');
  const caja = (w, h, l, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  caja(1.15, 1.25, 4.6, blanco, 0, 1.25, -0.6);            // la cabina y el motor
  caja(0.75, 0.8, 3.4, blanco, 0, 1.35, 3.2);              // el cono de cola
  caja(1.17, 0.18, 7.6, franja, 0, 1.05, 0.6);             // la franja
  caja(1.18, 0.55, 1.5, vidrio, 0, 1.62, -0.9);            // las ventanas
  caja(11, 0.14, 1.5, blanco, 0, 1.95, -0.5);              // el ala alta
  caja(0.4, 0.15, 1.52, rojo, 5.3, 1.95, -0.5); caja(0.4, 0.15, 1.52, rojo, -5.3, 1.95, -0.5);   // las puntas
  for (const s of [-1, 1]) { const m = caja(0.07, 1.25, 0.07, gris, s * 1.5, 1.35, -0.4); m.rotation.z = s * 0.62; }   // los montantes
  caja(3.4, 0.1, 1.0, blanco, 0, 1.55, 4.5);               // el estabilizador
  caja(0.1, 1.3, 1.1, franja, 0, 2.2, 4.6);                // la deriva
  caja(0.5, 0.5, 0.45, gris, 0, 1.2, -3.05);               // la nariz
  const helice = new THREE.Group(); helice.position.set(0, 1.2, -3.32); g.add(helice);
  for (const r of [0, Math.PI / 2]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.04), negro); p.rotation.z = r; helice.add(p); }
  const rueda = (x, z) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 10), negro); r.rotation.z = Math.PI / 2; r.position.set(x, 0.28, z); g.add(r); caja(0.06, 0.62, 0.06, gris, x * 0.85, 0.62, z); };
  rueda(-1.05, 0.2); rueda(1.05, 0.2); rueda(0, -2.4);
  g.userData.helice = helice; g.visible = false; escena.add(g);
  return g;
}
