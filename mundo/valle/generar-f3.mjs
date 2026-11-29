import fs from 'node:fs';import path from 'node:path';import {generar} from './corredor.mjs';
const dir=process.argv[2];if(!dir)throw Error('Indica directorio de salida nuevo');fs.mkdirSync(dir,{recursive:false});
const {indice,sectores}=generar();for(const s of sectores)fs.writeFileSync(path.join(dir,s.id+'.json'),JSON.stringify(s)+'\n');fs.writeFileSync(path.join(dir,'indice.json'),JSON.stringify(indice,null,2)+'\n');
console.log('Sectores de diseño F3:',sectores.length);
