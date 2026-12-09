/* Run City · los interiores (pedido del autor, 8‑dic: «inventar una manera de forma procedural para el relleno de algunos interiores y
   que uno que otro sea jugable»).
   - Cuáles: uno de cada cinco edificios con puerta principal (arquitectura.js la anota en o._puerta), siempre los mismos (por su id),
     de 30 a 900 m², sin los bocetos del relleno (no tienen puerta).
   - Qué son, por la tipología y el uso: en el comercio, una tienda de barrio, una panadería, un café o un taller de bicis; en las casas
     y los edificios de vivienda, una casa; en las bodegas, una bodega.
   - Cómo se arma: una sala rectangular detrás de la puerta, tan grande como quepa en la huella (hasta 12 × 10 m) y sin que la loma se
     meta por detrás, con su piso, sus paredes y los muebles de su tipo, con un azar de semilla (el id del edificio): cada interior es
     siempre igual. Sin techo: la cámara mira desde arriba y el edificio se oculta entero (mundo.tapar). Las paredes solo se ven por
     dentro, como en una casa de muñecas: la que queda entre la cámara y el jugador no tapa nada.
   - Cómo se juega: a pie, junto a la puerta, «🚪 Entrar»; adentro se sale por la puerta caminando o con «🚪 Salir». Cada uno tiene a
     quien lo atiende o vive ahí, con su saludo, y uno de cada tres esconde de 1 a 3 Páginas que se recogen al pasar (se guardan en
     guardado.interiores: no vuelven). Los muebles chocan.
   Sin texto ni marcas en el arte. Se arma al entrar y se suelta al salir: afuera no se dibuja nada de más. */
import { THREE } from './motor.js';
import { Malla, materialPlano, azar } from '../../comun/modelos/malla.js';
import { crearPersonaje } from '../../comun/modelos/personaje.js';
import { dentroXZ, CORTE } from './mundo.js';

