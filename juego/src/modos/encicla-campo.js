/* Run City · EnCicla 3D · la operación de campo: el Técnico y el Balance (7‑dic). El pedido del autor es que estén todos los
   modos del EnCicla original en su edición 3D (docs/RONDA-6DIC-NOCHE.md § 2.1), con la vibra arcade del juego. En el original
   (BicicletasUno 3.11.1, 52-oficios.js y 72-oficios2.js) eran los oficios de «operación de campo»:
   - Técnico: las estaciones se dañan (el tótem, las luces de los anclajes, el celular de la estación). Hay que llegar y
     arreglarlas con un minijuego antes de que la operatividad baje;
   - Balance: el camión retira bicis de las estaciones llenas y las lleva a las vacías, antes de que la orden se venza.
   Aquí cada uno es un turno de 3 tareas (3 fallas o 3 órdenes, como las órdenes del original), en una zona de verdad del valle:
   una estación cercana y sus vecinas a menos de 900 m, hasta 5 en el Técnico y 6 en el Balance. Donde las estaciones están
   más regadas, como en Bello, Copacabana o Caldas, la zona se arma con 3 o 4 en el mismo municipio, en vez de mandar al
   jugador al centro de Medellín. El Técnico va en la bici; el
   Balance, en el camión de Las Bicis (camionBicis de Gemini, en comun/modelos/vehiculos.js), con las bicis que lleva a la vista.
   Hay dos tareas vivas a la vez, para escoger por cuál ir, y el GPS guía a la más urgente.
   - Cada falla y cada orden tienen su plazo, calculado con la ruta desde donde está el jugador (la línea recta por 1,4, como
     en el Préstamo). Si se vence, sigue ahí (la estación sigue dañada, llena o vacía) y vale la mitad; el combo vuelve a cero.
     Cuando una se vence llega la siguiente, para que sigan dos vivas. A la tercera vencida llega el relevo y el turno se
     acaba, como la suspensión del Préstamo (también si el jugador se va de la zona).
   - Un turno sin ninguna vencida tiene bono. En el Técnico se mide además el tiempo medio de respuesta, desde que la falla
     aparece hasta que queda reparada.
   - En el Balance, el camión lleva hasta 8 bicis (las que caben en la plataforma del modelo) y sale con 4. Las órdenes se
     alternan según la carga, para que siempre haya una que se pueda cumplir.
   - Los minijuegos (Reparacion) son los tres del original, en botones grandes que se distinguen por forma y color (A‑4), sin
     destellos (A‑6): el tótem se reinicia repitiendo una secuencia; las luces, cambiando los LED apagados; el celular,
     conectando cada cable en su puerto.
   Este módulo es puro (sin DOM ni Three.js) y tiene su propio azar con semilla: las pruebas juegan turnos enteros en Node.
   encicla-arcade.js pone las balizas, el camión, el sonido, el panel de la reparación y el HUD. */
import { azarCon } from './sala-control.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const RUTA_CAMPO = 1.4;   // la ruta por las calles mide ~1,4 veces la línea recta (la RUTA de encicla-arcade.js)

