/* Run City · EnCicla 3D · el Mecánico (7‑dic, Claude B, pedido del autor «todos los juegos completos y profesionales»).
   El taller del original (MGMecanico con el turno 2 de ModeMecanicoR, BicicletasUno/src/js/40-mg.js y 52-oficios.js) en el
   panel de Antigravity (comun/ui/mecanico-encicla.js). Es un módulo puro: sin DOM ni Three.js, y se prueba en Node.
   - Un turno de 120 s. Llegan bicis con 2 o 3 piezas malas, y cada una espera 17 s en el banco; si no, se va pendiente.
   - Cada pieza se arregla con su herramienta: el parche y la bomba (la rueda), la llave Allen (los frenos y el sillín), el
     aceite (la cadena) y el probador (las luces). Con la equivocada, la bici pierde 2 s, la racha vuelve a cero y Gómez dice
     cuál era.
   - La bici lista deja de contar y se entrega con un toque: +5 ❦, +1 por cada 5 s que le sobraron y +3 si salió sin errores.
   - Las metas son las del original: 7 bicis reparadas, máximo 3 herramientas equivocadas y 3 bicis perfectas. Con las tres
     cumplidas, +20 ❦ de bono; la novedad del día puede sumar un porcentaje (como en la Sala de Control y la Bodega). */
import { azarCon } from './sala-control.js';

export const MECANICO = { dur_s: 120, porBici_s: 17, fallas: [2, 3], meta: 7, maxErrores: 3, perfectas: 3, castigo_s: 2, base: 5, porSeg: 0.2, bonoPerfecta: 3, bonoMetas: 20 };

/* las cinco piezas del plano lateral del panel, con su herramienta y lo que les puede pasar */
export const PIEZAS_TALLER = [
  { id: 'rueda_del', nombre: 'Rueda delantera', herramienta: 'parche', averia: ['Llanta pinchada sin presión', 'Neumático rajado por un vidrio'], desgaste: ['Llanta baja de aire', 'Válvula floja'] },
  { id: 'cadena', nombre: 'Cadena y tensor', herramienta: 'aceite', averia: ['Cadena salida del plato', 'Eslabón trabado'], desgaste: ['Cadena floja y reseca', 'Tensor sin grasa'] },
  { id: 'frenos', nombre: 'Frenos y guayas', herramienta: 'llave', averia: ['Guaya del freno suelta', 'El freno no agarra'], desgaste: ['Pastilla desajustada', 'Manigueta floja'] },
  { id: 'sillin', nombre: 'Sillín y abrazadera', herramienta: 'llave', averia: ['Sillín torcido', 'Abrazadera sin apretar'], desgaste: ['El sillín baja solo', 'Tornillo del sillín flojo'] },
  { id: 'luces', nombre: 'Canasta y farola LED', herramienta: 'probador', averia: ['Farola apagada', 'Cable de la luz cortado'], desgaste: ['Luz que titila', 'Batería de la farola baja'] }
];
const PIEZA = Object.fromEntries(PIEZAS_TALLER.map(p => [p.id, p]));
/* el nombre de la herramienta como lo dice Gómez (los del panel: 🩹 Parche y bomba, 🔧 Llave Allen, 💧 Aceite y tensor, ⚡ Probador LED) */
export const NOMBRE_HERRAMIENTA = { parche: '🩹 el parche y la bomba', llave: '🔧 la llave Allen', aceite: '💧 el aceite', probador: '⚡ el probador LED' };

export const AYUDA_TALLER = 'Elige la herramienta y tócala en la pieza marcada: la rueda con 🩹, los frenos y el sillín con 🔧, la cadena con 💧 y las luces con ⚡.';

