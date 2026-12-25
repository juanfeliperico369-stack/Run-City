/* Run City · el sin fin de Run Scooter sobre la ciclorruta de verdad (B2 del pedido del autor del 12‑dic). Reemplaza la carrera
   de la 0.10 a la 0.35. La lógica es la de Run Scooter entera, en el módulo común comun/sin-fin: corredor.js, escena.js y
   fuente-valle.js (la ruta por las calles del valle), el mismo que usa la Carrera 3D de EnCicla 3D. Aquí solo va lo de Run City:
   los controles, el marcador y el enlace con el jugador, la cámara y el tráfico del valle.
   - Se entra desde el mundo abierto con «➜ Seguir la ciclorruta». Se sale con «✕ Salir de la carrera», con una caída o con un
     choque en un cruce, y se sigue en el mismo punto del mundo abierto.
   - La pista es la ciclorruta de verdad, con sus curvas y su pendiente. Donde se acaba, sigue por la calle (la red vial).
   - Las esquinas de verdad son las de Run Scooter: en el carril 1 se dobla a la izquierda, en el 4 a la derecha y en el medio se
     sigue derecho. Antes de cada una, los letreros de pie en el borde de la vía (nada va pintado en el suelo) y el letrero de
     arriba dicen a qué calle sale cada carril.
   - Los cruces con semáforo son los del valle: la luz es la misma que ven los carros (faseEje, la del eje por donde se llega: la
     avenida o la calle que la cruza, que se turnan el verde desde el 13‑dic), puesta en la escala de Run Scooter. Con el tráfico
     encendido, los carros que cruzan son los del valle (X.real), y un choque solo tumba si te pasaste el rojo: con verde o ámbar
     el carro debía esperarte.
   - Los controles: la palanca o las flechas a un lado cambian de carril, arriba salta y abajo se agacha. Deslizar el dedo hace lo
     mismo, como en Run Scooter. ⤒ salta, ■ frena (mantenido), ⚡ es el impulso (toques seguidos, o Shift) y los ✉ entregan a
     cada lado (Q y E).
   Coordenadas del mapa: x al este y z al norte; en la escena el norte es −Z. */
import { RS, RutaReal, Corredor, jugo } from '../../comun/sin-fin/corredor.js';
import { EscenaSinFin, PosturaJugador, CamaraSinFin, aplicarPostura } from '../../comun/sin-fin/escena.js';
import { FuenteValle } from '../../comun/sin-fin/fuente-valle.js';
import { inicioCarrera } from './inicio-carrera.js';
import { alturasTramo } from './calzadas.js';
import { cicloCruceActual, ejeCruce } from './trafico-principal.js';

export { FuenteValle, faseRS } from '../../comun/sin-fin/fuente-valle.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const angulo = a => Math.atan2(Math.sin(a), Math.cos(a));
const $ = id => document.getElementById(id);

/* los colores y los nombres de las entregas, como en el original */
const COLOR_ENTREGA = { per: '#f4f1e6', rev: '#39c8ff', cor: '#ffc23a', pos: '#ff2fb3', kio: '#2dffb3' };
const ICONO_ENTREGA = { per: '📰', rev: '📖', cor: '✉', pos: '🖼', kio: '📦' };
const MANDO = 0.6, SUELTA = 0.3;

