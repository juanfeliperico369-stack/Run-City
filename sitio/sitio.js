/* La Página Oficial: pone el idioma, las descargas, las tiendas que ya estén abiertas y el apoyo. Sin cookies y sin medir a nadie. */
import { iniciarIdioma, elegirIdioma, IDIOMAS } from '../juego/src/idioma.js';
import { leerIdioma, anotarIdioma } from '../juego/src/guardado.js';
import { retrato } from '../juego/src/vineta.js';
const $ = id => document.getElementById(id), json = r => fetch(r).then(x => (x.ok ? x.json() : null)).catch(() => null);
const seguro = u => /^https:\/\//.test(u || '');
const nuevo = (padre, href, b, s) => { const li = document.createElement('li'), a = document.createElement('a'), t = document.createElement('b'); a.href = href; a.rel = 'noopener'; t.textContent = b; a.append(t); if (s) { const x = document.createElement('small'); x.textContent = s; a.append(x); } li.append(a); padre.append(li); };
const negocio = await json('../contenido/run-city/negocio.json');
for (const d of negocio?.descargas || []) if (seguro(d.url)) nuevo($('descargas'), d.url, d.nombre, d.nota);
/* los diez guías, uno por temporada */
for (const [n, q] of ['Kiko Parkour', 'La Patinadora', 'Doña Correo', 'Entrenador Tito', 'Maestra Freno', 'Ollie', 'Señor Lugares', 'Capitana Cometa', 'El Relámpago de la Tinta', 'Don Gustavo'].entries()) { const li = document.createElement('li'); li.innerHTML = retrato(q, 160) + '<span translate="no"></span>'; li.lastChild.textContent = q; li.className = 'g' + n; $('guias').append(li); }
const abiertas = (negocio?.tiendas || []).filter(t => seguro(t.url));
if (abiertas.length) { $('tiendas-texto').textContent = '¿Te gustó? Cómpralo en tu tienda favorita: es la mejor forma de apoyar nuevas ciudades.'; for (const t of abiertas) nuevo($('tiendas'), t.url, t.nombre); }
if (seguro(negocio?.apoyo_url)) { const a = document.createElement('a'); a.href = negocio.apoyo_url; a.rel = 'noopener'; const b = document.createElement('b'); b.textContent = 'Hacer una donación'; a.append(b); $('apoyo').replaceChildren(a); }
let g = ''; try { g = leerIdioma(); } catch { g = ''; }
const id = await iniciarIdioma(elegirIdioma(g), i => json('../contenido/idiomas/' + i + '.json'));
for (const [k, n] of Object.entries(IDIOMAS)) $('idioma').add(new Option(n, k, k === id, k === id));
$('idioma').onchange = e => { anotarIdioma(e.target.value); const u = new URL(location.href); u.searchParams.delete('idioma'); location.replace(u); };
