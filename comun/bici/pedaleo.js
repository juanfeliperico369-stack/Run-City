/* Run City · la bici de mundo abierto (N2 del pedido del autor del 13‑dic, § 4.1 de docs/PEDIDO-DEL-AUTOR-13DIC.md). Es común a
   EnCicla 3D (BicicletasUno, src/3d/bici3d.js, encima de la lógica del original) y a Run City (juego/src/dinamica.js, en el B7).
   Lógica pura, sin Three.js ni la página, en unidades SI. La prueba sin navegador: juego/pruebas/bici-pedaleo.mjs.
   Lo que se toma de los juegos de bici, solo sus mecánicas (ningún nombre, arte ni sonido de ellos):
   - sostenido se pedalea y tocado seguido se pedalea más rápido;
   - el salto de conejo, más alto mientras más se sostiene y con más habilidad; si cae mal, la habilidad decide si te tumba;
   - el caballito con su equilibrio, el derrape de la rueda de atrás y el rebufo detrás de otro ciclista;
   - la habilidad que sube rodando y saltando: con más, la arrancada rinde más y dura más, el salto sube más y te caes menos.
   La física de verdad (la skill motor-city-ciencia):
   - la potencia es la suma del aire, la rodadura y la pendiente: P = ½·ρ·CdA·v³ + Crr·m·g·v·cos θ + m·g·v·sen θ;
   - el aire: la atmósfera estándar (ISA) da 1,225 kg/m³ a nivel del mar y 1,059 kg/m³ en Medellín, a 1 495 m. El arrastre es
     proporcional a la densidad: a la misma velocidad, el aire frena un 13,6 % menos que en la costa;
   - sentado derecho en una bici pública: CdA ≈ 0,45 m² (una estimación desde los 0,35 a 0,40 m² de la bici de ruta derecha),
     Crr ≈ 0,008 y 95 kg con la bici. Así, 120 W (un paseo) dan 24 km/h: la misma cifra que EnCicla le da a su bici a fondo
     (99h-valle-vivo.js, Radares.REAL). La arrancada a toques llega a 400 W sin práctica y a 600 W con toda la habilidad: 40 y
     46 km/h, 1,65 y 1,93 veces el paseo (lo que una persona sana da por unos segundos);
   - el rebufo detrás de un ciclista ahorra parte de la potencia del aire. Kyle midió un 29 % a 24 km/h y un 33 % a 40 km/h, y a la
     distancia justa se llega a un 38 %;
   - el salto: v₀ hacia arriba y la gravedad. El alto es v₀²/2g: de 25 cm (un toque, sin práctica) a 66 cm (cargado, con toda la
     habilidad), en el aire de 0,45 a 0,73 s.
   Lo que se simplifica para el juego, y se dice:
   - la reserva para arrancar (la W′ de los fisiólogos) es el «aliento»: a toda arrancada dura unos 6 s (9 s con toda la
     habilidad) y se llena de nuevo en unos 8 s rodando sin arrancar. El sin fin es arcade y no lo lleva (arcade: true);
   - el rebufo es pleno con la rueda a 0,5 m del de adelante y se apaga del todo a 4 m;
   - el caballito es un péndulo con un resorte: el pedaleo sostenido y cada toque levantan la rueda, la gravedad la baja y quien
     va encima corrige solo hacia unos 32°, más firme con más habilidad. Sin práctica: suelta, la rueda baja sola en 1,3 s;
     pedaleando sostenido se queda en unos 20°; con 2 o 3 toques por segundo encima, entre 33° y 41°; con 4, rozando el tope;
     con 5 o más se pasa del tope (60° sin práctica, 74° con toda) y se va para atrás. Con toda la práctica aguanta los 5;
   - la caída es suave, para todo público: el ciclista se va de lado, se queda un momento, se sacude y vuelve a montar, en 1,5 s.
     Sin sangre ni daño. Se apaga con caidas: false.
   Cómo se usa: una Bici por jugador. Cada cuadro, el juego le pasa lo que hace quien juega (toque(), pedalear(), frenar(), saltar())
   y llama paso(dt, { v, giro, golpe, hueco, hab, arcade }), que devuelve los eventos del paso. El juego aplica:
   - rinde: la velocidad punta sobre la de paseo (1 al pasear; con la arrancada y el rebufo, más);
   - giro: lo que rinde el manubrio (en el aire, en el caballito y derrapando cambia);
   - freno, sigue (si con la palanca suelta la bici sigue derecho: pedalea sostenido, viene de toques, va en el caballito o en el
     aire) y ruedaLibre (si suena el piñón libre);
   - pose: { y, cabeceo, ladeo, derrape, agachado, caido } para el dibujo. */
