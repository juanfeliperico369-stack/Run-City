/* Run City · EnCicla 3D · la Bodega (7‑dic, Claude B, pedido del autor «todos los juegos completos y profesionales»).
   La bodega del original (MGBodega y ModeBodega, BicicletasUno/src/js/40-mg.js y 50-modes.js) en el panel de Antigravity
   (comun/ui/bodega-encicla.js). Es un módulo puro: sin DOM ni Three.js, y se prueba en Node.
   - Un turno de 120 s. Los repuestos llegan por la banda: uno cada 1,9 s al comienzo y uno cada 1,0 s al final (la banda se
     acelera, como en el original). Se clasifica el que va adelante, y el que nadie clasifica se cae al final de la banda: 9 s
     después de llegar al comienzo y 4,6 s al final. Si la banda se vacía, se espera el siguiente.
   - Cada repuesto bueno va a su estante: ● Rodaje, ▲ Transmisión, ◆ Frenos y dirección y ■ Luces y chasis. El dañado va a
     reciclaje (✕). Con el estante equivocado se pierde la racha y Gómez dice cuál era.
   - Cada acierto paga 1 ❦, y desde 10 seguidos la racha lo duplica (×2). Cada 30 repuestos buenos se llena el camión de
     reparto: +5 ❦. Así un turno muy bueno da unas 180 ❦, como los demás oficios.
   - Las metas son las del original (turno 1): clasifica 25 piezas, con 85 % de precisión o más, y llena 1 camión. Con las tres
     cumplidas, +15 ❦ de bono; la novedad del día puede sumar un porcentaje (como en la Sala de Control). */
import { azarCon } from './sala-control.js';

export const BODEGA = { dur_s: 120, llegada_s: [1.9, 1.0], vida_s: [9, 4.6], primera_s: 0.6, meta: 25, precision: 85, camion: 30,
  metaCamiones: 1, danadas: 0.18, comboX2: 10, bonoCamion: 5, bonoMetas: 15 };

/* los repuestos de cada estante, con el dibujo del panel; y cómo se ven cuando llegan dañados */
export const REPUESTOS_BODEGA = {
  rodaje: [['Neumático reforzado 26"', 'llanta', 'Neumático rajado'], ['Rin de aluminio', 'llanta', 'Rin torcido'], ['Cámara de aire', 'llanta', 'Cámara pinchada'], ['Rueda delantera armada', 'llanta', 'Rueda con radios rotos']],
  transmision: [['Cadena antioxidante', 'cadena', 'Cadena oxidada'], ['Par de pedales', 'pedal', 'Pedal partido'], ['Piñón de 18 dientes', 'cadena', 'Piñón sin dientes'], ['Plato y biela', 'pedal', 'Biela doblada']],
  frenos: [['Guaya de freno', 'freno', 'Guaya de freno rota'], ['Par de zapatas', 'freno', 'Zapatas gastadas'], ['Manigueta de freno', 'freno', 'Manigueta partida'], ['Manubrio recto', 'freno', 'Manubrio doblado']],
  electrico: [['Farola LED frontal', 'farola', 'Farola con el vidrio roto'], ['Luz trasera roja', 'farola', 'Luz trasera que no prende'], ['Sillín acolchado', 'sillin', 'Sillín rasgado'], ['Canasta delantera', 'sillin', 'Canasta aplastada']]
};
export const ESTANTES_BODEGA = { rodaje: '● Rodaje', transmision: '▲ Transmisión', frenos: '◆ Frenos y dirección', electrico: '■ Luces y chasis' };
const CATS = Object.keys(REPUESTOS_BODEGA);
export const AYUDA_BODEGA = 'Mira el repuesto del escáner y toca su estante. Si viene dañado, mándalo a reciclaje (✕).';

