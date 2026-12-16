/* Run City · herramientas/limpiar-codigo.mjs — lo que se publica (la web y el APK) va limpio: sin comentarios en el JavaScript,
   el CSS, el HTML y el SVG, y sin la sangría ni las líneas en blanco. Las notas de trabajo se quedan en el repositorio, que es
   la fuente; el jugador recibe solo el código.

   - Conserva los avisos de licencia (/*! … *\/, @license, @preserve, SPDX-License-Identifier), que las licencias exigen.
   - No toca el contenido de las cadenas, las plantillas (con sus ${…} anidados) ni las expresiones regulares.
   - Donde había un salto de línea deja uno, también por un comentario de varias líneas: la inserción automática del punto y
     coma queda igual.
   - Comprueba cada archivo limpio: si el original se analiza como módulo (o como guion), el limpio también. Si algo no
     cuadra, deja el original y avisa; nunca publica un archivo roto.

   Uso: node --experimental-vm-modules herramientas/limpiar-codigo.mjs <carpeta> [archivo…]
        (sin archivos, toda la carpeta; los .min.js se dejan como vienen). */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ANTES_DE_REGEX = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await', 'extends']);
const LICENCIA = /^\/\*!|@license|@preserve|SPDX-License-Identifier/;
const FIN = c => c === '\n' || c === '\r' || c === '\u2028' || c === '\u2029';
const BLANCO = c => c === ' ' || c === '\t' || c === '\v' || c === '\f' || c === '\u00a0' || c === '\ufeff' || c === '\u1680' || (c >= '\u2000' && c <= '\u200a') || c === '\u202f' || c === '\u205f' || c === '\u3000';
const ID_INI = c => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '_' || c === '$' || c === '#' || c === '\\' || c > '\u007f';
const ID = c => ID_INI(c) || (c >= '0' && c <= '9');
const DIGITO = c => c >= '0' && c <= '9';

export function limpiarJs(src) {
  const n = src.length, out = [];
  let i = 0, regex = true, llaves = 0, hueco = '';
  const plantillas = [];
  const poner = s => { if (hueco && out.length) out.push(hueco); hueco = ''; out.push(s); };
  /* un trozo de plantilla, desde justo después de ` o de la } que cierra un ${…}: hasta la ` final o el siguiente ${ */
  const plantilla = () => {
    const ini = i;
    while (i < n) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { i++; regex = false; return src.slice(ini, i); }
      if (c === '$' && src[i + 1] === '{') { i += 2; plantillas.push(llaves); llaves++; regex = true; return src.slice(ini, i); }
      i++;
    }
    throw new Error('plantilla sin cerrar');
  };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (FIN(c)) { hueco = '\n'; i++; continue; }
    if (BLANCO(c)) { if (!hueco) hueco = ' '; i++; continue; }
    if (c === '/' && d === '/') { while (i < n && !FIN(src[i])) i++; continue; }
    if (c === '/' && d === '*') {
      const j = src.indexOf('*/', i + 2); if (j < 0) throw new Error('comentario sin cerrar');
      const com = src.slice(i, j + 2); i = j + 2;
      if (LICENCIA.test(com)) { poner(com); hueco = '\n'; continue; }
      if (/[\n\r\u2028\u2029]/.test(com)) hueco = '\n'; else if (!hueco) hueco = ' ';
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && src[j] !== c) { if (src[j] === '\\') j++; else if (src[j] === '\n' || src[j] === '\r') throw new Error('cadena sin cerrar'); j++; }
      if (j >= n) throw new Error('cadena sin cerrar');
      poner(src.slice(i, j + 1)); i = j + 1; regex = false; continue;
    }
    if (c === '`') { i++; poner('`' + plantilla()); continue; }
    if (c === '/') {
      if (regex) {
        let j = i + 1, clase = false;
        while (j < n) {
          const e = src[j];
          if (e === '\\') { j += 2; continue; }
          if (FIN(e)) throw new Error('expresión regular sin cerrar');
          if (clase) { if (e === ']') clase = false; } else if (e === '[') clase = true; else if (e === '/') break;
          j++;
        }
        j++; while (j < n && ID(src[j])) j++;
        poner(src.slice(i, j)); i = j; regex = false; continue;
      }
      poner(c); i++; regex = true; continue;
    }
    if (ID_INI(c)) {
      let j = i + 1; while (j < n && ID(src[j])) j++;
      const w = src.slice(i, j); poner(w); i = j; regex = ANTES_DE_REGEX.has(w); continue;
    }
    if (DIGITO(c) || (c === '.' && DIGITO(d))) {
      let j = i + 1; const hex = c === '0' && /[xXbBoO]/.test(d || '');
      while (j < n && (ID(src[j]) || src[j] === '.' || (!hex && (src[j] === '+' || src[j] === '-') && /[eE]/.test(src[j - 1])))) j++;
      poner(src.slice(i, j)); i = j; regex = false; continue;
    }
    if (c === '{') { llaves++; poner(c); i++; regex = true; continue; }
    if (c === '}') {
      i++;
      if (plantillas.length && plantillas[plantillas.length - 1] === llaves - 1) { plantillas.pop(); llaves--; poner('}' + plantilla()); continue; }
      llaves--; poner(c); regex = true; continue;
    }
    if (c === ')' || c === ']') { poner(c); i++; regex = false; continue; }
    if ((c === '+' && d === '+') || (c === '-' && d === '-')) { poner(c + d); i += 2; regex = false; continue; }
    poner(c); i++; regex = true;
  }
  if (plantillas.length) throw new Error('plantilla sin cerrar');
  return out.join('') + '\n';
}

