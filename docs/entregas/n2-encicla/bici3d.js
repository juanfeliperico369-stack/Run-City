/* EnCicla 3D · la bici de mundo abierto (N2, 14‑dic‑2026). El autor, 13‑dic: la bici «como en GTA San Andreas y otros juegos de
   bici», en Run City «y sobre todo en EnCicla» (Run-City/docs/PEDIDO-DEL-AUTOR-13DIC.md, § 4.1). Se toman solo sus mecánicas: los
   nombres, el dibujo y los sonidos son de EnCicla.
   La lógica es la de Run City (comun/bici/pedaleo.js, con su prueba juego/pruebas/bici-pedaleo.mjs): la potencia de verdad en el
   aire de Medellín, la cadencia a toques, el aliento, el salto de conejo, el caballito, el derrape, el rebufo y las caídas suaves.
   Aquí va encima de la lógica del original, solo en la ciudad 3D, en la bici y para quien juega. No toca al bot ni a las pruebas
   con bot (Manejo.humano), al multijugador, a la Carrera 3D ni al Run EnCicla, que tienen las suyas:
   - la velocidad: el original lleva la bici hacia su máxima (stats_().max) con su aceleración. Aquí esa máxima se multiplica por lo
     que rinde la bici: 1 al pasear y, con la arrancada a toques y el rebufo, hasta 1,9. La aceleración crece con ella. El radar y
     el velocímetro (Radares.kmh) miden contra la máxima de siempre, así que la arrancada se ve en los km/h;
   - la palanca sigue mandando el rumbo. Mientras se pedalea (sostenido o a toques), la bici va a todo pedal hacia donde apunta la
     palanca; con la palanca suelta sigue derecho, como con el ⏫ del original;
   - Frenar frena y, rápido y con la palanca de lado, derrapa: la cola se va y la bici gira más. No queda marca en el suelo (el
     pedido del 25‑nov), solo polvo;
   - en el aire no se pedalea ni se frena, y el manubrio gira poco;
   - las caídas (con «Caídas: Sí» en ⏸ → 🎮 Controles, como viene): un golpe fuerte de frente, un mal aterrizaje, pasarse en el
     caballito o un carro rápido (en vez del «¡Cuidado!» de 0,6 s del original). Quien monta se va de lado, se sacude y vuelve a
     montar en 1,5 s, sin daño;
   - la habilidad es la de EnCicla: el Pedaleo (los km, 99h-valle-vivo.js) y la Técnica (la del RPG, 99q, o el Equilibrio). Un
     salto limpio de 35 cm o más y un caballito de 2 s o más cuentan como un truco: suben la Técnica, como el 🛹 Truco del original;
   - los récords del salto (cm) y del caballito (décimas de segundo) van en Save.data.habil.conejo y .caballito: campos nuevos y
     opcionales dentro de habil, con lo que juegaencicla.v1 no cambia.
   Los botones Pedalear, Saltar y Frenar van del lado contrario al del joystick, solo en la ciudad 3D y en la bici. En el teclado:
   tocar otra vez las flechas (o WASD) también pedalea, igual que J; Espacio tocado es el timbre de siempre y sostenido es el salto
   (más tiempo, más alto; rodando, más de medio segundo levanta la rueda: el caballito); B frena. En EnCicla la palanca apunta
   hacia dónde ir (no es un manubrio): «hacia atrás» es dar la vuelta, por eso el caballito sale de Saltar sostenido. */
import { Bici } from '../rc/comun/bici/pedaleo.js';
import { MUNDO_CURVO } from '../rc/juego/src/motor.js';
import { THREE } from './mundo3d.js';
import { Actores, aValle } from './actores.js';

const QUIETO = Object.freeze({ x: 0, y: 0, m: 0 });
const PX = () => (typeof PXM !== 'undefined' ? PXM : 1.6);   // px del mapa de EnCicla por metro (74-sistema.js)
const ESPACIO_TIMBRE = 0.18;   // s: Espacio soltado antes de esto es el timbre; sostenido más, el salto

