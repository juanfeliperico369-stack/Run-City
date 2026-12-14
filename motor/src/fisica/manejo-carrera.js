/* Motor City 6 · el manejo de carreras (pedido del autor del 13‑dic, N4: «adapte en algunos vehículos la forma de manejo y de
   carreras […] como Need For Speed, Fórmula 1, Nascar […] Esto servirá mucho para lo que se convertirá Turno Cero»; la
   investigación, en Run-City/docs/PEDIDO-DEL-AUTOR-13DIC.md § 4.2). Se toman solo las mecánicas: ningún nombre, arte ni música de
   esos juegos llega a lo que ve el jugador, y nada se pinta en el suelo (ni marcas de llanta ni línea de carrera).
   Tres perfiles:
   - calle (arcade): el derrape con el freno de mano y el nitro que se gana con maniobras limpias: derrapar, ir en el rebufo y
     pasar cerca sin tocar;
   - pista: la carga aerodinámica (más agarre con la velocidad), el aire sucio detrás de otro (menos agarre en las curvas), el
     modo adelantamiento (a menos de 1 s del de adelante en el punto de detección y nunca en la primera vuelta: más potencia y
     menos aire en la zona, con 0,5 MJ), las llantas que se gastan y los pits con su límite de 80 km/h;
   - óvalo: el rebufo en fila, el empujón (dos pegados en tándem van más rápido que uno solo) y el rebufo de lado (el que se pone
     al lado le quita aire al de adelante para pasarlo).
   Lógica pura en SI (m, s, rad), sin Three.js. Cada paso devuelve multiplicadores que el juego aplica a su perfil:
   aplicarDinamica() a la dinámica de Run City (juego/src/dinamica.js) y aplicarArcade() a fisica/arcade.js (Turno Cero).
   La velocidad tope sigue a la física: con la potencia p veces y el aire a veces, el tope sube ∛(p/a) (la potencia que se va en
   el aire es ∝ v³). Las cifras son de diseño, del orden de las reales: el rebufo quita del 25 al 40 % del aire detrás de otro
   (en la bici, Kyle midió 29 % a 24 km/h y 33 % a 40 km/h); el modo adelantamiento de 2026 da 0,5 MJ más al que va a menos
   de 1 s. La prueba: tests/manejo-carrera.mjs. */
const KMH = 1 / 3.6, limitar = (v, a, b) => (v < a ? a : v > b ? b : v);

/* un carro de carreras (m): el largo y el ancho con que se mide la estela */
export const LARGO = 4.8, ANCHO = 1.9;
/* las llantas: agarre relativo y lo que se gastan (la media, 1) */
export const COMPUESTOS = Object.freeze({
  blanda: Object.freeze({ agarre: 1.06, gasto: 1.7 }),
  media: Object.freeze({ agarre: 1, gasto: 1 }),
  dura: Object.freeze({ agarre: 0.95, gasto: 0.6 })
});
/* los metros con que la media se gasta toda a carga moderada: corto a propósito, para que en una carrera de 5 a 10 km se note */
export const LLANTA_M = 6000;
/* cada perfil: rebufo (lo más que quita del aire), estela (m detrás de otro donde se siente), carga (agarre extra por v², la
   aerodinámica), aireSucio (lo que se pierde de agarre en la estela) y lo que lleva cada uno */
export const PERFILES = Object.freeze({
  calle: Object.freeze({ rebufo: 0.3, estela: 30, carga: 0, aireSucio: 0, derrape: true, nitro: true, adelantar: false, llantas: false, empujon: false, lado: false }),
  pista: Object.freeze({ rebufo: 0.25, estela: 40, carga: 2.2e-4, aireSucio: 0.45, derrape: false, nitro: false, adelantar: true, llantas: true, empujon: false, lado: false }),
  ovalo: Object.freeze({ rebufo: 0.4, estela: 45, carga: 0.6e-4, aireSucio: 0.2, derrape: false, nitro: false, adelantar: false, llantas: true, empujon: true, lado: true })
});
/* el nitro: cuesta 0,3 de la barra y dura 2,2 s; la barra se llena derrapando (por s), en el rebufo (por s, al máximo) y al
   pasar cerca sin tocar (cada vez) */
export const NITRO = Object.freeze({ costo: 0.3, dura_s: 2.2, potencia: 1.8, derrape_s: 0.16, rebufo_s: 0.1, casi: 0.12 });
export const ADELANTAR = Object.freeze({ brecha_s: 1, energia_J: 5e5, gasto_W: 1.2e5, potencia: 1.15, aire: 0.88 });
export const PITS = Object.freeze({ limite: 80 * KMH, cambio_s: 2.4 });

/** El estado del manejo de un vehículo. ayudas: el control de tracción y el modo adelantamiento solo en la zona (se apagan). */
export function crearManejo(perfil = 'calle', { ayudas = true, compuesto = 'media' } = {}) {
  const P = PERFILES[perfil];
  if (!P) throw new RangeError('Perfil de manejo desconocido: ' + perfil);
  if (!COMPUESTOS[compuesto]) throw new RangeError('Compuesto de llanta desconocido: ' + compuesto);
  return { perfil, P, ayudas: !!ayudas, compuesto, nitro: P.nitro ? NITRO.costo : 0, nitroT: 0, derrape: 0, deriva: 0, derrapando: false,
    desgaste: 0, enBox: 0, golpe: 0, puntos: 0, adelantar: { listo: false, activo: false, energia: 0 } };
}

