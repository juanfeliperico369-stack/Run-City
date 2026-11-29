import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ampliarRedRecta} from '../src/trafico-principal.js';
import {RedTrafico} from '../../motor/src/fisica/red-trafico.js';
import {muestraVial} from '../../motor/src/fisica/trafico.js';
import {pasoProtegidoJugador} from '../../motor/src/fisica/choques-trafico.js';
const base=new URL('../../mundo/orbe/expansion-v2/ciudad/',import.meta.url),leer=n=>JSON.parse(fs.readFileSync(new URL(n,base),'utf8'));
const i=leer('indice.json'),sectores=i.sectores.map(s=>leer(s.url)),red={nodos:new Map(),carriles:new Map()};
ampliarRedRecta(red,sectores);
assert.ok(red.carriles.size>=200,'Faltan carriles '+red.carriles.size);
const n=red.carriles.size;ampliarRedRecta(red,sectores);assert.equal(red.carriles.size,n);
for(const c of red.carriles.values()){const a=muestraVial(c,0),b=muestraVial(c,c.largo),mid=muestraVial(c,c.largo/2);assert.ok(Math.hypot(a.x-red.nodos.get(c.desde).posicion[0],a.z-red.nodos.get(c.desde).posicion[1])<.05);assert.ok(Math.hypot(b.x-red.nodos.get(c.hasta).posicion[0],b.z-red.nodos.get(c.hasta).posicion[1])<.05);assert.ok(Number.isFinite(mid.y));}
const c=red.carriles.get('o2v12:1'),d=[...red.carriles.values()].find(v=>v.desde===c.hasta&&v.tramo!==c.tramo);
assert.ok(c&&d);const sim=new RedTrafico(red),s=c.transicion_m+5;sim.agregar({id:'prueba',ruta:[c.id,d.id],s});
const q=muestraVial(c,s+12),jugador={...q,radio:.45,alto:1.72};let e;
for(let k=0;k<240;k++)e=pasoProtegidoJugador(sim,1/60,jugador);
assert.ok(e.actores[0].s>s&&e.actores[0].s<s+12);assert.equal(e.cruces,0);
for(let k=0;k<1800;k++)e=pasoProtegidoJugador(sim,1/60,{...jugador,x:jugador.x+1000});
assert.ok(e.cruces>=1);console.log('✓ Tráfico de Orbe II: '+n+' carriles elegibles, bloqueo y cruce con física compartida.');