export class Carrera {
  constructor({ escena, mundo, jugador, hud, sonido, camara, lienzo = null, trafico = null }) {
    Object.assign(this, { escena, mundo, jugador, hud, sonido, camaraMotor: camara, lienzo, trafico });
    this.activa = false; this.resultado = null; this.alSalir = null; this.entrada = null;
    this.vista = new EscenaSinFin({ escena, emision: 0.42 }); this._precargada = false;
    this.postura = new PosturaJugador(); this.cam = new CamaraSinFin();
    // la luz del corredor es la del eje por donde llega (13‑dic): la misma que ven los carros que cruzan y la luz de la esquina
    this.fuente = new FuenteValle({ mundo, trafico, alturas: alturasTramo, ciclo: cicloCruceActual, eje: (n, dx, dz) => ejeCruce(mundo, n, dx, dz) });
    this.co = null; this.t = 0; this._q = {}; this._H = {}; this._esperas = {};
    this._tecla = e => this._alTecla(e);
    this._abajo = e => { if (this.activa && !document.body.classList.contains('manejo-avanza')) this._toque = { id: e.pointerId, x: e.clientX, y: e.clientY, usado: false }; };
    this._mueve = e => this._alDeslizar(e);
    this._arriba = e => { if (this._toque && e.pointerId === this._toque.id) this._toque = null; };
    this._impulso = () => { if (!this.activa) return; this.co.pedir('B'); const E = this.entrada; if (E) { E.correrFijo = false; E.botones?.correr?.classList.remove('activo'); } };
  }
  entrar(c) {
    const Jm = this.jugador;
    if (!c || this.activa || !c.tramo || Jm.avioneta || Jm.parapente || Jm.lancha || Jm.nadando) return false;
    const t = c.tramo, J = Jm.e;
    const p3 = this.fuente.perfil(t, false);
    const ini = inicioCarrera(t.puntos, p3.map(p => p[1]), c.i, c.t, J.rumbo); if (!ini) return false;
    this.fuente.empezar(t, ini.alFrente);
    const veh = RS.VEHI[Jm.id] ? Jm.id : 'bike';
    this.co = new Corredor({ ruta: new RutaReal(ini.ruta), fuente: this.fuente, veh, entregas: true });
    const P = this.co.g.p; P.v = Math.max(P.v, Math.min(J.velocidad || 0, 24));   /* se entra rodando, sin arrancar de cero */
    if (!this._precargada) { this.vista.precargar(); this._precargada = true; }
    this.vista.ocultar(); this.postura = new PosturaJugador(); this.cam.empezar(this.camaraMotor.cam);
    this.t = 0; this._muerto = 0; this._armado = false; this._freno = false; this._toque = null; this._H = {}; this._esperas = {};
    this.resultado = null; this.activa = true;
    document.body.classList.add('en-carrera');
    this.camaraMotor?.alEntrarCarrera?.();
    this._interfaz(true); this._oyentes(true);
    this.hud.avisar('¡Sin fin por ' + (t.nombre || 'la ciclorruta') + '! ← → cambia de carril; en el carril 1 o el 4 doblas en la esquina. ⤒ salta, ■ frena, ⚡ impulso y ✉ entrega');
    this.sonido.tocar('zone');
    return true;
  }
  /* la palanca, las flechas y los botones, en las órdenes de Run Scooter (un paso por empujón, como sus teclas) */
  _mandos(ctrl) {
    const co = this.co, mx = ctrl.mx || 0, my = ctrl.my || 0, ax = Math.abs(mx), ay = Math.abs(my);
    if (Math.max(ax, ay) < SUELTA) this._armado = true;
    else if (this._armado && Math.max(ax, ay) > MANDO) { this._armado = false; co.pedir(ax >= ay ? (mx < 0 ? 'L' : 'R') : (my > 0 ? 'U' : 'D')); }
    if (ctrl.saltar) co.pedir('U');
    if (ctrl.freno && !this._freno) co.pedir('K'); else if (!ctrl.freno && this._freno) co.pedir('k');
    this._freno = !!ctrl.freno;
    co.bot = !!ctrl.auto;   /* «Avanza solo»: juega el bot del original */
  }
  paso(dt, ctrl) {
    if (!this.activa) return;
    const co = this.co, g = co.g, P = g.p, J = this.jugador.e;
    this.t += dt;
    this._mandos(ctrl);
    co.paso(dt);
    for (const e of co.tomarEventos()) this._jugo(e);
    /* el jugador del mundo abierto sigue a la carrera (para el dibujo, la cámara, el radar, el tráfico y la salida) */
    this.jugador.prev = { ...J };
    const q = co.ruta.aMundo(P.s, P.x, P.y, this._q);
    J.x = q.x; J.z = q.z; J.y = q.h; J.rumbo = q.rumbo; J.velocidad = P.alive ? P.v : 0; J.enSuelo = !P.air; J.vy = P.vy || 0; J.pendiente = q.pend;
    J.fase = (J.fase || 0) + P.v * dt; J.tiempo = (J.tiempo || 0) + dt; J.giro = 0; J.freno = P.brake ? 1 : 0;
    if (!P.alive && (this._muerto += dt) > 1.4) { this.salir('te caíste: ' + (g.cause || 'una caída')); return; }
    if (co.sinSalida && P.s > co.ruta.L - 2) this.salir('se acabó la vía');
  }
  /* lo que cada evento suena, vibra, dice y suelta (el jugo de Run Scooter) */
  _jugo(e) {
    const g = this.co.g, j = jugo(e, g); this.alJugada?.(e.k);
    this.vista.alEvento(e, j, g);
    if (!j) return;
    if (j.espera) { const ahora = this.t; if (ahora - (this._esperas[e.k] ?? -9) < j.espera) return; this._esperas[e.k] = ahora; }
    if (j.sonido) this.sonido.tocar(j.sonido);
    if (j.vibra && navigator.vibrate && matchMedia('(pointer: coarse)').matches) try { navigator.vibrate(j.vibra); } catch (_) { /* sin vibración */ }
    if (j.texto || j.mal) this._globo(j.texto || j.mal, !j.texto);
    if (j.aviso) this.hud.avisar(j.aviso);
    if (j.edicion) { const P = g.p, q = this.co.ruta.aMundo(P.s, 0, 0, this._q), b = this.mundo.barrioEn?.(q.x, q.z); this.hud.avisar('📰 Edición ' + (j.edicion.ed + 1) + (b?.nombre ? ' · ' + b.nombre : '')); }
    this.postura.alEvento(j); this.cam.alEvento(j);
  }
  /* principal.js avisa cuando el tráfico del valle se cruza con el jugador. Solo tumba en un cruce de verdad, si te pasaste el
     rojo, y sin el turbo, la invulnerabilidad ni un salto alto; el casco lo aguanta (die de Run Scooter) */
  choqueTrafico() {
    if (!this.activa) return false;
    const g = this.co.g, P = g.p; if (!P.alive || P.inv > 0 || P.turbo > 0 || P.y > 1.3) return false;
    const X = g.xs.find(X => X.real && Math.abs(X.s - P.s) < 12);
    if (!X || RS.lightAt(X, g.t) !== 2) return false;
    RS.die(g, RS.CARX); return true;
  }
  salir(motivo) {
    if (!this.activa) return;
    const co = this.co, g = co.g, P = g.p, J = this.jugador.e, Jm = this.jugador;
    this.activa = false; document.body.classList.remove('en-carrera');
    this.vista.ocultar(); this._oyentes(false); this._interfaz(false);
    /* se queda en la ruta, cerca del centro de la ciclorruta, en el suelo */
    const q = co.ruta.aMundo(P.s, limitar(P.x, -1, 1), 0, this._q);
    J.x = q.x; J.z = q.z; J.rumbo = q.rumbo; J.vy = 0; J.enSuelo = true; J.giro = 0; J.freno = 0;
    J.velocidad = P.alive ? Math.min(P.v, Jm.perfil().velocidadMax) : 0;
    J.y = this.mundo.superficie(J.x, J.z, q.h + 1).h;
    Jm.prev = { ...J };
    const m = Jm.modelo, raiz = m.raiz; raiz.visible = true; raiz.scale.set(1, 1, 1); if (m.vehiculo) { m.vehiculo.rotation.set(0, 0, 0); m.vehiculo.position.z = 0; }
    const distancia = Math.round(P.s), paginas = g.coinsRun | 0, puntos = Math.round(g.score);
    this.hud.avisar('Fin de la carrera (' + motivo + '): ' + distancia + ' m, ' + paginas + ' páginas y ' + RS.fmtN(puntos) + ' puntos');
    this.resultado = { distancia, paginas, puntos, civico: g.civic | 0, entregas: g.deliv | 0, esquinas: g.turns | 0, motivo,
      perfectas: g.perf | 0, rozadas: g.near | 0, trucos: (g.tricks | 0) + (g.vaults | 0), duelos: g.duels | 0, poderes: g.powers | 0, impulsos: g.boosts | 0, baranda: Math.round(g.grindM || 0), saltos: g.jumps | 0 };   /* 25‑dic: lo que cuenta para la experiencia y los pedidos (progreso/niveles.js) */
    if (this.camaraMotor) { if (this.camaraMotor.alSalirCarrera) this.camaraMotor.alSalirCarrera(); else { this.camaraMotor.yaw = -J.rumbo; this.camaraMotor.pausaManualSeg = 0; } }
    this.alSalir?.(this.resultado);
  }
  dibujar(alfa, dt) {
    const p = this.jugador.dibujar(alfa, dt);
    if (!this.activa) return p;
    const g = this.co.g;
    aplicarPostura(this.jugador.modelo, this.postura.calcular(g, this.t, dt), p.rumbo, { menosMovimiento: !!this.jugador.menosMovimiento });
    this.vista.dibujar(this.co, this.t, dt);
    this._marcador();
    return p;
  }
  /* la cámara de persecución de Run Scooter sobre la ruta de verdad (escena.js) */
  camara(dt) {
    if (!this.activa) return;
    this.cam.poner(this.camaraMotor.cam, this.co, Math.min(dt, 0.05), innerWidth / Math.max(1, innerHeight), { menosMovimiento: !!this.jugador.menosMovimiento });
  }
  estado() {
    if (!this.activa) return null;
    const g = this.co.g, P = g.p;
    return { fase: 'carrera', distancia: P.s, velocidad: P.v, carril: P.lane, carriles: RS.NL, x: P.x, aire: P.air, vivo: P.alive, paginas: g.coinsRun | 0, puntos: Math.round(g.score),
      combo: g.combo, tambaleo: P.stumble, civico: g.civic | 0, rojos: g.redRuns | 0, entregas: g.deliv | 0, esquinas: g.turns | 0, edicion: g.edition,
      cruces: g.xs.filter(X => !X.pass && X.s > P.s).length, crucesReales: g.xs.filter(X => X.real).length, ruta: Math.round(this.co.ruta.L), bot: !!this.co.bot };
  }

