/* Run City · la Racha editorial de EMSAY (modo agregado; el norte es PAKO 2: docs/referencias/pako-2.md).
   recoger (aro azul) → entregar (aro dorado) → elegir 1 de 2 mejoras → asegurar en el buzón verde (se cobra y termina)
   o encadenar otra entrega (×1,5, ×2, ×3), contra el reloj de cierre de edición. Si llega a cero, se pierde lo no asegurado.
   - Los puntos son nodos de la red vial cargada, elegidos por la distancia de camino (se llega por calles); los aros son 3D de pie con una columna de luz que se
     ve de lejos y la flecha flota junto al jugador: nada pintado en el suelo.
   - Un golpe fuerte (la velocidad cae de golpe) baja la racha un escalón, salvo que el escudo de cartón lo aguante.
   - Todo sale de contenido/run-city/racha-editorial.json. El azar lleva semilla (?semilla=N) para repetir una partida. */
import { THREE } from './motor.js';
import { plazo, alCambiarPlazo } from './tiempo.js';
import { crearPersonaje, VESTUARIO_BASE } from '../../comun/modelos/personaje.js';

const COLOR = { recoger: '#2e5eaa', entregar: '#ffb703', buzon: '#2a9d8f', rival: '#ffd166' };
function azar(semilla) { let a = semilla >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/* en español de Colombia: «×1,5» con coma decimal y «1 entrega» / «2 entregas» */
const X = m => '×' + String(m).replace('.', ',');
const entregas = n => n + (n === 1 ? ' entrega' : ' entregas');

const LANZ_BASE = Object.freeze({
  radio_base_m: 6.5,
  radio_con_brazo_cartero_m: 10.0,
  duracion_vuelo_sobre_s: 0.42,
  altura_arco_m: 2.4,
  bono_entrega_en_movimiento: { etiqueta: '¡Lanzamiento limpio!', multiplicador_entrega: 1.25 }
});

const RIVAL_BASE = Object.freeze({
  nombre_personaje: 'El Relámpago de la Tinta',
  reglas_jugabilidad: {
    aparicion_desde_entrega: 2,
    velocidad_relativa_al_jugador: [0.92, 1.06],
    usa_atajos_en_racha_x3: true,
    bono_ganarle_entrega: { paginas_extra: 25, segundos_extra: 4 },
    dialogos: {
      entrada: '¡A ver quién deja la edición primero en el buzón! Nos vemos en la siguiente esquina.',
      adelanta: '¡Buen pulso! Pero yo conozco un atajo más adelante.',
      pierde_entrega: '¡Me ganaste por media rueda! Esa entrega fue impecable.',
      gana_entrega: '¡Llegué un segundo antes! Te espero en el próximo lote.'
    }
  }
});

const VESTUARIO_RIVAL = Object.freeze({
  ...VESTUARIO_BASE,
  camisa: '#1a212b',
  pantalon: '#2b323e',
  casco: '#ffd166',
  cascoEmisivo: true,
  pintura: '#e76f51',
  pinturaEmisiva: false
});

export class Racha {
  constructor({ escena, mundo, jugador, hud, sonido, guardado, coleccionables, config, lanzamiento = null, rival = null, semilla = Date.now(), alPausa = () => {}, alGuardar = () => {}, alFiesta = () => {} }) {
    this.alFiesta = alFiesta;   // los papelitos que saltan (vida.js): recoger, entregar y asegurar
    Object.assign(this, { escena, mundo, jugador, hud, sonido, guardado, coleccionables, cfg: config, alPausa, alGuardar });
    alCambiarPlazo(k => { if (this.activa) this.reloj *= k; });   // A‑8, «Sin prisa»: el reloj en curso se estira
    this.lanz = { ...LANZ_BASE, ...(lanzamiento || {}), bono_entrega_en_movimiento: { ...LANZ_BASE.bono_entrega_en_movimiento, ...(lanzamiento?.bono_entrega_en_movimiento || {}) } };
    const rg = rival?.reglas_jugabilidad || {};
    this.rivalCfg = {
      nombre: rival?.nombre_personaje || RIVAL_BASE.nombre_personaje,
      desdeEntrega: rg.aparicion_desde_entrega ?? RIVAL_BASE.reglas_jugabilidad.aparicion_desde_entrega,
      velRel: Array.isArray(rg.velocidad_relativa_al_jugador) && rg.velocidad_relativa_al_jugador.length === 2 ? rg.velocidad_relativa_al_jugador : RIVAL_BASE.reglas_jugabilidad.velocidad_relativa_al_jugador,
      atajosX3: rg.usa_atajos_en_racha_x3 ?? true,
      bono: { ...RIVAL_BASE.reglas_jugabilidad.bono_ganarle_entrega, ...(rg.bono_ganarle_entrega || {}) },
      dialogos: { ...RIVAL_BASE.reglas_jugabilidad.dialogos, ...(rg.dialogos || {}) }
    };
    this.r = azar(semilla); this.activa = false; this.fase = 'inactiva'; this.aros = {}; this.flechas = {};
    this.sobre = null; this.lanzamientos = 0; this.rival = null; this.rivalGanados = 0; this.rivalPresentado = false;
    if (!guardado.racha) guardado.racha = { record: 0, partidas: 0, tutorial: false };
    this.resultado = null;
  }
  get multiplicador() { return this.cfg.multiplicadores[Math.min(this.nivel, this.cfg.multiplicadores.length - 1)]; }
  /* ---- lo que se ve: aros de pie con su columna de luz, y flechas que flotan alrededor del jugador ---- */
  _aro(tipo, punto) {
    this._quitarAro(tipo);
    const col = new THREE.Color(COLOR[tipo]), g = new THREE.Group();
    const anillo = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.35, 8, 28), new THREE.MeshBasicMaterial({ color: col }));
    anillo.position.y = 3.6; g.add(anillo);
    const luz = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 70, 12, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide }));
    luz.position.y = 35; g.add(luz);
    const h = this._altura(punto); g.position.set(punto[0], h, -punto[1]); g.name = 'racha-' + tipo;
    this.escena.add(g); this.aros[tipo] = { g, anillo, punto };
  }
  _flecha(tipo) {
    if (this.flechas[tipo]) return this.flechas[tipo];
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.5, 4), new THREE.MeshBasicMaterial({ color: COLOR[tipo] }));
    m.rotation.x = Math.PI / 2; g.add(m); g.name = 'flecha-' + tipo; this.escena.add(g); return (this.flechas[tipo] = g);
  }
  _quitarAro(tipo) { const a = this.aros[tipo]; if (!a) return; this.escena.remove(a.g); a.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); delete this.aros[tipo]; }
  _quitarFlecha(tipo) { const f = this.flechas[tipo]; if (!f) return; this.escena.remove(f); f.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); delete this.flechas[tipo]; }
  _quitarSobre() {
    if (!this.sobre) return;
    const g = this.sobre.g;
    if (g) { this.escena.remove(g); g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
    this.sobre = null;
  }
  _quitarRival() {
    if (!this.rival) return;
    const { g, marca } = this.rival;
    if (g) this.escena.remove(g);
    if (marca) { marca.geometry?.dispose?.(); marca.material?.dispose?.(); }
    this.rival = null;
  }
  _altura(p) { const n = this._nodoEn(p); return Number.isFinite(n?.altura_m) ? n.altura_m : this.mundo.superficie(p[0], p[1], 999).h; }
  _nodoEn(p) { for (const n of this.mundo.nodos.values()) if (Math.abs(n.posicion[0] - p[0]) < 0.01 && Math.abs(n.posicion[1] - p[1]) < 0.01) return n; return null; }
  /* ---- los puntos: un nodo vial a una distancia POR LAS CALLES entre min y max (Dijkstra sobre la red cargada). En línea
     recta no sirve: un buzón a 100 m del otro lado de un canal puede quedar a un kilómetro de camino ---- */
  _punto(desde, [min, max], lejosDe = []) {
    const { ady, pos } = this.mundo.grafoVial();
    let ini = null, d0 = Infinity;
    for (const [id, p] of pos) { const k = Math.hypot(p[0] - desde[0], p[1] - desde[1]); if (k < d0) { d0 = k; ini = id; } }
    if (!ini) return null;
    const dist = new Map([[ini, d0]]), hecho = new Set(), abiertos = new Set([ini]);
    while (abiertos.size) {
      let u = null, f = Infinity; for (const id of abiertos) { const k = dist.get(id); if (k < f) { f = k; u = id; } }
      abiertos.delete(u); hecho.add(u); if (f > max) break;
      for (const e of ady.get(u) || []) { const nd = f + e.L; if (nd < (dist.get(e.v) ?? Infinity)) { dist.set(e.v, nd); if (!hecho.has(e.v)) abiertos.add(e.v); } }
    }
    const cand = []; let mejor = null, dMejor = -1;
    for (const [id, d] of dist) {
      const p = pos.get(id);
      if (lejosDe.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 60) || this.mundo.agua(p[0], p[1])) continue;
      if (d >= min && d <= max) cand.push(p); else if (d < max && d > dMejor) { dMejor = d; mejor = p; }
    }
    return cand.length ? cand[Math.floor(this.r() * cand.length)] : mejor;
  }
  /* ---- ruta vial corta (Dijkstra) para el Repartidor Rival «El Relámpago de la Tinta» ---- */
  _rutaVial(desde, hasta, atajo = false) {
    const g = this.mundo?.grafoVial?.();
    if (!g || !g.pos || !g.pos.size) return [hasta];
    const { ady, pos } = g;
    let ini = null, fin = null, di = Infinity, df = Infinity;
    for (const [id, p] of pos) {
      const k1 = Math.hypot(p[0] - desde[0], p[1] - desde[1]);
      const k2 = Math.hypot(p[0] - hasta[0], p[1] - hasta[1]);
      if (k1 < di) { di = k1; ini = id; }
      if (k2 < df) { df = k2; fin = id; }
    }
    if (!ini || !fin || ini === fin) return [hasta];
    const dist = new Map([[ini, 0]]), prev = new Map(), hecho = new Set(), abiertos = new Set([ini]);
    while (abiertos.size) {
      let u = null, f = Infinity;
      for (const id of abiertos) { const k = dist.get(id); if (k < f) { f = k; u = id; } }
      if (u === fin || f > 1200) break;
      abiertos.delete(u); hecho.add(u);
      for (const e of ady.get(u) || []) {
        const nd = f + e.L;
        if (nd < (dist.get(e.v) ?? Infinity)) { dist.set(e.v, nd); prev.set(e.v, u); if (!hecho.has(e.v)) abiertos.add(e.v); }
      }
    }
    if (!prev.has(fin)) return [hasta];
    const ruta = []; let cur = fin;
    while (cur && cur !== ini && ruta.length < 32) { ruta.push(pos.get(cur)); cur = prev.get(cur); }
    ruta.reverse();
    const filtrada = atajo && ruta.length > 2 ? ruta.filter((_, idx) => idx % 2 === 1 || idx === ruta.length - 1) : ruta;
    filtrada.push(hasta);
    return filtrada;
  }
  _iniciarRival() {
    this._quitarRival();
    if (!this.B || (this.entregas + 1) < this.rivalCfg.desdeEntrega) return;
    const J = this.jugador.e;
    const dx = this.B[0] - J.x, dz = this.B[1] - J.z;
    const dMeta = Math.max(40, Math.hypot(dx, dz));
    const ux = dx / dMeta, uz = dz / dMeta;
    /* punto de partida justo en flanco cercano (≥ 24 m del jugador, fuera del agua) */
    let sx = J.x - uz * 28 - ux * 6, sz = J.z + ux * 28 - uz * 6;
    if (this.mundo?.agua?.(sx, sz)) { sx = J.x + uz * 28 - ux * 6; sz = J.z - ux * 28 - uz * 6; }
    if (this.mundo?.agua?.(sx, sz)) { sx = J.x - ux * 18; sz = J.z - uz * 18; }
    const g = new THREE.Group(); g.name = 'racha-rival';
    const modelo = crearPersonaje({ vestuario: VESTUARIO_RIVAL, vehiculo: 'escooter' });
    g.add(modelo.raiz);
    const marca = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), new THREE.MeshBasicMaterial({ color: COLOR.rival }));
    marca.position.set(0, 2.75, 0); g.add(marca);
    const h0 = this._altura([sx, sz]);
    const rumbo = Math.atan2(this.B[0] - sx, this.B[1] - sz);
    g.position.set(sx, h0, -sz);
    g.rotation.y = -rumbo;
    this.escena.add(g);
    const atajo = !!(this.rivalCfg.atajosX3 && this.multiplicador >= 3);
    const ruta = this._rutaVial([sx, sz], this.B, atajo);
    const [vMin, vMax] = this.rivalCfg.velRel;
    const frac = Math.min(1, this.nivel / Math.max(1, this.cfg.multiplicadores.length - 1));
    const factor = vMin + (vMax - vMin) * (0.35 + frac * 0.65);
    const velBase = Math.max(7.2, Math.min(20, (this.jugador?.perfil?.()?.velocidadMax || 11) * factor));
    this.rival = {
      g, modelo, marca, x: sx, y: h0, z: sz, rumbo, vel: velBase, ruta, idx: 0,
      llego: false, adelantoAvisado: false, estabaDetras: Math.hypot(this.B[0] - sx, this.B[1] - sz) >= dMeta - 2, fase: 0
    };
    if (!this.rivalPresentado) {
      this.rivalPresentado = true;
      this.hud.avisar('⚡ ' + this.rivalCfg.nombre + ': «' + this.rivalCfg.dialogos.entrada + '»');
    } else {
      this.hud.avisar('⚡ ' + this.rivalCfg.nombre + ' salió tras el mismo buzón');
    }
  }
  _pasoRival(dt) {
    const rv = this.rival;
    if (!rv || this.fase !== 'entregar' || !this.B) return;
    rv.fase += dt;
    if (rv.marca) { rv.marca.rotation.y += dt * 3.2; rv.marca.position.y = 2.75 + Math.sin(rv.fase * 5) * 0.12; }
    if (rv.llego) { rv.modelo.posar({ rapidez: 0, dt, enSuelo: true }); return; }
    const meta = rv.ruta[Math.min(rv.idx, rv.ruta.length - 1)] || this.B;
    let dx = meta[0] - rv.x, dz = meta[1] - rv.z;
    let d = Math.hypot(dx, dz);
    if (d < 4.5 && rv.idx < rv.ruta.length - 1) {
      rv.idx++;
      const sig = rv.ruta[rv.idx];
      dx = sig[0] - rv.x; dz = sig[1] - rv.z; d = Math.hypot(dx, dz);
    }
    const J = this.jugador.e;
    if (d > 0.05) {
      let ux = dx / d, uz = dz / d;
      /* competencia limpia: si se acerca al jugador, abre el paso sin chocar */
      const djx = rv.x - J.x, djz = rv.z - J.z, dj = Math.hypot(djx, djz);
      if (dj > 0.05 && dj < 3.6) {
        const empuje = (3.6 - dj) / 3.6;
        ux += (djx / dj) * empuje * 0.65;
        uz += (djz / dj) * empuje * 0.65;
        const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n;
      }
      const paso = Math.min(d, rv.vel * dt);
      rv.x += ux * paso; rv.z += uz * paso;
      rv.rumbo = Math.atan2(ux, uz);
    }
    rv.y = this.mundo?.superficie ? this.mundo.superficie(rv.x, rv.z, 999).h : rv.y;
    rv.g.position.set(rv.x, rv.y, -rv.z);
    rv.g.rotation.y = -rv.rumbo;
    rv.modelo.posar({ rapidez: rv.vel, dt, enSuelo: true });
    const dRivalB = Math.hypot(this.B[0] - rv.x, this.B[1] - rv.z);
    const dJugB = Math.hypot(this.B[0] - J.x, this.B[1] - J.z);
    if (!rv.adelantoAvisado && rv.estabaDetras && dRivalB + 6 < dJugB) {
      rv.adelantoAvisado = true;
      this.hud.avisar('⚡ ' + this.rivalCfg.nombre + ': «' + this.rivalCfg.dialogos.adelanta + '»');
    } else if (dRivalB > dJugB + 4) {
      rv.estabaDetras = true;
    }
    if (dRivalB < this.cfg.radio_aro_m) {
      rv.llego = true;
      this.hud.avisar('⚡ ' + this.rivalCfg.nombre + ': «' + this.rivalCfg.dialogos.gana_entrega + '»');
    }
  }
  /* ---- lanzamiento de entrega rodando (B-P7): arco parabólico 3D sin frenar por completo ---- */
  puedeLanzar() {
    if (!this.activa || this.sobre) return null;
    const J = this.jugador.e;
    if ((J.velocidad || 0) < 2.0) return null;
    const radio = (this.iman > 0 || this.brazoCartero) ? this.lanz.radio_con_brazo_cartero_m : this.lanz.radio_base_m;
    if (this.fase === 'entregar' && this.B) {
      const dist = Math.hypot(this.B[0] - J.x, this.B[1] - J.z);
      if (dist <= radio) return { tipo: 'entregar', punto: this.B, dist, radio };
    }
    if (this.fase === 'recoger' && this.buzon) {
      const dist = Math.hypot(this.buzon[0] - J.x, this.buzon[1] - J.z);
      if (dist <= radio) return { tipo: 'buzon', punto: this.buzon, dist, radio };
    }
    return null;
  }
  lanzarSobre() {
    const info = this.puedeLanzar();
    if (!info) return false;
    const J = this.jugador.e;
    const g = new THREE.Group();
    const papel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.44), new THREE.MeshLambertMaterial({ color: '#faf6ee' }));
    const sello = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.16), new THREE.MeshLambertMaterial({ color: '#e76f51' }));
    g.add(papel, sello); g.name = 'racha-sobre';
    const p0 = [J.x, (J.y || 0) + 1.25, J.z];
    const p1 = [info.punto[0], this._altura(info.punto) + 2.4, info.punto[1]];
    g.position.set(p0[0], p0[1], -p0[2]);
    this.escena.add(g);
    this.sobre = { g, tipo: info.tipo, p0, p1, t: 0, dur: this.lanz.duracion_vuelo_sobre_s || 0.42, arco: this.lanz.altura_arco_m || 2.4 };
    this.sonido.tocar('coin');
    return true;
  }
  _completarEntrega(limpio = false) {
    this.entregas++;
    const mult = limpio ? (this.lanz.bono_entrega_en_movimiento?.multiplicador_entrega || 1.25) : 1;
    let g = Math.round(this.cfg.paginas_base * this.multiplicador * mult);
    const vencioRival = !!(this.rival && !this.rival.llego);
    const bonoPag = vencioRival ? (this.rivalCfg.bono.paginas_extra || 25) : 0;
    const bonoSeg = vencioRival ? plazo(this.rivalCfg.bono.segundos_extra || 4) : 0;
    if (vencioRival) { g += bonoPag; this.reloj += bonoSeg; this.rivalGanados++; }
    this.bote += g;
    if (limpio) this.lanzamientos++;
    const T = this.cfg.tiempo_por_entrega_s; this.reloj += plazo(T[Math.min(this.entregas - 1, T.length - 1)]);
    this.nivel = Math.min(this.nivel + 1, this.cfg.multiplicadores.length - 1);
    this._quitarAro('entregar'); this._quitarRival(); this.sonido.tocar('deliver'); this.alFiesta(vencioRival ? 36 : 30);
    const et = limpio ? (this.lanz.bono_entrega_en_movimiento?.etiqueta || '¡Lanzamiento limpio!') : ('¡Entrega ' + this.entregas + '!');
    if (vencioRival) {
      this.hud.avisar(`⚡ ${et} · Le ganaste al Relámpago (+${bonoPag} pág, +${bonoSeg} s) · «${this.rivalCfg.dialogos.pierde_entrega}»`);
    } else {
      this.hud.avisar(et + ' +' + g + ' páginas en juego');
    }
    this.fase = 'elegir'; this._elegir();
  }
  /* ---- el ciclo ---- */
  iniciar() {
    if (this.activa) return;
    this._quitarSobre(); this._quitarRival();
    const J = this.jugador.e;
    Object.assign(this, { activa: true, fase: 'recoger', reloj: plazo(this.cfg.reloj_inicial_s), nivel: 0, entregas: 0, bote: 0, golpes: 0, escudo: 0, iman: 0, lanzamientos: 0, rivalGanados: 0, rivalPresentado: false, resultado: null, buzon: null, vAntes: J.velocidad });
    this.A = this._punto([J.x, J.z], this.cfg.distancia_recogida_m); this.B = null;
    if (!this.A) { this.activa = false; this.fase = 'inactiva'; this.hud.avisar('No hay calles cerca para una racha'); return; }
    this._aro('recoger', this.A);
    this.guardado.racha.partidas++;
    if (!this.guardado.racha.tutorial) { this.hud.hablar(this.cfg.guion.filter(l => l.escena === 'orbe_tutorial_racha')); this.guardado.racha.tutorial = true; }
    this.hud.avisar('¡Racha editorial! Ve al aro azul');
    this.sonido.tocar('zone'); this.alGuardar();
  }
  cuadro(dt) {
    if (!this.activa) return;
    const J = this.jugador.e, aqui = [J.x, J.z], llega = q => q && Math.hypot(q[0] - J.x, q[1] - J.z) < this.cfg.radio_aro_m;
    /* el reloj de cierre de edición (no corre mientras se elige una mejora: el juego está en pausa) */
    this.reloj -= dt; if (this.iman > 0) { this.iman -= dt; if (this.iman <= 0) this.coleccionables.radioIman = 0; }
    /* vuelo parabólico del sobre lanzado rodando */
    if (this.sobre) {
      const s = this.sobre; s.t += dt;
      const u = Math.min(1, s.t / s.dur);
      const x = s.p0[0] + (s.p1[0] - s.p0[0]) * u;
      const z = s.p0[2] + (s.p1[2] - s.p0[2]) * u;
      const y = s.p0[1] + (s.p1[1] - s.p0[1]) * u + 4 * u * (1 - u) * s.arco;
      s.g.position.set(x, y, -z);
      s.g.rotation.y += dt * 11; s.g.rotation.x = Math.sin(u * Math.PI) * 0.5;
      if (u >= 1) {
        const tipo = s.tipo; this._quitarSobre();
        if (tipo === 'buzon') { this.lanzamientos++; return this._fin(true, 'asegurada'); }
        if (tipo === 'entregar') { this._completarEntrega(true); return; }
      }
    }
    /* movimiento del Repartidor Rival */
    if (this.rival) this._pasoRival(dt);
    /* un golpe fuerte: la velocidad cae de golpe */
    if (this.vAntes - J.velocidad > this.cfg.golpe_fuerte_m_s) {
      this.golpes++;
      if (this.escudo > 0) { this.escudo--; this.hud.avisar('El escudo de cartón aguantó el golpe'); }
      else if (this.nivel > 0) { this.nivel--; this.hud.avisar('¡Golpe! La racha baja a ' + X(this.multiplicador)); this.sonido.tocar('crash'); }
    }
    this.vAntes = J.velocidad;
    if (this.reloj <= 0) return this._fin(false, 'cierre');
    if (this.fase === 'recoger' && !this.sobre && llega(this.buzon)) return this._fin(true, 'asegurada');
    if (this.fase === 'recoger' && llega(this.A)) {
      this.fase = 'entregar'; this._quitarAro('recoger'); this._quitarAro('buzon'); this._quitarFlecha('buzon'); this.buzon = null;
      this.B = this._punto(this.A, this.cfg.distancia_entrega_m, [aqui]); this._aro('entregar', this.B);
      this.hud.avisar('¡Lote recogido! Llévalo al aro dorado'); this.sonido.tocar('gift'); this.alFiesta(12);
      this._iniciarRival();
    } else if (this.fase === 'entregar' && !this.sobre && llega(this.B)) {
      this._completarEntrega(false);
    }
    this._dibujar(dt);
  }
  /* las mejoras: dos tarjetas grandes; el juego espera en pausa mientras se elige */
  _elegir() {
    const M = [...this.cfg.mejoras], dos = [];
    while (dos.length < 2 && M.length) dos.push(M.splice(Math.floor(this.r() * M.length), 1)[0]);
    this.ofrecidas = dos.map(m => m.id);
    this.alPausa(true);
    const html = '<p class="d">Toca una. Después: el <b>aro azul</b> para encadenar otra entrega (' + X(this.cfg.multiplicadores[Math.min(this.nivel, this.cfg.multiplicadores.length - 1)]) + ') o el <b>buzón verde</b> para asegurar ' + this.bote + ' páginas.</p><div class="lista">' +
      dos.map(m => `<button class="b56 mejora" data-m="${m.id}"><span class="t">${m.icono} ${esc(m.nombre)}</span><span class="d">${esc(m.efecto)}</span></button>`).join('') + '</div>';
    const c = this.hud.abrirPanel('Entrega ' + this.entregas + ' · elige una mejora', html, () => this._despues(null));
    c.querySelectorAll('button[data-m]').forEach(b => b.addEventListener('click', () => { this.hud.alCerrarPanel = null; this.hud.cerrarPanel(); this._despues(b.dataset.m); }));
  }
  _despues(id) {
    if (id === 'iman') { this.iman = 45; this.coleccionables.radioIman = 6; }
    if (id === 'brisa') this.jugador.extraVel = 1.15;
    if (id === 'tiempo') this.reloj += 12;
    if (id === 'escudo') this.escudo += 2;
    if (id === 'goma') this.jugador.extraManejo = 1.3;
    if (id) this.hud.avisar('Mejora: ' + this.cfg.mejoras.find(m => m.id === id).nombre);
    this.fase = 'recoger';
    this.A = this._punto(this.B, this.cfg.distancia_recogida_m, [this.B]);
    this.buzon = this._punto(this.B, this.cfg.distancia_buzon_m, [this.B, this.A].filter(Boolean));
    if (this.A) this._aro('recoger', this.A);
    if (this.buzon) this._aro('buzon', this.buzon);
    this.alPausa(false);
  }
  _fin(asegurada, motivo) {
    const J = this.jugador;
    this._quitarSobre(); this._quitarRival();
    for (const t of Object.keys(this.aros)) this._quitarAro(t);
    for (const t of Object.keys(this.flechas)) this._quitarFlecha(t);
    J.extraVel = 1; J.extraManejo = 1; this.coleccionables.radioIman = 0;
    const R = this.guardado.racha, ganado = asegurada ? this.bote : 0, record = asegurada && ganado > R.record;
    if (asegurada) { this.guardado.paginas += ganado; if (record) R.record = ganado; }
    this.resultado = { asegurada, motivo, entregas: this.entregas, ganado, perdido: asegurada ? 0 : this.bote, record, lanzamientos: this.lanzamientos, rivalGanados: this.rivalGanados };
    this.activa = false; this.fase = 'fin'; this.hud.mision(null);
    this.sonido.tocar(asegurada ? 'rank' : 'dmiss'); if (asegurada) this.alFiesta(40); this.alGuardar();
    const titulo = asegurada ? (record ? '¡Racha asegurada · récord!' : '¡Racha asegurada!') : motivo === 'cierre' ? 'Cierre de edición' : 'Racha terminada';
    const texto = asegurada ? `Aseguraste <b>${ganado} páginas</b> con ${entregas(this.entregas)}.` : `Se perdieron <b>${this.bote} páginas</b> sin asegurar (${entregas(this.entregas)}).`;
    const c = this.hud.abrirPanel(titulo, `<p>${texto}</p><p class="d">Tu récord: ${R.record} páginas aseguradas en una racha.</p><div class="lista"><button id="r-otra" class="b56 primario">Otra racha</button><button id="r-seguir" class="b48">Seguir explorando</button></div>`, () => this.alPausa(false));
    this.alPausa(true);
    c.querySelector('#r-otra').addEventListener('click', () => { this.hud.alCerrarPanel = null; this.hud.cerrarPanel(); this.alPausa(false); this.iniciar(); });
    c.querySelector('#r-seguir').addEventListener('click', () => this.hud.cerrarPanel());
  }
  terminar() { if (this.activa) this._fin(false, 'abandonada'); }
  /* las flechas que flotan alrededor del jugador (una por objetivo) y el panel de la racha */
  _dibujar(dt) {
    const J = this.jugador.e, t = performance.now() / 1000, objetivos = this.fase === 'entregar' ? [['entregar', this.B]] : [['recoger', this.A], ['buzon', this.buzon]];
    for (const tipo of ['recoger', 'entregar', 'buzon']) if (!objetivos.some(([k, q]) => k === tipo && q)) this._quitarFlecha(tipo);
    for (const [tipo, q] of objetivos) {
      if (!q) continue;
      const ang = Math.atan2(q[0] - J.x, q[1] - J.z), f = this._flecha(tipo), r = 2.6;
      f.position.set(J.x + Math.sin(ang) * r, J.y + 0.9 + Math.sin(t * 4) * 0.08, -(J.z + Math.cos(ang) * r));
      f.lookAt(J.x + Math.sin(ang) * (r + 3), J.y + 0.9, -(J.z + Math.cos(ang) * (r + 3)));
    }
    for (const a of Object.values(this.aros)) a.anillo.rotation.y += dt * 1.2;
    const q = this.fase === 'entregar' ? this.B : this.A, dist = q ? Math.hypot(q[0] - J.x, q[1] - J.z) : null;
    const notaRival = this.rival && this.B ? (this.rival.llego ? ' · ⚡ Rival llegó' : ' · ⚡ Rival a ' + Math.round(Math.hypot(this.B[0] - this.rival.x, this.B[1] - this.rival.z)) + ' m') : '';
    const paso = this.fase === 'entregar' ? 'Lleva el lote al aro dorado · en juego: ' + this.bote + ' páginas' + notaRival
      : this.buzon ? 'Aro azul: otra entrega (' + X(this.multiplicador) + ') · buzón verde: asegura ' + this.bote + ' páginas' : 'Recoge el lote en el aro azul';
    this.hud.mision({ nombre: 'Racha ' + X(this.multiplicador) + ' · ' + entregas(this.entregas), paso, dist, flecha: '', reloj: Math.max(0, this.reloj) });
  }
  estado() {
    const rv = this.rival;
    return { activa: this.activa, fase: this.fase, reloj: this.activa ? Math.round(this.reloj * 10) / 10 : null, multiplicador: this.activa ? this.multiplicador : null, entregas: this.entregas || 0, bote: this.bote || 0,
      objetivo: this.fase === 'entregar' ? this.B : this.A, buzon: this.buzon || null, ofrecidas: this.ofrecidas || null, resultado: this.resultado, record: this.guardado.racha.record,
      lanzamientos: this.lanzamientos || 0, sobreEnVuelo: !!this.sobre, puedeLanzar: !!this.puedeLanzar(),
      rival: { activo: !!rv, nombre: this.rivalCfg.nombre, llego: !!rv?.llego, ganados: this.rivalGanados || 0, x: rv ? Math.round(rv.x * 10) / 10 : null, z: rv ? Math.round(rv.z * 10) / 10 : null, distMeta: rv && this.B ? Math.round(Math.hypot(this.B[0] - rv.x, this.B[1] - rv.z)) : null } };
  }
}
