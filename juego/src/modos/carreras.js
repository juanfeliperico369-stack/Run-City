/* Run City · las carreras de carros (13‑dic, N4 del pedido del autor: docs/PEDIDO-DEL-AUTOR-13DIC.md § 4.2).
   El autor pidió para Run City «la forma de manejo y de carreras que ya contienen muchos juegos de carreras conocidos», para lo
   que será Turno Cero. Solo se toman las mecánicas (§ 5 del pedido): ningún nombre, arte, música ni pista de esos juegos.
   Tres modos, cada uno con su perfil del manejo del motor (motor/src/fisica/manejo-carrera.js) y su carro (dinamica.js):
   - Callejera (perfil «calle», el deportivo): el nitro, que se llena derrapando, en el rebufo y pasando raspando a un rival, y
     el derrape con el freno de mano.
   - Gran premio (perfil «pista», el monoplaza): la carga aerodinámica, el aire sucio detrás de otro, las llantas que se gastan
     (se cambian en el box de los pits, con el limitador puesto) y el botón de adelantar, que se gana a menos de un segundo del de
     adelante en el punto de detección y se usa en la recta.
   - Rueda a rueda (perfil «óvalo», el turismo): el rebufo largo, el tándem (empujar al de adelante sin golpearlo) y el aire del lado.
   El circuito (circuitos.js) se cierra sobre las avenidas de Orbe cerca del jugador:
   - las vallas van en el borde de la calzada, rojas y blancas, y naranjas en el lado de adentro de los ápices;
   - el pórtico de la salida lleva sus cinco luces;
   - en el gran premio, unos conos separan el carril de los pits.
   Nada se pinta en el suelo. Durante la carrera el tráfico se aparta (se esconde) y vuelve al terminar. Cinco rivales corren sobre
   la línea con la misma física. Las ayudas (el control de tracción y el adelantar solo) se pueden quitar.
   Coordenadas de datos: [x, z], con z al norte; en la escena, z = −z. Rumbo 0 = +z. */
import { pintar } from '../iconos.js';
import { THREE, crearManejo, rebufo, pasoManejo, aplicarDinamica, sacudir, NITRO } from '../motor.js';
import { perfilDinamico } from '../dinamica.js';
import { trazarCircuito, tramosDeCarrera, puntoEn, proyectarEn, rumboEn, Rival } from '../circuitos.js';
import { carroCarrera, ESCALA_REAL } from '../../../comun/modelos/vehiculos.js';
import { material as materialModelos } from '../../../comun/modelos/personaje.js';
import { Malla } from '../../../comun/modelos/malla.js';

/* los modos: el perfil del manejo, el carro de dinamica.js, su modelo y la velocidad media para contar las vueltas (m/s) */
export const CARRERAS = Object.freeze({
  calle: Object.freeze({ titulo: 'Callejera', icono: '🏁', sub: 'Nitro, derrape y pasar raspando', perfil: 'calle', coche: 'deportivo', modelo: 'calle', vprom: 26 }),
  pista: Object.freeze({ titulo: 'Gran premio', icono: '🏎', sub: 'Llantas, pits, rebufo y el botón de adelantar', perfil: 'pista', coche: 'formula', modelo: 'formula', vprom: 34 }),
  ovalo: Object.freeze({ titulo: 'Rueda a rueda', icono: '🚘', sub: 'En pelotón: el rebufo largo, el tándem y el aire del lado', perfil: 'ovalo', coche: 'stock', modelo: 'stock', vprom: 30 })
});
/* los rivales: nombres de aquí y pinturas sin marcas; la habilidad baja su agarre en las curvas y su tope en las rectas */
export const RIVALES = Object.freeze([
  { nombre: 'Mariana', pintura: '#c0392b', habilidad: 0.97 }, { nombre: 'Julián', pintura: '#2e5eaa', habilidad: 0.95 },
  { nombre: 'Valentina', pintura: '#f0b429', habilidad: 0.93 }, { nombre: 'Andrés', pintura: '#2f8a3f', habilidad: 0.91 },
  { nombre: 'Camila', pintura: '#e8e4c4', habilidad: 0.89 }
].map(Object.freeze));
export const PINTURA_TU = '#0e6378';
/* la cuenta: una luz cada 0,8 s y, con las cinco prendidas, se apagan juntas al azar entre 0,4 y 1,2 s después */
export const CUENTA = Object.freeze({ luz_s: 0.8, luces: 5, espera: Object.freeze([0.4, 1.2]) });
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const angDif = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const reloj = s => Math.floor(s / 60) + ':' + (s % 60).toFixed(1).padStart(4, '0');
const ordinal = n => n + '.º';