export function limpiarCss(src) {
  const n = src.length; let i = 0, out = '';
  while (i < n) {
    const c = src[i];
    if (c === '"' || c === "'") { let j = i + 1; while (j < n && src[j] !== c) { if (src[j] === '\\') j++; j++; } out += src.slice(i, j + 1); i = j + 1; continue; }
    if (c === '/' && src[i + 1] === '*') {
      const j = src.indexOf('*/', i + 2); if (j < 0) throw new Error('comentario sin cerrar');
      const com = src.slice(i, j + 2); out += LICENCIA.test(com) ? com : ' '; i = j + 2; continue;
    }
    out += c; i++;
  }
  return out.split('\n').map(l => l.trim()).filter(Boolean).join('\n') + '\n';
}

const TIPO_JS = /^(module|text\/javascript|application\/javascript)$/i;
export function limpiarHtml(src) {
  return src.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>|<style\b([^>]*)>([\s\S]*?)<\/style>|<!--[\s\S]*?-->/gi, (m, aS, js, aC, css) => {
    if (js !== undefined) {
      const tipo = (aS.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
      if (!js.trim() || (tipo && !TIPO_JS.test(tipo))) return m;
      return `<script${aS}>${limpiarJs(js)}</script>`;
    }
    if (css !== undefined) return `<style${aC}>${limpiarCss(css)}</style>`;
    return '';
  }).replace(/\n[ \t]*\n+/g, '\n');
}

export const limpiarSvg = src => src.replace(/<!--[\s\S]*?-->/g, '').replace(/\n[ \t]*\n+/g, '\n');

/* ¿cómo se analiza? 'modulo', 'guion' o null; sin ejecutar nada */
function analiza(codigo) {
  try { new vm.SourceTextModule(codigo); return 'modulo'; } catch { /* no es módulo */ }
  try { new vm.Script(codigo); return 'guion'; } catch { return null; }
}

/* limpia un archivo en su sitio; devuelve los bytes ahorrados (0 si lo dejó como estaba) */
export function limpiarArchivo(f, avisar = console.warn) {
  const ext = path.extname(f).toLowerCase();
  if (f.endsWith('.min.js')) return 0;
  const antes = fs.readFileSync(f, 'utf8');
  let despues;
  try {
    if (ext === '.js' || ext === '.mjs') {
      despues = limpiarJs(antes);
      if (typeof vm.SourceTextModule === 'function') {
        const a = analiza(antes), b = analiza(despues);
        if (a && a !== b) throw new Error(`el original se analiza como ${a} y el limpio como ${b || 'nada'}`);
      }
    } else if (ext === '.css') despues = limpiarCss(antes);
    else if (ext === '.html' || ext === '.htm') despues = limpiarHtml(antes);
    else if (ext === '.svg') despues = limpiarSvg(antes);
    else return 0;
  } catch (e) { avisar(`limpiar-codigo: ${f} queda como estaba (${e.message})`); return 0; }
  if (despues === antes) return 0;
  fs.writeFileSync(f, despues);
  return Buffer.byteLength(antes) - Buffer.byteLength(despues);
}

const listar = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? listar(path.join(d, e.name)) : [path.join(d, e.name)]);
export function limpiarCarpeta(carpeta, avisar = console.warn) {
  let ahorro = 0, archivos = 0;
  for (const f of listar(carpeta)) { const b = limpiarArchivo(f, avisar); if (b) { ahorro += b; archivos++; } }
  return { archivos, ahorro };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [carpeta, ...solo] = process.argv.slice(2);
  if (!carpeta) { console.error('Uso: node --experimental-vm-modules herramientas/limpiar-codigo.mjs <carpeta> [archivo…]'); process.exit(2); }
  if (typeof vm.SourceTextModule !== 'function') console.warn('limpiar-codigo: sin --experimental-vm-modules no se comprueba que el código limpio se siga analizando');
  let fallos = 0; const avisar = m => { fallos++; console.warn(m); };
  const r = solo.length ? solo.reduce((s, f) => { const b = limpiarArchivo(path.join(carpeta, f), avisar); return { archivos: s.archivos + (b ? 1 : 0), ahorro: s.ahorro + b }; }, { archivos: 0, ahorro: 0 }) : limpiarCarpeta(carpeta, avisar);
  console.log(`✓ Código limpio: ${r.archivos} archivos sin comentarios, ${(r.ahorro / 1048576).toFixed(2)} MB menos${fallos ? `; ${fallos} quedaron como estaban` : ''}`);
  if (fallos) process.exit(1);
}
