#!/usr/bin/env node
/* Run City · el documento de la historia (25‑dic): el relato está escrito a mano en docs/HISTORIA-RUN-CITY.md, y todo lo que va después
   de la marca ANEXO sale del contenido del juego, para que nunca se desfase. Uso: node herramientas/historia.mjs [--comprobar] */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), C = f => JSON.parse(fs.readFileSync(path.join(R, 'contenido/run-city', f + '.json'), 'utf8')), D = path.join(R, 'docs/HISTORIA-RUN-CITY.md'), MARCA = '<!-- ANEXO: lo escribe herramientas/historia.mjs -->';
const T = C('temporadas'), V = C('vestuario-temporadas').items, veh = C('vehiculos').vehiculos, P = C('prologo'), M0 = C('misiones-prologo').misiones, A1 = C('acto1-llegada'), A23 = C('actos-2-3-valle').actos, men = C('mentores').mentores, riv = C('prestigio-y-rival-orbe').repartidor_rival_b_p7, pis = C('pistas-senor-lugares').pistas, pag = C('paginas'), M15 = C('mision-guatape');
const dicen = l => `- **${l.personaje}:** ${l.texto}`, bloque = (t, l) => (l.length ? `#### ${t}\n${l.map(dicen).join('\n')}\n` : ''), g = C('guion'), con = p => g.filter(l => l.id.startsWith(p)), o = [];
const nom = new Map([...V.map(v => [v.id, v]), ...veh.map(v => [v.id, v]), ...T.ediciones.map(e => [e.id, e]), ...T.temporadas.map(t => [t.id, { nombre: `Título «${t.titulo}»` }])]);
const { VINETAS } = await import('../juego/src/bajada.js');
o.push('# Anexo: todo el texto de la historia, como está en el juego', '');
o.push('## A. Las diez temporadas', '');
for (const t of T.temporadas) {
  o.push(`### ${t.n}. ${t.nombre}`, `*${t.lugar} · la guía es de ${t.quien} · niveles ${t.n * 10 - 9} a ${t.n * 10}*`, '', t.entrada, '', `**El reto:** ${t.reto} → ${t.marca.texto}.`, '', '**Los pedidos:** ' + t.pedidos.map(p => p.texto).join(' · ') + '.', '', `**Cómo cierra:** ${t.cierre}`, '', '**Lo que ganas y por qué:**');
  for (const p of T.premios.filter(p => p.nivel > (t.n - 1) * 10 && p.nivel <= t.n * 10)) { const x = nom.get(p.id); o.push(`- Nivel ${p.nivel}: ${x?.nombre || p.id}${x?.causa ? '. ' + x.causa : ''}`); }
  o.push('');
}
o.push('## B. Las misiones de Orbe (el prólogo)', '', '**La apertura, bajando por Las Palmas:** ' + VINETAS.map(v => v.texto).join(' '), '');
const pasosDe = l => l.map(p => '- ' + p.texto).join('\n');
for (const m of P.misiones) o.push(`### ${m.id} · ${M0.find(x => x.id === m.id)?.nombre || ''}`, pasosDe(m.pasos), '');
o.push(bloque('Lo que se dice en Orbe', con('orbe_')), '', `**${P.viaje.titulo}:** ${P.viaje.escenas.join(' ')}`, '');
o.push('## C. El valle', '');
for (const a of [{ nombre: 'Acto 1 · La llegada', misiones: A1.misiones, pasos: A1.pasos, cierre: A1.cierre }, ...A23]) {
  o.push(`### ${a.nombre}`, '');
  for (const m of a.misiones) o.push(`**${m.id} · ${m.nombre}** (con ${m.mentor})`, pasosDe(a.pasos.filter(p => p.mision === m.id)), '');
  if (a.cierre?.texto) o.push(`**Cierre.** ${a.cierre.personaje}: ${a.cierre.texto}`, '');
}
o.push(bloque('La bajada y la llegada', [...con('palmas_'), ...con('valle_')]), bloque('Acto 1', C('guion-acto1-valle').lineas), bloque('Actos 2 y 3', C('guion-actos-2-3-valle').lineas));
o.push('## D. Guatapé', '', `**${M15.id} · ${M15.nombre}** (con ${M15.mentor})`, pasosDe(M15.pasos), '', bloque('El embalse y las postales', [...con('guatape_'), ...C('guion-valle-guatape-extendido').lineas]));
o.push('## E. Los guías de Orbe', '', ...men.map(m => `- **${m.nombre}** (${m.barrio}). ${m.biografia} *«${m.frase.replace(/[«»]/g, '')}»*`), '');
o.push('## F. El rival', '', `**${riv.nombre_personaje}:** ` + Object.values(riv.reglas_jugabilidad.dialogos).map(x => `«${x}»`).join(' '), '');
o.push('## G. Las siete pistas del Señor Lugares', '', ...pis.map(p => `${p.orden}. *${p.barrio}.* «${p.texto}»`), '');
o.push('## H. Lo que se dice por el camino', '', bloque('La racha', con('racha_')), bloque('Al volver', con('extra_')));
o.push('## I. Las páginas perdidas', '', `Son ${pag.paginas.length}. Se encuentran por la ciudad y cuentan a Orbe por dentro.`, '');
for (const p of pag.paginas) o.push(`- **${p.titulo || p.id}.** ${p.texto || p.cuerpo || ''}`);
const s = fs.readFileSync(D, 'utf8'); if (!s.includes(MARCA)) { console.error('✗ falta la marca del anexo'); process.exit(1); }
const nuevo = s.split(MARCA)[0] + MARCA + '\n\n' + o.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
if (/undefined|\[object/.test(nuevo)) { console.error('✗ hay un campo vacío en el anexo'); process.exit(1); }
if (process.argv.includes('--comprobar')) { if (nuevo !== s) { console.error('✗ la historia no está al día: node herramientas/historia.mjs'); process.exit(1); } console.log('✓ la historia está al día'); }
else { fs.writeFileSync(D, nuevo); console.log(`✓ docs/HISTORIA-RUN-CITY.md · ${(nuevo.length / 1024).toFixed(0)} KB`); }