/** Lo que el aire de los demás le hace a yo { x, z, rumbo, v } (rumbo 0 hacia +z; x += sen·d, z += cos·d):
 *  atras: lo que quita del aire la estela del de adelante (0..rebufo), lider: su índice en otros;
 *  cola: lo que gana el de adelante cuando alguien va pegado detrás (en el óvalo);
 *  lado: + si alguien a tu lado y un poco atrás te quita aire, − si tú se lo quitas al de adelante (en el óvalo);
 *  tandem: { i, dv } si vas tocando la cola del de adelante (en el óvalo; dv = tu velocidad − la suya). */
export function rebufo(yo, otros, perfil = 'calle') {
  const P = PERFILES[perfil] || PERFILES.calle, fx = Math.sin(yo.rumbo), fz = Math.cos(yo.rumbo);
  let atras = 0, lider = -1, cola = 0, lado = 0, tandem = null;
  for (let i = 0; i < otros.length; i++) {
    const o = otros[i];
    if (o === yo || !(o.v > 8) || Math.cos(o.rumbo - yo.rumbo) < 0.9) continue;   // quieto o en otra dirección: no hay estela
    const dx = o.x - yo.x, dz = o.z - yo.z, al = dx * fx + dz * fz, la = Math.abs(dx * fz - dz * fx);
    if (al > LARGO * 0.8 && al < P.estela && la < ANCHO * 0.75) {
      const k = limitar(1 - (al - LARGO) / (P.estela - LARGO), 0, 1) * (1 - (la / (ANCHO * 0.75)) ** 2);
      if (P.rebufo * k > atras) { atras = P.rebufo * k; lider = i; }
      if (P.empujon && al < LARGO * 1.15 && la < ANCHO * 0.4) tandem = { i, dv: yo.v - o.v };
    }
    if (P.empujon && al < -LARGO * 0.8 && al > -LARGO * 1.15 && la < ANCHO * 0.4) cola = 0.1;
    if (P.lado && la > ANCHO * 0.8 && la < ANCHO * 1.8 && Math.abs(al) < LARGO * 0.9) lado += al > 0 ? -0.06 : 0.12;
  }
  return { atras, lider, cola, lado: limitar(lado, -0.06, 0.12), tandem };
}

/** Sacude al que recibió un golpe: 0,6 s con menos agarre. */
export function sacudir(m, s = 0.6) { m.golpe = Math.max(m.golpe, s); return m; }

/** Un paso del manejo. s: { v (m/s), w (rad/s, + a la derecha), lat (m/s², opcional), agarreMax (m/s², el del vehículo) };
 *  c: { giro −1..1, frenoMano, nitro (pulso), adelantar (pulso), compuesto (el que se pide en el box) };
 *  e: { rebufo (de rebufo()), casi (pasó cerca sin tocar), deteccion (cruza el punto), brecha_s (al de adelante), vuelta,
 *       zona (de adelantamiento), pits (en el carril), box (en su puesto) }.
 *  Devuelve los multiplicadores { potencia, vmax, aire, agarre, radio, alfa, giro }, pierde (m/s² de más en el derrape),
 *  limite (m/s; Infinity fuera de los pits) y eventos: 'golpe', 'casi', 'nitro', 'adelantar-listo', 'adelantar-fin', 'llantas'. */