export class Bodega {
  /* lento: «Sin prisa» (estira el turno y la espera de cada repuesto); dur_s: un turno más corto (la prueba en el navegador);
     novedad: la del día (contenido/encicla/novedades.json), que al final puede sumar un porcentaje de Hojas */
  constructor({ semilla = 1, lento = 1, dur_s = null, novedad = null } = {}) {
    this.azar = azarCon(semilla); this._azarBot = azarCon((semilla ^ 0x2545f491) >>> 0 || 11);
    this.lento = lento; this.dur = (dur_s > 0 ? dur_s : BODEGA.dur_s); this.reloj = this.dur * lento; this.t = 0;
    this.novedad = novedad; this.pausado = false; this.terminado = false; this.resultado = null; this.mensaje = AYUDA_BODEGA;
    this.ok = 0; this.errores = 0; this.caidas = 0; this.racha = 0; this.mejorRacha = 0; this.hojas = 0; this.aptas = 0; this.camiones = 0;
    this.conteo = Object.fromEntries(CATS.map(c => [c, 0])); this.reciclaje = 0;
    this.serie = 0; this.banda = []; this.llega = BODEGA.primera_s * lento;
  }
  _repuesto() {
    const cat = CATS[Math.floor(this.azar() * CATS.length)], lista = REPUESTOS_BODEGA[cat], [nombre, icono, roto] = lista[Math.floor(this.azar() * lista.length)];
    const danado = this.azar() < BODEGA.danadas;
    return { id: 'rep-' + (++this.serie), categoria: cat, icono, danado, nombre: danado ? roto : nombre };
  }
  /* la banda se acelera a medida que avanza el turno: llegan más seguido y se caen antes */
  _avance(par) { const [a, b] = par, k = Math.min(1, this.t / (this.dur * this.lento)); return (a + (b - a) * k) * this.lento; }
  _llegar() { const P = this._repuesto(); P.cae = this._avance(BODEGA.vida_s); this.banda.push(P); }
  /* el repuesto que va adelante: el que se clasifica */
  get pieza() { return this.banda[0] || null; }
  get multiplicador() { return this.racha >= BODEGA.comboX2 ? 2 : 1; }
  get total() { return this.ok + this.errores + this.caidas; }
  get precision() { return this.total ? Math.round(this.ok / this.total * 100) : 100; }
  /* «Sin prisa» (A‑8): estira o encoge lo que falta del turno y la espera del repuesto del escáner */
  escalar(k) { if (!(k > 0) || this.terminado) return; this.lento *= k; this.reloj *= k; this.llega *= k; for (const P of this.banda) P.cae *= k; }
  /* ev: { tipo: clasificar_en_caja | descartar_pieza | pausar, cajaId, piezaId } (el contrato del panel) */
  accion(ev) {
    if (this.terminado || !ev) return null;
    if (ev.tipo === 'pausar') { this.pausado = !this.pausado; this.mensaje = this.pausado ? 'Bodega en pausa. Toca ▶ para seguir.' : AYUDA_BODEGA; return { tipo: 'pausa' }; }
    if (this.pausado) return null;
    const P = this.pieza; if (!P || (ev.piezaId && ev.piezaId !== P.id)) return null;
    let bien;
    if (ev.tipo === 'descartar_pieza') bien = P.danado;
    else if (ev.tipo === 'clasificar_en_caja' && ESTANTES_BODEGA[ev.cajaId]) bien = !P.danado && ev.cajaId === P.categoria;
    else return null;
    let r;
    if (bien) {
      this.ok++; this.racha++; this.mejorRacha = Math.max(this.mejorRacha, this.racha);
      const m = this.multiplicador; this.hojas += m;
      if (P.danado) { this.reciclaje++; this.mensaje = '✕ ' + P.nombre + ': a reciclaje. +' + m + ' ❦'; }
      else {
        this.conteo[P.categoria]++; this.aptas++; this.mensaje = '✓ ' + ESTANTES_BODEGA[P.categoria] + ' · +' + m + ' ❦' + (m > 1 ? ' (racha ×' + m + ')' : '');
        if (this.aptas % BODEGA.camion === 0) { this.camiones++; this.hojas += BODEGA.bonoCamion; this.mensaje = '🚚 ¡Camión lleno! Sale con ' + BODEGA.camion + ' repuestos para las estaciones. +' + BODEGA.bonoCamion + ' ❦'; }
      }
      r = { tipo: 'acierto', hojas: m, camion: !P.danado && this.aptas % BODEGA.camion === 0 };
    } else {
      this.errores++; this.racha = 0;
      this.mensaje = P.danado ? 'Esa pieza viene dañada (' + P.nombre.toLowerCase() + '): va a reciclaje ✕.'
        : ev.tipo === 'descartar_pieza' ? 'Esa pieza está buena: va a ' + ESTANTES_BODEGA[P.categoria] + '.'
        : 'Ese no es su estante: ' + P.nombre.toLowerCase() + ' va a ' + ESTANTES_BODEGA[P.categoria] + '.';
      r = { tipo: 'error', ideal: P.danado ? 'reciclaje' : P.categoria };
    }
    this.banda.shift();
    if (!this.banda.length && !this.terminado) this.mensaje += ' La banda trae el siguiente…';
    return r;
  }
  /* dt en segundos del juego; devuelve lo que pasó (un repuesto que se cayó de la banda) */
  paso(dt) {
    if (this.terminado || this.pausado || !(dt > 0)) return null;
    this.t += dt; this.reloj -= dt; let ev = null;
    for (this.llega -= dt; this.llega <= 0; this.llega += this._avance(BODEGA.llegada_s)) this._llegar();
    for (const P of this.banda) P.cae -= dt;
    while (this.banda.length && this.banda[0].cae <= 0) {
      const P = this.banda.shift(); this.caidas++; this.racha = 0; ev = { tipo: 'caida', nombre: P.nombre };
      this.mensaje = '¡Se cayó de la banda! ' + P.nombre + ' se pierde y la racha vuelve a cero.';
    }
    if (this.reloj <= 0) { this.reloj = 0; this.terminar('fin'); }
    return ev;
  }
  metas() {
    return [
      { texto: 'Clasifica ' + BODEGA.meta + ' piezas', ok: this.ok >= BODEGA.meta, valor: this.ok + '/' + BODEGA.meta },
      { texto: 'Precisión de ' + BODEGA.precision + ' % o más', ok: this.precision >= BODEGA.precision, valor: this.precision + ' %' },
      { texto: 'Llena ' + BODEGA.metaCamiones + ' camión de reparto (' + BODEGA.camion + ' repuestos buenos)', ok: this.camiones >= BODEGA.metaCamiones, valor: this.aptas + '/' + BODEGA.camion * BODEGA.metaCamiones }
    ];
  }
  terminar(motivo = 'fin') {
    if (this.terminado) return this.resultado;
    this.terminado = true;
    const metas = this.metas(), todas = metas.every(m => m.ok), bono = motivo === 'fin' && todas ? BODEGA.bonoMetas : 0;
    const pct = motivo === 'fin' ? (this.novedad?.que_cambia?.bono_hojas_pct || 0) : 0;
    this.hojas = Math.round((this.hojas + bono) * (1 + pct / 100));
    this.resultado = { motivo, ok: this.ok, errores: this.errores, caidas: this.caidas, precision: this.precision, camiones: this.camiones,
      reciclaje: this.reciclaje, mejorRacha: this.mejorRacha, hojas: this.hojas, bono, pct, novedad: pct ? this.novedad.nombre : null, metas, cumplio: metas[0].ok };
    return this.resultado;
  }
  /* lo que pinta el panel (htmlPanelBodega) */
  vista() {
    const P = this.pieza, s = P ? Math.max(0, Math.ceil(P.cae)) : 0;
    return {
      relojSeg: Math.ceil(Math.max(0, this.reloj)), hojas: this.hojas, racha: this.racha, combo: this.multiplicador,
      aciertos: this.ok, total: this.total, pausado: this.pausado, mensajeGomez: this.mensaje, conteoCajas: { ...this.conteo },
      piezaActual: P && !this.terminado ? { id: P.id, nombre: P.nombre, categoria: P.categoria, icono: P.icono, danado: P.danado,
        nota: (P.danado ? 'No apto · a reciclaje' : 'Repuesto verificado') + ' · ⏱ se cae en ' + s + ' s' } : null,
      proximas: this.banda.slice(1, 4).map(q => ({ id: q.id, nombre: q.nombre, categoria: q.categoria, icono: q.icono, danado: q.danado }))
    };
  }
  /* el bodeguero de prueba: acierta con probabilidad 1 − err */
  bot(err = 0) {
    const P = this.pieza; if (!P || this.terminado || this.pausado) return null;
    if (this._azarBot() < err) {
      const otra = CATS.find(c => c !== P.categoria);
      return P.danado ? this.accion({ tipo: 'clasificar_en_caja', cajaId: P.categoria, piezaId: P.id }) : this.accion({ tipo: 'clasificar_en_caja', cajaId: otra, piezaId: P.id });
    }
    return P.danado ? this.accion({ tipo: 'descartar_pieza', piezaId: P.id }) : this.accion({ tipo: 'clasificar_en_caja', cajaId: P.categoria, piezaId: P.id });
  }
}
