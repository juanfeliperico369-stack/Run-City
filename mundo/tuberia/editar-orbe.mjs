import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { editar, construirIndice } from './editor-sectores.mjs';

const validador = fileURLToPath(new URL('./orbe.py', import.meta.url));
const [entrada, operaciones, salida, ...resto] = process.argv.slice(2);
let temporal;
try {
  if (!entrada || !operaciones || !salida || resto.length) throw new Error('Uso: node editar-orbe.mjs <directorio de sectores> <operaciones.json> <directorio nuevo>');
  if (fs.existsSync(salida)) throw new Error('El directorio de salida ya existe');
  const archivos = fs.readdirSync(entrada).filter(n => n.endsWith('.json') && n !== 'indice.json').sort().map(n => path.resolve(entrada,n));
  if (!archivos.length) throw new Error('No hay sectores JSON');
  function validar(rutas) {
    const r = spawnSync(process.env.PYTHON || 'python3',[validador,...rutas],{encoding:'utf8',maxBuffer:4*1024*1024});
    if (r.error || r.status !== 0) throw new Error('Validación rechazada: '+(r.error?.message || r.stdout+ r.stderr));
  }
  validar(archivos);
  const sectores = editar(archivos.map(p=>JSON.parse(fs.readFileSync(p,'utf8'))),JSON.parse(fs.readFileSync(operaciones,'utf8')));
  const indice = construirIndice(sectores);
  if (sectores.some(s=>s.id==='indice')) throw new Error('ID reservado: indice');
  temporal = fs.mkdtempSync(path.join(path.resolve(path.dirname(salida)),'.sectores-'));
  const rutas = sectores.map(s=>{
    const p=path.join(temporal,s.id+'.json');fs.writeFileSync(p,JSON.stringify(s)+'\n',{flag:'wx'});return p;
  });
  validar(rutas);
  fs.writeFileSync(path.join(temporal,'indice.json'),JSON.stringify(indice,null,2)+'\n',{flag:'wx'});
  if(fs.existsSync(salida)) throw new Error('La salida apareció durante la edición');
  fs.renameSync(temporal,salida);temporal=undefined;
  console.log('Sectores validados y exportados: '+rutas.length);
} catch(e) {
  console.error(e.message);process.exitCode=1;
} finally {
  if(temporal)fs.rmSync(temporal,{recursive:true,force:true});
}