/* las reglas (exportadas para las pruebas). vref: los m/s de ruta que pide el plazo; holgura_s: lo que se regala */
export const TECNICO = {
  fallas: 3, estaciones: 5, minimo: 3, compacta_m: 900,   // 3 fallas por turno, en una estación y hasta 4 vecinas (a menos de 900 m)
  primera_s: 1.5, segunda_s: 25, sola_s: 3,       // la primera sale al empezar, la segunda a los 25 s y las demás 3 s después de cada reparación
  vref: 7, holgura_s: 18, plazoMin_s: 35, porViva_s: 6,
  radio: 13, strikes: 3, hojas: 12, bonoLimpio: 20
};
export const BALANCE = {
  ordenes: 3, estaciones: 6, minimo: 3, compacta_m: 900,  // 3 órdenes por turno, como el original, en una estación y hasta 5 vecinas
  cap: 8, carga0: 4, n: [2, 4], pausa_s: 2,       // el camión lleva hasta 8 bicis y sale con 4; cada orden mueve de 2 a 4
  vref: 8.5, holgura_s: 20, plazoMin_s: 35, porViva_s: 10, porBici_s: 0.35,
  radio: 18, strikes: 3, hojas: 15, bonoLimpio: 20
};
export const FALLAS = {
  totem: { nombre: 'Tótem apagado', icono: '🖥', juego: 'Reinicia el tótem: mira la secuencia y repítela' },
  luces: { nombre: 'Luces de los anclajes', icono: '💡', juego: 'Cambia los LED apagados' },
  celular: { nombre: 'Celular de la estación', icono: '📱', juego: 'Conecta cada cable en su puerto' }
};
/* los símbolos de los minijuegos: forma, nombre y color (la forma basta, sin el color) */
export const SIMBOLOS = [
  { id: 'tri', forma: '▲', nombre: 'triángulo', color: '#ffc13d' },
  { id: 'cir', forma: '●', nombre: 'círculo', color: '#37c6e8' },
  { id: 'cua', forma: '■', nombre: 'cuadrado', color: '#5fd068' },
  { id: 'rom', forma: '◆', nombre: 'rombo', color: '#ff7eb6' }
];
const SIMBOLO = Object.fromEntries(SIMBOLOS.map(s => [s.id, s]));

/** La zona del turno: una estación y sus vecinas a menos de `compacta_m` (hasta `k - 1`, al menos `min - 1`). Se escoge la de
    menor «distancia a `desde` + castigo_m por cada estación que le falte para llegar a `k`»: así una zona completa a 2 km
    gana, pero una de 3 en el mismo barrio gana a una de 5 al otro lado del valle. Devuelve { centro, estaciones, d } o null.
    `estaciones`: [{ id, nombre, p }]. */
export function zonaCampo(estaciones, desde, k, compacta_m, { min = k, castigo_m = 400 } = {}) {
  if (!estaciones?.length) return null;
  let mejor = null;
  for (const q of estaciones) {
    const d = dist(q.p, desde); if (mejor && d >= mejor.puntaje) continue;   /* el puntaje nunca es menor que la distancia */
    const vecinas = estaciones.filter(o => o !== q).map(o => [o, dist(o.p, q.p)]).filter(v => v[1] <= compacta_m).sort((a, b) => a[1] - b[1]).slice(0, k - 1);
    const n = vecinas.length + 1; if (n < min) continue;
    const puntaje = d + castigo_m * (k - n);
    if (!mejor || puntaje < mejor.puntaje) mejor = { centro: q, estaciones: [q, ...vecinas.map(v => v[0])], d, puntaje };
  }
  return mejor;
}

