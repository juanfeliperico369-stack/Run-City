/* Run City · la carrera de Run Scooter sobre la ciclovía REAL de Orbe (plan § 6), primera versión.
   - Se entra desde el mundo abierto con «➜ Seguir la ciclorruta» y la cámara pasa a la persecución en ~0,8 s; al salir
     (botón, una caída o donde termina la ciclovía) se sigue en el mismo punto del mundo abierto.
   - La pista es el trazado real: sus curvas, su pendiente y su ancho (los carriles salen del ancho: 4,5 m = 4 carriles,
     2,2 m = 2); en las bifurcaciones reales se elige con el carril (izquierda, recto o derecha), como las esquinas de Run Scooter.
   - Se conserva la sensación de Run Scooter: la velocidad sube con la distancia (v = (14 + 21·(1 − e^(−s/2600)))·vehículo),
     saltar, agacharse, cambiar de carril, las páginas en hilera, los obstáculos de su tabla y el tambaleo (dos golpes tumban).
   - En los cruces con semáforo: en rojo se frena y se espera; esperar el verde da «buen ciudadano», pasarse en rojo no.
   Coordenadas del mapa (x al este, z al norte); en la escena el norte es −Z. */
import { THREE } from './motor.js';
import { CIUDAD } from '../../comun/modelos/ciudad.js';
import { materialPlano } from '../../comun/modelos/malla.js';
import { OBJETOS } from '../../comun/modelos/objetos.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const CICLO = { verde: 6.5, amarillo: 1.3, rojo: 4.6 }, PERIODO = CICLO.verde + CICLO.amarillo + CICLO.rojo;
/* los obstáculos de Run Scooter que van en una ciclovía de ciudad (obstaculos.json), con su modelo rehecho */
const OBST = [
  { id: 'cone', modelo: 'cono', necesita: 'saltar', alto: 0.62, medio: 0.3, leve: true },
  { id: 'barrier', modelo: 'vallaObra', necesita: 'saltar', alto: 1.05, medio: 0.2 },
  { id: 'pothole', modelo: 'bache', necesita: 'saltar', alto: 0.12, medio: 0.7 },
  { id: 'puddle', modelo: 'charco', necesita: 'saltar', alto: 0.1, medio: 1.3, leve: true },
  { id: 'trash', modelo: 'basura', necesita: 'saltar', alto: 0.7, medio: 0.42, leve: true },
  { id: 'bollard', modelo: 'bolardos', necesita: 'saltar', alto: 0.75, medio: 0.15 },
  { id: 'scaff', modelo: 'andamio', necesita: 'agacharse', alto: 2.9, bajo: 1.15, medio: 0.45 }
];

