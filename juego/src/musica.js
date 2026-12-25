/* Run City · la música (25‑dic‑2026): una banda que toca en vivo la partitura de contenido/run-city/musica.json, sin archivos de audio.
   Cada instrumento se sintetiza una vez por zona de notas (cuerda pulsada, marimba, gaita, acordeón, metales, tambores…) y después solo
   se reproduce, que es barato en un celular modesto. La forma cambia: entrada, tema, vuelta, puente y descanso; y la intensidad sigue al
   juego: quieto suena lo suave, rodando entran el bajo y los tambores, en carrera toca toda la banda. */
import { INSTRUMENTOS, TAMBORES, fabricar, zona } from './musica-taller.js';
const CLASE = { M: [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11] };
const FORMA = ['i', 'A', 'A2', 'B', 'A', 'd', 'B2', 'A2'];   // cada parte dura cuatro compases
const LADO = { cuerda: -.25, tiple: .28, maracas: .4, platillo: .35, guacharaca: -.4, alegre: -.22, llamador: .2, campana: -.35, marimba: .15, palma: .1 };

/* la banda sobre un contexto de audio: sabe tocar un compás de un tema en un instante dado */
export class Banda {
  constructor(ctx, salida, sr = Math.min(32000, ctx.sampleRate)) {
    this.ctx = ctx; this.sr = sr; this.notas = new Map(); this.capas = {}; const c = ctx;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .008; comp.release.value = .18; comp.connect(salida);
    this.filtro = c.createBiquadFilter(); this.filtro.type = 'lowpass'; this.filtro.frequency.value = 15000; this.filtro.Q.value = .3; this.filtro.connect(comp);
    /* el aire de la calle: dos ecos cortos que se cruzan */
    this.eco = c.createGain(); this.eco.gain.value = .26; const e1 = c.createDelay(1), e2 = c.createDelay(1), r = c.createGain(), s = c.createBiquadFilter(); e1.delayTime.value = .137; e2.delayTime.value = .211; r.gain.value = .42; s.type = 'lowpass'; s.frequency.value = 2600;
    this.eco.connect(s); s.connect(e1); e1.connect(e2); e2.connect(r); r.connect(s); e1.connect(this.filtro); e2.connect(this.filtro);
    for (const [n, eco] of [['suave', .8], ['voz', .9], ['base', .12], ['ritmo', .25], ['plena', .3]]) { const g = c.createGain(), q = c.createGain(); g.gain.value = 0; q.gain.value = eco; g.connect(this.filtro); g.connect(q); q.connect(this.eco); this.capas[n] = g; }
  }
  /* la intensidad: 0 quieto, 1 rodando, 2 en carrera */
  intensidad(n, t = this.ctx.currentTime, suave = .7) { const V = { suave: [1, .8, .7], voz: [.62, .85, 1], base: [0, .95, 1], ritmo: [.12, .8, 1], plena: [0, 0, .9] }; for (const k in V) this.capas[k].gain.setTargetAtTime(V[k][n], t, suave); }
  _guardar(k, d) { const b = this.ctx.createBuffer(1, d.length, this.sr); b.getChannelData(0).set(d); this.notas.set(k, b); return b; }
  _sonido(inst, midi) { const base = zona(inst, midi), k = inst + base; return [this.notas.get(k) || this._guardar(k, fabricar(inst, base, this.sr)), TAMBORES[inst] ? 1 : 2 ** ((midi - base) / 12)]; }
  /* arma en el hilo aparte todo lo que va a tocar un tema; cumple cuando está listo */
  preparar(T) {
    const falta = new Map(), nota = this.nota; this.nota = (c, inst, m) => { const base = zona(inst, m), k = inst + base; if (!this.notas.has(k)) falta.set(k, { inst, base, sr: this.sr }); }; for (let n = 0; n < 64; n++) this.compas(T, n, 0); this.nota = nota;
    if (!falta.size) return Promise.resolve();
    return new Promise(listo => {
      let w; try { w = new Worker(new URL('./musica-taller.js', import.meta.url), { type: 'module' }); } catch { listo(); return; }   /* sin hilo aparte, cada nota se arma al tocarla */
      w.onmessage = ({ data }) => { const k = data.inst + data.base; this._guardar(k, data.d); falta.delete(k); if (!falta.size) { w.terminate(); listo(); } }; w.onerror = () => { w.terminate(); listo(); }; for (const f of falta.values()) w.postMessage(f);
    });
  }
  nota(capa, inst, midi, t, dura, vol = 1) {
    const [b, v] = this._sonido(inst, midi), c = this.ctx, I = INSTRUMENTOS[inst] || TAMBORES[inst], s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = v; g.gain.value = I.g * vol;
    let fin = t + b.duration / v; if (I.sost && t + dura < fin) { fin = t + dura + .12; g.gain.setValueAtTime(I.g * vol, t + dura * .92); g.gain.linearRampToValueAtTime(0, fin); }
    s.connect(g); if (LADO[inst] && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = LADO[inst]; g.connect(p); p.connect(this.capas[capa]); } else g.connect(this.capas[capa]);
    s.start(t); s.stop(fin + .02);
  }
  duraCompas(T) { return 240 / T.bpm; }   // cuatro pulsos por compás (en 6/8, cada pulso son tres pasos)
  /* un compás completo; n es su número desde el comienzo del tema */
  compas(T, n, t0) {
    const vuelta = Math.floor(n / 32), parte = FORMA[Math.floor(n / 4) % 8], c = n % 4, S = parte[0] === 'B' ? T.B : T.A, [r, cl] = S.acordes[c], dp = this.duraCompas(T) / T.pasos, P = T.pasos, t = i => t0 + i * dp + (T.giro && i % 2 ? T.giro * dp : 0), sube = (r + 4) % 12 === 11 && T.modo[6] === 10;
    const ac = CLASE[cl], alto = T.tono + (T.tono > 56 ? 0 : 12), az2 = i => ((n * 73 + i * 31 + vuelta * 17) % 97) / 97, humano = i => .88 + .12 * az2(i);
    /* el acorde, con sus notas en el registro medio */
    const tonos = ac.map(x => { let m = T.tono + r + x; while (m < 55) m += 12; while (m > 67) m -= 12; return m; }).sort((a, b) => a - b); tonos.push(tonos[0] + 12);
    for (const m of tonos.slice(0, 3)) this.nota('suave', 'colchon', m, t0, this.duraCompas(T) * .98, parte === 'd' ? 1.25 : .9);
    const [ai, ap] = T.acompana, descanso = parte === 'd' || parte === 'i';
    for (let i = 0; i < P; i++) { const q = ap[i]; if (q === '.') continue; if (q === 'a') tonos.slice(0, 3).forEach((m, j) => this.nota('suave', ai, m, t(i) + j * .009, dp * 1.7, .5 * humano(i))); else this.nota('suave', ai, tonos[+q], t(i), dp * 3, .72 * humano(i)); }
    if (parte !== 'i') for (const [i, q, l] of T.bajo) { let m = T.tono + r + (q === 3 ? 12 : ac[q] ?? 0); while (m > (q === 3 ? 55 : 48)) m -= 12; while (m < 31) m += 12; this.nota('base', 'bajo', m, t(i), l * dp * .95, humano(i)); }
    if (parte !== 'i' && !(parte === 'd' && c % 2 === 0)) {   /* la voz; en las vueltas dobla o adorna el segundo instrumento */
      const vi = parte === 'd' ? T.voces[1] : T.voces[vuelta % 2 && parte[0] === 'B' ? 1 : 0];
      for (const [i, g, l] of S.voz[c]) {
        const m = alto + T.modo[g % 7] + 12 * Math.floor(g / 7) + (sube && g % 7 === 6 ? 1 : 0); this.nota('voz', vi, m, t(i), l * dp * .96, humano(i));
        if (parte.length > 1 && l > 1) this.nota('plena', T.voces[1], m - 12, t(i), l * dp * .9, .6);
        if (parte === 'A2' && l >= 4 && az2(i) > .35) this.nota('voz', T.voces[1], tonos[1] + 12, t(i + l - 2), dp * 1.6, .5);
      }
    }
    const V = { X: 1, x: .68, o: .36 }, redoble = c === 3 && (parte === 'A2' || parte === 'd' || parte === 'i');
    for (const [capa, D] of [['ritmo', T.percusion], ['plena', T.plena]]) for (const k in D) { if (descanso && k !== 'maracas' && k !== 'guacharaca' && !redoble) continue; for (let i = 0; i < P; i++) if (V[D[k][i]] && !(redoble && descanso && i < P / 2)) this.nota(capa, k, 0, t(i) + az2(i) * .004, 0, V[D[k][i]] * humano(i + 3)); }
    if (redoble) for (let i = P - 4; i < P; i++) this.nota('ritmo', i % 2 ? 'alegre' : 'llamador', 0, t(i), 0, .5 + .12 * (i - P + 4));
  }
}