/* ---------- funciones puras (para las pruebas) ---------- */
/** Las vueltas para una carrera de 1 a 4 minutos: unas 170 s con la velocidad media del carro, de 1 a 3. */
export const vueltasPara = (L, tipo) => Math.max(1, Math.min(3, Math.round(170 / (L / (CARRERAS[tipo]?.vprom || 28)))));
/** La parrilla: dos columnas detrás de la línea, una fila cada 8 m. La casilla 3 es la del jugador. */
export function parrilla(C, n = RIVALES.length + 1) {
  return Array.from({ length: n }, (_, k) => {
    const s = C.L - 8 - 8 * Math.floor(k / 2), i = Math.floor(s / C.h) % C.N;
    return { s, d: (k % 2 ? 1 : -1) * limitar(C.ancho[i] / 2 - 1.6, 1.2, 2.6) };
  });
}
/** Lo que s1 avanzó desde s0 en una vuelta de largo L (negativo si retrocedió), en (−L/2, L/2]. */
export const deltaS = (s0, s1, L) => ((((s1 - s0) % L) + L + L / 2) % L) - L / 2;
/** Si de s0 a s1, hacia adelante, se cruzó el punto p. */
export const cruza = (s0, s1, p, L) => { const d = deltaS(s0, s1, L); if (d <= 0) return false; const a = (((p - s0) % L) + L) % L; return a > 0 && a <= d; };
/** Si s está en el tramo de a a b (que puede pasar por la línea). */
export const enTramo = (s, a, b) => (a <= b ? s >= a && s <= b : s >= a || s <= b);
/** El avance de un corredor: las vueltas enteras y lo que lleva de esta. En la parrilla (vueltas 0) va en negativo. */
export const avance = (vueltas, s, L) => (vueltas - 1) * L + s;
/** El orden: primero los que terminaron, por su tiempo; después los demás, por su avance. Devuelve los id. */
export function puestos(lista) {
  return [...lista].sort((a, b) => {
    const fa = a.fin != null, fb = b.fin != null;
    if (fa !== fb) return fa ? -1 : 1;
    return fa ? a.fin - b.fin : b.av - a.av;
  }).map(c => c.id);
}

export class Carreras {
  constructor({ escena, mundo, jugador, hud, sonido, gps, trafico, guardado, alGuardar, alColocar, azar = Math.random }) {
    Object.assign(this, { escena, mundo, jugador, hud, sonido, gps, trafico, guardado, alGuardar, alColocar, azar });
    this.activo = false; this.fase = null; this.tipo = null; this.resultado = null; this.alTerminar = null;
    this.pulsos = { nitro: false, adelantar: false }; this.mano = false; this._geos = new Map();
    this._dom();
  }
  get registro() { return this.guardado.carreras; }

  /* el HUD de la carrera (arriba a la izquierda, donde va la misión), las luces de la salida (arriba, en el centro) y sus botones,
     que entran a la grilla de #botones solo durante la carrera */
  _dom() {
    const hud = typeof document !== 'undefined' && document.getElementById('hud'); if (!hud) { this.el = null; return; }
    const caja = document.createElement('div'); caja.id = 'cr-hud'; caja.hidden = true;
    caja.innerHTML = '<div class="cr-fila"><b id="cr-puesto">—</b><span id="cr-vuelta"></span><span id="cr-tiempo">0:00.0</span></div>'
      + '<div class="cr-medidor" id="cr-m-nitro" hidden><span>Nitro</span><i><b></b></i></div>'
      + '<div class="cr-medidor" id="cr-m-llantas" hidden><span>Llantas</span><i><b></b></i></div>'
      + '<div class="cr-fila cr-chips"><span id="cr-rebufo" hidden>Rebufo</span><span id="cr-adelantar" hidden>Adelantar</span><span id="cr-box" hidden>Pits</span></div>';
    hud.append(caja);
    const luces = document.createElement('div'); luces.id = 'cr-luces'; luces.hidden = true; luces.setAttribute('aria-hidden', 'true');
    luces.innerHTML = '<i></i><i></i><i></i><i></i><i></i>'; hud.append(luces);
    const B = document.getElementById('botones');
    const boton = (id, icono, etiqueta, clase = 'b48') => { const b = document.createElement('button'); b.id = id; b.className = clase + ' cr-b'; b.hidden = true; pintar(b, icono, etiqueta); B?.prepend(b); return b; };   /* B7: la misma familia de íconos */
    const bAdelantar = boton('cr-b-adelantar', 'adelantar', 'Adelantar'), bDerrape = boton('cr-b-derrape', 'derrapar', 'Derrapar con el freno de mano'), bNitro = boton('cr-b-nitro', 'nitro', 'Nitro', 'b56');
    bNitro.addEventListener('pointerdown', e => { e.preventDefault(); this.pulsos.nitro = true; });
    bAdelantar.addEventListener('pointerdown', e => { e.preventDefault(); this.pulsos.adelantar = true; });
    bDerrape.addEventListener('pointerdown', e => { e.preventDefault(); this.mano = true; });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) bDerrape.addEventListener(ev, () => { this.mano = false; });
    /* las teclas: N o Mayúsculas, el nitro; F, adelantar. El derrape es la barra espaciadora (la que sostiene, jugador.sosteniendo) */
    addEventListener('keydown', e => {
      if (!this.activo || e.repeat) return;
      if (e.code === 'KeyN' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.pulsos.nitro = true;
      else if (e.code === 'KeyF') this.pulsos.adelantar = true;
    });
    addEventListener('blur', () => { this.mano = false; });
    const $ = id => document.getElementById(id);
    this.el = { caja, luces, lamparas: [...luces.children], puesto: $('cr-puesto'), vuelta: $('cr-vuelta'), tiempo: $('cr-tiempo'),
      nitro: $('cr-m-nitro'), llantas: $('cr-m-llantas'), rebufo: $('cr-rebufo'), adelantar: $('cr-adelantar'), box: $('cr-box'),
      bNitro, bDerrape, bAdelantar };
  }

