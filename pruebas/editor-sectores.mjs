import { editar, construirIndice } from '../mundo/tuberia/editor-sectores.mjs';
function exigir(ok,msg){if(!ok)throw new Error(msg);}
function pruebas(){
  const iguales=(a,b,m)=>exigir(JSON.stringify(a)===JSON.stringify(b),m||"Valores distintos");
  const falla=(fn,m)=>{let error;try{fn()}catch(e){error=e}exigir(error&&error.message.includes(m),"No se detectó: "+m);};
  const crear=()=>[
    {id:"oeste",origen:[0,0],tamano_m:250,nodos:[{id:"a",posicion:[10,20],altura_m:0,cruce:"ninguno"}],tramos:[{id:"c",desde:"a",hasta:"b",ancho_m:2,pendiente:0,puntos:[[10,20],[280,20],[510,20]]}],objetos:[]},
    {id:"centro",origen:[250,0],tamano_m:250,nodos:[],tramos:[],objetos:[]},
    {id:"este",origen:[500,0],tamano_m:250,nodos:[{id:"b",posicion:[510,20],altura_m:0,cruce:"ninguno"}],tramos:[],objetos:[]}
  ];
  const tests=[
    ["edición inmutable",()=>{const a=crear(),antes=JSON.stringify(a);const b=editar(a,[{tipo:"ancho",id:"c",ancho_m:4}]);iguales(b[0].tramos[0].ancho_m,4);iguales(JSON.stringify(a),antes);}],
    ["mover a sector vecino",()=>{const b=editar(crear(),[{tipo:"mover-nodo",id:"a",posicion:[260,20],altura_m:10}]);iguales(b[0].nodos.length,0);iguales(b[1].nodos[0].id,"a");iguales(b[0].tramos[0].puntos[0],[260,20]);iguales(b[0].tramos[0].pendiente,-10/250);}],
    ["cruce explícito",()=>iguales(editar(crear(),[{tipo:"cruce",id:"a",cruce:"cebra"}])[0].nodos[0].cruce,"cebra")],
    ["rechaza hueco",()=>falla(()=>editar(crear(),[{tipo:"mover-nodo",id:"a",posicion:[900,20]}]),"exactamente un sector")],
    ["rechaza degeneración",()=>falla(()=>editar(crear(),[{tipo:"mover-nodo",id:"a",posicion:[280,20]}]),"degenerado")],
    ["rechaza ancho inválido",()=>falla(()=>editar(crear(),[{tipo:"ancho",id:"c",ancho_m:0}]),"ancho inválido")],
    ["tramo transfronterizo",()=>{const i=construirIndice(crear());iguales(i.sectores.find(s=>s.id==="centro").dependencias,["este","oeste"]);iguales(i.sectores.find(s=>s.id==="oeste").dependencias,["este"]);}],
    ["huella cruza frontera",()=>{const a=crear();a[0].objetos.push({id:"edificio",huella:[[249,100],[252,100],[252,102]]});exigir(construirIndice(a).sectores.find(s=>s.id==="centro").dependencias.includes("oeste"),"Falta propietario");}],
    ["rechaza superposición",()=>{const a=crear();a[1].origen=[0,0];falla(()=>construirIndice(a),"superpuestos");}],
    ["rechaza ID de archivo inseguro",()=>{const a=crear();a[0].id="../x";falla(()=>construirIndice(a),"inseguro");}],
    ["rechaza nodo inexistente",()=>{const a=crear();a[2].nodos=[];falla(()=>construirIndice(a),"Extremo ausente");}],
    ["atajo editable e inmutable",()=>{const a=crear(),meta={tipo:"pasillo",recompensa:2};const b=editar(a,[{tipo:"atajo",id:"c",atajo:meta},{tipo:"ancho",id:"c",ancho_m:3}]);iguales(b[0].tramos[0].atajo,meta);meta.recompensa=3;iguales(b[0].tramos[0].atajo.recompensa,2);exigir(!("atajo" in a[0].tramos[0]),"Mutó fuente");iguales(construirIndice(a),construirIndice(b));}],
    ["atajo se conserva al mover nodo",()=>{const a=crear();a[0].tramos[0].atajo={tipo:"rampa",recompensa:1.5};const b=editar(a,[{tipo:"mover-nodo",id:"a",posicion:[260,20],altura_m:10}]);iguales(b[0].tramos[0].atajo,a[0].tramos[0].atajo);}],
    ["quita atajo sin quitar tramo",()=>{const a=crear();a[0].tramos[0].atajo={tipo:"plaza",recompensa:3};const b=editar(a,[{tipo:"atajo",id:"c",atajo:null}]);exigir(!("atajo" in b[0].tramos[0]),"No quitó metadato");iguales(b[0].tramos[0].puntos,a[0].tramos[0].puntos);}],
    ["rechaza atajo mal formado",()=>{for(const atajo of [undefined,[],{}, {tipo:"tunel",recompensa:2},{tipo:"plaza",recompensa:true},{tipo:"plaza",recompensa:4},{tipo:"plaza",recompensa:2,extra:1}])falla(()=>editar(crear(),[{tipo:"atajo",id:"c",atajo}]),"Atajo inválido");falla(()=>editar(crear(),[{tipo:"atajo",id:"x",atajo:null}]),"Tramo inexistente");}],
    ["orden determinista",()=>{const a=crear();iguales(construirIndice(a),construirIndice(a.reverse()));}]
  ];
  for(const [nombre,fn] of tests){fn();}return tests.map(([n])=>n);
}
for (const nombre of pruebas()) console.log('OK: '+nombre);