  /* ---------- la interfaz de la carrera: el marcador, los letreros, el globo y los dos ✉ ---------- */
  _interfaz(si) {
    const hud = $('hud'); if (!hud) return;
    if (!$('c-panel')) {
      const html = '<div id="c-panel" hidden><b id="c-puntos">0</b><span id="c-mult">×1</span><span id="c-dist">0 m</span><span id="c-monedas">◉ 0</span><span id="c-entregas" hidden></span><i class="c-energia"><b id="c-energia"></b></i></div>'
        + '<div id="c-avisos" hidden><div id="c-esquina" hidden></div><div id="c-luz" hidden></div><div id="c-alerta" hidden></div><div id="c-rival" hidden></div><div id="c-combo" hidden></div></div>'
        + '<div id="c-globo" role="status" hidden></div>'
        + '<button id="c-entrega-i" class="c-entrega izq" aria-label="Entregar a la izquierda (Q)" hidden><span class="ic"></span><small></small></button>'
        + '<button id="c-entrega-d" class="c-entrega der" aria-label="Entregar a la derecha (E)" hidden><span class="ic"></span><small></small></button>';
      hud.insertAdjacentHTML('beforeend', html);
      for (const [id, k] of [['c-entrega-i', 'Q'], ['c-entrega-d', 'E']]) $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (this.activa) this.co.pedir(k); });
    }
    for (const id of ['c-panel', 'c-avisos']) $(id).hidden = !si;
    if (!si) for (const id of ['c-globo', 'c-entrega-i', 'c-entrega-d']) $(id).hidden = true;
    /* el botón de correr es el impulso mientras dura la carrera */
    const bc = this.entrada?.botones?.correr || $('b-correr');
    if (bc) {
      if (si) { this._correr = { texto: bc.textContent, etiqueta: bc.getAttribute('aria-label'), fijo: !!this.entrada?.correrFijo }; bc.textContent = '⚡'; bc.setAttribute('aria-label', 'Impulso: toca seguido para acelerar'); if (this.entrada) this.entrada.correrFijo = false; bc.classList.remove('activo'); }
      else if (this._correr) { bc.textContent = this._correr.texto; bc.setAttribute('aria-label', this._correr.etiqueta || 'Correr'); if (this.entrada) this.entrada.correrFijo = this._correr.fijo; bc.classList.toggle('activo', this._correr.fijo); this._correr = null; }
    }
  }
  _oyentes(si) {
    const f = si ? 'addEventListener' : 'removeEventListener', lz = this.lienzo, bc = this.entrada?.botones?.correr || $('b-correr');
    window[f]('keydown', this._tecla);
    if (lz) { lz[f]('pointerdown', this._abajo, { passive: true }); lz[f]('pointermove', this._mueve, { passive: true }); for (const ev of ['pointerup', 'pointercancel']) lz[f](ev, this._arriba, { passive: true }); }
    if (bc) bc[f]('pointerdown', this._impulso);
  }
  /* Q y E entregan y Shift es el impulso (las flechas, WASD y la barra llegan por la palanca de Entrada) */
  _alTecla(e) {
    if (!this.activa || e.repeat || document.querySelector('[aria-modal="true"]:not([hidden])')) return;
    if (e.code === 'KeyQ') this.co.pedir('Q'); else if (e.code === 'KeyE') this.co.pedir('E');
    else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.co.pedir('B');
  }
  /* deslizar el dedo, como en Run Scooter: 24 px bastan y manda el eje más largo */
  _alDeslizar(e) {
    const t = this._toque; if (!this.activa || !t || t.usado || e.pointerId !== t.id) return;
    const dx = e.clientX - t.x, dy = e.clientY - t.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    t.usado = true; this.co.pedir(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'L' : 'R') : (dy < 0 ? 'U' : 'D'));
  }
  _globo(texto, mal) {
    const el = $('c-globo'); if (!el) return;
    el.textContent = texto; el.hidden = false; el.className = ''; void el.offsetWidth; el.className = mal ? 'sube mal' : 'sube';
  }
  /* el marcador de ui.js de Run Scooter: solo toca la página cuando algo cambia */
  _marcador() {
    const g = this.co.g, P = g.p, H = this._H, pon = (k, v, fn) => { if (H[k] !== v) { H[k] = v; fn(v); } };
    pon('pts', RS.fmtN(Math.round(g.score)), v => { $('c-puntos').textContent = v; });
    pon('mult', '×' + (g.mult * (P.x2 > 0 ? 2 : 1) * (g.veh.id === 'bike' ? 1.15 : 1) * (1 + 0.5 * P.boost)).toFixed(2).replace(/\.?0+$/, ''), v => { $('c-mult').textContent = v; });
    pon('dist', RS.fmtN(Math.round(P.s)) + ' m · ed. ' + (g.edition + 1), v => { $('c-dist').textContent = v; });
    pon('mon', '◉ ' + RS.fmtN(g.coinsRun | 0), v => { $('c-monedas').textContent = v; });
    pon('del', g.deliv ? '✉ ' + g.deliv + (g.dStreak > 1 ? ' · racha ×' + g.dStreak : '') : '', v => { const el = $('c-entregas'); el.hidden = !v; el.textContent = v; });
    pon('en', Math.round(P.en / Math.max(g.enMax, 0.01) * 50), v => { const b = $('c-energia'); b.style.transform = 'scaleX(' + (v / 50) + ')'; b.parentNode.classList.toggle('baja', v < 10); });
    /* la esquina que viene: a dónde sale cada carril */
    const CN = g.corners.find(c => !c.done && c.s - P.s < 150 && c.s - P.s > -2);
    const sel = !CN ? '' : P.lane === 0 && CN.izq ? 'l' : P.lane === 3 && CN.der ? 'r' : 's';
    pon('esq', CN ? CN.s + sel + Math.round((CN.s - P.s) / 10) : '', () => {
      const el = $('c-esquina'); el.hidden = !CN; if (!CN) return;
      const caja = (cl, flecha, nombre) => '<span class="' + cl + (sel === cl ? ' si' : '') + '"><b>' + flecha + '</b><small>' + esc(nombre) + '</small></span>';
      el.innerHTML = '<em>' + Math.max(0, Math.round((CN.s - P.s) / 10) * 10) + ' m</em>' + (CN.izq ? caja('l', '↰ carril 1', CN.izq.nombre || 'a la izquierda') : '') + caja('s', 'SIGUE', (CN.defecto && CN.defecto.nombre) || 'derecho') + (CN.der ? caja('r', 'carril 4 ↱', CN.der.nombre || 'a la derecha') : '');
    });
    /* el semáforo que viene, la policía o el perro, los avisos de la vía, el rival y el estilo */
    let lt = '', ltc = '';
    for (const X of g.xs) { const d = X.s - P.s; if (X.pass || d > 95 || d < 0) continue; const st = RS.lightAt(X, g.t); ltc = st === 2 ? 'r' : st === 1 ? 'a' : 'v'; lt = (st === 2 ? 'ROJO · FRENA' : st === 1 ? 'ÁMBAR' : 'VERDE · SIGUE') + ' · ' + Math.round(d / 5) * 5 + ' m'; break; }
    pon('luz', lt + ltc, () => { const el = $('c-luz'); el.hidden = !lt; if (lt) { el.className = ltc; el.innerHTML = '<i></i>' + lt; } });
    let al = g.pol ? (g.pol.k === 'pol' ? '🚓 POLICÍA A ' + Math.round(g.pol.d) + ' m' : '🐕 ¡PERRO! acelera o frena') : '';
    if (!al) for (const c of g.crs) if (!c.done && c.s - P.s > 0 && c.s - P.s < 60 && c.t0 >= 0) { al = '⚠ ANIMAL CRUZANDO'; break; }
    if (!al && P.over > 0.4) al = '⚠ ¡FRENA EN LA BAJADA!';
    if (!al) { const n = g.nars.find(n => n.a - P.s > 0 && n.a - P.s < 55); if (n) al = '⚠ VÍA ANGOSTA · carril' + (n.open.length > 1 ? 'es ' : ' ') + n.open.map(l => l + 1).join(' y '); }
    if (!al && P.inPark) al = g.rested ? '🌳 PARQUE · trucos ×2' : '🌳 PARQUE · trucos ×2 · frena para descansar';
    if (!al) { const f = g.forks.find(f => f.a - P.s > -4 && f.a - P.s < 75); if (f) al = f.dl ? '⑂ ⚡ IMPULSO ◀ · ▶ ✉ ENTREGAS' : '⑂ ✉ ENTREGAS ◀ · ▶ ⚡ IMPULSO'; }
    if (!al && P.stumble > 0 && P.alive) al = '⚠ Un golpe más y te caes';
    pon('al', al, v => { const el = $('c-alerta'); el.hidden = !v; el.textContent = v; });
    const gp = g.riv ? g.riv.s - P.s : 0;
    pon('riv', g.riv ? '🏁 ' + g.riv.name + (gp > 0 ? ' +' + Math.round(gp) + ' m' : ' detrás') : '', v => { const el = $('c-rival'); el.hidden = !v; el.textContent = v; });
    pon('combo', g.combo > 1.05 ? 'ESTILO ×' + g.combo.toFixed(1) : '', v => { const el = $('c-combo'); el.hidden = !v; el.textContent = v; });
    /* los ✉: aparecen cuando hay un buzón, una casita, un muro o un quiosco a tiro; «¡YA!» en el punto justo */
    for (const sd of [-1, 1]) {
      let d = null; for (const q of g.dels) { if (q.done || q.miss || q.side !== sd) continue; const a = q.s - P.s; if (a < -2.5 || a > 22) continue; if (!d || q.s < d.s) d = q; }
      const el = $(sd < 0 ? 'c-entrega-i' : 'c-entrega-d'), ya = d && d.s - P.s >= 2 && d.s - P.s <= 9.5, k = d ? d.k + (ya ? '!' : '') : '';
      pon('d' + sd, k, () => {
        el.hidden = !d; if (!d) return;
        el.querySelector('.ic').textContent = ICONO_ENTREGA[d.k] || '✉'; el.querySelector('small').textContent = ya ? '¡YA!' : (RS.DEL[d.k] ? RS.DEL[d.k][2] : 'entrega');
        el.style.setProperty('--dc', COLOR_ENTREGA[d.k] || '#ffc23a'); el.classList.toggle('ya', !!ya);
      });
      if (d) el.style.setProperty('--p', limitar(1 - (d.s - P.s) / 22, 0, 1).toFixed(2));
    }
  }
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