export function pasoManejo(m, s, c = {}, dt = 1 / 60, e = {}) {
  if (!(dt >= 0) || !Number.isFinite(dt)) throw new RangeError('dt inválido');
  const P = m.P, v = Math.max(0, s.v || 0), lat = Math.abs(Number.isFinite(s.lat) ? s.lat : v * (s.w || 0)), eventos = [];
  let potencia = 1, aire = 1, agarre = 1, radio = 1, alfa = 1, pierde = 0, limite = Infinity;
  /* 1. el aire de los demás: la estela, el tándem, la cola y el lado */
  const rb = e.rebufo || { atras: 0, cola: 0, lado: 0, tandem: null };
  let menos = rb.atras || 0;
  if (rb.tandem) {
    if (rb.tandem.dv > 2.5) eventos.push('golpe');   // llegó muy rápido: es un golpe, no un empujón (el juego sacude al otro)
    else menos = Math.max(menos, 0.45);              // en tándem, el de atrás casi no siente el aire
  }
  aire *= (1 - limitar(menos + (rb.cola || 0), 0, 0.6)) * (1 + (rb.lado || 0));
  if (P.aireSucio && rb.atras > 0) agarre *= 1 - P.aireSucio * rb.atras;
  /* 2. la carga aerodinámica: más agarre con la velocidad, hasta 2,5 veces */
  if (P.carga) agarre *= Math.min(2.5, 1 + P.carga * v * v);
  /* 3. el derrape con el freno de mano: gira más cerrado sin frenar en seco, pierde un poco y llena el nitro */
  if (P.derrape) {
    const quiere = !!c.frenoMano && v > 9 && Math.abs(c.giro || 0) > 0.3, d0 = m.derrape;
    m.derrapando = quiere;
    m.derrape += ((quiere ? 1 : 0) - d0) * Math.min(1, dt * (quiere ? 6 : 3));
    const d = m.derrape;
    if (d > 0.01) { agarre *= 1 + 0.75 * d; radio *= 1 - 0.35 * d; alfa *= 1 + 0.8 * d; pierde += 1.2 * d; }
    m.deriva += ((quiere ? Math.sign(s.w || c.giro || 0) * 0.42 : 0) - m.deriva) * Math.min(1, dt * 7);   // la cola hacia afuera, para el dibujo
    if (quiere) m.puntos += 10 * dt * v / 20;
  }
  /* 4. pasar cerca sin tocar: puntos y nitro */
  if (e.casi) { eventos.push('casi'); m.puntos += 50; }
  /* 5. el nitro */
  if (P.nitro) {
    if (m.nitroT > 0) m.nitroT = Math.max(0, m.nitroT - dt);
    else m.nitro = Math.min(1, m.nitro + dt * ((m.derrapando ? NITRO.derrape_s : 0) + NITRO.rebufo_s * (rb.atras || 0) / P.rebufo) + (e.casi ? NITRO.casi : 0));
    if (c.nitro && !m.nitroT && m.nitro >= NITRO.costo) { m.nitro -= NITRO.costo; m.nitroT = NITRO.dura_s; eventos.push('nitro'); }
    if (m.nitroT > 0) potencia *= NITRO.potencia;
  }
  /* 6. el modo adelantamiento: se gana en el punto de detección y se usa en la zona (con las ayudas, solo) */
  if (P.adelantar) {
    const A = m.adelantar;
    if (e.deteccion) {
      A.listo = (e.vuelta || 1) > 1 && Number.isFinite(e.brecha_s) && e.brecha_s < ADELANTAR.brecha_s;
      A.energia = A.listo ? ADELANTAR.energia_J : 0;
      if (A.listo) eventos.push('adelantar-listo');
    }
    A.activo = A.listo && A.energia > 0 && !!e.zona && (!!c.adelantar || m.ayudas || A.activo);
    if (A.activo) {
      A.energia = Math.max(0, A.energia - ADELANTAR.gasto_W * dt); potencia *= ADELANTAR.potencia; aire *= ADELANTAR.aire;
      if (!A.energia) { A.listo = false; A.activo = false; eventos.push('adelantar-fin'); }
    }
  }
  /* 7. las llantas se gastan con la distancia y más en las curvas; en el box se cambian */
  if (P.llantas) {
    const C = COMPUESTOS[m.compuesto], carga = lat / Math.max(1, s.agarreMax || 9.81);
    m.desgaste = Math.min(1, m.desgaste + C.gasto * v * dt * (0.4 + 0.6 * carga * carga) / LLANTA_M);
    agarre *= C.agarre * (1 - 0.22 * Math.pow(m.desgaste, 1.6));
  }
  if (e.pits) {
    limite = PITS.limite;
    if (e.box && v < 0.5) {
      m.enBox += dt;
      if (m.enBox >= PITS.cambio_s) { m.desgaste = 0; if (COMPUESTOS[c.compuesto]) m.compuesto = c.compuesto; m.enBox = 0; eventos.push('llantas'); }
    } else m.enBox = 0;
  }
  /* 8. el golpe recibido y el control de tracción (las ayudas): cerca del límite del agarre, menos potencia */
  if (m.golpe > 0) { m.golpe = Math.max(0, m.golpe - dt); agarre *= 0.7; }
  if (m.ayudas && s.agarreMax > 0) { const u = lat / (s.agarreMax * agarre); if (u > 0.85) potencia *= 1 - 0.3 * limitar((u - 0.85) / 0.15, 0, 1); }
  return { potencia, vmax: Math.cbrt(potencia / aire), aire, agarre, radio, alfa, giro: 1 + 0.75 * m.derrape, pierde, limite, eventos };
}

/** Aplica los multiplicadores a un perfil de la dinámica de Run City ({ vmax, acel, aire, agarre, radio, alfa, roce }, en SI). */
export function aplicarDinamica(P, x) {
  return { ...P, vmax: Math.min(P.vmax * x.vmax, x.limite), acel: P.acel * x.potencia, aire: P.aire * x.aire, agarre: P.agarre * x.agarre,
    radio: P.radio * x.radio, alfa: P.alfa * x.alfa, roce: P.roce + x.pierde };
}
/** Aplica los multiplicadores a un perfil de fisica/arcade.js ({ velocidadMax, manejo }). */
export function aplicarArcade(Q, x) {
  return { ...Q, velocidadMax: Math.min(Q.velocidadMax * x.vmax, x.limite), manejo: (Q.manejo ?? 1) * x.giro };
}
