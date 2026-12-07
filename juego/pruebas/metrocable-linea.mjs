import assert from 'node:assert/strict';
import { LineaMetrocable } from '../src/modos/metrocable-linea.js';
import { evaluarLineaMetrocable, htmlPanelMetrocable } from '../../comun/ui/metrocable-linea-metro.js';
import { cargar, guardar, ranura } from '../src/guardado.js';
const L = new LineaMetrocable();
assert.equal(L.accion({tipo:'probar_linea'}),false,'no se inaugura una línea inviable');
assert.equal(L.accion({tipo:'colocar_estructura',tramoIndex:9,estructura:'pilona_alta'}),false);
assert.equal(L.accion({tipo:'ajustar_cabinas',delta:100}),false);
L.accion({tipo:'pausar'}); assert.equal(L.accion({tipo:'ajustar_cabinas',delta:2}),false); L.accion({tipo:'pausar'});
const resolver = (config, cabinas) => {
  for(let i=0;i<4;i++) if(config[i]) { assert.equal(L.accion({tipo:'seleccionar_tramo',tramoIndex:i+1}),true); assert.equal(L.accion({tipo:'colocar_estructura',tramoIndex:i+1,estructura:config[i]}),true); }
  while(L.vista().cabinas<cabinas) assert.equal(L.accion({tipo:'ajustar_cabinas',delta:2}),true);
  assert.equal(evaluarLineaMetrocable(L.vista()).listaParaPrueba,true);
  assert.equal(L.accion({tipo:'probar_linea'}),true);
  assert.equal(L.accion({tipo:'probar_linea'}),false,'el mismo premio no se da dos veces');
};
resolver([null,'pilona_alta',null,'pilona_alta'],10);assert.equal(L.ganados,40); L.accion({tipo:'siguiente_corredor'});
resolver(['pilona_media',null,'pilona_media','pilona_media'],14);assert.equal(L.ganados,80); L.accion({tipo:'siguiente_corredor'});
resolver([null,'pilona_media',null,'pilona_media'],12);assert.equal(L.ganados,120);
assert.match(htmlPanelMetrocable(L.vista()),/Terminar construcción/); L.accion({tipo:'siguiente_corredor'}); assert.equal(L.terminado,true);
const repetida = new LineaMetrocable({completados:[...L.completados]});
for(const idx of [2,4]) { repetida.accion({tipo:'seleccionar_tramo',tramoIndex:idx}); repetida.accion({tipo:'colocar_estructura',tramoIndex:idx,estructura:'pilona_alta'}); }
repetida.accion({tipo:'ajustar_cabinas',delta:2}); assert.equal(repetida.accion({tipo:'probar_linea'}),true); assert.equal(repetida.ganados,0,'un corredor ya premiado no vuelve a pagar');
const db=new Map(),almacen={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)};ranura('metro');const g=cargar(almacen);g.edicionProg.modos.metrocable.completados=[...L.completados];assert.equal(guardar(g,almacen),true);assert.deepEqual(cargar(almacen).edicionProg.modos.metrocable.completados,[...L.completados]);ranura('');
console.log('✓ Metrocable: tres laderas, seguridad del reto, pausa y premio único persistente');
// El adaptador paga y guarda al aprobar; salir o volver a entrar no duplica créditos.
const { ConstruccionCableMetro } = await import('../src/modos/oficios.js');
const estado = cargar(almacen); let guardadas=0;
const M = new ConstruccionCableMetro({guardado:estado,doc:{},alGuardar:()=>guardadas++});
M.panel={abrir(){},pedir(){},cerrar(){},cuadro(){}}; assert.equal(M.iniciar(),true);
for(const idx of [2,4]) { M.accion({tipo:'seleccionar_tramo',tramoIndex:idx}); M.accion({tipo:'colocar_estructura',tramoIndex:idx,estructura:'pilona_alta'}); }
M.accion({tipo:'ajustar_cabinas',delta:2}); M.accion({tipo:'probar_linea'});
assert.equal(estado.creditos,40); assert.equal(guardadas,1); assert.deepEqual(estado.edicionProg.modos.metrocable.completados,['nororiental']);
M.accion({tipo:'probar_linea'}); assert.equal(estado.creditos,40); M.terminar('salir');
assert.equal(M.iniciar(),true); for(const idx of [2,4]) { M.accion({tipo:'seleccionar_tramo',tramoIndex:idx}); M.accion({tipo:'colocar_estructura',tramoIndex:idx,estructura:'pilona_alta'}); }
M.accion({tipo:'ajustar_cabinas',delta:2}); M.accion({tipo:'probar_linea'}); assert.equal(estado.creditos,40);
console.log('✓ Premio guardado una vez al completar y conservado al salir y repetir');
// Una holgura calculada de 7,98 m no cumple el mínimo de 8 m, aunque redondee a 8.
const casi = evaluarLineaMetrocable({ ...new LineaMetrocable().vista(), tramos: [null,'pilona_alta',null,'estacion_intermedia'], cabinas:16 });
assert.equal(casi.listaParaPrueba,false,'no aprobar un despeje menor al mínimo por redondeo');
assert.ok(casi.despejeMinM < 8, 'la cifra visible no debe prometer 8 m si no se cumplen');
