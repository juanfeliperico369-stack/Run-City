import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../comun/compatibilidad.js',import.meta.url),'utf8');
function sim({modulos=true,webgl2=true,js=true,falloGenerico=false}={}){
  const aviso={textContent:''},carga={hidden:true},scripts=[];
  const gl={getExtension:()=>({loseContext(){}})};
  const document={currentScript:{getAttribute:()=> './src/principal.js'},body:{appendChild(s){scripts.push(s);}},getElementById:id=>id==='carga'?carga:aviso,createElement:t=>t==='canvas'?{getContext:()=>webgl2?gl:null}:modulos?{noModule:true}:{}};
  const window={Promise,Map,fetch:()=>{},URLSearchParams};vm.runInNewContext(src,{document,window,Function:falloGenerico?function(){throw new Error('bloqueado por política')}:js?Function:function(){throw new SyntaxError('viejo')}});
  return {estado:window.RUN_CITY_COMPAT,aviso,carga,scripts};
}
for(const [opts,codigo] of [[{modulos:false},'modulos'],[{webgl2:false},'webgl2'],[{js:false},'sintaxis']]){
 const r=sim(opts);assert.equal(r.estado.codigo,codigo);assert.equal(r.estado.listo,false);assert.match(r.aviso.textContent,/Actualiza Android System WebView/);assert.equal(r.carga.hidden,false);assert.equal(r.scripts.length,0);
}
const generico=sim({falloGenerico:true});assert.equal(generico.estado.codigo,'arranque');assert.equal(generico.estado.listo,false);assert.equal(generico.scripts.length,0);
const r=sim();assert.equal(r.estado.listo,true);assert.equal(r.scripts.length,1);assert.equal(r.scripts[0].type,'module');assert.equal(r.scripts[0].src,'./src/principal.js');
console.log('✓ Arranque compatible ES5: aviso de requisitos y módulo moderno único.');