export class TallerMecanico {
  /* estaciones: los nombres de las estaciones de donde llegan las bicis (las del valle). dur_s: un turno más corto (la prueba
     en el navegador); la paciencia de cada bici y lo que paga no cambian. novedad: la del día (contenido/encicla/novedades.json) */
  constructor({ semilla = 1, estaciones = ['Parque Berrío'], lento = 1, dur_s = null, novedad = null } = {}) {
    this.azar = azarCon(semilla); this.estaciones = estaciones.length ? estaciones : ['Parque Berrío']; this.lento = lento; this.novedad = novedad;
    this.reloj = (dur_s > 0 ? dur_s : MECANICO.dur_s) * lento; this.t = 0; this.pausado = false; this.terminado = false; this.resultado = null;
    this.herramienta = 'parche'; this.mensaje = AYUDA_TALLER;
    this.reparadas = 0; this.perfectas = 0; this.errores = 0; this.pendientes = 0; this.racha = 0; this.mejorRacha = 0; this.hojas = 0;
    this.numero = 100 + Math.floor(this.azar() * 800); this.bici = null; this._nueva();
    this._azarBot = azarCon((semilla ^ 0x5bd1e995) >>> 0 || 7);
  }
  _nueva() {
    const [a, b] = MECANICO.fallas, n = a + Math.min(b - a, Math.floor(this.azar() * (b - a + 1)));
    const malas = new Set();
    while (malas.size < n) malas.add(PIEZAS_TALLER[Math.floor(this.azar() * PIEZAS_TALLER.length)].id);
    this.numero += 1 + Math.floor(this.azar() * 37);
    this.bici = {
      codigo: 'Bici #' + this.numero, origen: this.estaciones[Math.floor(this.azar() * this.estaciones.length)],
      t: MECANICO.porBici_s * this.lento, err: 0, lista: false, premio: 0,
      piezas: PIEZAS_TALLER.map(p => {
        if (!malas.has(p.id)) return { id: p.id, estado: 'ok', detalle: 'En orden' };
        const tipo = this.azar() < 0.5 ? 'averia' : 'desgaste', d = p[tipo];
        return { id: p.id, estado: tipo, detalle: d[Math.floor(this.azar() * d.length)] };
      })
    };
    /* las malas arriba, para no tener que bajar a buscarlas en el celular; el orden queda fijo mientras la bici está en el banco */
    this.bici.piezas.sort((x, y) => (x.estado === 'ok') - (y.estado === 'ok'));
  }
  get pendientesBici() { return this.bici ? this.bici.piezas.filter(p => p.estado !== 'ok').length : 0; }
  /* «Sin prisa» (A‑8): estira o encoge lo que falta del turno y de la paciencia de la bici */
  escalar(k) { if (!(k > 0) || this.terminado) return; this.lento *= k; this.reloj *= k; if (this.bici && !this.bici.lista) this.bici.t *= k; }
  /* ev: { tipo: seleccionar_herramienta | aplicar_en_pieza | siguiente_bici | pausar, herramientaId, piezaId } (el contrato del panel) */
  accion(ev) {
    if (this.terminado || !ev) return null;
    if (ev.tipo === 'pausar') { this.pausado = !this.pausado; this.mensaje = this.pausado ? 'Taller en pausa. Toca ▶ para seguir.' : AYUDA_TALLER; return { tipo: 'pausa' }; }
    if (this.pausado) return null;
    if (ev.tipo === 'seleccionar_herramienta') { if (NOMBRE_HERRAMIENTA[ev.herramientaId]) this.herramienta = ev.herramientaId; return { tipo: 'herramienta' }; }
    const B = this.bici; if (!B) return null;
    if (ev.tipo === 'siguiente_bici') {
      if (!B.lista) return null;
      this.hojas += B.premio; const r = { tipo: 'entregada', hojas: B.premio, perfecta: !B.err };
      this.mensaje = (B.err ? '✓ Entregada' : '✓ ¡Perfecta!') + ' · +' + B.premio + ' ❦. Llega la siguiente.';
      this._nueva(); return r;
    }
    if (ev.tipo !== 'aplicar_en_pieza' || B.lista) return null;
    const p = B.piezas.find(x => x.id === ev.piezaId); if (!p || p.estado === 'ok') return null;
    const ideal = PIEZA[p.id].herramienta, h = ev.herramientaId || this.herramienta;
    if (h !== ideal) {
      B.err++; this.errores++; this.racha = 0; B.t = Math.max(0.5, B.t - MECANICO.castigo_s * this.lento);
      this.mensaje = 'Esa no: ' + PIEZA[p.id].nombre.toLowerCase() + ' se arregla con ' + NOMBRE_HERRAMIENTA[ideal] + '. −' + Math.round(MECANICO.castigo_s * this.lento) + ' s.';
      return { tipo: 'error', pieza: p.id, ideal };
    }
    p.estado = 'ok'; p.detalle = 'Reparada';
    if (B.piezas.every(x => x.estado === 'ok')) {
      B.lista = true; this.reparadas++; this.racha++; this.mejorRacha = Math.max(this.mejorRacha, this.racha);
      if (!B.err) this.perfectas++;
      B.premio = MECANICO.base + Math.round(Math.max(0, B.t / this.lento) * MECANICO.porSeg) + (B.err ? 0 : MECANICO.bonoPerfecta);
      this.mensaje = '¡Lista! Entrégala para recibir la siguiente.';
      return { tipo: 'lista', premio: B.premio };
    }
    this.mensaje = '✓ ' + PIEZA[p.id].nombre + ' lista. Faltan ' + this.pendientesBici + '.';
    return { tipo: 'reparada', pieza: p.id };
  }
  /* dt en segundos del juego; devuelve lo que pasó (una bici que se fue pendiente) */
  paso(dt) {
    if (this.terminado || this.pausado || !(dt > 0)) return null;
    this.t += dt; this.reloj -= dt; let ev = null;
    const B = this.bici;
    if (B && !B.lista && (B.t -= dt) <= 0) {
      this.pendientes++; this.racha = 0; ev = { tipo: 'pendiente', codigo: B.codigo };
      this.mensaje = '⌛ ' + B.codigo + ' se fue pendiente: la repara el turno de la tarde. Llega otra.';
      this._nueva();
    }
    if (this.reloj <= 0) { this.reloj = 0; this.terminar('fin'); }
    return ev;
  }
  metas() {
    return [
      { texto: 'Repara ' + MECANICO.meta + ' bicis', ok: this.reparadas >= MECANICO.meta, valor: this.reparadas + '/' + MECANICO.meta },
      { texto: 'Máximo ' + MECANICO.maxErrores + ' herramientas equivocadas', ok: this.errores <= MECANICO.maxErrores, valor: this.errores + (this.errores === 1 ? ' error' : ' errores') },
      { texto: MECANICO.perfectas + ' bicis perfectas', ok: this.perfectas >= MECANICO.perfectas, valor: this.perfectas + '/' + MECANICO.perfectas }
    ];
  }
  terminar(motivo = 'fin') {
    if (this.terminado) return this.resultado;
    this.terminado = true;
    /* la bici lista que quedó en el banco se entrega sola al cierre: ya estaba reparada */
    if (this.bici?.lista) this.hojas += this.bici.premio;
    const metas = this.metas(), todas = metas.every(m => m.ok), bono = motivo === 'fin' && todas ? MECANICO.bonoMetas : 0;
    const pct = motivo === 'fin' ? (this.novedad?.que_cambia?.bono_hojas_pct || 0) : 0;
    this.hojas = Math.round((this.hojas + bono) * (1 + pct / 100));
    this.resultado = { motivo, reparadas: this.reparadas, perfectas: this.perfectas, errores: this.errores, pendientes: this.pendientes,
      mejorRacha: this.mejorRacha, hojas: this.hojas, bono, pct, novedad: pct ? this.novedad.nombre : null, metas, cumplio: metas[0].ok };
    return this.resultado;
  }
  /* lo que pinta el panel (htmlPanelMecanico) */
  vista() {
    const B = this.bici;
    return {
      biciCodigo: B ? B.codigo : '—', estacionOrigen: B ? B.origen : '', relojSeg: B ? Math.ceil(Math.max(0, B.t)) : 0,
      turnoSeg: Math.ceil(Math.max(0, this.reloj)), progreso: this.reparadas + '/' + MECANICO.meta,
      hojas: this.hojas, racha: this.racha, pausado: this.pausado, herramientaActiva: this.herramienta, mensajeGomez: this.mensaje,
      premioEntrega: B?.lista ? B.premio : null,
      piezas: B ? B.piezas.map(p => ({ id: p.id, nombre: PIEZA[p.id].nombre, detalle: p.detalle, estado: p.estado, herramientaIdeal: PIEZA[p.id].herramienta })) : []
    };
  }
  /* el mecánico de prueba: escoge bien con probabilidad 1 − err, y tarda `reac` s por toque */
  bot(err = 0) {
    const B = this.bici; if (!B || this.terminado) return null;
    if (B.lista) return this.accion({ tipo: 'siguiente_bici' });
    const p = B.piezas.find(x => x.estado !== 'ok'); if (!p) return null;
    const ideal = PIEZA[p.id].herramienta, otra = Object.keys(NOMBRE_HERRAMIENTA).find(h => h !== ideal);
    const h = this._azarBot() < err ? otra : ideal;
    if (this.herramienta !== h) return this.accion({ tipo: 'seleccionar_herramienta', herramientaId: h });
    return this.accion({ tipo: 'aplicar_en_pieza', herramientaId: h, piezaId: p.id });
  }
}