  /** Arma la carrera cerca del jugador: el circuito, la parrilla, los rivales y la cuenta. Devuelve false si aquí no se puede. */
  async empezar(tipo) {
    const T = CARRERAS[tipo]; if (!T || this.activo) return false;
    let red = this.gps?.red || null;
    if (!red && this.gps?.cargar) { try { red = await this.gps.cargar(); } catch { red = null; } }
    if (!red?.tramos?.length) { this.hud.avisar('🏁 Las calles todavía están cargando: prueba en un momento'); return false; }
    const j = this.jugador, e = j.e, C = trazarCircuito(tramosDeCarrera(red.tramos), [e.x, e.z], { rumbo: e.rumbo });
    if (!C) { this.hud.avisar('🏁 Aquí no se cierra un circuito: acércate a una avenida'); return false; }
    const R = this.registro;
    Object.assign(this, { tipo, T, C, total: vueltasPara(C.L, tipo), D: perfilDinamico(T.coche), x: null, rb: null, resultado: null });
    this.m = crearManejo(T.perfil, { ayudas: R.ayudas !== false, compuesto: T.perfil === 'pista' ? 'blanda' : 'media' });
    this.largo = T.modelo === 'formula' ? 5.4 : 4.4;
    /* la parrilla: el jugador en la casilla 3, los rivales en las demás */
    const G = parrilla(C);
    this.rivales = RIVALES.map((r, k) => {
      const g = G[k < 3 ? k : k + 1];
      return new Rival(C, { s: g.s, d: g.d, D: this.D, manejo: crearManejo(T.perfil, { ayudas: true, compuesto: this.m.compuesto }), habilidad: r.habilidad, id: k, azar: this.azar });
    });
    for (const r of this.rivales) { r.fin = null; r._sAnt = r.s; r._dS = null; }
    /* el jugador en su casilla, en el carro de carreras (se presta: al terminar vuelve al suyo) */
    this.vehAntes = j.id;
    j.cambiarVehiculo('auto');
    const p = puntoEn(C, G[3].s, G[3].d);
    Object.assign(e, { x: p.x, z: p.z, rumbo: p.rumbo, velocidad: 0, giro: 0, vy: 0, impulsos: 0, chocando: 0, caida: 0, freno: 0, enSuelo: true });
    e.y = this.mundo.superficie(p.x, p.z).h; j.prev = { ...e };
    j.ajusteDinamica = () => (this.x ? aplicarDinamica(this.D, this.x) : this.D);
    this.sJ = G[3].s; this.dJ = G[3].d; this.vueltas = 0; this.puesto = 4; this.fin = null; this.orden = [];
    this.t = 0; this.tVuelta = 0; this.mejorVuelta = 0; this.ultimaVuelta = 0; this.golpes = 0; this.raspones = 0;
    this._tGolpe = -9; this._tContacto = -9; this._tPuesto = -9; this._tReves = -9; this._reves = 0; this.casi = false; this.deteccion = false;
    this.enPits = false; this._pitsAvisado = false; this._derrapaba = false; this.luces = 0;
    this.espera = CUENTA.espera[0] + this.azar() * (CUENTA.espera[1] - CUENTA.espera[0]);
    /* el tráfico se aparta mientras dura la carrera */
    this._trafico = this.trafico ? { activo: this.trafico.activo, visible: this.trafico.capa?.raiz?.visible ?? true } : null;
    if (this.trafico) { this.trafico.activo = false; if (this.trafico.capa?.raiz) this.trafico.capa.raiz.visible = false; }
    this._armarEscena();
    this._vestirJugador();
    this.activo = true; this.fase = 'cuenta';
    if (this.gps) this.gps.circuito = { pts: [...C.pts, C.pts[0]], puntos: () => this.rivales.map((r, k) => { const q = r.pos; return [q.x, q.z, RIVALES[k].pintura]; }) };
    this._mostrarHud(true);
    this.alColocar?.();
    this.hud.avisar(T.icono + ' ' + T.titulo + ' · ' + this.total + (this.total === 1 ? ' vuelta' : ' vueltas') + ' de ' + (C.L / 1000).toFixed(1).replace('.', ',') + ' km: ¡atento a las luces!');
    return true;
  }

