/* Run City · lo procedural del valle (pedido del autor del 1‑dic): las casas y los edificios genéricos y la gente «se hacen casi solos»
   siguiendo reglas, para que lo genérico sea verosímil y el diseño fino quede en las zonas elegidas.
   - tipologia(o, familia, T): la tipología de Medellín de un edificio del craqueo (contenido/run-city/tipologias-medellin.json),
     por su familia de barrio, sus pisos (altura / 3 m) y su área. La huella, la altura y el uso no cambian: los da el craqueo.
   - persona(semilla, P): una persona del valle (contenido/run-city/personalidades-valle.json): un arquetipo principal y rasgos,
     sueños y pasatiempos de uno o dos más, con su nombre, su edad, su oficio, su rutina y su frase. Determinista por la semilla:
     la misma semilla, la misma persona. */

/* un número fijo en [0, 1) a partir de una semilla entera (mulberry32) */
export function azarDe(semilla) { let t = (semilla >>> 0) + 0x6d2b79f5; return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
const area = h => Math.abs(h.reduce((s, p, i) => { const q = h[(i + 1) % h.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const elegir = (lista, a) => lista[Math.floor(a() * lista.length) % lista.length];

/* la tipología: entre las de la familia que admiten los pisos y el área del edificio, por peso; si ninguna cabe, la de más peso
   de la familia (lo que el craqueo dio siempre manda) */
export function tipologia(o, familia, T, semilla) {
  if (!T || !T.tipologias) return null;
  const pisos = Math.max(1, Math.round((o.altura_m || 3) / 3)), A = area(o.huella || []);
  const de = T.tipologias.filter(t => t.familias[familia]);
  if (!de.length) return null;
  let caben = de.filter(t => pisos >= t.pisos[0] && pisos <= t.pisos[1] && A >= t.area[0] && A <= t.area[1]);
  if (!caben.length) caben = de.filter(t => pisos >= t.pisos[0] && pisos <= t.pisos[1]);
  if (!caben.length) caben = [de.reduce((m, t) => (t.familias[familia] > m.familias[familia] ? t : m))];
  const a = azarDe(semilla), total = caben.reduce((s, t) => s + t.familias[familia], 0);
  let r = a() * total; for (const t of caben) { r -= t.familias[familia]; if (r < 0) return { t, fachada: elegir(t.fachadas, a) }; }
  return { t: caben[0], fachada: caben[0].fachadas[0] };
}

/* una persona del valle: el arquetipo principal da el oficio, la rutina y la frase; uno o dos más le prestan rasgos, sueños y
   pasatiempos (así salen miles de personas distintas con 20 arquetipos) */
export function persona(semilla, P) {
  if (!P || !P.arquetipos || !P.arquetipos.length) return null;
  const a = azarDe(semilla), A = P.arquetipos, base = elegir(A, a), otros = [elegir(A, a), elegir(A, a)].filter(x => x !== base).slice(0, 1 + Math.floor(a() * 2));
  const mezcla = campo => { const s = new Set([elegir(base[campo], a)]); for (const o of otros) if (a() < 0.7) s.add(elegir(o[campo], a)); return [...s]; };
  const mujer = a() < 0.5, nombre = elegir(P.nombres[mujer ? 'mujer' : 'hombre'], a) + ' ' + elegir(P.nombres.apellidos, a);
  const edad = base.id === 'estudiante' ? 18 + Math.floor(a() * 8) : base.id === 'abuelo_parque' ? 65 + Math.floor(a() * 20) : 22 + Math.floor(a() * 45);
  return { semilla: semilla >>> 0, nombre, edad, arquetipo: base.id, tipo: base.nombre, mezcla: otros.map(o => o.id), oficio: elegir(base.oficios, a), rasgos: mezcla('rasgos'), suenos: mezcla('suenos'), pasatiempos: mezcla('pasatiempos'), rutina: base.rutina.map(([h, q]) => ({ hora: h, que: q })), frase: elegir(base.frases, a) };
}

/* qué hace a esta hora (la última actividad de su rutina que ya empezó) */
export function queHace(p, hora) { if (!p) return null; let r = p.rutina[p.rutina.length - 1]; for (const x of p.rutina) if (x.hora <= hora) r = x; return r.que; }