export class Carrera {
  constructor({ escena, mundo, jugador, hud, sonido, camara }) {
    Object.assign(this, { escena, mundo, jugador, hud, sonido, camaraMotor: camara });
    this.activa = false; this.grupo = new THREE.Group(); this.grupo.name = 'carrera'; escena.add(this.grupo);
    this.mat = materialPlano({ emision: 0.4 });
    this.geo = new Map(OBST.map(o => [o.id, CIUDAD[o.modelo]().geometria()]));
    this.geoPagina = OBJETOS.pagina().geometria();
    this.trans = 0;
  }
  /* la ruta: puntos [x, h, z] con su distancia acumulada; crece tramo a tramo por la red de ciclovías */
  entrar(c) {
    if (!c) return;
    const t = c.tramo, J = this.jugador.e, a = t.puntos[c.i - 1], b = t.puntos[c.i];
    const dirTramo = Math.atan2(b[0] - a[0], b[1] - a[1]), alFrente = Math.cos(dirTramo - J.rumbo) >= 0;
    const h0 = this.mundo.nodos.get(t.desde)?.altura_m ?? J.y;
    const alturas = []; let acc = 0; t.puntos.forEach((p, i) => { if (i) acc += Math.hypot(p[0] - t.puntos[i - 1][0], p[1] - t.puntos[i - 1][1]); alturas.push(h0 + t.pendiente * acc); });
    let pts = t.puntos.map((p, i) => [p[0], alturas[i], p[1]]), k = c.i - 1 + c.t;
    if (!alFrente) { pts = pts.reverse(); k = pts.length - 1 - k; }
    const i0 = Math.floor(k), f = k - i0, P0 = pts[i0], P1 = pts[Math.min(pts.length - 1, i0 + 1)];
    const inicio = [P0[0] + (P1[0] - P0[0]) * f, P0[1] + (P1[1] - P0[1]) * f, P0[2] + (P1[2] - P0[2]) * f];
    this.ruta = [inicio, ...pts.slice(i0 + 1)]; this._recalcularS();
    this.tramoFin = { tramo: t, nodo: alFrente ? t.hasta : t.desde };
    this.anchos = [{ hasta: this.L, ancho: t.ancho_m }];
    this.cruces = []; this._anotarCruce(this.tramoFin.nodo, this.L);
    this.s = 0; this.v = Math.max(J.velocidad, 6); this.carril = null; this.x = 0; this.y = 0; this.vy = 0; this.agachado = 0; this.tambaleo = 0; this.puntos = 0; this.paginas = 0; this.golpes = 0; this.bifurcacion = null; this.civico = 0; this.enRojo = 0; this.sCarrera = 0; this.t = 0;
    this.obst = []; this.proximoObst = 40; this.paginasRuta = []; this.proximaHilera = 25;
    this.prev = null; this.activa = true; this.trans = 0; this._ojo = null; document.body.classList.add('en-carrera');
    if (this.camaraMotor && this.camaraMotor.alEntrarCarrera) this.camaraMotor.alEntrarCarrera();   /* la persecución del § 6 en la cámara del motor */
    this.vehiculo = this.jugador.vehiculo;
    this.hud.avisar('¡Carrera en ' + (t.nombre || 'la ciclovía') + '! Desliza ← → para cambiar de carril, ⤒ salta y ■ agáchate o frena');
    this.sonido.tocar('zone');
  }
  _recalcularS() { this.sAc = [0]; for (let i = 1; i < this.ruta.length; i++) this.sAc.push(this.sAc[i - 1] + Math.hypot(this.ruta[i][0] - this.ruta[i - 1][0], this.ruta[i][2] - this.ruta[i - 1][2])); this.L = this.sAc[this.sAc.length - 1]; }
  _anotarCruce(nodoId, s) { const n = this.mundo.nodos.get(nodoId); if (n && n.cruce === 'semaforo') this.cruces.push({ s, fase: (n.posicion[0] * 7 + n.posicion[1] * 3) % PERIODO, pasado: false, espero: false }); }
  /* al acercarse al final de la ruta, se pega el siguiente tramo (recto o el que elija el carril en una bifurcación) */
  _extender() {
    const nodo = this.tramoFin.nodo, opciones = this.mundo._tramosDeNodo(nodo).filter(t => t.red === 'ciclovia' && t !== this.tramoFin.tramo);
    if (!opciones.length) return false;
    const ultimo = this.ruta[this.ruta.length - 1], previo = this.ruta[this.ruta.length - 2], rumbo = Math.atan2(ultimo[0] - previo[0], ultimo[2] - previo[2]);
    const conGiro = opciones.map(t => { const pts = t.desde === nodo ? t.puntos : [...t.puntos].reverse(), q = pts[Math.min(2, pts.length - 1)]; let g = Math.atan2(q[0] - ultimo[0], q[1] - ultimo[2]) - rumbo; g = Math.atan2(Math.sin(g), Math.cos(g)); return { t, pts, g }; }).sort((a, b) => a.g - b.g);
    let elegida = conGiro.reduce((m, o) => Math.abs(o.g) < Math.abs(m.g) ? o : m);
    if (conGiro.length > 1) {
      const lado = this.carrilElegido ?? 0;
      if (lado < 0) elegida = conGiro[0]; else if (lado > 0) elegida = conGiro[conGiro.length - 1];
      this.hud.avisar(lado < 0 ? 'Bifurcación: tomaste a la izquierda' : lado > 0 ? 'Bifurcación: tomaste a la derecha' : 'Bifurcación: seguiste derecho');
    }
    const t = elegida.t, nodoIni = this.mundo.nodos.get(nodo), h0 = nodoIni ? nodoIni.altura_m : ultimo[1];
    const signo = t.desde === nodo ? 1 : -1, pts = elegida.pts; let acc = 0;
    for (let i = 1; i < pts.length; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); this.ruta.push([pts[i][0], h0 + signo * t.pendiente * acc, pts[i][1]]); }
    this._recalcularS();
    this.tramoFin = { tramo: t, nodo: signo > 0 ? t.hasta : t.desde };
    this.anchos.push({ hasta: this.L, ancho: t.ancho_m }); this._anotarCruce(this.tramoFin.nodo, this.L);
    this.carrilElegido = null;
    return true;
  }
  _en(s) {
    s = limitar(s, 0, this.L);
    let i = 1; while (i < this.sAc.length - 1 && this.sAc[i] < s) i++;
    const a = this.ruta[i - 1], b = this.ruta[i], l = this.sAc[i] - this.sAc[i - 1] || 1, f = (s - this.sAc[i - 1]) / l;
    return { x: a[0] + (b[0] - a[0]) * f, h: a[1] + (b[1] - a[1]) * f, z: a[2] + (b[2] - a[2]) * f, rumbo: Math.atan2(b[0] - a[0], b[2] - a[2]), pend: (b[1] - a[1]) / l };
  }
  anchoEn(s) { return (this.anchos.find(a => s <= a.hasta) || this.anchos[this.anchos.length - 1]).ancho; }
  carriles(s) { return limitar(Math.floor(this.anchoEn(s) / 1.1), 1, 4); }
  paso(dt, ctrl) {
    const V = this.vehiculo, spd = V.carrera.velocidad;
    this.t += dt; this.prev = { s: this.s, x: this.x, y: this.y };
    if (this.L - this.s < 120 && !this._extender() && this.L - this.s < 2) { this.salir('se acabó la ciclovía'); return; }
    /* el carril: la palanca a un lado cambia de carril (un paso por empujón) */
    const n = this.carriles(this.s), lw = this.anchoEn(this.s) / n;
    if (this.carril === null || this.carril >= n) this.carril = Math.min(n - 1, Math.floor(n / 2));
    if (Math.abs(ctrl.mx) > 0.6 && !this._palanca) { this._palanca = true; const nc = limitar(this.carril + Math.sign(ctrl.mx), 0, n - 1); if (nc !== this.carril) { this.carril = nc; this.sonido.tocar('lane'); } this.carrilElegido = Math.sign(ctrl.mx); }
    if (Math.abs(ctrl.mx) < 0.3) this._palanca = false;
    const xMeta = (this.carril - (n - 1) / 2) * lw; this.x += limitar(xMeta - this.x, -13 * V.carrera.manejo * dt, 13 * V.carrera.manejo * dt);
    /* la velocidad de Run Scooter, con la pendiente real y el freno (agacharse) */
    const p = this._en(this.s);
    const meta = (14 + 21 * (1 - Math.exp(-this.sCarrera / 2600))) * spd * limitar(1 - 2 * p.pend, 0.72, 1.3) * (this.tambaleo > 0 ? 0.72 : 1);
    if (ctrl.freno) { this.v = Math.max(0, this.v - 16 * dt); this.agachado = 0.4; } else this.v += (meta - this.v) * Math.min(1, dt * (this.v < meta ? 2.2 : 6));
    this.agachado = Math.max(0, this.agachado - dt);
    this.s += this.v * dt; this.sCarrera += this.v * dt; this.tambaleo = Math.max(0, this.tambaleo - dt);
    /* saltar con la gravedad arcade de Run Scooter */
    if (ctrl.saltar && this.y <= 0.001) { this.vy = Math.sqrt(2 * 42 * 1.55 * V.carrera.salto) * 0.8; this.sonido.tocar('jump'); }
    if (this.y > 0 || this.vy > 0) { this.vy -= 42 * 0.62 * dt; this.y = Math.max(0, this.y + this.vy * dt); if (this.y === 0) { this.vy = 0; this.sonido.tocar('land'); } }
    /* los semáforos de los cruces reales */
    for (const c of this.cruces) {
      if (c.pasado) continue; const d = c.s - this.s, luz = ((this.t + c.fase) % PERIODO) < CICLO.verde ? 0 : ((this.t + c.fase) % PERIODO) < CICLO.verde + CICLO.amarillo ? 1 : 2;
      c.luz = luz;
      if (d < 24 && d > 0 && this.v < 1.2) c.espero = true;
      if (d <= 2) { c.pasado = true; if (luz === 2) { this.hud.avisar('¡Te pasaste el semáforo en rojo!'); this.sonido.tocar('warn'); this.golpe('pasar en rojo'); } else if (c.espero) { this.civico++; this.puntos += 60; this.hud.avisar('Buen ciudadano: esperaste el verde (+60)'); this.sonido.tocar('combo'); } }
    }
    this._sembrar();
    /* choques y páginas */
    for (const o of this.obst) {
      if (o.pasado || Math.abs(o.s - this.s) > o.T.medio + 0.4 || Math.abs(o.x - this.x) > 0.6) continue;
      const libre = o.T.necesita === 'saltar' ? this.y > o.T.alto - 0.05 : this.agachado > 0 || this.y > o.T.alto;
      o.pasado = true;
      if (!libre) { if (o.T.leve) { this.tambaleo = this.tambaleo > 0 ? this.tambaleo : 3; this.sonido.tocar('stumble'); this.golpes++; } else this.golpe(o.T.id); }
      else { this.puntos += 15; }
    }
    for (const pg of this.paginasRuta) { if (!pg.viva) continue; if (Math.abs(pg.s - this.s) < 1.2 && Math.abs(pg.x - this.x) < 0.8 && this.y < 2.2) { pg.viva = false; pg.m.visible = false; this.paginas++; this.puntos += 10; this.sonido.tocar('coin'); this.alPagina?.(); } }
    this.puntos += this.v * dt * 0.5;
    /* el jugador del mundo abierto sigue a la carrera (para la cámara, el guardado y la salida) */
    const q = this._en(this.s), J = this.jugador.e;
    J.x = q.x + Math.cos(q.rumbo) * this.x; J.z = q.z - Math.sin(q.rumbo) * this.x; J.y = q.h + this.y; J.rumbo = q.rumbo; J.velocidad = this.v; J.enSuelo = this.y <= 0; J.fase += this.v * dt; J.tiempo += dt; J.pendiente = q.pend;
  }
  golpe(que) {
    if (this.tambaleo > 0) { this.salir('te caíste (' + que + ')'); this.sonido.tocar('crash'); return; }
    this.tambaleo = 3; this.golpes++; this.sonido.tocar('stumble'); this.hud.avisar('¡Cuidado! Un golpe más y te caes');
  }
  /* los obstáculos y las hileras de páginas aparecen delante, sobre la ciclovía real */
  _sembrar() {
    const delante = this.s + 160;
    while (this.proximoObst < Math.min(delante, this.L - 5)) {
      const s = this.proximoObst, n = this.carriles(s), lw = this.anchoEn(s) / n, T = OBST[Math.floor(Math.random() * OBST.length)], carril = Math.floor(Math.random() * n);
      const x = (carril - (n - 1) / 2) * lw, p = this._en(s), m = new THREE.Mesh(this.geo.get(T.id), this.mat);
      m.position.set(p.x + Math.cos(p.rumbo) * x, p.h + 0.12, -(p.z - Math.sin(p.rumbo) * x)); m.rotation.y = -p.rumbo; this.grupo.add(m);
      this.obst.push({ s, x, T, m, pasado: false });
      this.proximoObst += Math.max(18, this.v * (1.4 - 0.5 * Math.min(1, this.sCarrera / 3000))) * (0.8 + Math.random() * 0.6);
    }
    while (this.proximaHilera < Math.min(delante, this.L - 5)) {
      const n = this.carriles(this.proximaHilera), lw = this.anchoEn(this.proximaHilera) / n, carril = Math.floor(Math.random() * n), x = (carril - (n - 1) / 2) * lw;
      for (let k = 0; k < 6; k++) {
        const s = this.proximaHilera + k * 2.4; if (this.obst.some(o => Math.abs(o.s - s) < 2.5 && Math.abs(o.x - x) < 0.5)) continue;
        const p = this._en(s), m = new THREE.Mesh(this.geoPagina, this.mat);
        m.position.set(p.x + Math.cos(p.rumbo) * x, p.h + 1.0, -(p.z - Math.sin(p.rumbo) * x)); m.scale.setScalar(1.5); this.grupo.add(m);
        this.paginasRuta.push({ s, x, m, viva: true });
      }
      this.proximaHilera += 45 + Math.random() * 40;
    }
    /* lo que ya quedó atrás se quita */
    const corte = this.s - 25;
    for (const o of this.obst) if (o.s < corte && o.m.parent) this.grupo.remove(o.m);
    for (const pg of this.paginasRuta) if (pg.s < corte && pg.m.parent) this.grupo.remove(pg.m);
    this.obst = this.obst.filter(o => o.s >= corte); this.paginasRuta = this.paginasRuta.filter(p => p.s >= corte);
  }
  salir(motivo) {
    if (!this.activa) return;
    this.activa = false; document.body.classList.remove('en-carrera');
    while (this.grupo.children.length) this.grupo.remove(this.grupo.children[0]);
    const J = this.jugador.e; J.velocidad = Math.min(J.velocidad, this.jugador.perfil().velocidadMax); J.vy = 0; J.y = this.mundo.superficie(J.x, J.z, J.y).h; J.enSuelo = true;
    this.jugador.prev = { ...J };
    this.hud.avisar('Fin de la carrera (' + motivo + '): ' + Math.round(this.sCarrera) + ' m, ' + this.paginas + ' páginas, ' + Math.round(this.puntos) + ' puntos');
    this.resultado = { distancia: Math.round(this.sCarrera), paginas: this.paginas, puntos: Math.round(this.puntos), civico: this.civico, motivo };
    if (this.camaraMotor) { if (this.camaraMotor.alSalirCarrera) this.camaraMotor.alSalirCarrera(); else { this.camaraMotor.yaw = -J.rumbo; this.camaraMotor.pausaManualSeg = 0; } }
    this.alSalir?.(this.resultado);
  }
  dibujar(alfa, dt) {
    const p = this.jugador.dibujar(alfa, dt);
    const raiz = this.jugador.modelo.raiz;
    if (this.tambaleo > 0) raiz.rotation.z += Math.sin(this.t * 18) * 0.12;
    return p;
  }
  /* la cámara de persecución de Run Scooter (detrás, alta y mirando adelante), con la transición de ~0,8 s */
  camara(dt) {
    const cam = this.camaraMotor.cam, J = this.jugador.e;
    this.trans = Math.min(1, this.trans + dt / 0.8);
    const k = this.trans * this.trans * (3 - 2 * this.trans);
    const atras = 7.5, alto = 4.2, adelante = 9;
    const ojo = new THREE.Vector3(J.x - Math.sin(J.rumbo) * atras, J.y + alto, -(J.z - Math.cos(J.rumbo) * atras));
    const mira = new THREE.Vector3(J.x + Math.sin(J.rumbo) * adelante, J.y + 1.2, -(J.z + Math.cos(J.rumbo) * adelante));
    if (!this._ojo) { this._ojo = cam.position.clone(); this._mira = mira.clone(); }
    const s = 1 - Math.exp(-dt * (3 + 9 * k));
    this._ojo.lerp(ojo, s); this._mira.lerp(mira, s);
    cam.position.copy(this._ojo); cam.fov += (58 - cam.fov) * s; cam.updateProjectionMatrix(); cam.lookAt(this._mira);
  }
  estado() { return this.activa ? { fase: 'carrera', distancia: this.sCarrera, velocidad: this.v, carril: this.carril, carriles: this.carriles(this.s), paginas: this.paginas, puntos: Math.round(this.puntos), tambaleo: this.tambaleo, civico: this.civico, cruces: this.cruces.filter(c => !c.pasado).length } : null; }
}