/* la radio de EMSAY: qué suena, cuándo cambia y qué tan llena toca la banda */
export class Musica {
  constructor({ sonido, partitura }) { this.sonido = sonido; this.P = partitura; this.temas = new Map(partitura.temas.map(t => [t.id, t])); this.on = true; this.volumen = .7; this.n = 0; this.nivel = 0; this.tema = null; this.pide = 'portada'; this.t = 0; this.velado = false; this.listos = new Set(); this.arma = ''; }
  _lista() {
    if (this.banda || !this.sonido.ctx) return !!this.banda; const c = this.sonido.ctx; this.sale = c.createGain(); this.sale.gain.value = 0; this.sale.connect(c.destination); this.banda = new Banda(c, this.sale); this.banda.intensidad(this.nivel, 0, .01); this._vol(); return true;
  }
  _vol(suave = .25) { if (this.sale) this.sale.gain.setTargetAtTime(this.on && this.sonido.activo ? this.volumen * .62 * (this.velado ? .55 : 1) : 0, this.sonido.ctx.currentTime, suave); }
  ajustar({ musica, volumen }) { if (musica !== undefined) { this.on = !!musica; if (!this.on) this.tema = null; } if (volumen !== undefined) this.volumen = Math.min(1, Math.max(0, +volumen || 0)); this._vol(); }
  /* pide: el tema del lugar y la temporada; nivel: la intensidad; velado: con el juego en pausa, la música suena al fondo */
  estar({ pide, nivel, velado }) { if (pide && this.temas.has(pide)) this.pide = pide; if (nivel !== undefined && nivel !== this.nivel) { this.nivel = nivel; this.banda?.intensidad(nivel); } if (velado !== undefined && velado !== this.velado) { this.velado = velado; this._vol(.4); this.banda?.filtro.frequency.setTargetAtTime(velado ? 900 : 15000, this.sonido.ctx.currentTime, .25); } }
  /* se llama seguido (con el reloj, no con los cuadros): deja listo el compás que viene */
  paso() {
    const c = this.sonido.ctx; if (!this.on || !this.sonido.activo || !c || c.state !== 'running' || !this._lista()) return;
    const q = this.temas.get(this.pide); if (!this.listos.has(q.id)) { if (this.arma !== q.id) { this.arma = q.id; this.banda.preparar(q).then(() => { this.listos.add(q.id); if (this.arma === q.id) this.arma = ''; }); } if (!this.tema) return; }
    if (!this.tema) { this.tema = q; this.n = 0; this.t = 0; }
    if (this.t < c.currentTime) this.t = c.currentTime + .12;
    if (this.t - c.currentTime > .6) return;
    if (this.tema !== q && this.n % 4 === 0 && this.listos.has(q.id)) { this.tema = q; this.n = 0; }   /* cambia al cerrar la frase */
    this.banda.compas(this.tema, this.n++, this.t); this.t += this.banda.duraCompas(this.tema);
  }
  arrancar() { this._reloj ||= setInterval(() => this.paso(), 180); }
  estado() { return { tema: this.tema?.id || null, pide: this.pide, nivel: this.nivel, compas: this.n, on: this.on }; }
}