/* ---------- el minijuego de una reparación ---------- */
export class Reparacion {
  /** `tipo`: totem, luces o celular. `lento`: el factor de «Sin prisa» (la secuencia del tótem va más despacio) */
  constructor(tipo, azar = Math.random, { lento = 1 } = {}) {
    this.tipo = FALLAS[tipo] ? tipo : 'totem'; this.listo = false; this.errores = 0; this.t = 0; this.reloj = 0;
    const pick = n => Math.min(n - 1, Math.floor(azar() * n));
    if (this.tipo === 'totem') {
      this.secuencia = [];
      while (this.secuencia.length < 3) { const s = SIMBOLOS[pick(4)].id; if (s !== this.secuencia[this.secuencia.length - 1]) this.secuencia.push(s); }
      this.paso_s = 0.75 * Math.min(2, Math.max(1, lento)); this.fase = 'mira'; this.i = 0;
    } else if (this.tipo === 'luces') {
      this.leds = Array(8).fill(true); let apagados = 0;
      while (apagados < 3) { const k = pick(8); if (this.leds[k]) { this.leds[k] = false; apagados++; } }
      this.fase = 'toca';
    } else {
      const usados = [...SIMBOLOS].sort(() => azar() - 0.5).slice(0, 3).map(s => s.id);
      this.cables = usados;
      do { this.puertos = [...usados].sort(() => azar() - 0.5); } while (this.puertos.every((p, i) => p === usados[i]));
      this.conectados = []; this.sel = null; this.fase = 'toca';
    }
  }
  /* el tótem muestra la secuencia: cada símbolo se enciende 0,525 s y se apaga 0,225 s (menos de 1,5 veces por segundo) */
  paso(dt) {
    if (this.listo || !(dt > 0)) return;
    this.t += dt;
    if (this.fase === 'mira') { this.reloj += dt; if (this.reloj >= this.paso_s * this.secuencia.length) { this.fase = 'toca'; this.i = 0; this.reloj = 0; } }
    else if (this.fase === 'error') { this.reloj += dt; if (this.reloj >= 0.8) { this.fase = this.tipo === 'totem' ? 'mira' : 'toca'; this.reloj = 0; } }
  }
  get encendido() {
    if (this.fase !== 'mira') return null;
    const k = Math.floor(this.reloj / this.paso_s), f = this.reloj / this.paso_s - k;
    return k < this.secuencia.length && f < 0.7 ? this.secuencia[k] : null;
  }
  /** un toque: 'ok', 'sel' (un cable escogido), 'mal', 'listo' o null (si no es momento de tocar) */
  tocar(id) {
    if (this.listo) return null;
    id = String(id);
    if (this.tipo === 'totem') {
      if (this.fase !== 'toca') return null;
      if (id === this.secuencia[this.i]) { this.i++; if (this.i >= this.secuencia.length) { this.listo = true; return 'listo'; } return 'ok'; }
      this.errores++; this.fase = 'error'; this.reloj = 0; this.i = 0; return 'mal';
    }
    if (this.tipo === 'luces') {
      const k = Number(id); if (!(k >= 0 && k < this.leds.length)) return null;
      if (!this.leds[k]) { this.leds[k] = true; if (this.leds.every(Boolean)) { this.listo = true; return 'listo'; } return 'ok'; }
      this.errores++; this.fase = 'error'; this.reloj = 0; return 'mal';
    }
    const [lado, s] = id.split(':');
    if (lado === 'c') { if (!this.cables.includes(s) || this.conectados.includes(s)) return null; this.sel = s; return 'sel'; }
    if (lado === 'p') {
      if (!this.sel || this.conectados.includes(s)) return null;
      if (s === this.sel) { this.conectados.push(s); this.sel = null; if (this.conectados.length >= this.cables.length) { this.listo = true; return 'listo'; } return 'ok'; }
      this.errores++; this.sel = null; this.fase = 'error'; this.reloj = 0; return 'mal';
    }
    return null;
  }
  /** el toque correcto que sigue (para el jugador de prueba), o null si hay que esperar */
  bot() {
    if (this.listo) return null;
    if (this.tipo === 'totem') return this.fase === 'toca' ? this.secuencia[this.i] : null;
    if (this.tipo === 'luces') { const k = this.leds.indexOf(false); return k >= 0 ? String(k) : null; }
    if (this.sel) return 'p:' + this.sel;
    const c = this.cables.find(x => !this.conectados.includes(x)); return c ? 'c:' + c : null;
  }
  /** lo que se ve: los botones con su estado y la ayuda del momento */
  vista() {
    const v = { tipo: this.tipo, fase: this.fase, listo: this.listo, errores: this.errores, titulo: FALLAS[this.tipo].nombre, ayuda: '', botones: [] };
    if (this.tipo === 'totem') {
      const on = this.encendido;
      v.ayuda = this.fase === 'mira' ? 'Mira la secuencia…' : this.fase === 'error' ? 'No era ese. Mírala otra vez' : `Repítela: ${this.i} de ${this.secuencia.length}`;
      v.botones = SIMBOLOS.map(s => ({ id: s.id, forma: s.forma, nombre: s.nombre, color: s.color, estado: s.id === on ? 'encendido' : this.fase === 'toca' ? 'libre' : 'espera' }));
      v.progreso = [this.i, this.secuencia.length];
    } else if (this.tipo === 'luces') {
      const faltan = this.leds.filter(x => !x).length;
      v.ayuda = this.fase === 'error' ? `Ese ya estaba encendido: faltan ${faltan}` : faltan ? `Toca los anclajes con el LED apagado: faltan ${faltan}` : 'Listo';
      v.botones = this.leds.map((ok, k) => ({ id: String(k), forma: ok ? '●' : '○', nombre: `Anclaje ${k + 1}, LED ${ok ? 'encendido' : 'apagado'}`, color: ok ? '#5fd068' : '#55606a', estado: ok ? 'encendido' : 'apagado' }));
      v.progreso = [this.leds.length - faltan, this.leds.length];
    } else {
      v.ayuda = this.fase === 'error' ? 'Ese no era su puerto' : this.sel ? `Ahora el puerto del ${SIMBOLO[this.sel].nombre}` : 'Toca un cable y después su puerto';
      v.botones = [
        ...this.cables.map(s => ({ id: 'c:' + s, lado: 'cable', forma: SIMBOLO[s].forma, nombre: 'Cable ' + SIMBOLO[s].nombre, color: SIMBOLO[s].color, estado: this.conectados.includes(s) ? 'conectado' : this.sel === s ? 'escogido' : 'libre' })),
        ...this.puertos.map(s => ({ id: 'p:' + s, lado: 'puerto', forma: SIMBOLO[s].forma, nombre: 'Puerto ' + SIMBOLO[s].nombre, color: SIMBOLO[s].color, estado: this.conectados.includes(s) ? 'conectado' : 'libre' }))
      ];
      v.progreso = [this.conectados.length, this.cables.length];
    }
    return v;
  }
}

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** el HTML del minijuego, para el panel del juego (hud.abrirPanel). Los botones llevan data-rep con el id del toque */
export function htmlReparacion(v) {
  const boton = b => `<button type="button" class="b48 rep-b ${b.estado}" data-rep="${esc(b.id)}" style="--rep:${esc(b.color)}" aria-label="${esc(b.nombre)}${b.estado === 'encendido' && v.tipo === 'totem' ? ', encendido' : b.estado === 'escogido' ? ', escogido' : b.estado === 'conectado' ? ', conectado' : ''}"${b.estado === 'espera' || b.estado === 'conectado' || (v.tipo === 'totem' && v.fase !== 'toca') ? ' aria-disabled="true"' : ''}><span aria-hidden="true">${esc(b.forma)}</span></button>`;
  const prog = v.progreso ? `<p class="rep-prog" aria-hidden="true">${'●'.repeat(v.progreso[0])}${'○'.repeat(Math.max(0, v.progreso[1] - v.progreso[0]))}</p>` : '';
  let cuerpo;
  if (v.tipo === 'celular') {
    const cables = v.botones.filter(b => b.lado === 'cable'), puertos = v.botones.filter(b => b.lado === 'puerto');
    cuerpo = `<div class="rep-cables"><div role="group" aria-label="Cables"><p class="rep-lado" aria-hidden="true">Cables</p>${cables.map(boton).join('')}</div><div role="group" aria-label="Puertos"><p class="rep-lado" aria-hidden="true">Puertos</p>${puertos.map(boton).join('')}</div></div>`;
  } else cuerpo = `<div class="rep-botones rep-${v.tipo}" role="group" aria-label="${v.tipo === 'luces' ? 'Anclajes' : 'El tótem'}">${v.botones.map(boton).join('')}</div>`;
  return `<div class="rep" data-tipo="${v.tipo}" data-fase="${v.fase}"><p class="d rep-ayuda" aria-live="polite">${esc(v.ayuda)}</p>${cuerpo}${prog}</div>`;
}

