/* Run City · el taller de los instrumentos de la música (25‑dic‑2026): los sintetiza, sin archivos de audio. Corre en un hilo aparte
   (juego/src/musica.js lo abre como Worker) para que el juego no se trabe mientras se arman; en Node o sin Worker, se llama directo. */
const hz = m => 440 * 2 ** ((m - 69) / 12), TAU = Math.PI * 2;
let sem = 7; const az = () => (sem = (sem * 16807) % 2147483647) / 2147483647 * 2 - 1;
const llena = (sr, s, f) => { const n = Math.floor(sr * s), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = f(i / sr, i); return a; };
/* suma de armónicos; amps(k, t) da el volumen de cada uno */
const suma = (sr, s, f, n, amp, vib = 0) => { const K = Math.min(n, Math.floor(sr * 0.42 / f)), fa = new Float64Array(K + 1); return llena(sr, s, t => { const w = f * (1 + vib * Math.min(1, t * 3) * Math.sin(TAU * 5.2 * t)); let y = 0; for (let k = 1; k <= K; k++) { fa[k] += w * k / sr; y += Math.sin(TAU * fa[k]) * amp(k, t); } return y; }); };
function pulsada(sr, f, s, brillo, dureza) {   /* cuerda pulsada (Karplus-Strong), con la uña y el cuerpo de la caja */
  const tarda = (1 - brillo) / brillo, N = Math.max(2, Math.round(sr / f - tarda)), afina = (N + tarda) * f / sr, c = new Float32Array(N), n = Math.floor(sr * s), a = new Float32Array(n); let p = 0; for (let i = 0; i < N; i++) { p += (az() - p) * dureza; c[i] = p; }
  const media = c.reduce((x, y) => x + y, 0) / N; for (let i = 0; i < N; i++) c[i] -= media;
  /* el filtro atrasa la cuerda una fracción de muestra: se compensa al leerla, para que quede afinada */
  let l = 0, k1 = 0; const cae = 0.001 ** (1 / (f * s * 1.1)); for (let i = 0; i < n; i++) { const j = i % N, y = c[j]; l = y * brillo + l * (1 - brillo); c[j] = l * cae; k1 += (y - k1) * 0.09; a[i] = y + k1 * 0.9; }
  return a.map((_, i) => { const q = i * afina, j = Math.min(n - 2, Math.floor(q)); return a[j] + (a[j + 1] - a[j]) * Math.min(1, q - j); });
}
const mezcla = (a, b, g) => a.map((x, i) => x + (b[i] || 0) * g), sal = (t, a) => Math.min(1, t / a);
/* sost: la nota se sostiene mientras dure; si no, suena entera y se apaga sola */
export const INSTRUMENTOS = {
  cuerda: { s: 2.0, g: .5, f: (sr, f, s) => pulsada(sr, f, s, .62, .55) },
  tiple: { s: 1.6, g: .42, f: (sr, f, s) => mezcla(mezcla(pulsada(sr, f, s, .8, .9), pulsada(sr, f * 1.004, s, .8, .9), .8), pulsada(sr, f * 2.002, s, .75, .9), .45) },
  marimba: { s: 1.0, g: .55, f: (sr, f, s) => llena(sr, s, t => (Math.sin(TAU * f * t) * Math.exp(-t * 6) + .28 * Math.sin(TAU * f * 3.93 * t) * Math.exp(-t * 22) + .1 * Math.sin(TAU * f * 9.2 * t) * Math.exp(-t * 60) + az() * .25 * Math.exp(-t * 260)) * sal(t, .002)) },
  campanilla: { s: 1.8, g: .28, f: (sr, f, s) => llena(sr, s, t => Math.sin(TAU * f * t + 1.8 * Math.exp(-t * 5) * Math.sin(TAU * f * 3.5 * t)) * Math.exp(-t * 3) * sal(t, .002)) },
  piano: { s: 2.2, g: .36, f: (sr, f, s) => llena(sr, s, t => (Math.sin(TAU * f * t + 1.1 * Math.exp(-t * 4) * Math.sin(TAU * f * t)) + .25 * Math.sin(TAU * f * 14 * t) * Math.exp(-t * 45) * (f < 500 ? 1 : .4)) * Math.exp(-t * 1.9) * sal(t, .004) * (1 + .12 * Math.sin(TAU * 4.6 * t))) },
  gaita: { s: 1.8, g: .24, sost: 1, f: (sr, f, s) => { let r = 0; const a = suma(sr, s, f, 7, k => [0, 1, .52, .42, .2, .16, .07, .05][k], .006); return a.map((x, i) => { r += (az() - r) * .35; return (x + r * .32) * sal(i / sr, .035); }); } },
  flauta: { s: 1.8, g: .3, sost: 1, f: (sr, f, s) => { let r = 0; const a = suma(sr, s, f, 4, k => [0, 1, .3, .1, .03][k], .005); return a.map((x, i) => { r += (az() - r) * .22; return (x + r * (.2 + .5 * Math.exp(-i / sr * 30))) * sal(i / sr, .045); }); } },
  acordeon: { s: 1.8, g: .15, sost: 1, f: (sr, f, s) => { const v = k => (k % 2 ? 1 : .62) / k ** .85, a = suma(sr, s, f * .9968, 12, v), b = suma(sr, s, f * 1.0032, 12, v); return a.map((x, i) => (x + b[i]) * sal(i / sr, .018)); } },
  metales: { s: 1.6, g: .17, sost: 1, f: (sr, f, s) => { const v = (k, t) => Math.exp(-k * (.16 + .5 * Math.exp(-t * 26) + .1 * t)) * 1.7, a = suma(sr, s, f, 14, v, .004), b = suma(sr, s, f * 1.003, 14, v); return a.map((x, i) => (x + b[i]) * sal(i / sr, .02)); } },
  neon: { s: 1.6, g: .2, sost: 1, f: (sr, f, s) => { const v = (k, t) => (k % 2 ? 1 : .35) / k * Math.exp(-k * .12 * (1 + 3 * Math.min(1, t * 2))), a = suma(sr, s, f, 16, v), b = suma(sr, s, f * .995, 16, v); return a.map((x, i) => (x + b[i]) * sal(i / sr, .008)); } },
  colchon: { s: 4.2, g: .1, sost: 1, f: (sr, f, s) => { const v = k => 1 / k ** 1.7, a = suma(sr, s, f, 6, v), b = suma(sr, s, f * 1.004, 6, v), c = suma(sr, s, f * .997, 6, v); return a.map((x, i) => (x + b[i] + c[i]) * sal(i / sr, .7)); } },
  bajo: { s: 1.3, g: .55, sost: 1, f: (sr, f, s) => suma(sr, s, f, 7, (k, t) => (k === 1 ? 1 : .55 / k * Math.exp(-t * 7)) * Math.exp(-t * 1.4) * sal(t, .006)) }
};
const ruidoAgudo = (sr, s, cae, g = 1) => { let p = 0; return llena(sr, s, t => { const n = az(), y = n - p; p = n; return y * .5 * g * Math.exp(-t * cae); }); };
const golpe = (sr, s, f0, f1, baja, cae, r = 0) => { let fa = 0, l = 0; return llena(sr, s, t => { fa += (f1 + (f0 - f1) * Math.exp(-t * baja)) / sr; l += (az() - l) * .3; return Math.sin(TAU * fa) * Math.exp(-t * cae) * sal(t, .0015) + l * r * Math.exp(-t * 90); }); };
export const TAMBORES = {
  bombo: { g: .85, f: sr => golpe(sr, .45, 150, 52, 38, 9, .5) }, llamador: { g: .4, f: sr => golpe(sr, .25, 300, 235, 40, 20, .7) }, alegre: { g: .38, f: sr => golpe(sr, .3, 430, 330, 60, 15, 1) },
  redoblante: { g: .34, f: sr => mezcla(golpe(sr, .22, 260, 190, 50, 24, .4), ruidoAgudo(sr, .22, 20, 1.1), 1) }, aro: { g: .3, f: sr => golpe(sr, .08, 1750, 1650, 10, 70, 1) },
  maracas: { g: .2, f: sr => { const a = ruidoAgudo(sr, .09, 45); return a.map((x, i) => x * sal(i / sr, .012)); } }, platillo: { g: .17, f: sr => ruidoAgudo(sr, .12, 42) },
  guacharaca: { g: .2, f: sr => { const a = ruidoAgudo(sr, .13, 9); return a.map((x, i) => x * (.25 + .75 * Math.max(0, Math.sin(TAU * 95 * i / sr))) * (1 - i / a.length)); } },
  palma: { g: .3, f: sr => { let l = 0; return llena(sr, .2, t => { l += (az() - l) * .45; const e = t < .03 ? Math.exp(-(t % .01) * 260) : Math.exp(-(t - .03) * 26); return (az() * .6 - l * .4) * e; }); } },
  campana: { g: .13, f: sr => llena(sr, .22, t => (Math.sign(Math.sin(TAU * 562 * t)) + Math.sign(Math.sin(TAU * 845 * t))) * .4 * Math.exp(-t * 17)) }
};
export const zona = (inst, midi) => (TAMBORES[inst] ? 0 : Math.round(midi / 4) * 4);   // una muestra cada cuatro semitonos: el resto se afina con la velocidad
/* la muestra de un instrumento en su zona, a volumen parejo y con el final suave */
export function fabricar(inst, base, sr) {
  const T = TAMBORES[inst], I = T || INSTRUMENTOS[inst], d = Float32Array.from(T ? T.f(sr) : I.f(sr, hz(base), I.s)); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x));
  const q = Math.min(d.length, 400), k = 1 / (m || 1); for (let i = 0; i < d.length; i++) d[i] *= k * Math.min(1, (d.length - i) / q); return d;
}
if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope) onmessage = e => { const { inst, base, sr } = e.data, d = fabricar(inst, base, sr); postMessage({ inst, base, d }, [d.buffer]); };
