/* Run City · los idiomas (pedido del autor del 25‑dic‑2026). El juego está escrito en español de Colombia; para los demás, un diccionario
   por idioma (contenido/idiomas/<id>.json) con el texto en español como clave, y {0}, {1}… donde va un número o un nombre.
   - Traduce lo que se escribe en la página (un observador del DOM), así ningún módulo tiene que saber de idiomas. Los diálogos piden
     su texto con tr() antes de partirse en páginas, para medir el texto que de verdad se ve.
   - Un texto se busca entero; si no está, por partes (lo que va separado por « · »). Lo que falte en un idioma sale en inglés y, si
     tampoco está, en español: nunca queda un hueco. ?idioma=xx lo cambia para probar, y ?faltan anota en la consola lo que falta. */
export const IDIOMAS = Object.freeze({ es: 'Español', en: 'English', pt: 'Português', fr: 'Français', de: 'Deutsch', it: 'Italiano', ru: 'Русский', ja: '日本語', zh: '简体中文', ko: '한국어', tr: 'Türkçe', id: 'Bahasa Indonesia' });
const REGION = { es: 'es-CO', en: 'en-US', pt: 'pt-BR', fr: 'fr-FR', de: 'de-DE', it: 'it-IT', ru: 'ru-RU', ja: 'ja-JP', zh: 'zh-CN', ko: 'ko-KR', tr: 'tr-TR', id: 'id-ID' };
let actual = 'es', exactos = new Map(), patrones = [], cache = new Map(), faltan = null;
export const idiomaActual = () => actual;

/* el que pidió el jugador; si no ha elegido, el del teléfono; y si no lo tenemos, inglés */
export function elegirIdioma(guardado, lista = globalThis.navigator?.languages || [], busqueda = globalThis.location?.search || '') {
  let q = ''; try { q = new URLSearchParams(busqueda).get('idioma') || ''; } catch { q = ''; }
  if (IDIOMAS[q]) return q; if (IDIOMAS[guardado]) return guardado;
  for (const l of lista) { const k = String(l).toLowerCase().split('-')[0]; if (IDIOMAS[k]) return k; }
  return lista.length ? 'en' : 'es';
}
const escR = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function cargarDiccionario(...capas) {   /* las primeras mandan: el idioma y, detrás, el inglés */
  exactos = new Map(); patrones = []; cache = new Map();
  for (const d of capas) for (const [k, v] of Object.entries(d || {})) {
    if (/\{\d\}/.test(k)) patrones.push([new RegExp('^' + escR(k).replace(/\\\{(\d)\\\}/g, '((?:(?! · ).)+?)') + '$', 'u'), v, [...k.matchAll(/\{(\d)\}/g)].map(m => +m[1])]);
    else if (!exactos.has(k)) exactos.set(k, v);
  }
}
function buscar(t) {
  if (exactos.has(t)) return exactos.get(t);
  const de = /^([\d.,]+) de ([\d.,]+)$/.exec(t); if (de && exactos.has('# de #')) return exactos.get('# de #').replace('#', de[1]).replace('#', de[2]);   /* «5 de 112» */
  const lista = /^(\d+\. )(\D.*)$/su.exec(t), r0 = lista && buscar(lista[2]); if (r0) return lista[1] + r0;   /* «3. Semáforo con hipo» */
  for (const [re, v, orden] of patrones) { const m = re.exec(t); if (m) return v.replace(/\{(\d)\}/g, (_, i) => { const x = m[orden.indexOf(+i) + 1]; return x === undefined ? '' : (x.length < t.length ? uno(x) : null) ?? x; }); }
  return null;
}
/* el texto con sus emojis y comillas de los lados: se busca por dentro */
function uno(s) {
  const m = /^([\s\p{S}\p{Po}\u200d\ufe0f]*?)((?:[\p{L}\p{N}«¡¿(+−“"]).*?)(\s*)$/su.exec(s); if (!m) return null;
  let r = buscar(s.trim()); if (r !== null) return s.replace(s.trim(), () => r);
  r = buscar(m[2]); if (r !== null) return m[1] + r + m[3];
  const c = /^«([^»]+)»$/.exec(s.trim()); if (c && (r = buscar(c[1])) !== null) return '«' + r + '»';
  return null;
}
/* entero y, si no, por partes (sin guardar nada): lo usa tr() y la prueba */
export function buscarTexto(texto) { const r = uno(texto); return r !== null || !texto.includes(' · ') ? r : texto.split(' · ').map(x => uno(x) ?? x).join(' · '); }
export function tr(texto) {
  if (actual === 'es' || !texto || !/\p{L}/u.test(texto)) return texto;
  if (cache.has(texto)) return cache.get(texto);
  let r = uno(texto), hubo = r !== null;
  if (!hubo && texto.includes(' · ')) { const p = texto.split(' · ').map(x => { const y = uno(x); if (y !== null) hubo = true; else if (faltan && /\p{L}{3}/u.test(x)) faltan.add(x.trim()); return y ?? x; }); if (hubo) r = p.join(' · '); }
  if (!hubo) { faltan?.add(texto.trim()); r = texto; }
  if (cache.size > 3000) cache.clear();
  cache.set(texto, r); return r;
}
const ATRIBUTOS = ['aria-label', 'title', 'alt'], hechos = new WeakMap();
function nodo(n) { const v = n.nodeValue; if (hechos.get(n) === v) return; const r = tr(v); hechos.set(n, r); if (r !== v) n.nodeValue = r; }
function rama(el) {
  if (el.nodeType === 3) { nodo(el); return; }
  if (el.nodeType !== 1 || el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.hasAttribute('translate')) return;
  const uno = e => { for (const a of ATRIBUTOS) if (e.hasAttribute(a)) { const v = e.getAttribute(a), r = tr(v); if (r !== v) e.setAttribute(a, r); } };
  uno(el); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: n => n.nodeType === 1 && (n.hasAttribute('translate') || n.tagName === 'SCRIPT') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  while (w.nextNode()) w.currentNode.nodeType === 3 ? nodo(w.currentNode) : uno(w.currentNode);
}
export async function iniciarIdioma(id, traer) {
  actual = IDIOMAS[id] ? id : 'es'; document.documentElement.lang = REGION[actual];
  if (actual === 'es') return actual;
  const [d, en] = await Promise.all([traer(actual), actual === 'en' ? null : traer('en')]);
  if (!d && !en) { actual = 'es'; return actual; }
  cargarDiccionario(d, en);
  if (new URLSearchParams(location.search).has('faltan')) globalThis.RUN_CITY_FALTAN = faltan = new Set();
  /* los números y las fechas, a la usanza de cada idioma: el juego los pide en es-CO */
  for (const T of [Number, Date]) for (const f of ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString']) { const de = T.prototype[f]; if (de) T.prototype[f] = function (l, o) { return de.call(this, l === 'es-CO' ? REGION[actual] : l, o); }; }
  rama(document.body);
  new MutationObserver(cs => { for (const c of cs) { if (c.type === 'characterData') nodo(c.target); else if (c.type === 'attributes') { const v = c.target.getAttribute(c.attributeName), r = v && tr(v); if (v && r !== v) c.target.setAttribute(c.attributeName, r); } else for (const n of c.addedNodes) rama(n); } })
    .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
  return actual;
}