/* ---------- el turno del Técnico ---------- */
export class TurnoTecnico {
  /** `zona`: la de zonaCampo. `lento`: el factor de «Sin prisa» al empezar */
  constructor({ zona, semilla = 1, lento = 1 }) {
    this.azar = azarCon(semilla); this.zona = zona; this.estaciones = zona.estaciones; this.lento = lento;
    this.t = 0; this.proximas = [TECNICO.primera_s * lento, TECNICO.segunda_s * lento];
    this.fallas = []; this.n = 0; this.rep = null; this.pendientes = [];
    this.reparadas = 0; this.vencidas = 0; this.errores = 0; this.combo = 0; this.mejorCombo = 0; this.hojas = 0; this.respuestas = [];
    this.terminado = false; this.resultado = null;
  }
  /* el tiempo medio de respuesta: desde que la falla aparece hasta que queda reparada (el número que mide a un técnico) */
  get respuesta() { return this.respuestas.length ? Math.round(this.respuestas.reduce((a, b) => a + b, 0) / this.respuestas.length / this.lento) : 0; }
  _nueva(aqui) {
    const ocupadas = new Set(this.fallas.map(f => f.estacion.id));
    let libres = this.estaciones.filter(q => !ocupadas.has(q.id) && dist(q.p, aqui) > TECNICO.radio * 3);
    if (!libres.length) libres = this.estaciones.filter(q => !ocupadas.has(q.id));
    if (!libres.length) return null;
    const q = libres[Math.min(libres.length - 1, Math.floor(this.azar() * libres.length))];
    const r = this.azar(), tipo = r < 0.3 ? 'celular' : r < 0.65 ? 'totem' : 'luces';
    /* el plazo: la ruta desde donde está el jugador, o desde la otra falla viva si la hay (se repara primero esa) */
    const otra = this.fallas.find(f => !f.vencida);
    const ruta = (otra ? dist(aqui, otra.estacion.p) + dist(otra.estacion.p, q.p) : dist(aqui, q.p)) * RUTA_CAMPO;
    const total = (Math.max(TECNICO.plazoMin_s, ruta / TECNICO.vref + TECNICO.holgura_s) + (otra ? TECNICO.porViva_s : 0)) * this.lento;
    const f = { id: 'f' + (++this.n), estacion: q, tipo, resto: total, total, fuera: true, enReparacion: false, vencida: false, desde: this.t };
    this.fallas.push(f);
    return f;
  }
  /** un paso del turno: `aqui` es [x, z] del jugador. Devuelve los sucesos: nueva, vencida, llego, reparada y fin */
  paso(dt, aqui) {
    const ev = this.pendientes; this.pendientes = [];
    if (this.terminado || !(dt >= 0)) return ev;
    this.t += dt;
    /* las fallas salen a su hora: la primera al empezar, la segunda a los 25 s y cada una de las demás 3 s después de una reparación */
    for (let i = 0; i < this.proximas.length; i++) {
      this.proximas[i] -= dt;
      if (this.proximas[i] > 0) continue;
      if (this.n < TECNICO.fallas) { const f = this._nueva(aqui); if (f) ev.push({ tipo: 'nueva', falla: f }); }
      this.proximas.splice(i--, 1);
    }
    for (const f of this.fallas) {
      if (f.enReparacion || f.vencida) continue;
      f.resto -= dt;
      if (f.resto <= 0) {
        f.resto = 0; f.vencida = true; this.vencidas++; this.combo = 0; ev.push({ tipo: 'vencida', falla: f });
        if (this.vencidas >= TECNICO.strikes) { this.terminar('relevo'); ev.push({ tipo: 'fin', motivo: 'relevo' }); return ev; }
        if (this.n < TECNICO.fallas) this.proximas.push(TECNICO.sola_s * this.lento);   /* llega otra: siguen dos vivas */
      }
    }
    if (this.rep) this.rep.paso(dt);
    else for (const f of this.fallas) {
      const d = dist(aqui, f.estacion.p);
      if (d > TECNICO.radio + 4) f.fuera = true;
      else if (d < TECNICO.radio && f.fuera) { ev.push({ tipo: 'llego', falla: f }); break; }
    }
    return ev;
  }
  /** empieza el minijuego de la falla `f` (el jugador llegó): su plazo se detiene mientras tanto */
  iniciarReparacion(f) {
    if (this.terminado || this.rep || !this.fallas.includes(f)) return null;
    f.enReparacion = true; this.rep = new Reparacion(f.tipo, this.azar, { lento: this.lento }); this.rep.falla = f;
    return this.rep;
  }
  /** un toque en el minijuego. Al terminarlo, la reparación llega como suceso en el paso siguiente (y el fin, si era la última) */
  tocar(id) {
    if (!this.rep || this.terminado) return null;
    const r = this.rep.tocar(id);
    if (r === 'mal') this.errores++;
    if (r === 'listo') {
      const f = this.rep.falla; this.rep = null;
      this.fallas = this.fallas.filter(x => x !== f); this.reparadas++; this.respuestas.push(this.t - f.desde);
      let hojas;
      if (f.vencida) hojas = Math.round(TECNICO.hojas / 2);   /* tarde: la mitad, sin combo */
      else { this.combo++; this.mejorCombo = Math.max(this.mejorCombo, this.combo); hojas = TECNICO.hojas * Math.min(3, this.combo) + Math.round(Math.max(0, f.resto) / 4 / this.lento); }
      this.hojas += hojas;
      this.pendientes.push({ tipo: 'reparada', falla: f, hojas, combo: this.combo, tarde: f.vencida });
      if (this.reparadas >= TECNICO.fallas) { this.terminar('completo'); this.pendientes.push({ tipo: 'fin', motivo: 'completo' }); }
      else if (this.n < TECNICO.fallas) this.proximas.push(TECNICO.sola_s * this.lento);
    }
    return r;
  }
  /** se cerró el panel sin terminar: la falla sigue y su plazo vuelve a correr. Para intentarlo otra vez, hay que salir del aro y volver */
  abandonar() { const f = this.rep?.falla; if (!f) return; f.enReparacion = false; f.fuera = false; this.rep = null; }
  escalar(k) {
    if (!(k > 0) || k === 1) return;
    this.lento *= k; this.proximas = this.proximas.map(x => x * k);
    for (const f of this.fallas) { f.resto *= k; f.total *= k; }
  }
  /** la falla a la que conviene ir: la que se vence primero entre las que se alcanzan; si ninguna, la más cercana */
  sugerencia(aqui, vref = TECNICO.vref) {
    const libres = this.fallas.filter(f => !f.enReparacion); if (!libres.length) return null;
    const llega = libres.filter(f => !f.vencida && dist(aqui, f.estacion.p) * RUTA_CAMPO / vref < f.resto).sort((a, b) => a.resto - b.resto);
    return llega[0] || [...libres].sort((a, b) => dist(aqui, a.estacion.p) - dist(aqui, b.estacion.p))[0];
  }
  terminar(motivo = 'completo') {
    if (this.terminado) return this.resultado;
    this.terminado = true; if (this.rep) this.abandonar();
    const bono = motivo === 'completo' && !this.vencidas ? TECNICO.bonoLimpio : 0; this.hojas += bono;
    this.resultado = { motivo, reparadas: this.reparadas, total: TECNICO.fallas, vencidas: this.vencidas, respuesta: this.respuesta, bono, hojas: this.hojas, mejorCombo: this.mejorCombo, errores: this.errores, t: Math.round(this.t * 10) / 10, cumplido: motivo === 'completo' };
    return this.resultado;
  }
  estado() {
    return {
      t: Math.round(this.t * 10) / 10, reparadas: this.reparadas, total: TECNICO.fallas, vencidas: this.vencidas, respuesta: this.respuesta, combo: this.combo, hojas: this.hojas,
      fallas: this.fallas.map(f => ({ id: f.id, estacion: f.estacion.id, nombre: f.estacion.nombre, p: f.estacion.p, tipo: f.tipo, resto: Math.round(f.resto * 10) / 10, vencida: f.vencida, enReparacion: f.enReparacion, fuera: f.fuera })),
      rep: this.rep ? { ...this.rep.vista(), bot: this.rep.bot(), falla: this.rep.falla.id } : null,
      zona: this.estaciones.map(q => q.id), terminado: this.terminado
    };
  }
}

