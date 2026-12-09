/* Run City · traer los juegos originales a sus ediciones 3D (§ 3.8 del pedido del autor del 7‑dic), como traer-motor.mjs con el motor.
   Para cada original (ediciones/originales.json): lo construye desde su commit fijo, en un árbol de trabajo aparte (git worktree),
   sin tocar su repositorio ni su versión 2D; copia el HTML a ediciones/<id>/original.html y arma ediciones/<id>/index.html, que es
   el mismo original con su puente al valle 3D (ediciones/puente/<id>.js) y «3D» en el título. Nada más cambia.
   Uso:
     node herramientas/traer-originales.mjs              trae los dos (necesita ../BicicletasUno y ../MetroZero junto a Run-City)
     node herramientas/traer-originales.mjs metro        solo uno
     node herramientas/traer-originales.mjs --comprobar  para la CI: el index.html es el anotado y carga su puente
   original.html no se sube (.gitignore): es el original tal cual, para comparar; se rehace con la herramienta. */
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), CFG = path.join(RAIZ, 'ediciones', 'originales.json');
const cfg = JSON.parse(fs.readFileSync(CFG, 'utf8')), args = process.argv.slice(2), comprobar = args.includes('--comprobar');
const ids = args.filter(a => !a.startsWith('--')); const lista = ids.length ? ids : Object.keys(cfg.originales);
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
/* el original con su puente: el módulo va al final del cuerpo (corre después de los scripts del original, que declaran sus objetos) */
function conPuente(html, o) {
  let h = html.replace(/<title>([^<]*)<\/title>/i, (m, t) => '<title>' + (/\b3D\b/.test(t) ? t : t.trim() + ' 3D') + '</title>');
  const fin = h.lastIndexOf('</body>'), tag = `<script type="module" src="${o.puente}"></script>\n`;
  return fin < 0 ? h + tag : h.slice(0, fin) + tag + h.slice(fin);
}
let fallas = 0;
for (const id of lista) {
  const o = cfg.originales[id]; if (!o) { console.error('✗ no conozco el original «' + id + '»'); fallas++; continue; }
  const dir = path.join(RAIZ, 'ediciones', id), fOrig = path.join(dir, 'original.html'), fIdx = path.join(dir, 'index.html');
  if (comprobar) {
    /* en la CI no están los repositorios de los originales ni original.html (no se sube): se comprueba el index.html anotado; si
       original.html está (en la máquina de quien lo trajo), además que sea el del commit y que el index.html salga de él */
    if (!fs.existsSync(fIdx)) { console.error('✗ ' + id + ': falta index.html (corre node herramientas/traer-originales.mjs ' + id + ')'); fallas++; continue; }
    const idx = fs.readFileSync(fIdx);
    if (sha(idx) !== o.sha256Edicion) { console.error('✗ ' + id + ': index.html cambió a mano o no es el anotado (vuelve a correr la herramienta)'); fallas++; continue; }
    if (!idx.toString('utf8').includes(`src="${o.puente}"`)) { console.error('✗ ' + id + ': index.html no carga su puente ' + o.puente); fallas++; continue; }
    if (fs.existsSync(fOrig)) {
      const b = fs.readFileSync(fOrig);
      if (sha(b) !== o.sha256) { console.error('✗ ' + id + ': original.html no es el del commit ' + o.commit); fallas++; continue; }
      if (idx.toString('utf8') !== conPuente(b.toString('utf8'), o)) { console.error('✗ ' + id + ': index.html no sale de original.html'); fallas++; continue; }
    }
    console.log('✓ ' + id + ': el original de ' + o.repo + ' @ ' + o.commit + ' con su puente, al día'); continue;
  }
  const repo = path.resolve(RAIZ, o.repo); if (!fs.existsSync(path.join(repo, '.git'))) { console.error('✗ ' + id + ': no encuentro ' + repo); fallas++; continue; }
  const arbol = fs.mkdtempSync(path.join(os.tmpdir(), 'original-' + id + '-'));
  try {
    execFileSync('git', ['-C', repo, 'worktree', 'add', '--detach', arbol, o.commit], { stdio: 'pipe' });
    execFileSync(o.construir[0], o.construir.slice(1), { cwd: arbol, stdio: 'pipe', maxBuffer: 1 << 28 });
    const b = fs.readFileSync(path.join(arbol, o.salida)); fs.mkdirSync(dir, { recursive: true });
    const ed = conPuente(b.toString('utf8'), o); fs.writeFileSync(fOrig, b); fs.writeFileSync(fIdx, ed);
    o.sha256 = sha(b); o.sha256Edicion = sha(Buffer.from(ed, 'utf8')); o.bytes = b.length; o.traido = new Date().toISOString().slice(0, 10);
    console.log('✓ ' + id + ': ' + o.repo + ' @ ' + o.commit + ' → ediciones/' + id + '/ (' + (b.length / 1048576).toFixed(1) + ' MB)');
  } catch (e) { console.error('✗ ' + id + ': ' + (e.stderr ? String(e.stderr).slice(0, 400) : e.message)); fallas++; }
  finally { try { execFileSync('git', ['-C', repo, 'worktree', 'remove', '--force', arbol], { stdio: 'pipe' }); } catch { fs.rmSync(arbol, { recursive: true, force: true }); } }
}
if (!comprobar) fs.writeFileSync(CFG, JSON.stringify(cfg, null, 1) + '\n');
process.exit(fallas ? 1 : 0);