export function instalarBici({ E3D, M3 }) {
  if (typeof Ride === 'undefined') return;
  const R0 = Ride.prototype, upd0 = R0.update, st0 = R0.stats_, crash0 = R0.crash;
  const bici = new Bici();
  const B = E3D.bici = {
    activa: false, R: null, golpe: null, ultimo: 0, ultTruco: -9, pistas: new Set(), caidas: 0, saltos: 0, caballitos: 0, derrapes: 0,
    bici,
    /* para las pruebas: lo mismo que los botones */
    toque: () => bici.toque(), pedalear: on => bici.pedalear(on), saltar: on => bici.saltar(on), frenar: on => bici.frenar(on),
    estado: () => ({ activa: B.activa, ...bici.estado(), enAire: bici.enAire, cayendo: bici.cayendo, caidas: B.caidas, saltos: B.saltos, caballitos: B.caballitos, derrapes: B.derrapes, conCaidas: caidasOn() }),
    /* lo que el original ve de la bici: su máxima y su aceleración (con lo que rinde y las de siempre), y los km/h del radar */
    medir: () => {
      const R = B.R; if (!R || !R.p) return null; const S = S0(R), W = R.stats_(); let kmh = null;
      try { kmh = typeof Radares !== 'undefined' && typeof Radares.kmh === 'function' ? Radares.kmh(R) : null; } catch (e) { }
      return { v: R.p.v, max: W.max, maxCrudo: S.max, acc: W.acc, accCrudo: S.acc, kmh };
    }
  };
  const caidasOn = () => { const S = Save.data && Save.data.settings; return !(S && S.caidas3d === false); };
  const fis = () => E3D.fisica;
  /* ¿la bici de mundo abierto manda en esta partida? */
  const activa = R => {
    const F = fis(), M = R && R.mode;
    return !!(F && F.activa && F.R === R && R.p && R.p.veh === 'bike' && M && M.ride === R && !M.sub && !(Game.meta && Game.meta.net) && !JE.headless && (typeof Manejo === 'undefined' || Manejo.humano(R)));
  };

  /* ---------- la velocidad: la máxima de siempre por lo que rinde ---------- */
  let crudo = 0;   // > 0: stats_() da la de siempre (el radar, el velocímetro y las cuentas de aquí)
  const S0 = R => { crudo++; try { return R.stats_(); } finally { crudo--; } };
  R0.stats_ = function () {
    const S = st0.apply(this, arguments);
    if (crudo || !B.activa || B.R !== this || this.p.veh !== 'bike') return S;
    const r = bici.rinde, g = bici.giro, aire = bici.enAire;
    return Object.assign({}, S, { max: S.max * r, acc: aire ? 0 : S.acc * (1 + 1.5 * (r - 1)), brk: aire ? 0 : S.brk, coast: aire ? 0 : S.coast, w0: S.w0 * g, w1: S.w1 * g });
  };
  if (typeof Radares !== 'undefined' && typeof Radares.kmh === 'function') {
    const kmh0 = Radares.kmh;
    Radares.kmh = function (R) { crudo++; try { return kmh0.apply(this, arguments); } finally { crudo--; } };
  }

  /* ---------- la habilidad (0 a 1): el Pedaleo y la Técnica de EnCicla ---------- */
  const habilidad = () => {
    try {
      const hp = typeof Habil !== 'undefined' ? (Habil.nivel('pedaleo') - 1) / 4 : 0;
      const ht = JE.rpg && typeof JE.rpg.nivel === 'function' ? (JE.rpg.nivel('tecnica') - 1) / 9 : typeof Habil !== 'undefined' ? (Habil.nivel('equilibrio') - 1) / 4 : 0;
      return Math.max(0, Math.min(1, 0.5 * hp + 0.5 * ht));
    } catch (e) { return 0; }
  };
  /* ---------- el rebufo: la rueda del ciclista que va adelante, por tu carril y para tu lado ---------- */
  const hueco = R => {
    const P = R.p, k = PX(), ca = Math.cos(P.a), sa = Math.sin(P.a); let h = Infinity;
    const mira = (x, y, a) => {
      if (a != null && Math.cos(a - P.a) < 0.82) return;   // a menos de 35° de tu rumbo
      const dx = (x - P.x) / k, dy = (y - P.y) / k, a1 = dx * ca + dy * sa, lat = Math.abs(-dx * sa + dy * ca);
      if (a1 > 0.6 && a1 < 7 && lat < 0.8) h = Math.min(h, Math.max(0.3, a1 - 1.8));   // 1,8 m: de centro a centro, menos una bici
    };
    for (const c of R.cars || []) if (c.kind === 'bici') mira(c.x, c.y, c.ang);
    for (const n of R.npcB || []) mira(n.x, n.y, n.a != null ? n.a : Math.atan2(n.vy || 0, n.vx || 1));
    for (const o of R.opps || []) if (o && o.p) mira(o.p.x, o.p.y, o.p.a);
    return h;
  };

  /* ---------- cada paso del juego ---------- */
  R0.update = function (dt, dir) {
    if (!activa(this)) { if (B.R === this) { B.activa = false; bici.reiniciar(); } return upd0.call(this, dt, dir); }
    if (B.R !== this) { B.R = this; bici.reiniciar(); B.golpe = this.golpe; }
    B.activa = true; B.ultimo = performance.now(); bici.caidas = caidasOn();
    const P = this.p, S = S0(this), vc = bici.vCrucero, d = dir || QUIETO;
    /* el golpe del paso anterior (fisica3d.js deja R.golpe), con la rapidez de antes de golpear */
    let golpe = 0, vg = P.v; const g = this.golpe;
    if (g && g !== B.golpe) { B.golpe = g; if (g.nuevo) { golpe = g.imp || 0; vg = Math.max(P.v, g.v || 0); } }
    const giro = d.m > 0 ? angDiff(P.a, Math.atan2(d.y, d.x)) : 0;
    const ev = bici.paso(dt, { v: Math.max(0, vg) / Math.max(1, S.max) * vc, giro, golpe, hueco: hueco(this), hab: habilidad() });
    for (const e of ev) evento(this, e);
    sonidoRuedaLibre(this, dt, S);
    /* lo que la palanca le pide al original */
    let d2 = d;
    if (bici.cayendo) { P.stun = Math.max(P.stun || 0, bici.caida); d2 = QUIETO; }
    else if (bici.freno) d2 = d.m > 0 ? { x: d.x, y: d.y, m: 0.02 } : { x: Math.cos(P.a), y: Math.sin(P.a), m: 0.02 };
    else if (bici.sigue) d2 = d.m > 0 ? { x: d.x, y: d.y, m: 1 } : { x: Math.cos(P.a), y: Math.sin(P.a), m: 1 };
    return upd0.call(this, dt, d2);
  };

  /* un carro rápido te tumba (con poca práctica, desde más despacio); el «¡Cuidado!» y el sonido son los del original */
  R0.crash = function (c) {
    const P = this.p, s0 = P.stun || 0, v0 = P.v || 0, r = crash0.apply(this, arguments);
    if (B.activa && B.R === this && (P.stun || 0) > s0) {
      const vc = Math.max(1, S0(this).max), hab = habilidad();
      if (v0 / vc > 0.4 + 0.4 * hab && bici.caer('carro')) P.stun = Math.max(P.stun, bici.caida);
    }
    return r;
  };

  /* ---------- lo que pasa: avisos, puntos, récords y sonidos ---------- */
  const pista = (id, txt) => { if (B.pistas.has(id)) return; B.pistas.add(id); try { JE.ui && JE.ui.toast(txt); } catch (e) { } };
  const coma = (x, d = 1) => x.toFixed(d).replace('.', ',');
  function truco(R, tipo, valor) {
    const M = R.mode, yo = typeof Habil !== 'undefined' && Habil.yo(R), t = M.t || 0;
    if (tipo === 'conejo') { B.saltos++; R.float('Salto de conejo · ' + Math.round(valor * 100) + ' cm', '#ffffff'); if (M.free) M.score += 5; }
    else { B.caballitos++; R.float('Caballito · ' + coma(valor) + ' s', '#ffffff'); if (M.free) M.score += Math.round(3 * valor); }
    Snd.sfx('coin');
    if (!yo) return;
    /* la Técnica sube como con el 🛹 Truco (99h-valle-vivo.js), sin pasarse: uno cada 1,5 s */
    if (t - B.ultTruco > 1.5) { B.ultTruco = t; if (JE.rpg && JE.rpg.ganarSkill) JE.rpg.ganarSkill('tecnica', 1); else Habil.subir('equilibrio', H => { H.trucos++; }); }
    const H = Habil.d(), campo = tipo === 'conejo' ? 'conejo' : 'caballito', v = tipo === 'conejo' ? Math.round(valor * 100) : Math.round(valor * 10);
    if (v > (+H[campo] || 0)) {
      const antes = +H[campo] || 0; H[campo] = v; Save.save();
      if (antes) {
        const txt = tipo === 'conejo' ? '🐇 Salto de conejo de ' + v + ' cm · ¡récord!' : '🚲 Caballito de ' + coma(v / 10) + ' s · ¡récord!';
        Snd.sfx('star'); try { JE.ui && JE.ui.toast(txt); } catch (e) { }
        if (typeof Diario !== 'undefined') Diario.anotar(tipo === 'conejo' ? 'Récord de salto de conejo: ' + v + ' cm' : 'Récord de caballito: ' + coma(v / 10) + ' s', tipo === 'conejo' ? '🐇' : '🚲');
      }
    }
  }
  function evento(R, e) {
    const P = R.p;
    switch (e.k) {
      case 'salto': sonar('salto'); pista('salto', '🐇 Sostén Saltar para saltar más alto; rodando, más de medio segundo levanta la rueda.'); break;
      case 'aterriza': sonar('aterriza', e.v); polvo.soltar(R, 4 + Math.min(8, e.v * 2), 0.5); break;
      case 'limpio': if (e.alto >= 0.35) truco(R, 'conejo', e.alto); break;
      case 'caballito': R.float('¡Caballito!', '#ffffff'); pista('caballito', '🚲 Pedalea sostenido para mantener la rueda arriba; a toques sube más, y frenar la baja.'); break;
      case 'baja': if (e.por !== 'tope' && e.t >= 2) truco(R, 'caballito', e.t); break;
      case 'derrape': B.derrapes++; sonar('derrape'); polvo.soltar(R, 6, 0.9); break;
      case 'caida':
        B.caidas++; P.v *= 0.35; P.w = 0; polvo.soltar(R, 12, 0.7);
        if (e.por !== 'carro') { R.float('¡Uy!', PAL.cor); Snd.sfx('bad'); vib(50); R.shake = Math.max(R.shake || 0, 0.25); }
        pista('caida', '🚲 Te caíste. Con práctica (la Técnica) te caes menos. Las caídas se apagan en ⏸ → 🎮 Controles.');
        break;
      case 'sin-aliento': pista('aliento', '💨 Sin aliento: rueda unos segundos sin tocar Pedalear y vuelve a arrancar.'); break;
    }
  }

  /* los sonidos, hechos aquí con el ruido y el oscilador de EnCicla (Snd): el «tic» del piñón libre, el derrape, el salto y la caída */
  const puedeSonar = () => !!(Snd.ctx && Snd.noise && Save.data && Save.data.settings.sfx && !JE.headless && !Game.paused);
  function ruido(dur, { f = 2000, q = 1, v = 0.05, tipo = 'bandpass', ataque = 0.004 } = {}) {
    const c = Snd.ctx, t = c.currentTime, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = Snd.noise; s.loop = dur > 0.055; fl.type = tipo; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(Snd.out); s.start(t); s.stop(t + dur + 0.02);
  }
  function sonar(k, x = 0) {
    if (!puedeSonar()) return;
    try {
      if (k === 'salto') Snd.tone(300, 0.09, { type: 'sine', v: 0.05, to: 540 });
      else if (k === 'aterriza') { Snd.tone(95, 0.12, { type: 'sine', v: Math.min(0.1, 0.04 + x * 0.015), to: 55 }); ruido(0.08, { f: 700, q: 0.7, v: 0.04 }); }
      else if (k === 'derrape') ruido(0.38, { f: 1500, q: 1.4, v: 0.05, ataque: 0.02 });
    } catch (e) { }
  }
  let fase = 0;
  function sonidoRuedaLibre(R, dt, S) {
    const v = (R.p.v || 0) / Math.max(1, S.max);
    if (!bici.ruedaLibre || v < 0.2 || !puedeSonar()) { fase = 0; return; }
    fase += dt * (4 + 14 * Math.min(1.4, v));
    if (fase >= 1) { fase -= Math.floor(fase); try { ruido(0.03, { f: 5200, q: 3, v: 0.012, tipo: 'bandpass', ataque: 0.002 }); } catch (e) { } }
  }

  /* ---------- el dibujo: la pose sobre la del original, y el polvo ---------- */
  const polvo = crearPolvo(M3);
  const jug0 = Actores.prototype._jugador, v3 = new THREE.Vector3();
  Actores.prototype._jugador = function (R, dt) {
    const foco = jug0.call(this, R, dt), J = this.jug;
    if (!J || !B.activa || B.R !== R || (J.veh !== 'bike' && J.veh !== 'ebike')) { polvo.paso(dt, M3); return foco; }
    const p = bici.pose, raiz = J.modelo.raiz, s = raiz.scale.x, P = R.p;
    /* el derrape: la cola se va, girando sobre la rueda de adelante */
    const psi0 = raiz.rotation.y, psi = Math.atan2(-Math.cos(P.a + p.derrape), -Math.sin(P.a + p.derrape)), b = 0.52 * s;
    raiz.rotation.y = psi; raiz.position.x += -b * (Math.sin(psi0) - Math.sin(psi)); raiz.position.z += -b * (Math.cos(psi0) - Math.cos(psi));
    /* el caballito: la bici gira sobre el eje de la rueda de atrás (0,34 m de alto y 0,52 m atrás), que no se mueve */
    const th = p.cabeceo;
    if (th) {
      const ry = 0.34 * s, rz = 0.52 * s, oy = ry - (ry * Math.cos(th) - rz * Math.sin(th)), oz = rz - (ry * Math.sin(th) + rz * Math.cos(th));
      raiz.rotation.x = th; raiz.position.x += oz * Math.sin(psi); raiz.position.y += oy; raiz.position.z += oz * Math.cos(psi);
    }
    /* el salto y la caída de lado */
    raiz.position.y += p.y * s; raiz.rotation.z = J.lad + p.ladeo;
    /* quien monta: agachado al cargar el salto o a toques, y casi sin el temblor del «¡Cuidado!» mientras se cae */
    const v = Math.max(0, P.v || 0) / PX();
    J.modelo.posar({ rapidez: v, fase: J.fase, tiempo: this.t, enSuelo: !bici.enAire, frenando: bici.freno || (P.v || 0) < 0.5, freno: bici.freno ? 1 : 0, empujando: v > 0.3 && !bici.ruedaLibre, giro: P.w || 0, dt: 0, caida: p.caido ? 0.2 : 0, agachado: p.agachado });
    /* el polvo: al derrapar sale de la rueda de atrás */
    if (bici._derrapando && Math.random() < dt * 22) { v3.set(raiz.position.x + rzSin(psi, b), raiz.position.y + 0.05, raiz.position.z + rzCos(psi, b)); polvo.uno(v3, 0.8); }
    polvo.paso(dt, M3);
    return foco;
  };
  const rzSin = (psi, b) => Math.sin(psi) * b, rzCos = (psi, b) => Math.cos(psi) * b;
  polvo.soltar = (R, n, fuerza) => {
    const J = E3D.actores && E3D.actores.jug; if (!J) return; const r = J.modelo.raiz, s = r.scale.x, psi = r.rotation.y, b = 0.45 * s;
    for (let i = 0; i < n; i++) { v3.set(r.position.x + Math.sin(psi) * b, r.position.y + 0.05, r.position.z + Math.cos(psi) * b); polvo.uno(v3, fuerza); }
  };

  /* ---------- los botones y el teclado ---------- */
  const caja = botones();
  const tecla = { espacio: 0, salto: false };
  const enJuego = () => B.activa && !Game.paused && performance.now() - B.ultimo < 400 && !document.querySelector('#modal:not([hidden]) .box, #modal.on');
  addEventListener('keydown', e => {
    if (!enJuego() || e.ctrlKey || e.metaKey || e.altKey) return;
    const c = e.code;
    if (c === 'Space') {
      e.preventDefault(); e.stopImmediatePropagation();   // el timbre del original sonaría al oprimir: aquí suena al soltar, si fue un toque
      if (e.repeat || tecla.espacio) return; tecla.espacio = performance.now();
      setTimeout(() => { if (tecla.espacio && performance.now() - tecla.espacio >= ESPACIO_TIMBRE * 1000 - 5) { tecla.salto = true; bici.saltar(true); } }, ESPACIO_TIMBRE * 1000);
      return;
    }
    if (e.repeat) return;
    if (c === 'KeyJ' || c === 'ArrowUp' || c === 'ArrowDown' || c === 'ArrowLeft' || c === 'ArrowRight' || c === 'KeyW' || c === 'KeyA' || c === 'KeyS' || c === 'KeyD') bici.toque();
    else if (c === 'KeyB') bici.frenar(true);
  }, true);
  addEventListener('keyup', e => {
    const c = e.code;
    if (c === 'Space' && tecla.espacio) {
      const salto = tecla.salto; tecla.espacio = 0; tecla.salto = false;
      if (salto) bici.saltar(false);
      else { const R = B.R; if (R && vehDef(R.p.veh).timbre && !Game.paused) R.bell(); }
      e.preventDefault(); e.stopImmediatePropagation();
    } else if (c === 'KeyB') bici.frenar(false);
  }, true);
  addEventListener('blur', () => { tecla.espacio = 0; if (tecla.salto) { tecla.salto = false; bici.saltar(false); } bici.frenar(false); bici.pedalear(false); });

  /* se ven solo jugando en la ciudad 3D, en la bici; el aliento rodea a Pedalear y se ilumina con la cadencia */
  const draw0 = Game.draw;
  let visto = null, alientoVisto = -1, cadVista = -1;
  Game.draw = function () {
    const r = draw0.apply(this, arguments);
    try {
      const ver = !!(enJuego() && E3D.activo && E3D.estado && E3D.estado.capa === 'ciudad');
      if (ver !== visto) { visto = ver; document.body.classList.toggle('b3d-on', ver); caja.setAttribute('aria-hidden', ver ? 'false' : 'true'); if (!ver) caja.soltarTodo(); }
      if (ver) {
        const a = Math.round(bici.aliento * 50) / 50, c = Math.round(bici.cadencia * 10) / 10;
        if (a !== alientoVisto) { alientoVisto = a; caja.style.setProperty('--al', (a * 360).toFixed(0) + 'deg'); caja.classList.toggle('poco', a < 0.3); }
        if (c !== cadVista) { cadVista = c; caja.style.setProperty('--cad', c.toFixed(1)); }
      }
    } catch (e) { }
    return r;
  };
  /* el lado: contrario al del joystick (Ctrl.side, 81-controles.js) */
  const lado = () => { try { return typeof Ctrl !== 'undefined' && Ctrl.side && Ctrl.side() === 'izq' ? 'der' : 'izq'; } catch (e) { return 'izq'; } };
  setInterval(() => { const l = lado(); if (caja.dataset.lado !== l) caja.dataset.lado = l; }, 1000);
  caja.dataset.lado = lado();

  function botones() {
    const st = document.createElement('style'); st.id = 'b3dEstilos';
    st.textContent = '#b3dBici{position:absolute;bottom:calc(var(--sab,0px) + 26px);display:none;grid-template-columns:auto auto;grid-template-rows:auto auto;gap:10px;z-index:21;touch-action:none;-webkit-user-select:none;user-select:none}'
      + '#b3dBici[data-lado=izq]{left:calc(14px + var(--sal,0px))}#b3dBici[data-lado=der]{right:calc(14px + var(--sar,0px));bottom:calc(var(--sab,0px) + 240px)}'
      + 'body.b3d-on #b3dBici{display:grid}'
      + '.b3d-b{all:unset;box-sizing:border-box;display:grid;place-items:center;border-radius:50%;color:#fff;font:800 11px/1.05 var(--fd,system-ui),system-ui,sans-serif;text-transform:uppercase;letter-spacing:.02em;text-align:center;background:#0a2342b0;border:2.5px solid #ffffffb0;box-shadow:0 3px 10px #0a234255;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);cursor:pointer;touch-action:none;transition:transform .06s,background-color .12s}'
      + '.b3d-b svg{width:26px;height:26px;margin-bottom:2px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}'
      + '.b3d-b.on{transform:scale(.93);background:#0e2d55f2}.b3d-b:focus-visible{outline:3px solid #ffc93c;outline-offset:2px}'
      + '.b3d-b[data-b=saltar]{width:60px;height:60px;grid-column:1;grid-row:1;justify-self:end}'
      + '.b3d-b[data-b=frenar]{width:60px;height:60px;grid-column:2;grid-row:2;align-self:end}'
      + '.b3d-b[data-b=pedal]{width:78px;height:78px;grid-column:1;grid-row:2;font-size:11.5px;position:relative;border-color:transparent;'
      + 'background:radial-gradient(closest-side,#0a2342d9 calc(100% - 6px),transparent calc(100% - 5px)),conic-gradient(#7ab800 var(--al,360deg),#ffffff38 0);box-shadow:0 3px 10px #0a234255,0 0 calc(var(--cad,0) * 18px) calc(var(--cad,0) * 4px) #9bd34199}'
      + '#b3dBici.poco .b3d-b[data-b=pedal]{background:radial-gradient(closest-side,#0a2342d9 calc(100% - 6px),transparent calc(100% - 5px)),conic-gradient(#ffc93c var(--al,360deg),#ffffff38 0)}'
      + '#b3dBici[data-lado=der] .b3d-b[data-b=saltar]{grid-column:2;justify-self:start}#b3dBici[data-lado=der] .b3d-b[data-b=pedal]{grid-column:2}#b3dBici[data-lado=der] .b3d-b[data-b=frenar]{grid-column:1}'
      + '@media (max-height:720px){.b3d-b[data-b=saltar],.b3d-b[data-b=frenar]{width:54px;height:54px}.b3d-b[data-b=pedal]{width:68px;height:68px}#b3dBici{gap:8px}}'
      + '@media (prefers-reduced-transparency:reduce){.b3d-b{background:#0a2342f2;-webkit-backdrop-filter:none;backdrop-filter:none}}'
      + '@media (prefers-reduced-motion:reduce){.b3d-b{transition:none}.b3d-b[data-b=pedal]{box-shadow:0 3px 10px #0a234255}}';
    document.head.appendChild(st);
    const c = document.createElement('div'); c.id = 'b3dBici'; c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'La bici'); c.setAttribute('aria-hidden', 'true');
    const ico = { saltar: '<path d="M12 19V6M6.5 11.5 12 6l5.5 5.5"/>', pedal: '<circle cx="12" cy="12" r="3"/><path d="M12 9V4h3M12 15v5H9"/>', frenar: '<path d="M7 7h10v10H7z"/>' };
    const txt = { saltar: 'Saltar', pedal: 'Pedalear', frenar: 'Frenar' };
    const aria = { saltar: 'Saltar. Sostén para saltar más alto; rodando, más de medio segundo levanta la rueda', pedal: 'Pedalear. Sostenido pasea; tocado seguido arranca', frenar: 'Frenar. Con la palanca de lado, derrapa' };
    for (const k of ['saltar', 'pedal', 'frenar']) { const b = document.createElement('button'); b.type = 'button'; b.className = 'b3d-b'; b.dataset.b = k; b.setAttribute('aria-label', aria[k]); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ico[k] + '</svg><span>' + txt[k] + '</span>'; c.appendChild(b); }
    (document.getElementById('sGame') || document.body).appendChild(c);
    const vivos = new Map();   // pointerId → botón
    const apretar = (k, on) => {
      if (k === 'pedal') { if (on) { bici.toque(); bici.pedalear(true); } else bici.pedalear(false); }
      else if (k === 'saltar') bici.saltar(on);
      else if (k === 'frenar') bici.frenar(on);
    };
    const suelta = e => { const b = vivos.get(e.pointerId); if (!b) return; vivos.delete(e.pointerId); b.classList.remove('on'); if (![...vivos.values()].includes(b)) apretar(b.dataset.b, false); };
    c.addEventListener('pointerdown', e => {
      const b = e.target.closest('.b3d-b'); if (!b) return; e.preventDefault(); e.stopPropagation();
      try { b.setPointerCapture(e.pointerId); } catch (er) { }
      try { Snd.init(); Snd.resume(); } catch (er) { }
      vivos.set(e.pointerId, b); b.classList.add('on'); apretar(b.dataset.b, true);
    });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(k, suelta);
    /* con el teclado (Tab y Enter o Espacio sobre el botón): un toque */
    c.addEventListener('click', e => { const b = e.target.closest('.b3d-b'); if (!b || e.detail) return; apretar(b.dataset.b, true); setTimeout(() => apretar(b.dataset.b, false), 120); });
    c.addEventListener('contextmenu', e => e.preventDefault());
    c.soltarTodo = () => { for (const [, b] of vivos) { b.classList.remove('on'); apretar(b.dataset.b, false); } vivos.clear(); };
    return c;
  }

  /* ---------- Controles: las caídas y cómo se maneja la bici ---------- */
  if (typeof UI !== 'undefined' && typeof UI.controles === 'function') {
    const ctl0 = UI.controles;
    UI.controles = function (inGame) {
      const r = ctl0.apply(this, arguments);
      try {
        const S = Save.data.settings, cerrar = document.getElementById('mClose'), fila = cerrar && cerrar.closest('.col');
        if (!fila || document.getElementById('b3dCaidas')) return r;
        const box = document.createElement('div'); box.id = 'b3dCaidas';
        box.innerHTML = '<p class="pag">🚲 Caídas en la bici (EnCicla 3D)</p><div class="seg wrap">' + [[1, 'Sí'], [0, 'No']].map(([v, n]) => '<button data-b3d="' + v + '" class="' + ((S.caidas3d === false ? 0 : 1) === v ? 'on' : '') + '">' + n + '</button>').join('') + '</div>'
          + '<p class="m" style="font-size:12.5px;margin-top:6px">En la ciudad 3D, con la bici: <b>Pedalear</b> sostenido pasea y tocado seguido arranca (las flechas o J, tocadas otra vez); <b>Saltar</b> sostenido salta más alto y, rodando, levanta la rueda (Espacio sostenido: tocado sigue siendo el timbre); <b>Frenar</b> con la palanca de lado derrapa (B).</p>';
        fila.before(box);
        box.querySelectorAll('[data-b3d]').forEach(b => b.onclick = () => { S.caidas3d = b.dataset.b3d === '1'; bici.caidas = S.caidas3d; Save.save(); Snd.sfx('tap'); this.controles(inGame); });
      } catch (e) { console.warn('EnCicla 3D, la bici en Controles:', e); }
      return r;
    };
  }
}