/* ---------- el turno del Balance ---------- */
export class TurnoBalance {
  constructor({ zona, semilla = 1, lento = 1 }) {
    this.azar = azarCon(semilla); this.zona = zona; this.estaciones = zona.estaciones; this.lento = lento;
    this.t = 0; this.proximas = [0, 0];
    this.carga = BALANCE.carga0; this.ordenes = []; this.n = 0; this.cargando = null; this.reloj = 0;
    this.hechas = 0; this.vencidas = 0; this.movidas = 0; this.combo = 0; this.mejorCombo = 0; this.hojas = 0;
    this.terminado = false; this.resultado = null;
  }
  /* la carga que quedaría al cumplir las órdenes vivas: con ella se escoge la siguiente, para que siempre se pueda cumplir alguna */
  get proyectada() { return this.ordenes.reduce((c, o) => c + (o.tipo === 'retirar' ? 1 : -1) * (o.n - o.hecho), this.carga); }
  _nueva(aqui) {
    const ocupadas = new Set(this.ordenes.map(o => o.estacion.id));
    let libres = this.estaciones.filter(q => !ocupadas.has(q.id) && dist(q.p, aqui) > BALANCE.radio * 3);
    if (!libres.length) libres = this.estaciones.filter(q => !ocupadas.has(q.id));
    if (!libres.length) return null;
    const q = libres[Math.min(libres.length - 1, Math.floor(this.azar() * libres.length))];
    const c = this.proyectada, C = BALANCE.cap, [a, b] = BALANCE.n;
    const tipo = c <= 3 ? 'retirar' : c >= C - 3 ? 'llevar' : this.azar() < 0.5 ? 'retirar' : 'llevar';
    let n = a + Math.min(b - a, Math.floor(this.azar() * (b - a + 1)));
    n = tipo === 'llevar' ? Math.min(n, Math.max(a, c)) : Math.min(n, Math.max(a, C - c));
    const otra = this.ordenes.find(o => !o.vencida);
    const ruta = (otra ? dist(aqui, otra.estacion.p) + dist(otra.estacion.p, q.p) : dist(aqui, q.p)) * RUTA_CAMPO;
    const total = (Math.max(BALANCE.plazoMin_s, ruta / BALANCE.vref + BALANCE.holgura_s) + (otra ? BALANCE.porViva_s : 0) + n * BALANCE.porBici_s) * this.lento;
    const o = { id: 'o' + (++this.n), estacion: q, tipo, n, hecho: 0, resto: total, total, fuera: true, vencida: false };
    this.ordenes.push(o);
    return o;
  }
  /** un paso del turno. `aqui` es [x, z] del camión. Sucesos: nueva, vencida, llego, bici, orden, parada y fin */
  paso(dt, aqui) {
    const ev = [];
    if (this.terminado || !(dt >= 0)) return ev;
    this.t += dt;
    for (let i = 0; i < this.proximas.length; i++) {
      this.proximas[i] -= dt;
      if (this.proximas[i] > 0) continue;
      if (this.n < BALANCE.ordenes) { const o = this._nueva(aqui); if (o) ev.push({ tipo: 'nueva', orden: o }); }
      this.proximas.splice(i--, 1);
    }
    for (const o of this.ordenes) {
      if (o === this.cargando || o.vencida) continue;
      o.resto -= dt;
      if (o.resto <= 0) {
        o.resto = 0; o.vencida = true; this.vencidas++; this.combo = 0; ev.push({ tipo: 'vencida', orden: o });
        if (this.vencidas >= BALANCE.strikes) { this.terminar('relevo'); ev.push({ tipo: 'fin', motivo: 'relevo' }); return ev; }
        if (this.n < BALANCE.ordenes) this.proximas.push(BALANCE.pausa_s * this.lento);
      }
    }
    if (this.cargando) {
      const o = this.cargando; this.reloj -= dt;
      while (this.reloj <= 0 && this.cargando) {
        const puede = o.tipo === 'retirar' ? this.carga < BALANCE.cap : this.carga > 0;
        if (!puede) { this.cargando = null; o.fuera = false; ev.push({ tipo: 'parada', orden: o, por: o.tipo === 'retirar' ? 'lleno' : 'vacio' }); break; }
        this.carga += o.tipo === 'retirar' ? 1 : -1; o.hecho++; this.movidas++;
        ev.push({ tipo: 'bici', orden: o, carga: this.carga });
        if (o.hecho >= o.n) {
          this.cargando = null; this.ordenes = this.ordenes.filter(x => x !== o); this.hechas++;
          let hojas;
          if (o.vencida) hojas = Math.round(BALANCE.hojas / 2);
          else { this.combo++; this.mejorCombo = Math.max(this.mejorCombo, this.combo); hojas = BALANCE.hojas * Math.min(3, this.combo) + Math.round(Math.max(0, o.resto) / 4 / this.lento); }
          this.hojas += hojas;
          ev.push({ tipo: 'orden', orden: o, hojas, combo: this.combo, tarde: o.vencida });
          if (this.hechas >= BALANCE.ordenes) { this.terminar('completo'); ev.push({ tipo: 'fin', motivo: 'completo' }); return ev; }
          if (this.n < BALANCE.ordenes) this.proximas.push(BALANCE.pausa_s * this.lento);
        } else this.reloj += BALANCE.porBici_s * this.lento;
      }
    } else for (const o of this.ordenes) {
      const d = dist(aqui, o.estacion.p);
      if (d > BALANCE.radio + 6) o.fuera = true;
      else if (d < BALANCE.radio && o.fuera) {
        o.fuera = false;
        const puede = o.tipo === 'retirar' ? this.carga < BALANCE.cap : this.carga > 0;
        if (puede) { this.cargando = o; this.reloj = BALANCE.porBici_s * 0.5 * this.lento; ev.push({ tipo: 'llego', orden: o }); }
        else ev.push({ tipo: 'parada', orden: o, por: o.tipo === 'retirar' ? 'lleno' : 'vacio' });
        break;
      }
    }
    return ev;
  }
  escalar(k) {
    if (!(k > 0) || k === 1) return;
    this.lento *= k; this.reloj *= k; this.proximas = this.proximas.map(x => x * k);
    for (const o of this.ordenes) { o.resto *= k; o.total *= k; }
  }
  /** la orden a la que conviene ir: entre las que se cumplen enteras con la carga de ahora (o, si ninguna, en parte), la que se
      vence primero de las que se alcanzan; si ninguna se alcanza, la más cercana */
  sugerencia(aqui, vref = BALANCE.vref) {
    const libres = this.ordenes.filter(o => o !== this.cargando), falta = o => o.n - o.hecho;
    const entera = libres.filter(o => o.tipo === 'retirar' ? BALANCE.cap - this.carga >= falta(o) : this.carga >= falta(o));
    const sirve = libres.filter(o => o.tipo === 'retirar' ? this.carga < BALANCE.cap : this.carga > 0);
    const lista = [entera, sirve, libres].find(l => l.length); if (!lista) return null;
    const llega = lista.filter(o => !o.vencida && dist(aqui, o.estacion.p) * RUTA_CAMPO / vref < o.resto).sort((a, b) => a.resto - b.resto);
    return llega[0] || [...lista].sort((a, b) => dist(aqui, a.estacion.p) - dist(aqui, b.estacion.p))[0];
  }
  terminar(motivo = 'completo') {
    if (this.terminado) return this.resultado;
    this.terminado = true; this.cargando = null;
    const bono = motivo === 'completo' && !this.vencidas ? BALANCE.bonoLimpio : 0; this.hojas += bono;
    this.resultado = { motivo, bono, hechas: this.hechas, total: BALANCE.ordenes, vencidas: this.vencidas, movidas: this.movidas, hojas: this.hojas, mejorCombo: this.mejorCombo, carga: this.carga, t: Math.round(this.t * 10) / 10, cumplido: motivo === 'completo' };
    return this.resultado;
  }
  estado() {
    return {
      t: Math.round(this.t * 10) / 10, carga: this.carga, cap: BALANCE.cap, hechas: this.hechas, total: BALANCE.ordenes, vencidas: this.vencidas, movidas: this.movidas, combo: this.combo, hojas: this.hojas,
      cargando: this.cargando?.id || null,
      ordenes: this.ordenes.map(o => ({ id: o.id, estacion: o.estacion.id, nombre: o.estacion.nombre, p: o.estacion.p, tipo: o.tipo, n: o.n, hecho: o.hecho, resto: Math.round(o.resto * 10) / 10, vencida: o.vencida, fuera: o.fuera })),
      zona: this.estaciones.map(q => q.id), terminado: this.terminado
    };
  }
}