export const G = 9.81;
const limitar = (v, a, b) => (v < a ? a : v > b ? b : v);
const suave = (a, b, x) => { const t = limitar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const entre = (par, f) => par[0] + (par[1] - par[0]) * f;

/* ---------- el aire y la potencia ---------- */
export const ALTURA_MEDELLIN = 1495;
/* la densidad del aire en la atmósfera estándar (ISA, la troposfera), a h metros sobre el nivel del mar, en kg/m³ */
export const densidadAire = (h = 0) => 1.225 * Math.pow(1 - 2.25577e-5 * h, 4.2559);
export const AIRE_MEDELLIN = densidadAire(ALTURA_MEDELLIN);
/* una bici pública con quien la monta, sentado derecho */
export const BICI_PUBLICA = Object.freeze({ cda: 0.45, crr: 0.008, masa: 95 });
/* la potencia (W) para ir a v (m/s) en una pendiente pend (tan θ); ahorro: lo que el rebufo le quita al aire (0..1) */
export function potenciaPara(v, b = BICI_PUBLICA, { rho = AIRE_MEDELLIN, pend = 0, ahorro = 0 } = {}) {
  const k = 1 / Math.sqrt(1 + pend * pend);
  return 0.5 * rho * b.cda * (1 - ahorro) * v * v * v + b.crr * b.masa * G * k * v + b.masa * G * pend * k * v;
}
/* la velocidad (m/s) que da la potencia W. La potencia crece con la velocidad pasado su mínimo, y en 0 vale 0: hay una sola raíz
   positiva, y se busca partiendo en dos el tramo de 0 a 60 m/s */
export function velocidadCon(W, b = BICI_PUBLICA, op = {}) {
  if (!(W > 0)) return 0;
  let lo = 0, hi = 60;
  for (let i = 0; i < 48; i++) { const m = (lo + hi) / 2; if (potenciaPara(m, b, op) < W) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
/* lo que el rebufo le quita a la potencia del aire, a v (m/s), con la rueda a hueco metros de la del de adelante: entre el 25 y el
   38 % según la velocidad (29 % a 24 km/h y 33 % a 40 km/h), pleno a 0,5 m y nada desde 4 m */
export function ahorroRebufo(v, hueco = 0.5) {
  if (!(hueco < 4)) return 0;
  return limitar(0.29 + (v * 3.6 - 24) * 0.0025, 0.25, 0.38) * (1 - suave(0.5, 4, hueco));
}

/* ---------- las cifras del juego ---------- */
export const PEDALEO = Object.freeze({
  crucero: 120,           // W: sostenido, el paseo (24 km/h en Medellín)
  arrancada: [400, 600],  // W: el tope a toques, sin práctica y con toda la habilidad (§ 4.1 del pedido: de 400 a 600 W)
  toque: 0.28,            // lo que suma cada toque a la cadencia (0..1): de 3 a 4 toques por segundo dan el tope
  tau: 1.0,               // s: sin toques, la cadencia cae a un 37 % en este tiempo
  aliento: [6, 9],        // s: lo que dura una arrancada a tope, sin práctica y con toda la habilidad
  recupera: 8,            // s: lo que tarda en llenarse el aliento rodando sin arrancar
  carga: 0.4,             // s: lo que se sostiene «Saltar» para el salto más alto
  sostener: 0.55,         // s: sostenido más que esto, rodando, se levanta la rueda de adelante (el caballito) en vez de saltar
  despegue: [2.2, 1.4],   // m/s: v₀ = 2,2 + 1,4·carga·(0,6 + 0,4·habilidad)
  caballito: Object.freeze({
    punto: 0.55, gravedad: 2.4, resorte: [3.5, 5], amorti: 1.6,  // rad, rad/s², rad/s² por rad (sin práctica y con toda), 1/s
    sostenido: 1.4, toque: 0.35,                                 // lo que levanta pedalear sostenido (rad/s²) y cada toque (rad/s)
    tope: [1.05, 1.3], arranque: [0.15, 1.0]                     // rad: el tope; al levantarla: el ángulo (rad) y su giro (rad/s)
  }),
  caida: 1.5              // s: de irse de lado a volver a montar
});

/* ---------- la bici ---------- */
export class Bici {
  constructor({ bici = BICI_PUBLICA, rho = AIRE_MEDELLIN, caidas = true, aliento = true } = {}) {
    this.b = bici; this.rho = rho; this.caidas = caidas; this.conAliento = aliento;
    this.vCrucero = velocidadCon(PEDALEO.crucero, bici, { rho });   // m/s: la de paseo (≈ 6,68 m/s, 24 km/h, en Medellín)
    this.reiniciar();
  }
  reiniciar() {
    this.t = 0; this.cadencia = 0; this.aliento = 1; this.sostenido = false; this.frenando = false; this.hab = 0;
    this.rinde = 1; this.ahorro = 0; this.potencia = PEDALEO.crucero;
    this.boton = { saltar: false, desde: 0, usado: false };
    this.carga = 0; this.y = 0; this.vy = 0; this.alto = 0;
    this.cab = { arriba: false, ang: 0, w: 0, t: 0 };
    this.derrape = 0; this._derrapando = false; this.caida = 0; this.lado = 1; this._sinAliento = false;
    this.eventos = [];
    return this;
  }
  get enAire() { return this.y > 0 || this.vy > 0; }
  get cayendo() { return this.caida > 0; }

  /* ---------- lo que hace quien juega ---------- */
  /* un toque de pedal: sube la cadencia y, en el caballito, levanta la rueda */
  toque() {
    if (this.caida > 0) return false;
    this.cadencia = Math.min(1, this.cadencia + PEDALEO.toque);
    if (this.cab.arriba) this.cab.w += PEDALEO.caballito.toque;
    this.eventos.push({ k: 'toque' });
    return true;
  }
  pedalear(on) { this.sostenido = !!on; }
  frenar(on) { this.frenando = !!on; }
  /* «Saltar»: al oprimir empieza la carga (en el caballito, salta desde él); al soltar, salta con lo que cargó. Si rodando se sostuvo
     más de 0,55 s, se levantó la rueda de adelante y al soltar no salta */
  saltar(on) {
    if (on) {
      if (this.boton.saltar || this.enAire || this.caida > 0) return;
      this.boton = { saltar: true, desde: this.t, usado: false };
      if (this.cab.arriba) { this.boton.usado = true; this._bajarCaballito('salto', this.eventos); this._despegar(0.5, this.eventos); }
      return;
    }
    if (!this.boton.saltar) return;
    const h = this.t - this.boton.desde, usado = this.boton.usado; this.boton.saltar = false; this.carga = 0;
    if (!usado && !this.enAire && !this.cab.arriba && this.caida <= 0) this._despegar(limitar(h / PEDALEO.carga, 0, 1), this.eventos);
  }
  /* para el choque que el juego ya maneja a su modo (un carro, por ejemplo): la misma caída suave */
  caer(por = 'choque') { if (this.caida > 0 || !this.caidas) return false; this._caer(this.eventos, por); return true; }

  /* ---------- lo que resulta ---------- */
  get giro() { return this.caida > 0 ? 0 : this.enAire ? 0.25 : this.cab.arriba ? 0.6 : this._derrapando ? 1.6 : 1; }
  get freno() { return this.frenando && !this.enAire && this.caida <= 0; }
  get sigue() { return this.caida <= 0 && (this.sostenido || this.cadencia > 0.12 || this.cab.arriba || this.enAire); }
  get ruedaLibre() { return this.caida <= 0 && !this.enAire && !this.sostenido && this.cadencia < 0.05; }
  get pose() {
    const k = this.caida > 0 ? 1 - this.caida / PEDALEO.caida : 0;
    const ladeo = this.caida > 0 ? this.lado * 1.35 * (k < 0.2 ? suave(0, 0.2, k) : k < 0.55 ? 1 : 1 - suave(0.55, 1, k)) : 0;
    const cabeceo = this.cab.arriba ? this.cab.ang : this.enAire ? limitar(this.vy * 0.05, -0.1, 0.18) : 0;
    return { y: this.y, cabeceo, ladeo, derrape: this.derrape, agachado: Math.max(this.carga, 0.45 * this.cadencia), caido: this.caida > 0 };
  }
  estado() {
    return { cadencia: +this.cadencia.toFixed(3), aliento: +this.aliento.toFixed(3), rinde: +this.rinde.toFixed(3), potencia: Math.round(this.potencia), ahorro: +this.ahorro.toFixed(3), hab: +this.hab.toFixed(2), y: +this.y.toFixed(3), alto: +this.alto.toFixed(3), caballito: this.cab.arriba ? +this.cab.ang.toFixed(3) : 0, derrape: +this.derrape.toFixed(3), caida: +this.caida.toFixed(2) };
  }

  /* ---------- el paso ----------
     e: { v (m/s: la de verdad o su equivalente; la de paseo es this.vCrucero), giro (rad: lo que pide la palanca contra el rumbo,
     + a la derecha), golpe (0..1: un choque nuevo en este paso, y qué tan de frente), hueco (m hasta la rueda del de adelante, o
     nada), hab (0..1: la habilidad), arcade (sin aliento) }. Devuelve los eventos desde el paso anterior:
     toque, salto { alto }, aterriza { v }, limpio { alto }, caballito, baja { por, t }, caballito-seg { t }, derrape, caida { por },
     arriba y sin-aliento */
  paso(dt, e = {}) {
    const P = PEDALEO, v = Math.max(0, e.v || 0), vc = this.vCrucero, ev = this.eventos; this.eventos = [];
    const hab = this.hab = limitar(Number.isFinite(e.hab) ? e.hab : this.hab, 0, 1);
    this.t += dt;
    /* la caída: nada responde hasta volver a montar */
    if (this.caida > 0) {
      this.caida = Math.max(0, this.caida - dt); this.cadencia = 0; this.carga = 0; this.boton.saltar = false; this.rinde = 1; this.potencia = 0;
      this.derrape *= Math.exp(-dt / 0.12); this._derrapando = false;
      if (this.caida === 0) ev.push({ k: 'arriba' });
      return ev;
    }
    /* la cadencia baja sola sin toques */
    this.cadencia *= Math.exp(-dt / P.tau);
    /* la carga del salto; rodando, sostenida más de 0,55 s levanta la rueda de adelante */
    if (this.boton.saltar && !this.enAire && !this.cab.arriba && !this.boton.usado) {
      const h = this.t - this.boton.desde; this.carga = limitar(h / P.carga, 0, 1);
      if (h >= P.sostener && v >= 0.25 * vc) {
        this.boton.usado = true; this.carga = 0;
        this.cab = { arriba: true, ang: P.caballito.arranque[0], w: P.caballito.arranque[1], t: 0 };
        ev.push({ k: 'caballito' });
      }
    } else if (!this.boton.saltar) this.carga = 0;
    /* la potencia: la de paseo y, a toques, hacia la arrancada mientras haya aliento. En el aire no se empuja */
    const tope = entre(P.arrancada, hab), libre = !!e.arcade || !this.conAliento;
    const fuelle = libre ? 1 : suave(0, 0.3, this.aliento), c = this.enAire ? 0 : this.cadencia;
    this.potencia = P.crucero + c * (tope - P.crucero) * fuelle;
    if (!libre) {
      const gasto = c / entre(P.aliento, hab), gana = (1 - c) * (1 - c) / P.recupera;   /* lo que se toca gasta, aunque ya no rinda */
      this.aliento = limitar(this.aliento + (gana - gasto) * dt, 0, 1);
      if (this.aliento <= 0.02 && !this._sinAliento) { this._sinAliento = true; ev.push({ k: 'sin-aliento' }); }
      else if (this.aliento > 0.5) this._sinAliento = false;
    }
    /* el rebufo y lo que rinde todo junto, sobre la de paseo */
    this.ahorro = Number.isFinite(e.hueco) ? ahorroRebufo(v, e.hueco) : 0;
    this.rinde = velocidadCon(this.potencia, this.b, { rho: this.rho, ahorro: this.ahorro }) / vc;
    /* el salto en el aire */
    if (this.enAire) {
      const y0 = this.y, vy0 = this.vy;
      this.y += vy0 * dt - 0.5 * G * dt * dt; this.vy -= G * dt;   /* exacto con la gravedad constante, a cualquier cuadro */
      /* la rapidez al tocar el suelo, por la energía: la misma a 30 que a 60 cuadros por segundo */
      if (this.y <= 0) { const vi = Math.sqrt(vy0 * vy0 + 2 * G * Math.max(0, y0)); this.y = 0; this.vy = 0; this._aterrizar(e, hab, vi, ev); }
    }
    /* el caballito */
    if (this.cab.arriba) this._caballito(dt, hab, v, vc, ev);
    /* el derrape: frenando, rápido y con la palanca de lado */
    const g = e.giro || 0, quiere = this.frenando && !this.enAire && v > 0.35 * vc && Math.abs(g) > 0.35;
    const obj = quiere ? Math.sign(g) * Math.min(0.55, Math.abs(g) * 0.6) * Math.min(1, v / vc) : 0;
    this.derrape += (obj - this.derrape) * (1 - Math.exp(-dt / 0.12));
    if (quiere && !this._derrapando) ev.push({ k: 'derrape' });
    this._derrapando = quiere;
    /* un choque fuerte */
    if (e.golpe > 0) this._choque(e.golpe, v, vc, hab, ev);
    return ev;
  }

  /* ---------- por dentro ---------- */
  _despegar(carga, ev) {
    const P = PEDALEO; this.vy = P.despegue[0] + P.despegue[1] * carga * (0.6 + 0.4 * this.hab); this.y = 1e-4;
    this.alto = this.vy * this.vy / (2 * G); ev.push({ k: 'salto', alto: this.alto });
  }
  /* un mal aterrizaje (la palanca muy de lado, frenando o de muy alto) tumba si pasa de lo que aguanta la habilidad */
  _aterrizar(e, hab, vi, ev) {
    const torcido = Math.max(0, (Math.abs(e.giro || 0) - 1.1) / 0.9), riesgo = torcido + (this.frenando ? 0.4 : 0) + Math.max(0, (vi - 3.4) / 2);
    ev.push({ k: 'aterriza', v: vi });
    if (this.caidas && riesgo > 0.45 + 0.5 * hab) return this._caer(ev, 'aterrizaje');
    if (this.alto >= 0.2) ev.push({ k: 'limpio', alto: this.alto });
  }
  _caballito(dt, hab, v, vc, ev) {
    const C = this.cab, K = PEDALEO.caballito; C.t += dt;
    const a = (this.sostenido ? K.sostenido : 0) - K.gravedad * Math.cos(C.ang) - entre(K.resorte, hab) * (C.ang - K.punto) - K.amorti * C.w;
    C.w += a * dt; C.ang += C.w * dt;
    if (this.frenando || v < 0.15 * vc) return this._bajarCaballito('freno', ev);
    if (C.ang <= 0) return this._bajarCaballito('limpio', ev);
    if (C.ang >= entre(K.tope, hab)) { if (this.caidas) { const t = C.t; this._bajarCaballito('tope', ev, t); return this._caer(ev, 'caballito'); } return this._bajarCaballito('tope', ev); }
    if (Math.floor(C.t) > Math.floor(C.t - dt)) ev.push({ k: 'caballito-seg', t: C.t });
  }
  _bajarCaballito(por, ev, t = this.cab.t) { if (!this.cab.arriba) return; ev.push({ k: 'baja', por, t }); this.cab = { arriba: false, ang: 0, w: 0, t: 0 }; }
  /* un choque de frente, rápido, tumba si pasa de lo que aguanta la habilidad (de lado, o despacio, nunca) */
  _choque(imp, v, vc, hab, ev) { const riesgo = limitar((imp - 0.55) / 0.45, 0, 1) * (v / vc); if (this.caidas && riesgo > 0.6 + 0.4 * hab) this._caer(ev, 'choque'); }
  _caer(ev, por) {
    this.caida = PEDALEO.caida; this.lado = this.derrape < -0.02 ? -1 : this.derrape > 0.02 ? 1 : (this.lado === 1 ? -1 : 1);
    this.cab = { arriba: false, ang: 0, w: 0, t: 0 }; this.cadencia = 0; this.carga = 0; this.y = 0; this.vy = 0; this.boton.saltar = false;
    ev.push({ k: 'caida', por });
  }
}
