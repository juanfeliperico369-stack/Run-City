#!/usr/bin/env node
/* Run City · la biblia con todo (pedido del autor, 15‑dic: «Recopila todo sobre el proyecto para crear tanto la biblia del
   proyecto …»; el relevo del 14‑dic: «un documento único y un HTML único por proyecto … los juegos, los archivos, el código, las
   funciones, las mecánicas, la jugabilidad y las ideas»).

   Arma dos archivos en la carpeta de salida (por omisión build/biblia/):
   - BIBLIA-RUN-CITY-TODO.md: la biblia escrita (docs/BIBLIA-RUN-CITY.md), los documentos que mandan, el inventario de los
     archivos con lo que hace cada uno y el código del juego;
   - index.html: lo mismo en una sola página, sin internet ni librerías, con su índice y el código plegado.

   Uso: node herramientas/biblia.mjs [carpeta] [--sin-codigo] [--sin-bitacora]
   La publicación (publicar.yml) la deja como artefacto de su corrida («biblia-run-city»); la página del juego lleva solo el juego. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const SALIDA = path.resolve(args.find(a => !a.startsWith('--')) || path.join(RAIZ, 'build/biblia'));
const SIN_CODIGO = args.includes('--sin-codigo'), SIN_BITACORA = args.includes('--sin-bitacora');
const leer = r => { try { return fs.readFileSync(path.join(RAIZ, r), 'utf8'); } catch { return null; } };
const version = JSON.parse(leer('VERSION.json'));

/* los documentos, en el orden en que se leen; los que falten se saltan con un aviso */
const DOCUMENTOS = [
  ['docs/BIBLIA-RUN-CITY.md', 'La biblia'],
  ['docs/RELEVO-SECCION-RUN-CITY.md', 'El relevo a la sección de Run City'],
  ['docs/PLAN-VIVO.md', 'El plan vivo: lo que falta, por fases, y el estado de cada pedido'],
  ['.claude/skills/plan-vivo-y-relevo/SKILL.md', 'La forma de trabajar del autor (skill plan-vivo-y-relevo)'],
  ['CLAUDE.md', 'Lo vigente para las IA'],
  ['docs/PEDIDO-DEL-AUTOR-13DIC.md', 'El pedido del autor del 13‑dic'],
  ['docs/PEDIDO-DEL-AUTOR-12DIC.md', 'El pedido del autor del 12‑dic'],
  ['docs/PEDIDO-DEL-AUTOR-7DIC.md', 'El pedido del autor del 7‑dic'],
  ['docs/RELEVO-15DIC.md', 'El relevo del 15‑dic'],
  ['docs/PLAN-RUN-CITY.md', 'El plan'],
  ['docs/ESTADO-DEL-PROYECTO.md', 'El estado'],
  ['docs/DIRECCION-VISUAL.md', 'La dirección visual'],
  ['docs/F7-PULIR-Y-PUBLICAR.md', 'La F7: pulir y publicar'],
  ['docs/SEGUNDA-VERSION.md', 'La segunda versión'],
  ['docs/PREGUNTAS-PENDIENTES.md', 'Las preguntas pendientes'],
  ['docs/MERCADO-FUTURO-Y-LANZAMIENTO.md', 'El mercado, el futuro y el lanzamiento'],
  ['SECURITY.md', 'La seguridad'],
  ['docs/REFERENCIAS.md', 'Las referencias'],
];
/* el inventario: cada archivo con su primer comentario (lo que hace) y lo que exporta */
const CARPETAS_INVENTARIO = ['juego/src', 'juego/src/modos', 'comun', 'herramientas', 'pruebas', 'juego/pruebas', 'mundo/tuberia'];
/* el código que va entero (el motor vive en motorcity y tiene su propio documento) */
const CARPETAS_CODIGO = ['juego/src', 'juego/src/modos', 'comun/ui', 'comun/sin-fin', 'comun/bici', 'comun/modelos'];