/* el polvo de la bici: puntos que suben un poco, se abren y se apagan (sin nada pintado en el suelo). Con la curva del mundo */
function crearPolvo(M3) {
  const N = 64, pos = new Float32Array(N * 3), alfa = new Float32Array(N), tam = new Float32Array(N), vel = new Float32Array(N * 3), vida = new Float32Array(N), dura = new Float32Array(N);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('alfa', new THREE.BufferAttribute(alfa, 1)); geo.setAttribute('tam', new THREE.BufferAttribute(tam, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uColor: { value: new THREE.Color('#e3dccb') }, uEsc: { value: 600 } },
    vertexShader: 'attribute float alfa; attribute float tam; uniform float uEsc; varying float vA; void main(){ vA = alfa; vec4 w = modelMatrix * vec4(position, 1.0); vec2 d = w.xz - cameraPosition.xz; w.y -= ' + MUNDO_CURVO.toFixed(6) + ' * dot(d, d); vec4 mv = viewMatrix * w; gl_Position = projectionMatrix * mv; gl_PointSize = alfa > 0.001 ? tam * uEsc / max(1.0, -mv.z) : 0.0; }',
    fragmentShader: 'uniform vec3 uColor; varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; float r = dot(c, c) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(uColor, vA * (1.0 - r)); }'
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 4; pts.name = 'bici:polvo'; pts.visible = false;
  let escena = null, i0 = 0, vivas = 0; const tamV = new THREE.Vector2();
  return {
    uno(p, fuerza = 0.7) {
      const i = i0; i0 = (i0 + 1) % N;
      pos[i * 3] = p.x + (Math.random() - 0.5) * 0.3; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z + (Math.random() - 0.5) * 0.3;
      const a = Math.random() * Math.PI * 2, h = (0.4 + Math.random() * 0.8) * fuerza;
      vel[i * 3] = Math.cos(a) * h; vel[i * 3 + 1] = (0.35 + Math.random() * 0.5) * fuerza; vel[i * 3 + 2] = Math.sin(a) * h;
      if (vida[i] <= 0) vivas++; vida[i] = dura[i] = 0.5 + Math.random() * 0.5; tam[i] = 0.35 + Math.random() * 0.3;
    },
    paso(dt, M) {
      if (!escena && M.escena) { escena = M.escena; escena.add(pts); }
      if (!vivas) { if (pts.visible) pts.visible = false; return; }
      let n = 0;
      for (let i = 0; i < N; i++) {
        if (vida[i] <= 0) { alfa[i] = 0; continue; }
        vida[i] -= dt; if (vida[i] <= 0) { vida[i] = 0; alfa[i] = 0; continue; } n++;
        const k = Math.exp(-dt * 2.2); vel[i * 3] *= k; vel[i * 3 + 2] *= k; vel[i * 3 + 1] = vel[i * 3 + 1] * k - 0.6 * dt;
        pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        const f = vida[i] / dura[i]; alfa[i] = 0.5 * f * Math.min(1, (1 - f) * 8); tam[i] *= 1 + dt * 0.9;
      }
      vivas = n; pts.visible = n > 0;
      geo.attributes.position.needsUpdate = true; geo.attributes.alfa.needsUpdate = true; geo.attributes.tam.needsUpdate = true;
      try { const r = M.render, cam = M.camara; if (r && cam) { r.getDrawingBufferSize(tamV); mat.uniforms.uEsc.value = tamV.y / (2 * Math.tan(cam.fov * Math.PI / 360)); } } catch (e) { }
    }
  };
}