const hashTexto = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const area = H => Math.abs(H.reduce((s, p, i) => { const q = H[(i + 1) % H.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const COMERCIO = new Set(['comercial_centro', 'pasaje_comercial', 'casa_con_tienda', 'art_deco']);
export const TIPOS = {
  tienda: { nombre: 'Tienda de barrio', quien: 'Don Arturo', piso: '#c9b79c', pared: '#f1e3c6', ropa: '#c0392b',
    saludos: ['¡Qué más, vecino! ¿Qué va a llevar hoy?', 'Aquí hay de todo: arroz, panela, huevos y gaseosa bien fría.', 'Si ve una Página entre los estantes, llévesela: la gente las deja olvidadas.'] },
  panaderia: { nombre: 'Panadería', quien: 'Doña Gloria', piso: '#d8c3a5', pared: '#f6e7d0', ropa: '#f4f1e6',
    saludos: ['¡Pandebonos recién salidos! Cuidado, que queman.', 'El pan aliñado sale a las cuatro de la tarde, mijo.', 'Con un chocolatico, esto es el cielo.'] },
  cafe: { nombre: 'Café', quien: 'Mateo, el barista', piso: '#a7826a', pared: '#efe2d2', ropa: '#2d5fa8',
    saludos: ['Un tintico para el camino, ¿cierto?', 'Este café es de las montañas de Antioquia: suave y con buen cuerpo.', 'Desde esa mesa se ve pasar todo el barrio.'] },
  taller: { nombre: 'Taller de bicis', quien: 'Wilmar, el mecánico', piso: '#8d939a', pared: '#d9dde1', ropa: '#1f7a5a',
    saludos: ['Esa cadena está pidiendo aceite, parcero.', 'Aquí arreglamos desde una ponchada hasta un rin torcido.', 'Revise los frenos antes de bajar por Las Palmas, ¿oyó?'] },
  casa: { nombre: 'Casa', quien: 'Doña Rocío', piso: '#b9805a', pared: '#f3ead8', ropa: '#9b59b6',
    saludos: ['¡Siga, siga, que está en su casa!', '¿Se le ofrece un juguito de mora?', 'Mi nieto también monta en bici, pero con casco, ¿oyó?'] },
  bodega: { nombre: 'Bodega', quien: 'El celador', piso: '#9a9a94', pared: '#c8c6bf', ropa: '#30393f',
    saludos: ['Aquí se guarda de todo, pero en orden.', 'Camine con cuidado entre las estibas.', 'De noche esto queda muy solo; de día es un hormiguero.'] }
};
const PRODUCTOS = ['#e63946', '#f1c453', '#2a9d8f', '#e9c46a', '#f4a261', '#457b9d', '#8ab17d', '#f1faee', '#d62828', '#6a4c93'];
const PIELES = ['#c98e62', '#8d5a3b', '#e0b48e', '#6b4429'], PELOS = ['corto', 'coleta', 'moño', 'canoso', 'afro'], COLOR_PELO = ['#1b1410', '#4a3020', '#7b7b7b'];
const ALTO = 2.8, PUERTA = 0.75, RADIO_SALA = 30;

export class Interiores {
  constructor({ escena, mundo, jugador, hud, sonido, guardado, alGuardar = () => {}, vida = null }) {
    Object.assign(this, { escena, mundo, jugador, hud, sonido, guardado, alGuardar, vida });
    this.mat = materialPlano({ emision: 0.5 });
    /* las paredes: una sola cara, hacia adentro (la de atrás se descarta y la cámara ve a través) */
    this.matPared = materialPlano({ emision: 0.5 }); this.matPared.side = THREE.FrontSide;
    this.matPagina = new THREE.MeshBasicMaterial({ color: '#fffdf2' });
    this.activo = null; this.saludo = 0; this._t = 0; this._sombras = [];
  }
  /* qué interior tiene un edificio (o null); se calcula una vez */
  tipoDe(b) {
    if (!b || !b._puerta) return null;
    if (b._interior !== undefined) return b._interior;
    let tipo = null;
    const h = hashTexto(String(b.id)), A = area(b.huella);
    if (h % 5 === 0 && A >= 30 && A <= 900) {
      if (b.uso === 'bodega') tipo = 'bodega';
      else if (COMERCIO.has(b.tipologia) || b.locales || b.destino === 'centro_comercial') tipo = ['tienda', 'panaderia', 'cafe', 'taller'][(h >>> 3) % 4];   /* (9‑dic) y los que tienen locales en los datos */
      else if (b.destino) tipo = null;   /* (9‑dic) el colegio, el templo o la clínica no tienen adentro la sala de una casa */
      else tipo = 'casa';
    }
    return (b._interior = tipo);
  }
  /* la entrada de rejObs del edificio con interior cuya puerta está a menos de 2,2 m de [x, z] (desde la calle), o null */
  puertaCerca(x, z) {
    let mejor = null, dm = 2.2;
    for (const o of this.mundo._cerca(this.mundo.rejObs, x, z, 3)) {
      const b = o.obj, P = b?._puerta; if (!P || !this.tipoDe(b)) continue;
      const d = Math.hypot(x - (P.x + P.nx * 0.7), z - (P.z + P.nz * 0.7)); if (d < dm) { dm = d; mejor = o; }
    }
    return mejor;
  }
  /* el texto del botón de acción (o null): adentro, saludar o salir; afuera y a pie, entrar */
  texto(e, aPie) {
    if (this.activo) return this._cercaDeQuien(e) ? '🗣 Saludar a ' + TIPOS[this.activo.tipo].quien : '🚪 Salir';
    if (!aPie) return null;
    const o = this.puertaCerca(e.x, e.z); return o ? '🚪 Entrar · ' + TIPOS[this.tipoDe(o.obj)].nombre : null;
  }
  /* la acción: devuelve true si la tomó */
  accion(e, aPie) {
    if (this.activo) {
      if (this._cercaDeQuien(e)) { const T = TIPOS[this.activo.tipo]; this.hud.hablar([{ personaje: T.quien, texto: T.saludos[this.saludo++ % T.saludos.length] }]); this.sonido?.tocar?.('click'); return true; }
      this.salir(); return true;
    }
    if (!aPie) return false;
    const o = this.puertaCerca(e.x, e.z); if (!o) return false;
    return this.entrar(o);
  }
  _cercaDeQuien(e) { const q = this.activo?.quien; return !!q && Math.hypot(e.x - q[0], e.z - q[1]) < 2.2; }
  /* la sala, en el marco de la puerta (u a lo largo del muro, v hacia adentro): tan grande como quepa en la huella y sin que el
     relieve se asome por encima del piso (en la ladera, la loma entra por detrás: la sala se acorta) */
  sala(b) {
    const P = b._puerta, n = [P.nx, P.nz], t = [n[1], -n[0]], H = b.huella, tope = P.y + 0.12;
    const en = (u, v) => [P.x + t[0] * u - n[0] * v, P.z + t[1] * u - n[1] * v];
    const libre = (u, v) => dentroXZ(...en(u, v), H) && this.mundo.altura(...en(u, v)) <= tope;
    let D = 0; for (let v = 0.5; v < 10.6; v += 0.25) { if (!libre(0, v)) break; D = v; }
    if (D < 4.4) return null;
    const v1 = Math.min(D, 10.3) - 0.2;
    const ancho = s => { let m = 0; for (let u = 0.25; u < 6.5; u += 0.25) { let ok = true; for (const v of [0.6, v1 * 0.5, v1 - 0.05]) if (!libre(s * u, v)) { ok = false; break; } if (!ok) break; m = u; } return m; };
    const a = ancho(-1) - 0.2, c = ancho(1) - 0.2;
    if (a < 1.1 || c < 1.1 || a + c < 2.8) return null;
    return { P, n, t, u0: -a, u1: c, v0: 0.3, v1, en };
  }
  /* de un punto del mapa al marco de la sala */
  _uv(S, x, z) { const dx = x - S.P.x, dz = z - S.P.z; return [dx * S.t[0] + dz * S.t[1], -(dx * S.n[0] + dz * S.n[1])]; }
  entrar(o) {
    const b = o.obj, tipo = this.tipoDe(b), S = this.sala(b); if (!S) { b._interior = null; return false; }
    const P = S.P, piso = P.y + 0.02, r = azar(hashTexto(String(b.id)));
    const { grupo, quien, paginas, solidos, geos } = this._armar(tipo, S, r, b.id);
    /* del marco de la sala a la escena: u por t, v hacia adentro (−n) y arriba; el determinante es +1 (las caras no se voltean) */
    const M = new THREE.Matrix4().makeBasis(new THREE.Vector3(S.t[0], 0, -S.t[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-S.n[0], 0, S.n[1])).setPosition(P.x, piso, -P.z);
    grupo.applyMatrix4(M); grupo.name = 'interior'; this.escena.add(grupo);
    this.activo = { b, tipo, S, piso, grupo, geos, quien: quien ? S.en(...quien) : null, paginas: paginas.map(p => ({ ...p, en: S.en(p.u, p.v) })), salirPorPuerta: false };
    /* el suelo y el choque del mundo: adentro, el piso de la sala, sus paredes y sus muebles; por la puerta se sale caminando */
    const I = this.activo, { u0, u1, v0, v1 } = S;
    this.mundo.interior = {
      piso, id: b.id,
      dentro: (x, z) => { const [u, v] = this._uv(S, x, z); return u >= u0 - 0.2 && u <= u1 + 0.2 && v >= -0.2 && v <= v1 + 0.2; },
      cerca: (x, z) => { const [u, v] = this._uv(S, x, z); return u >= u0 - 3 && u <= u1 + 3 && v >= -3 && v <= v1 + 3; },
      encerrar: (x, z, rr) => {
        let [u, v] = this._uv(S, x, z);
        if (Math.abs(u) < PUERTA - 0.2 && v < v0 + rr - 0.04) I.salirPorPuerta = true;
        u = Math.min(u1 - rr, Math.max(u0 + rr, u)); v = Math.min(v1 - rr, Math.max(v0 + rr, v));
        for (const s of solidos) {
          const a = s[0] - rr, c = s[2] + rr, d0 = s[1] - rr, d1 = s[3] + rr; if (u <= a || u >= c || v <= d0 || v >= d1) continue;
          const m = Math.min(u - a, c - u, v - d0, d1 - v);
          if (m === u - a) u = a; else if (m === c - u) u = c; else if (m === v - d0) v = d0; else v = d1;
        }
        u = Math.min(u1 - rr, Math.max(u0 + rr, u)); v = Math.min(v1 - rr, Math.max(v0 + rr, v));
        return S.en(u, v);
      }
    };
    /* sin la sombra de los edificios de su sector mientras se está adentro: la sala no tiene techo y el sol la alumbra */
    const g = this.mundo.sectores.get(o.sector); this._sombras = [];
    if (g) for (const m of g.children) if (m.isMesh && m.castShadow && m.name === 'edificios') { m.castShadow = false; this._sombras.push(m); }
    const [x, z] = S.en(0, 1.2), e = this.jugador.e;
    Object.assign(e, { x, z, y: piso, vy: 0, velocidad: 0, enSuelo: true, rumbo: Math.atan2(-S.n[0], -S.n[1]) }); this.jugador.prev = { ...e };
    CORTE.uFantasma.value = 0.05;   // adentro, los edificios que tapan casi no se ven: el interior se lee limpio
    this.sonido?.tocar?.('zone'); this.hud.avisar('🚪 ' + TIPOS[tipo].nombre + ' · sal por la puerta o con 🚪 Salir', { ya: true });
    return true;
  }
  /* suelta la sala; con afuera, deja al jugador en la calle frente a la puerta (sin él, cuando un viaje se lo llevó lejos) */
  salir(afuera = true) {
    const I = this.activo; if (!I) return;
    this.escena.remove(I.grupo); for (const g of I.geos) g.dispose();
    for (const m of this._sombras) m.castShadow = true; this._sombras = [];
    this.mundo.interior = null; this.activo = null; CORTE.uFantasma.value = 0.16;
    if (!afuera) return;
    const P = I.S.P, x = P.x + P.nx * 1.3, z = P.z + P.nz * 1.3, e = this.jugador.e;
    Object.assign(e, { x, z, y: this.mundo.superficie(x, z).h, vy: 0, velocidad: 0, enSuelo: true, rumbo: Math.atan2(P.nx, P.nz) }); this.jugador.prev = { ...e };
    this.sonido?.tocar?.('click');
  }
  /* cada cuadro: salir por la puerta, soltar la sala si un viaje se llevó al jugador, y las Páginas que flotan y se recogen */
  cuadro(dt, e) {
    const I = this.activo; if (!I) return;
    if (I.salirPorPuerta) { this.salir(); return; }
    const [u, v] = this._uv(I.S, e.x, e.z);
    if (u < I.S.u0 - 2 || u > I.S.u1 + 2 || v < -2 || v > I.S.v1 + 2 || Math.hypot(e.x - I.S.P.x, e.z - I.S.P.z) > RADIO_SALA) { this.salir(false); return; }
    this._t += dt;
    for (const p of I.paginas) {
      if (p.hecha) continue;
      p.malla.position.y = p.y0 + Math.sin(this._t * 2.4 + p.u) * 0.08; p.malla.rotation.y += dt * 1.6;
      if (Math.hypot(e.x - p.en[0], e.z - p.en[1]) > 0.9) continue;
      p.hecha = true; p.malla.visible = false;
      this.guardado.paginas = (this.guardado.paginas || 0) + 1;
      const G = this.guardado.interiores || (this.guardado.interiores = {}); G[I.b.id] = (G[I.b.id] || 0) + 1;
      this.sonido?.tocar?.('coin'); this.vida?.estallido?.('papel', p.en[0], I.piso + 0.6, p.en[1], 8);
      const quedan = I.paginas.filter(q => !q.hecha).length;
      this.hud.avisar(quedan ? '📄 ¡Una Página! Quedan ' + quedan + ' aquí' : '📄 ¡Encontraste las Páginas de este lugar!', { ya: true });
      this.alGuardar();
    }
  }
  /* los muebles de cada tipo, en el marco de la sala (x = u a lo largo del muro de la puerta, z = v hacia adentro) */
  _armar(tipo, S, r, id) {
    const T = TIPOS[tipo], m = new Malla(), mp = new Malla(), grupo = new THREE.Group(), solidos = [], ocupado = [];
    const { u0, u1, v0, v1 } = S, W = u1 - u0, uc = (u0 + u1) / 2, vc = (v0 + v1) / 2, atras = v1 - 0.35;
    const elige = L => L[(r() * L.length) | 0];
    /* un rectángulo [ua, va, ub, vb] cabe si queda en la sala, fuera del paso de la puerta y sin pisar otro mueble */
    const cabe = (ua, va, ub, vb) => ua >= u0 - 0.01 && ub <= u1 + 0.01 && va >= v0 - 0.01 && vb <= v1 + 0.01 && !(ua < 1.0 && ub > -1.0 && va < v0 + 1.75) && !ocupado.some(o => ua < o[2] && ub > o[0] && va < o[3] && vb > o[1]);
    const ocupa = (cu, cv, w, d, choca = true) => { const R = [cu - w / 2, cv - d / 2, cu + w / 2, cv + d / 2]; if (!cabe(...R)) return false; ocupado.push(R); if (choca) solidos.push(R); return true; };
    /* el piso (una losa gruesa: en la ladera tapa la rendija con el relieve) y las paredes, de una cara hacia adentro */
    m.caja(uc, -0.3, vc, W, 0.62, v1 - v0, T.piso);
    const pared = (a, b, c, d, y0 = 0, y1 = ALTO, color = T.pared) => {
      const A = [a, y0, b], B = [c, y0, d], C = [c, y1, d], D = [a, y1, b], hacia = (-(d - b)) * (uc - a) + (c - a) * (vc - b);
      if (hacia >= 0) mp.quad(A, B, C, D, color); else mp.quad(B, A, D, C, color);
    };
    const muro = (a, b, c, d) => { pared(a, b, c, d); pared(a, b, c, d, 0, 0.12, '#5b4636'); };
    muro(u0, v1, u1, v1); muro(u0, v0, u0, v1); muro(u1, v0, u1, v1); muro(u0, v0, -PUERTA, v0); muro(PUERTA, v0, u1, v0);
    pared(-PUERTA, v0, PUERTA, v0, ALTO - 0.45, ALTO);
    /* un cuadro en la pared del fondo y las lámparas colgando */
    if (W > 3) { const cu = u0 + W * (0.25 + r() * 0.5); pared(cu - 0.45, v1 - 0.02, cu + 0.45, v1 - 0.02, 1.45, 2.15, '#5b4636'); pared(cu - 0.38, v1 - 0.03, cu + 0.38, v1 - 0.03, 1.52, 2.08, elige(PRODUCTOS)); }
    const nl = Math.max(1, Math.round(W / 4));
    for (let k = 0; k < nl; k++) { const x = u0 + W * (k + 0.5) / nl; m.cilindro(x, ALTO - 0.55, vc, 0.015, 0.55, 4, '#30393f'); m.ico(x, ALTO - 0.62, vc, 0.14, '#ffe6a8', 1); }
    let quien = null;
    const persona = (x, z, rumbo, ropa) => {
      if (!ocupa(x, z, 0.6, 0.6)) return;
      const pj = crearPersonaje({ vestuario: { camisa: ropa, pantalon: '#2b2f33', piel: elige(PIELES), pelo: elige(PELOS), colorPelo: elige(COLOR_PELO), casco: null, cascoCertificado: false }, vehiculo: 'foot' });
      pj.raiz.position.set(x, 0, z); pj.raiz.rotation.y = rumbo; grupo.add(pj.raiz); quien = [x, z];
    };
    const caja = (x, y, z, w, h, d, c, e = 0) => m.caja(x, y + h / 2, z, w, h, d, c, e);
    /* el estante, contra la pared: su espalda hacia +z en su marco (rot 0: la pared del fondo; −π/2: la de la izquierda) */
    const estante = (x, z, w, rot = 0, h = 2.0) => m.en(x, 0, z, rot, 0, 0, 1, 1, 1, q => {
      q.caja(0, h / 2, 0.17, w, h, 0.06, '#6d4c33'); for (const s of [-1, 1]) q.caja(s * (w / 2 - 0.03), h / 2, 0, 0.06, h, 0.4, '#6d4c33');
      for (const y of [0.08, 0.55, 1.02, 1.49]) {
        q.caja(0, y, 0, w, 0.04, 0.4, '#8a6a4a');
        for (let i = 0; i < Math.floor((w - 0.1) / 0.3); i++) if (r() < 0.85) { const hh = 0.16 + r() * 0.18; q.caja(-w / 2 + 0.2 + i * 0.3, y + 0.02 + hh / 2, -0.02, 0.22, hh, 0.24, elige(PRODUCTOS)); }
      }
    });
    const mesa = (x, z, sillas = 2) => {
      if (!ocupa(x, z, 1.5, 1.5, false)) return false; solidos.push([x - 0.45, z - 0.45, x + 0.45, z + 0.45]);
      m.cilindro(x, 0, z, 0.06, 0.74, 6, '#30393f'); m.cilindro(x, 0.74, z, 0.45, 0.04, 10, '#e9e2d0');
      for (let k = 0; k < sillas; k++) { const a = k / sillas * Math.PI * 2 + r(); caja(x + Math.cos(a) * 0.68, 0, z + Math.sin(a) * 0.68, 0.38, 0.45, 0.38, '#8a5a3c'); caja(x + Math.cos(a) * 0.86, 0.45, z + Math.sin(a) * 0.86, 0.06, 0.45, 0.06, '#8a5a3c'); }
      return true;
    };
    const planta = (x, z) => { if (!ocupa(x, z, 0.6, 0.6)) return; m.cilindro(x, 0, z, 0.22, 0.4, 7, '#b4532a', 0, 0.18); m.ico(x, 0.78, z, 0.38, '#3f8a4f', 0, 1.1, r, 0.25); };
    /* la bici, a lo largo de su z (rot 0: hacia la puerta; π/2: a lo largo del muro) */
    const bici = (x, z, rot) => m.en(x, 0, z, rot, 0, 0, 1, 1, 1, q => {
      for (const dz of [-0.52, 0.52]) q.en(0, 0.34, dz, 0, 0, Math.PI / 2, 1, 1, 1, w => { w.cilindro(0, -0.03, 0, 0.34, 0.06, 12, '#1d2226'); w.cilindro(0, -0.035, 0, 0.27, 0.07, 12, '#9aa1a8'); });
      const c = elige(PRODUCTOS);
      q.barra(0, 0.34, -0.52, 0.72, 0.05, 0.05, c); q.barra(0, 0.72, 0.05, 0.34, 0.52, 0.05, c); q.barra(0, 0.34, -0.52, 0.34, 0.05, 0.05, c);
      q.caja(0, 0.8, 0.02, 0.1, 0.05, 0.24, '#1d2226'); q.barra(0, 0.72, 0.42, 0.98, 0.45, 0.04, '#30393f'); q.caja(0, 0.99, 0.45, 0.5, 0.04, 0.04, '#30393f');
    });
    /* el mostrador, paralelo al fondo, con quien atiende detrás */
    const mostrador = (w, color, tapa = '#e9e2d0', vidrio = null) => {
      const vm = atras - 1.45; if (!ocupa(uc, vm, w, 0.6)) return false;
      caja(uc, 0, vm, w, 0.95, 0.6, color); caja(uc, 0.95, vm, w + 0.06, 0.05, 0.66, tapa);
      if (vidrio) m.caja(uc, 1.17, vm, w - 0.1, 0.4, 0.56, vidrio, 0.6);
      return true;
    };
    const anchoM = Math.min(W - 1.2, 3.2);
    if (tipo === 'tienda') {
      if (ocupa(uc, atras, Math.min(W - 0.4, 4.4), 0.42)) estante(uc, atras, Math.min(W - 0.4, 4.4));
      if (v1 - v0 > 5.2 && ocupa(u0 + 0.22, vc + 0.4, 0.42, 2.4)) estante(u0 + 0.22, vc + 0.4, 2.4, -Math.PI / 2);
      mostrador(anchoM, '#8a5a3c');
      if (ocupa(u1 - 0.45, atras - 1.4, 0.75, 0.7)) { caja(u1 - 0.45, 0, atras - 1.4, 0.75, 1.9, 0.7, '#f1f3f4'); m.caja(u1 - 0.45, 1.05, atras - 1.76, 0.62, 1.5, 0.03, '#bfe8ff', 0.7); }   // la nevera
      if (ocupa(u0 + 0.5, v0 + 1.1, 0.7, 0.5)) { caja(u0 + 0.5, 0, v0 + 1.1, 0.7, 0.45, 0.5, '#b88a5a'); for (let k = 0; k < 6; k++) m.ico(u0 + 0.3 + (k % 3) * 0.2, 0.55, v0 + 1.0 + Math.floor(k / 3) * 0.2, 0.1, ['#e63946', '#f1c453', '#8ab17d'][k % 3]); }   // las frutas
      persona(uc, atras - 0.75, 0, T.ropa);
    } else if (tipo === 'panaderia') {
      if (ocupa(uc, atras - 0.05, Math.min(W - 0.6, 2.4), 0.5)) { caja(uc, 0, atras - 0.05, Math.min(W - 0.6, 2.4), 1.5, 0.5, '#3b3b3b'); m.caja(uc, 0.75, atras - 0.31, Math.min(W - 0.6, 2.4) * 0.6, 0.45, 0.03, '#ff9a3c', 1); }   // el horno
      if (mostrador(anchoM, '#d9d4c8', '#e9e2d0', '#ffe9b0')) for (let k = 0; k < 10; k++) m.ico(uc - anchoM / 2 + 0.3 + (k % 5) * (anchoM - 0.5) / 4, 1.05, atras - 1.55 + Math.floor(k / 5) * 0.22, 0.09, '#c68b4e', 0, 0.6);
      if (!mesa(u0 + 0.9, v0 + 1.3)) mesa(u0 + 0.9, vc);
      if (!mesa(u1 - 0.9, v0 + 1.3)) mesa(u1 - 0.9, vc);
      persona(uc + 0.4, atras - 0.75, 0, T.ropa);
    } else if (tipo === 'cafe') {
      if (ocupa(uc, atras, Math.min(W - 0.6, 3), 0.5)) { caja(uc, 0, atras, Math.min(W - 0.6, 3), 0.95, 0.5, '#5b3c20'); caja(uc + 0.4, 0.95, atras + 0.02, 0.45, 0.45, 0.4, '#9aa1a8'); m.caja(uc + 0.4, 1.2, atras - 0.19, 0.22, 0.08, 0.02, '#ffd166', 1); }   // la cafetera
      if (mostrador(anchoM, '#5b3c20')) for (let k = 0; k < 3; k++) m.cilindro(uc - 0.6 + k * 0.5, 1.0, atras - 1.45, 0.05, 0.09, 6, '#f1faee');
      for (let k = 0, n = 0; n < 5 && k < 24; k++) if (mesa(u0 + 0.8 + r() * Math.max(0.1, W - 1.6), v0 + 0.8 + r() * Math.max(0.1, atras - 2.6 - v0))) n++;
      planta(u0 + 0.35, atras); planta(u1 - 0.35, v0 + 0.5);
      persona(uc - 0.4, atras - 0.75, 0, T.ropa);
    } else if (tipo === 'taller') {
      for (let k = 0, x = u0 + 0.4; x < u1 - 0.3 && k < 6; k++, x += 0.7) if (ocupa(x, atras - 0.5, 0.3, 1.4)) bici(x, atras - 0.5, 0);
      const lb = Math.min(2.4, atras - 1.4 - v0 - 1.0);
      if (lb > 1.2 && ocupa(u1 - 0.4, atras - 2.1 - lb / 2 + 1.0, 0.7, lb)) {   // el banco de trabajo y el tablero de las herramientas
        const z = atras - 2.1 - lb / 2 + 1.0; caja(u1 - 0.4, 0, z, 0.7, 0.9, lb, '#6d4c33'); pared(u1 - 0.01, z - lb / 2, u1 - 0.01, z + lb / 2, 1.2, 2.1, '#30393f');
        for (let k = 0; k < 6; k++) caja(u1 - 0.08, 1.3 + (k % 2) * 0.4, z - lb / 2 + 0.3 + Math.floor(k / 2) * (lb - 0.6) / 2, 0.04, 0.28, 0.08, '#9aa1a8');
      }
      if (ocupa(u0 + 0.45, v0 + 1.2, 0.75, 0.75)) for (let k = 0; k < 3; k++) m.cilindro(u0 + 0.45, k * 0.1, v0 + 1.2, 0.34, 0.09, 12, '#1d2226');   // las llantas
      if (W > 4.4 && ocupa(uc - 0.5, vc, 1.4, 0.4)) bici(uc - 0.5, vc, Math.PI / 2);
      persona(uc + 0.5, vc + 0.1, Math.PI / 2, T.ropa);
    } else if (tipo === 'casa') {
      caja(uc, 0, vc + 0.3, Math.min(W - 1, 2.6), 0.02, Math.min(v1 - v0 - 2.2, 2), elige(PRODUCTOS));   // el tapete
      const ls = Math.min(2.2, v1 - v0 - 2.4);
      if (ls > 1.2 && ocupa(u0 + 0.45, vc + 0.5, 0.9, ls)) { caja(u0 + 0.5, 0, vc + 0.5, 0.8, 0.45, ls, '#2d5fa8'); caja(u0 + 0.18, 0.45, vc + 0.5, 0.18, 0.45, ls, '#244e8a'); }   // el sofá
      if (ocupa(u1 - 0.25, vc + 0.5, 0.45, 1.2)) { caja(u1 - 0.25, 0, vc + 0.5, 0.45, 0.55, 1.2, '#5b3c20'); caja(u1 - 0.25, 0.55, vc + 0.5, 0.06, 0.62, 1.0, '#1d2226'); m.caja(u1 - 0.29, 0.86, vc + 0.5, 0.02, 0.5, 0.9, '#7fb7d9', 0.8); }   // el televisor
      if (v1 - v0 > 5 && ocupa(uc, atras - 0.85, 2.0, 1.7)) { caja(uc, 0, atras - 0.85, 1.4, 0.74, 0.9, '#8a5a3c'); for (const [dx, dz] of [[-0.4, -0.7], [0.4, -0.7], [-0.4, 0.7], [0.4, 0.7]]) caja(uc + dx, 0, atras - 0.85 + dz, 0.4, 0.45, 0.4, '#6d4c33'); }   // el comedor
      planta(u1 - 0.4, v0 + 0.5); planta(u0 + 0.4, atras);
      persona(uc + 0.6, vc - 0.2, 0, T.ropa);
    } else {
      for (let z = v0 + 2.2; z < v1 - 0.6; z += 1.6) for (let x = u0 + 0.8; x < u1 - 0.6; x += 1.5) if (r() < 0.8 && ocupa(x, z, 1.1, 1.1)) {   // las estibas
        caja(x, 0, z, 1.1, 0.14, 1.1, '#a47148'); const n = 1 + ((r() * 3) | 0); for (let j = 0; j < n; j++) caja(x + (r() - 0.5) * 0.15, 0.14 + j * 0.42, z + (r() - 0.5) * 0.15, 0.9, 0.4, 0.9, '#c8a170');
      }
      persona(u0 + 0.7, v0 + 2.0, -Math.PI / 4, T.ropa);
    }
    const geoM = m.geometria(), geoP = mp.geometria(), geos = [geoM, geoP];
    const malla = new THREE.Mesh(geoM, this.mat); malla.receiveShadow = true; grupo.add(malla);
    const paredes = new THREE.Mesh(geoP, this.matPared); paredes.receiveShadow = true; grupo.add(paredes);
    /* las Páginas: en uno de cada tres interiores, de 1 a 3, en sitios libres del piso; las ya recogidas no vuelven */
    const paginas = [], h = hashTexto(String(id) + ':paginas'), ya = this.guardado.interiores?.[id] || 0;
    if (h % 3 === 0) {
      const n = 1 + (h >>> 4) % 3, geo = new THREE.BoxGeometry(0.32, 0.02, 0.42); geos.push(geo);
      for (let k = 0, intentos = 0; k < n && intentos < 40; intentos++) {
        const u = u0 + 0.5 + r() * Math.max(0.1, W - 1), v = v0 + 0.9 + r() * Math.max(0.1, v1 - v0 - 1.4);
        if (ocupado.some(o => u > o[0] - 0.3 && u < o[2] + 0.3 && v > o[1] - 0.3 && v < o[3] + 0.3)) continue;
        if (k++ < ya) continue;
        const pm = new THREE.Mesh(geo, this.matPagina); pm.position.set(u, 0.6, v); pm.rotation.x = -0.35; grupo.add(pm);
        paginas.push({ u, v, y0: 0.6, malla: pm });
      }
    }
    return { grupo, quien, paginas, solidos, geos };
  }
}