const listar = (dir, ext) => { const d = path.join(RAIZ, dir); if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d, { withFileTypes: true }).filter(e => e.isFile() && ext.some(x => e.name.endsWith(x))).map(e => path.join(dir, e.name)).sort(); };
const primerComentario = txt => { const m = txt.match(/^\s*(?:#!.*\n)?\s*(?:\/\*([\s\S]*?)\*\/|((?:\s*(?:\/\/|#)[^\n]*\n)+)|"""([\s\S]*?)""")/);
  const t = m ? (m[1] || m[2] || m[3] || '') : ''; return t.replace(/^\s*(\/\/|#)\s?/gm, '').replace(/\s+/g, ' ').trim().slice(0, 420); };
const exportes = txt => [...txt.matchAll(/export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|class|const|let)\s+([A-Za-z_$][\w$]*)/g)].map(m => m[1]);
const valla = txt => { let v = '```'; while (txt.includes(v)) v += '`'; return v; };

/* 1. el markdown con todo */
const partes = [], avisos = [];
partes.push(`# Run City · la biblia con todo\n\n> Versión ${version.version} «${version.nombre}», ${version.fecha}. Armada por \`node herramientas/biblia.mjs\` a partir del repositorio: la biblia escrita, los documentos que mandan, el inventario de los archivos${SIN_CODIGO ? '' : ' y el código del juego'}. La fuente es el repositorio; esto es una foto.\n`);
for (const [r, titulo] of DOCUMENTOS) { const t = leer(r); if (t == null) { avisos.push('falta ' + r); continue; }
  partes.push(`\n---\n\n<!-- ${r} -->\n\n# ${titulo} · \`${r}\`\n\n` + t.replace(/^(#{1,5}) /gm, '#$1 ')); }
partes.push(`\n---\n\n# La historia de las versiones · \`VERSION.json\`\n\n` + version.nota.split(/(?<=\.) (?=0\.\d+(?:\.\d+)? = )|; (?=0\.\d+(?:\.\d+)? = )/).map(x => '- ' + x.trim()).join('\n') + '\n');
let inv = `\n---\n\n# El inventario de los archivos\n\nCada archivo con lo que dice su primer comentario y lo que exporta.\n`;
for (const dir of CARPETAS_INVENTARIO) { const fs_ = listar(dir, ['.js', '.mjs', '.py', '.sh']); if (!fs_.length) continue;
  inv += `\n## \`${dir}/\` (${fs_.length})\n\n| Archivo | Qué hace | Exporta |\n|---|---|---|\n`;
  for (const f of fs_) { const t = leer(f) || ''; const c = primerComentario(t).replace(/\|/g, '\\|'), x = exportes(t).slice(0, 8).join(', ');
    inv += `| \`${path.basename(f)}\` | ${c || '—'} | ${x ? '`' + x + '`' : '—'} |\n`; } }
partes.push(inv);
const contenido = listar('contenido/run-city', ['.json']);
partes.push(`\n## \`contenido/run-city/\` (${contenido.length})\n\n` + contenido.map(f => { let d = ''; try { const j = JSON.parse(leer(f)); d = (j.descripcion || j.nombre || '').toString().replace(/\s+/g, ' ').slice(0, 300); } catch {} return `- \`${path.basename(f)}\`${d ? ': ' + d : ''}`; }).join('\n') + '\n');
if (!SIN_CODIGO) { let cod = `\n---\n\n# El código del juego\n\nEl motor (\`motor/\`) es la copia de \`motorcity/motor-v6\` y va en el documento de Motor City. Aquí va el código propio de Run City.\n`;
  for (const dir of CARPETAS_CODIGO) for (const f of listar(dir, ['.js', '.mjs'])) { const t = leer(f); const v = valla(t); cod += `\n## \`${f}\`\n\n${v}js\n${t.replace(/\s+$/, '')}\n${v}\n`; }
  partes.push(cod); }
if (!SIN_BITACORA) { const b = leer('docs/BITACORA.md'); if (b) partes.push(`\n---\n\n<!-- docs/BITACORA.md -->\n\n# La bitácora · \`docs/BITACORA.md\`\n\n` + b.replace(/^(#{1,5}) /gm, '#$1 ')); }
const md = partes.join('\n');

/* 2. el HTML: un convertidor de markdown pequeño, sin librerías (títulos, párrafos, listas, citas, tablas, código, enlaces) */
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const enLinea = s => { const cod = []; s = s.replace(/(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g, (_, __, c) => { cod.push(c.trim()); return '\u0000' + (cod.length - 1) + '\u0000'; });
  s = esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^\w*])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(((?:https?:\/\/|#|\.{0,2}\/)[^)\s]*)\)/g, '<a href="$2">$1</a>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:])/g, '$1<a href="$2">$2</a>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + esc(cod[+i]) + '</code>'); };
const ids = new Map(), indice = [];
const idDe = t => { let b = t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'seccion';
  const n = ids.get(b) || 0; ids.set(b, n + 1); return n ? b + '-' + n : b; };
const celdas = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
function html(texto) {
  const L = texto.split('\n'), out = []; let i = 0;
  const lista = (ind) => { const tipo = /^\s*\d+\.\s/.test(L[i]) ? 'ol' : 'ul'; out.push('<' + tipo + '>');
    while (i < L.length) { const m = L[i].match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/); if (!m || m[1].length < ind) break;
      if (m[1].length > ind) { lista(m[1].length); continue; }
      let item = m[3]; i++;
      while (i < L.length && L[i].trim() && !/^\s*([-*+]|\d+\.)\s/.test(L[i]) && /^\s{2,}/.test(L[i])) item += ' ' + L[i++].trim();
      out.push('<li>' + enLinea(item));
      if (i < L.length) { const n = L[i].match(/^(\s*)([-*+]|\d+\.)\s/); if (n && n[1].length > ind) lista(n[1].length); }
      out.push('</li>'); }
    out.push('</' + tipo + '>'); };
  while (i < L.length) { const l = L[i];
    const v = l.match(/^\s*(`{3,}|~{3,})\s*([\w-]*)/);
    if (v) { const cierre = v[1]; const bloque = []; i++; while (i < L.length && !L[i].trim().startsWith(cierre)) bloque.push(L[i++]); i++;
      const c = '<pre><code>' + esc(bloque.join('\n')) + '</code></pre>';
      out.push(bloque.length > 40 ? '<details><summary>Código (' + bloque.length + ' líneas)</summary>' + c + '</details>' : c); continue; }
    if (/^<!--.*-->\s*$/.test(l)) { i++; continue; }
    const h = l.match(/^(#{1,6})\s+(.*)$/);
    if (h) { const n = h[1].length, t = enLinea(h[2]), id = idDe(h[2]); if (n <= 2) indice.push([n, id, t]); out.push(`<h${n} id="${id}">${t}</h${n}>`); i++; continue; }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^\s*\|/.test(l) && i + 1 < L.length && /^\s*\|?\s*:?-{2,}/.test(L[i + 1])) { const cab = celdas(l); i += 2; const filas = [];
      while (i < L.length && /^\s*\|/.test(L[i])) filas.push(celdas(L[i++]));
      out.push('<div class="tabla"><table><thead><tr>' + cab.map(c => '<th>' + enLinea(c) + '</th>').join('') + '</tr></thead><tbody>' + filas.map(f => '<tr>' + f.map(c => '<td>' + enLinea(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>'); continue; }
    if (/^\s*>/.test(l)) { const b = []; while (i < L.length && /^\s*>/.test(L[i])) b.push(L[i++].replace(/^\s*>\s?/, '')); out.push('<blockquote>' + html(b.join('\n')) + '</blockquote>'); continue; }
    if (/^\s*([-*+]|\d+\.)\s+/.test(l)) { lista(l.match(/^\s*/)[0].length); continue; }
    if (!l.trim()) { i++; continue; }
    const p = [l.trim()]; i++;
    while (i < L.length && L[i].trim() && !/^\s*(#{1,6}\s|>|\||([-*+]|\d+\.)\s|`{3,}|~{3,}|(-{3,}|\*{3,})\s*$)/.test(L[i])) p.push(L[i++].trim());
    out.push('<p>' + enLinea(p.join(' ')) + '</p>'); }
  return out.join('\n'); }
const cuerpo = html(md);
const toc = indice.map(([n, id, t]) => `<li class="n${n}"><a href="#${id}">${t}</a></li>`).join('');
const pagina = `<!doctype html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
<title>Biblia de Run City</title>
<style>
:root{--fondo:#fbf8f3;--texto:#22201c;--suave:#6b655c;--linea:#e2dbcf;--acento:#2e9d55;--ladrillo:#b4552d;--codigo:#f1ece3}
@media (prefers-color-scheme:dark){:root{--fondo:#16181a;--texto:#ece7de;--suave:#a39d93;--linea:#33363a;--acento:#5cc983;--ladrillo:#e08a5f;--codigo:#202326}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;overflow-x:hidden}
body{margin:0;background:var(--fondo);color:var(--texto);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.envoltura{max-width:980px;margin:0 auto;padding:24px 16px 80px}
header{border-bottom:3px solid var(--ladrillo);margin-bottom:24px;padding-bottom:12px}
header h1{margin:0;font-size:1.9rem}header p{margin:.3rem 0 0;color:var(--suave)}
nav{background:var(--codigo);border:1px solid var(--linea);border-radius:10px;padding:8px 16px;margin:0 0 28px}
nav summary{cursor:pointer;font-weight:700;padding:6px 0;min-height:44px;display:flex;align-items:center}
nav ul{list-style:none;padding:0;margin:0 0 8px;columns:2 18rem}nav li{break-inside:avoid;padding:2px 0}nav li.n2{padding-left:1rem;font-size:.93rem}
a{color:var(--acento);overflow-wrap:anywhere}h1,h2,h3,h4{line-height:1.25;scroll-margin-top:12px}h1{border-top:1px solid var(--linea);padding-top:24px;margin-top:40px}
h2{margin-top:2rem}code{background:var(--codigo);border-radius:4px;padding:.1em .3em;font-size:.88em;overflow-wrap:anywhere}
pre{background:var(--codigo);border:1px solid var(--linea);border-radius:8px;padding:12px;overflow:auto;font-size:.82rem;line-height:1.45}pre code{background:none;padding:0;overflow-wrap:normal}
details{margin:12px 0}details>summary{cursor:pointer;color:var(--suave);min-height:44px;display:flex;align-items:center}
blockquote{margin:16px 0;padding:4px 16px;border-left:4px solid var(--acento);background:var(--codigo);border-radius:0 8px 8px 0}
.tabla{overflow-x:auto;margin:16px 0}table{border-collapse:collapse;min-width:100%;font-size:.93rem}
th,td{border:1px solid var(--linea);padding:6px 9px;text-align:left;vertical-align:top}th{background:var(--codigo)}
hr{border:0;border-top:1px solid var(--linea);margin:32px 0}
</style>
</head>
<body>
<div class="envoltura">
<header><h1>Biblia de Run City</h1><p>Versión ${esc(version.version)} «${esc(version.nombre)}» · ${esc(version.fecha)} · todo el juego en una página</p></header>
<nav><details open><summary>Índice</summary><ul>${toc}</ul></details></nav>
<main>
${cuerpo}
</main>
</div>
</body>
</html>
`;
fs.mkdirSync(SALIDA, { recursive: true });
fs.writeFileSync(path.join(SALIDA, 'BIBLIA-RUN-CITY-TODO.md'), md);
fs.writeFileSync(path.join(SALIDA, 'index.html'), pagina);
const kb = f => Math.round(fs.statSync(path.join(SALIDA, f)).size / 1024) + ' KB';
console.log(`biblia: ${path.relative(RAIZ, SALIDA) || SALIDA}/BIBLIA-RUN-CITY-TODO.md (${kb('BIBLIA-RUN-CITY-TODO.md')}) e index.html (${kb('index.html')})` + (avisos.length ? ' · ' + avisos.join(', ') : ''));