  /* ---------- lo que se ve ---------- */
  _geo(modelo, pintura) {
    const k = modelo + pintura; let g = this._geos.get(k);
    if (!g) { g = carroCarrera(pintura, modelo).geometria(); this._geos.set(k, g); }
    return g;
  }
  /* el carro de carreras en el modelo del jugador (el carro de siempre se esconde). Si algo rehace el modelo, se vuelve a poner */
  _vestirJugador() {
    const mo = this.jugador.modelo; this._modeloJ = mo;
    if (!mo?.vehiculo) return;
    mo.vehiculo.visible = false;
    const malla = new THREE.Mesh(this._geo(this.T.modelo, PINTURA_TU), materialModelos()); malla.castShadow = true;
    if (this.T.modelo === 'formula') malla.scale.setScalar(1 / (mo.escalaVehiculo || 1));
    const fuego = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.75, 8), new THREE.MeshBasicMaterial({ color: 0xff8a2a }));
    fuego.rotation.x = Math.PI / 2; fuego.position.set(0, 0.45, this.T.modelo === 'formula' ? 3.1 : 2.15); fuego.visible = false;
    malla.add(fuego); mo.vehiculo.parent.add(malla);
    this.mallaJ = malla; this.fuego = fuego;
  }
  _armarEscena() {
    const C = this.C, M = this.mundo;
    this.grupo = new THREE.Group(); this.grupo.name = 'carrera'; this.escena.add(this.grupo);
    /* los rivales */
    const esc = this.T.modelo === 'formula' ? 1 : ESCALA_REAL.auto;
    this.mallas = this.rivales.map((r, k) => {
      const mm = new THREE.Mesh(this._geo(this.T.modelo, RIVALES[k].pintura), materialModelos());
      mm.scale.setScalar(esc); mm.rotation.order = 'YXZ'; mm.castShadow = true; this.grupo.add(mm); mm.userData.y = null; return mm;
    });
    /* el lado de adentro de cada curva (+1 a la derecha) y los ápices: el radio mínimo en ±40 m, si baja de 70 m */
    const ladoDentro = i => { const a = C.rumbo[(i - 3 + C.N) % C.N], b = C.rumbo[(i + 3) % C.N]; return Math.sign(angDif(a, b)); };
    const apice = new Set(), v = Math.round(40 / C.h);
    for (let i = 0; i < C.N; i++) {
      const r = C.radio[i]; if (r > 70) continue;
      let minimo = true; for (let j = -v; j <= v && minimo; j++) if (C.radio[(i + j + C.N) % C.N] < r) minimo = false;
      if (minimo) for (let j = -4; j <= 4; j++) apice.add((i + j + C.N) % C.N);
    }
    /* las vallas: un bloque cada 2 m a cada lado, en el borde de la calzada. Adentro de una curva más cerrada que su ancho no van
       (se cruzarían consigo mismas). La altura sigue la vía (también en los puentes) */
    const paso = 2, n = Math.floor(C.L / paso), V = [];
    let h = M.superficie(C.pts[0][0], C.pts[0][1]).h;
    for (let k = 0; k < n; k++) {
      const s = k * paso, i = Math.floor(s / C.h) % C.N, q = puntoEn(C, s, 0), w = C.ancho[i] / 2 + 0.3, dentro = ladoDentro(i);
      h = M.superficie(q.x, q.z, h, false).h;
      for (const sg of [-1, 1]) {
        if (sg === dentro && w > 0.8 * C.radio[i]) continue;
        const p = puntoEn(C, s, sg * w), naranja = sg === dentro && apice.has(i);
        V.push([p.x, M.superficie(p.x, p.z, h, false).h, p.z, p.rumbo, k % 2 ? 0xf2f2ee : naranja ? 0xf08a24 : 0xc0392b]);
      }
    }
    const instancias = (geo, mat, lista, nombre) => {
      const I = new THREE.InstancedMesh(geo, mat, lista.length), o = new THREE.Object3D(), c = new THREE.Color();
      lista.forEach(([x, y, z, r, col], k) => { o.position.set(x, y, -z); o.rotation.set(0, -r, 0); o.updateMatrix(); I.setMatrixAt(k, o.matrix); I.setColorAt(k, c.setHex(col)); });
      I.instanceMatrix.needsUpdate = true; if (I.instanceColor) I.instanceColor.needsUpdate = true;
      I.receiveShadow = true; I.name = nombre; this.grupo.add(I); return I;
    };
    const gv = new THREE.BoxGeometry(0.42, 0.78, paso - 0.12); gv.translate(0, 0.39, 0);
    instancias(gv, new THREE.MeshLambertMaterial({ color: 0xffffff }), V, 'vallas');
    /* los conos del carril de los pits (solo en el gran premio): a 3,4 m del borde derecho, desde 90 m antes de la línea hasta 60 m después */
    if (this.m.P.llantas) {
      const K = [];
      for (let s = C.pits.desde; ; s += 6) {
        const ss = s % C.L; if (!enTramo(ss, C.pits.desde, C.pits.hasta)) break;
        const i = Math.floor(ss / C.h) % C.N, p = puntoEn(C, ss, C.ancho[i] / 2 - 3.4);
        K.push([p.x, M.superficie(p.x, p.z).h, p.z, p.rumbo, 0xf08a24]);
        if (K.length > 40) break;
      }
      const gc = new THREE.ConeGeometry(0.2, 0.62, 10); gc.translate(0, 0.31, 0);
      instancias(gc, new THREE.MeshLambertMaterial({ color: 0xffffff }), K, 'conos-pits');
    }
    /* el pórtico de la salida, con la bandera de cuadros y las cinco luces mirando a la parrilla */
    const q = puntoEn(C, 0, 0), w = C.ancho[0] / 2 + 0.9, m = new Malla();
    for (const sx of [-1, 1]) m.caja(sx * w, 2.9, 0, 0.45, 5.8, 0.45, '#2b2f36');
    m.caja(0, 5.65, 0, 2 * w + 0.45, 0.75, 0.5, '#e8e4c4');
    const cuadros = Math.max(4, Math.round((2 * w) / 0.5));
    for (let k = 0; k < cuadros; k++) for (let f = 0; f < 2; f++) m.caja(-w + 0.25 + k * ((2 * w) / cuadros), 5.47 + f * 0.25, 0.26, (2 * w) / cuadros, 0.25, 0.02, (k + f) % 2 ? '#111111' : '#f4f4f0');
    const portico = new THREE.Mesh(m.geometria(), materialModelos()); portico.castShadow = true;
    portico.position.set(q.x, M.superficie(q.x, q.z).h, -q.z); portico.rotation.y = -q.rumbo; this.grupo.add(portico);
    this.lamparas = Array.from({ length: CUENTA.luces }, (_, k) => {
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0x3a0d0d }));
      l.position.set((k - 2) * 0.55, 4.95, 0.3); portico.add(l); return l;
    });
  }
  _dibujar() {
    const M = this.mundo;
    this.rivales.forEach((r, k) => {
      const mm = this.mallas[k], q = r.pos, f = 1.6, sx = Math.sin(q.rumbo), sz = Math.cos(q.rumbo);
      const y0 = mm.userData.y ?? M.superficie(q.x, q.z).h, y = M.superficie(q.x, q.z, y0, false).h;
      const hF = M.superficie(q.x + sx * f, q.z + sz * f, y, false).h, hB = M.superficie(q.x - sx * f, q.z - sz * f, y, false).h;
      mm.userData.y = y; mm.position.set(q.x, y, -q.z);
      mm.rotation.set(Math.atan2(hF - hB, 2 * f), -q.rumbo, limitar(-r.w * r.v * 0.004, -0.06, 0.06));
    });
    if (this.mallaJ) { this.mallaJ.rotation.y = -this.m.deriva * this.m.derrape; this.fuego.visible = this.m.nitroT > 0; }
  }
  _mostrarHud(si) {
    if (typeof document === 'undefined') return;
    document.body.classList.toggle('en-circuito', si);
    if (!this.el) return;
    const P = this.m?.P || {};
    this.el.caja.hidden = !si; this.el.luces.hidden = !si;
    this.el.nitro.hidden = !si || !P.nitro; this.el.llantas.hidden = !si || !P.llantas;
    this.el.bNitro.hidden = !si || !P.nitro; this.el.bDerrape.hidden = !si || !P.derrape; this.el.bAdelantar.hidden = !si || !P.adelantar;
    for (const l of this.el.lamparas) l.className = '';
    if (!si) for (const k of ['rebufo', 'adelantar', 'box']) this.el[k].hidden = true;
  }

  /* ---------- el paso de la carrera (antes y después de jugador.paso) ---------- */
  /** Los controles del jugador: en la cuenta, el carro se queda quieto en su casilla. */
  control(ctrl) { return this.fase === 'cuenta' ? { ...ctrl, mx: 0, my: 0, giro: 0, auto: false, freno: true } : ctrl; }
  /** Antes del paso del jugador: el aire de los demás, el nitro, el derrape, el adelantar y los pits (el manejo del motor). */
  antes(dt, ctrl) {
    if (!this.activo || this.fase === 'cuenta') return;
    const e = this.jugador.e, C = this.C, P = this.m.P, i = Math.floor(this.sJ / C.h) % C.N;
    this.rb = rebufo({ x: e.x, z: e.z, rumbo: e.rumbo, v: e.velocidad }, this.rivales.map(r => r.pos), this.m.perfil);
    const giro = (ctrl?.manejo === 'manubrio' || ctrl?.manejo === 'avanza') ? limitar(ctrl.manejo === 'avanza' ? ctrl.giro || 0 : ctrl.mx || 0, -1, 1) : limitar((e.giro || 0) / 0.6, -1, 1);
    const enPits = !!P.llantas && enTramo(this.sJ, C.pits.desde, C.pits.hasta) && this.dJ > C.ancho[i] / 2 - 3.6;
    if (enPits && !this._pitsAvisado) { this._pitsAvisado = true; this.hud.avisar('🔧 Pits: el limitador está puesto. Para en el box, junto a la línea, para cambiar las llantas'); }
    if (!enPits) this._pitsAvisado = false;
    this.enPits = enPits;
    const ev = { rebufo: this.rb, casi: this.casi, deteccion: this.deteccion, brecha_s: this._brecha(-1), vuelta: this.vueltas,
      zona: enTramo(this.sJ, C.zona.desde, C.zona.hasta), pits: enPits, box: enPits && enTramo(this.sJ, C.pits.box[0], C.pits.box[1]) };
    this.casi = false; this.deteccion = false;
    const c = { giro, frenoMano: this.mano || !!this.jugador.sosteniendo, nitro: this.pulsos.nitro, adelantar: this.pulsos.adelantar, compuesto: 'blanda' };
    this.pulsos.nitro = false; this.pulsos.adelantar = false;
    this.x = pasoManejo(this.m, { v: e.velocidad, w: e.giro || 0, agarreMax: this.D.agarre }, c, dt, ev);
    for (const x of this.x.eventos) {
      if (x === 'nitro') this.sonido?.tocar('power');
      else if (x === 'adelantar-listo') { this.hud.avisar('⇈ Adelantar listo: úsalo en la recta que viene'); this.sonido?.tocar('zone'); }
      else if (x === 'llantas') { this.hud.avisar('🔧 ¡Llantas nuevas! Sal de los pits'); this.sonido?.tocar('buy'); }
      else if (x === 'golpe' && this.rb.lider >= 0) { sacudir(this.rivales[this.rb.lider].m, 0.6); this._golpe(); }
    }
    if (this.m.derrapando && !this._derrapaba) this.sonido?.tocar('brake');
    this._derrapaba = this.m.derrapando;
  }
  /** Después del paso del jugador: las vallas, la vuelta, los rivales, los toques, los puestos, el HUD y la meta. */
  despues(dt) {
    if (!this.activo) return;
    if (this.jugador.modelo !== this._modeloJ) this._vestirJugador();
    this.t += dt;
    if (this.fase === 'cuenta') { this._cuenta(); this._dibujar(); this._hud(); return; }
    const e = this.jugador.e, C = this.C;
    /* 1. dónde va el jugador sobre la línea; las vallas no se atraviesan; la vuelta */
    const s0 = this.sJ, q = proyectarEn(C, [e.x, e.z], s0), lim = q.ancho / 2 - 0.95;
    let d = q.d;
    if (Math.abs(d) > lim) { this._pared(q, lim); d = Math.sign(d) * lim; }
    const ds = deltaS(s0, q.s, C.L);
    if (ds > 0 && q.s < s0) this._linea();
    else if (ds < 0 && q.s > s0) this.vueltas--;
    this.deteccion = cruza(s0, q.s, C.deteccion, C.L);
    this.sJ = q.s; this.dJ = d;
    /* al revés: más de 110° contra la pista, andando, por más de 1,5 s */
    const contra = Math.abs(angDif(rumboEn(C, this.sJ), e.rumbo)) > 1.9 && e.velocidad > 3;
    this._reves = contra ? this._reves + dt : 0;
    if (this._reves > 1.5 && this.t - this._tReves > 4) { this._tReves = this.t; this.hud.avisar('⟲ Vas al revés: da la vuelta'); this.sonido?.tocar('warn'); }
    /* 2. los rivales, con el aire de todos */
    const todos = [{ x: e.x, z: e.z, rumbo: e.rumbo, v: e.velocidad }, ...this.rivales.map(r => r.pos)];
    this.rivales.forEach((r, k) => {
      const ex = { vuelta: r.vueltas, zona: enTramo(r.s, C.zona.desde, C.zona.hasta), deteccion: cruza(r._sAnt, r.s, C.deteccion, C.L), brecha_s: this._brecha(k) };
      r._sAnt = r.s;
      r.paso(dt, todos.filter((_, j) => j !== k + 1), ex);
      if (r.vueltas > this.total && r.fin == null) r.fin = this.t;
    });
    /* 3. los toques con el jugador (se apartan de lado y se reparten la velocidad) y pasar raspando sin tocar */
    for (const r of this.rivales) {
      const dS = deltaS(this.sJ, r.s, C.L), dD = r.d - this.dJ;
      if (Math.abs(dS) < this.largo && Math.abs(dD) < 1.95) {
        const lado = Math.sign(dD) || 1, mete = 1.95 - Math.abs(dD), w2 = C.ancho[Math.floor(r.s / C.h) % C.N] / 2 - 1.2;
        r.d = limitar(r.d + lado * mete * 0.6, -w2, w2); r.carrilMeta = r.d;
        this._correr(-lado * mete * 0.4);
        const dv = dS > 0 ? e.velocidad - r.v : r.v - e.velocidad;
        if (dv > 0) {
          if (dS > 0) { r.v += dv * 0.45; e.velocidad -= dv * 0.55; } else { e.velocidad += dv * 0.45; r.v -= dv * 0.55; }
          if (dv > 2.5) { sacudir(dS > 0 ? r.m : this.m, 0.6); this._golpe(); }
        }
        this._tContacto = this.t;
      } else if (r._dS != null && r._dS > 0 && dS <= 0 && Math.abs(dD) < 3.4 && e.velocidad > 14 && this.t - this._tContacto > 1) {
        this.casi = true; this.raspones++; this.sonido?.tocar('near');
        if (this.m.P.nitro) this.hud.avisar('⚡ ¡Raspando! El nitro se llena');
      }
      r._dS = dS;
    }
    /* 4. los puestos */
    const lista = [{ id: -1, av: avance(this.vueltas, this.sJ, C.L), fin: this.fin }, ...this.rivales.map(r => ({ id: r.id, av: avance(r.vueltas, r.s, C.L), fin: r.fin }))];
    this.orden = puestos(lista); this._lista = lista;
    if (this.fin == null) {
      const pu = this.orden.indexOf(-1) + 1;
      if (pu < this.puesto && this.t - this._tPuesto > 1) { this._tPuesto = this.t; this.sonido?.tocar('rank'); }
      this.puesto = pu;
    }
    this._dibujar(); this._hud();
    if (this.fase === 'fin' && this.t - this.fin > 2.5 && !this._panel) this._resultados();
  }
  /* la cuenta: las luces se prenden una por una y, con las cinco, se apagan juntas: ¡ya! */
  _cuenta() {
    const n = Math.min(CUENTA.luces, Math.floor(this.t / CUENTA.luz_s));
    if (n !== this.luces && n > this.luces) { this.luces = n; this.sonido?.tocar('click'); this._luces(n); }
    if (this.t >= CUENTA.luces * CUENTA.luz_s + this.espera) {
      this.luces = 0; this._luces(0); this.fase = 'carrera'; this.t = 0; this.tVuelta = 0; if (this.el) this.el.luces.hidden = true;
      this.sonido?.tocar('lane'); this.hud.avisar('¡Ya!');
    }
  }
  _luces(n) {
    this.lamparas?.forEach((l, k) => l.material.color.setHex(k < n ? 0xff2a2a : 0x3a0d0d));
    this.el?.lamparas.forEach((l, k) => { l.className = k < n ? 'on' : ''; });
  }
  /* las vallas: se pierde la velocidad que iba contra ellas y el carro se endereza a lo largo de la pista (el choque desliza) */
  _pared(q, lim) {
    const e = this.jugador.e, C = this.C, sg = Math.sign(q.d), p = puntoEn(C, q.s, sg * lim), r = rumboEn(C, q.s), a = angDif(r, e.rumbo);
    e.x = p.x; e.z = p.z;
    if (Math.sign(a) === sg && Math.abs(a) > 0.02) {
      const golpe = e.velocidad * Math.sin(Math.abs(a));
      e.velocidad *= Math.max(0.35, Math.cos(a)); e.rumbo = r + sg * Math.min(Math.abs(a), 0.06); e.giro = 0;
      if (golpe > 6) { sacudir(this.m, 0.5); this._golpe(); }
    }
    e.velocidad = Math.max(0, e.velocidad - 3 / 60);
  }
  /* corre al jugador de lado (+ a la derecha), sin pasar las vallas */
  _correr(dd) {
    const e = this.jugador.e, C = this.C, i = Math.floor(this.sJ / C.h) % C.N, lim = C.ancho[i] / 2 - 0.95, d = limitar(this.dJ + dd, -lim, lim), p = puntoEn(C, this.sJ, d);
    e.x = p.x; e.z = p.z; this.dJ = d;
  }
  _golpe() { if (this.t - this._tGolpe > 0.6) { this._tGolpe = this.t; this.golpes++; this.sonido?.tocar('stumble'); } }
  /* la brecha al de adelante, en segundos (id −1 es el jugador) */
  _brecha(id) {
    const L = this._lista, o = this.orden; if (!L || !o?.length) return Infinity;
    const k = o.indexOf(id); if (k <= 0) return Infinity;
    const yo = L.find(c => c.id === id), el = L.find(c => c.id === o[k - 1]);
    const v = id === -1 ? this.jugador.e.velocidad : this.rivales[id].v;
    return (el.av - yo.av) / Math.max(5, v);
  }
  _linea() {
    this.vueltas++;
    if (this.vueltas >= 2) { const tv = this.t - this.tVuelta; this.ultimaVuelta = tv; if (!this.mejorVuelta || tv < this.mejorVuelta) this.mejorVuelta = tv; }
    this.tVuelta = this.t;
    if (this.vueltas > this.total) { this._meta(); return; }
    if (this.vueltas === this.total && this.total > 1) { this.hud.avisar('🏁 ¡Última vuelta!' + (this.ultimaVuelta ? ' · ' + reloj(this.ultimaVuelta) : '')); this.sonido?.tocar('zone'); }
    else if (this.vueltas > 1) { this.hud.avisar('Vuelta ' + this.vueltas + ' de ' + this.total + ' · ' + reloj(this.ultimaVuelta)); this.sonido?.tocar('click'); }
  }
  _meta() {
    if (this.fin != null) return;
    this.fin = this.t; this.fase = 'fin';
    const lista = [{ id: -1, av: Infinity, fin: this.fin }, ...this.rivales.map(r => ({ id: r.id, av: avance(r.vueltas, r.s, this.C.L), fin: r.fin }))];
    this.orden = puestos(lista); this.puesto = this.orden.indexOf(-1) + 1;
    this.sonido?.tocar(this.puesto === 1 ? 'gift' : 'deliver');
    this.hud.avisar('🏁 ¡Llegaste ' + ordinal(this.puesto) + '! · ' + reloj(this.fin));
  }
  _hud() {
    const E = this.el; if (!E) return;
    const pon = (el, txt) => { if (el && el._t !== txt) { el._t = txt; el.textContent = txt; } };
    pon(E.puesto, ordinal(this.puesto) + ' de ' + (this.rivales.length + 1));
    pon(E.vuelta, 'Vuelta ' + limitar(this.vueltas, 1, this.total) + '/' + this.total);
    pon(E.tiempo, reloj(this.fin ?? this.t));
    const barra = (el, f, clase) => { const b = el.querySelector('b'), w = Math.round(limitar(f, 0, 1) * 100) + '%'; if (b._w !== w) { b._w = w; b.style.width = w; } if (el._c !== clase) { el._c = clase; el.dataset.estado = clase; } };
    const P = this.m.P, A = this.m.adelantar;
    if (P.nitro) barra(E.nitro, this.m.nitro, this.m.nitroT > 0 ? 'activo' : this.m.nitro >= NITRO.costo ? 'listo' : '');
    if (P.llantas) barra(E.llantas, 1 - this.m.desgaste, this.m.desgaste > 0.6 ? 'gastadas' : '');
    E.rebufo.hidden = !(this.rb && this.rb.atras > 0.15);
    E.adelantar.hidden = !(P.adelantar && (A.listo || A.activo)); pon(E.adelantar, A.activo ? 'Adelantando' : 'Adelantar listo');
    E.box.hidden = !this.enPits;
  }
  /* al terminar: el resultado, los récords del modo y el panel para correr otra vez */
  _resultados() {
    this._panel = true;
    const R = this.registro[this.tipo], gano = this.puesto === 1;
    R.corridas++; if (gano) R.ganadas++;
    if (!R.mejorPuesto || this.puesto < R.mejorPuesto) R.mejorPuesto = this.puesto;
    const nuevaVuelta = this.mejorVuelta > 0 && (!R.mejorVuelta || this.mejorVuelta < R.mejorVuelta);
    if (nuevaVuelta) R.mejorVuelta = Math.round(this.mejorVuelta * 10) / 10;
    this.resultado = { tipo: this.tipo, puesto: this.puesto, de: this.rivales.length + 1, tiempo: this.fin, mejorVuelta: this.mejorVuelta, golpes: this.golpes, raspones: this.raspones, nuevaVuelta };
    this.alGuardar?.();
    const nombre = id => (id === -1 ? 'Tú' : RIVALES[id].nombre);
    const filas = this.orden.map((id, k) => `<li${id === -1 ? ' class="tu"' : ''}><b>${ordinal(k + 1)}</b><span>${nombre(id)}</span></li>`).join('');
    const html = `<p class="d">${gano ? '¡Ganaste! ' : ''}Tiempo ${reloj(this.fin)} · mejor vuelta ${this.mejorVuelta ? reloj(this.mejorVuelta) : '—'}${nuevaVuelta ? ' (¡récord!)' : ''}</p>`
      + `<ol class="cr-puestos">${filas}</ol>`
      + `<p class="d">${this.golpes ? this.golpes + (this.golpes === 1 ? ' toque' : ' toques') : 'Sin un solo toque'}${this.raspones ? ' · ' + this.raspones + (this.raspones === 1 ? ' raspón' : ' raspones') : ''}</p>`
      + '<div class="ar-botones"><button class="b48 primario" data-otra>↻ Correr otra vez</button><button class="b48" data-salir>Salir</button></div>';
    const tipo = this.tipo, cuerpo = this.hud.abrirPanel(CARRERAS[tipo].icono + ' ' + CARRERAS[tipo].titulo + ' · ' + ordinal(this.puesto) + ' de ' + (this.rivales.length + 1), html, () => this.terminar('fin'));
    const otra = cuerpo?.querySelector?.('[data-otra]'), salir = cuerpo?.querySelector?.('[data-salir]');
    if (otra) otra.onclick = () => { this.hud.alCerrarPanel = null; this.hud.cerrarPanel(); this.terminar('fin'); this.empezar(tipo); };
    if (salir) salir.onclick = () => this.hud.cerrarPanel();
  }

  /** Termina la carrera (al final o a la mitad, que no cuenta): el jugador vuelve a su vehículo y el tráfico a la calle. */
  terminar(motivo = 'salir') {
    if (!this.activo) return null;
    this.activo = false; this.fase = null; this._panel = false;
    const j = this.jugador; j.ajusteDinamica = null; this.x = null;
    this.fuego?.geometry.dispose(); this.fuego?.material.dispose();
    if (this.vehAntes) j.cambiarVehiculo(this.vehAntes);
    this.vehAntes = null; this.mallaJ = null; this.fuego = null; this._modeloJ = null;
    if (this.trafico && this._trafico) { this.trafico.activo = this._trafico.activo; if (this.trafico.capa?.raiz) this.trafico.capa.raiz.visible = this._trafico.visible; }
    if (this.grupo) {
      this.escena.remove(this.grupo);
      this.grupo.traverse(o => { if (o.isMesh && !this.mallas.includes(o)) { o.geometry?.dispose?.(); if (o.material !== materialModelos()) o.material?.dispose?.(); } });
      this.grupo = null;
    }
    for (const g of this._geos.values()) g.dispose(); this._geos.clear();
    if (this.gps) this.gps.circuito = null;
    this._mostrarHud(false);
    this.alGuardar?.();
    const r = motivo === 'fin' ? this.resultado : null;
    this.alTerminar?.(motivo, r);
    return r;
  }
  /** Para las pruebas y el diagnóstico: el estado de la carrera (la guía es el rumbo hacia la línea 16 m más adelante). */
  estado() {
    if (!this.activo) return { activo: false, ultimo: this.resultado };
    const C = this.C, e = this.jugador.e, i = Math.floor(this.sJ / C.h) % C.N, g = puntoEn(C, this.sJ + 16 + e.velocidad * 0.35, 0);
    let vMeta = this.D.vmax;
    for (let k = 0, n = Math.ceil((e.velocidad * e.velocidad / (this.D.freno) + 40) / C.h); k <= n; k++) { const j = (i + k) % C.N; vMeta = Math.min(vMeta, Math.sqrt(0.85 * this.D.agarre * C.radio[j] + this.D.freno * k * C.h)); }
    return {
      activo: true, tipo: this.tipo, fase: this.fase, vuelta: this.vueltas, total: this.total, puesto: this.puesto, de: this.rivales.length + 1,
      t: Math.round(this.t * 10) / 10, fin: this.fin, s: Math.round(this.sJ * 10) / 10, d: Math.round(this.dJ * 100) / 100, L: Math.round(C.L), ancho: C.ancho[i],
      guia: Math.atan2(g.x - e.x, g.z - e.z), vMeta: Math.round(vMeta * 10) / 10, luces: this.luces,
      nitro: Math.round(this.m.nitro * 100) / 100, nitroActivo: this.m.nitroT > 0, derrape: Math.round(this.m.derrape * 100) / 100,
      desgaste: Math.round(this.m.desgaste * 1000) / 1000, adelantar: { ...this.m.adelantar }, rebufo: Math.round((this.rb?.atras || 0) * 100) / 100,
      pits: this.enPits, golpes: this.golpes, raspones: this.raspones, mejorVuelta: this.mejorVuelta, trafico: this.trafico ? this.trafico.activo : null,
      vallas: this.grupo?.getObjectByName('vallas')?.count || 0,
      rivales: this.rivales.map(r => ({ s: Math.round(r.s), d: Math.round(r.d * 100) / 100, v: Math.round(r.v * 10) / 10, vueltas: r.vueltas }))
    };
  }
}
