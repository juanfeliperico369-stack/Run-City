import {discoHipotetico,medirSuperficieLocal} from '../../herramientas/diagnosticar-superficie-nodo.mjs';
import {huellaPerfil,clasificarPerfil} from '../../herramientas/ensayar-perfiles-curvas.mjs';
import {avanzarFrenado,barridoReserva} from '../../herramientas/ensayar-reservas-curvas.mjs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {construirUnion,seguirUnion,medirConflictos} from '../../herramientas/ensayar-conectores-curvas.mjs';
import {medirUnion,conexionesCandidatas} from '../../herramientas/diagnosticar-uniones-curvas.mjs';
import {solapaHuella,ensayarTramo,ensayarIndependientes,muestraSuave,ensayarSuavizado,perfilDinamico,splineCarril,muestraSpline,evaluarSpline,giroProxy,evaluarGiro,seguirCentro,evaluarCentro,paresLocales,prepararLocal} from '../../herramientas/ensayar-separacion-curvas.mjs';
import {fileURLToPath} from 'node:url';
import {prepararTrayectoriaVial} from '../../motor/src/fisica/trayectoria-vial.js';
import {distanciaSegmento,huellaFuera,triangulosCinta,dentroCinta,huellaFueraCinta,distanciasCinta,errorAlturaFinal,compararHuella} from '../../herramientas/diagnosticar-curvas.mjs';
assert.equal(distanciaSegmento(4,3,[0,0],[10,0]),3);
assert.equal(distanciaSegmento(4,3,[0,0],[0,0]),5);
const recta=[[0,0],[30,0]],q={x:15,z:0,rumbo:Math.PI/2};
assert.equal(huellaFuera(q,recta,6),false,'un carro centrado cabe en una calzada de 6 m');
assert.equal(huellaFuera({...q,z:2.2},recta,6),true,'se detecta una esquina fuera de la calzada');
assert.equal(huellaFuera(q,recta,1),true,'se rechaza una calzada más angosta que el vehículo');
console.log('✓ Diagnóstico geométrico de huella: centrado, borde y ancho insuficiente');

// La calzada dibujada acaba en un borde plano, no en una cápsula.
const cinta=triangulosCinta(recta,6);
assert.equal(cinta.length,2);
assert.equal(dentroCinta(15,3,cinta),true);
assert.equal(dentroCinta(15,3.01,cinta),false);
assert.equal(dentroCinta(-.5,0,cinta),false);
const extremo={x:1.7,z:0,rumbo:Math.PI/2};
assert.equal(huellaFuera(extremo,recta,6),false,'el corredor redondo acepta la parte que sobresale');
assert.equal(huellaFueraCinta(extremo,cinta),true,'la cinta detecta la salida por extremo plano');
assert.equal(huellaFueraCinta(q,cinta),false);
assert.equal(huellaFueraCinta({...q,z:2.2},cinta),true);
assert.equal(dentroCinta(5,5,[[[0,0],[0,0],[0,0]]]),false,'triángulo degenerado no cubre el mundo');
const curva=triangulosCinta([[0,0],[10,0],[10,10]],6);
assert.equal(curva.length,4);
assert.equal(dentroCinta(12.5,-2.5,curva),true,'el inglete exterior cubre más que el corredor redondo');
assert.equal(dentroCinta(13.1,-3.1,curva),false);
assert.equal(dentroCinta(5,5,curva),false);
const g={largo:41,distancias:[0,11.23,41]};
assert.ok(distanciasCinta(g,1).includes(11.23));
assert.ok(distanciasCinta(g,-1).some(s=>Math.abs(s-29.77)<1e-8));
for(const sentido of [1,-1]){
  const ds=distanciasCinta(g,sentido);
  assert.equal(ds[0],2.5);assert.equal(ds.at(-1),38.5);
  assert.ok(ds.every((s,i)=>!i||s-ds[i-1]<=.5000001));
}
assert.equal(errorAlturaFinal(.1,40,100,104),0);
assert.equal(errorAlturaFinal(.1,40,100,105),1);
assert.equal(errorAlturaFinal(undefined,40,100,105),null);
console.log('✓ Cinta vial: bordes planos, inglete, vértices y discrepancia vertical');

// Dos islas de asfalto cubren las cuatro esquinas, pero no el centro del carro.
const islas=[...triangulosCinta([[12.6,0],[13,0]],6),...triangulosCinta([[17,0],[17.4,0]],6)];
assert.equal(huellaFueraCinta(q,islas,true),false);
assert.equal(huellaFueraCinta(q,islas),true);
const h=compararHuella(extremo,recta,6,cinta);
assert.equal(h.corredor4,false);assert.equal(h.cinta4,true);assert.equal(h.cinta55,true);
const interior=compararHuella(q,recta,6,islas);
assert.equal(interior.corredor4,false);assert.equal(interior.cinta4,false);assert.equal(interior.cinta55,true);
console.log('✓ Comparación en las mismas posiciones: geometría y hueco interior');

// Ejecutar la CLI real con la copia del motor del repositorio y los sectores
// disponibles. No fijar cifras históricas: el mundo puede corregirse o crecer.
function validarResumenes(resumenes) {
  assert.deepEqual(resumenes.map(r=>r.puerta),['parada_berrio','alto_palmas','aeropuerto_rionegro']);
  for(const r of resumenes){
    const f=r.comparacionFina;
    assert.ok(r.preparadas>0&&r.muestrasCinta>0,'No hay evidencia territorial en '+r.puerta);
    assert.equal(r.preseleccionadas,r.preparadas+r.descartadasGeometria);
    assert.equal(r.preparadas,r.huellaFuera+r.sinSalidaDetectada);
    assert.ok(r.huellaFueraCinta<=r.preparadas&&r.viasCorredorFino<=r.preparadas);
    assert.ok(r.recuperadasPorDensidad<=r.viasCorredorFino);
    assert.ok(f.corredor4<=r.muestrasCinta&&f.cinta55<=r.muestrasCinta);
    assert.equal(f.cinta4,f.ambos4+f.soloCinta4);
    assert.equal(f.corredor4,f.ambos4+f.soloCorredor4);
    assert.equal(f.cinta55,f.cinta4+f.soloInteriorCinta);
    assert.equal(r.huellaFueraCinta-r.huellaFuera,r.soloCinta-r.soloCorredor);
  }
}
const cli=fileURLToPath(new URL('../../herramientas/diagnosticar-curvas.mjs',import.meta.url));
const corrida=spawnSync(process.execPath,[cli],{encoding:'utf8',timeout:120000,maxBuffer:1024*1024});
assert.equal(corrida.status,0,corrida.error?.message||corrida.stderr||'Falló el diagnóstico territorial');
const resumenes=corrida.stdout.split(/\r?\n/).filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
validarResumenes(resumenes);
console.log('✓ Diagnóstico territorial CLI: '+resumenes.map(r=>r.puerta+': '+r.preparadas+' vías').join(', '));

// Huellas en sentidos contrarios y margen de reserva.
const p={x:0,z:0,rumbo:0},otro={x:2.1,z:0,rumbo:Math.PI};
assert.equal(solapaHuella(p,otro),false);
assert.equal(solapaHuella(p,otro,.3),true);
assert.equal(solapaHuella(p,{...otro,x:1.8}),true);
assert.equal(solapaHuella(p,{x:0,z:5,rumbo:0}),false);
assert.equal(solapaHuella(p,{x:0,z:0,rumbo:Math.PI/2}),true);
assert.equal(solapaHuella(p,{x:8,z:0,rumbo:Math.PI/2}),false);
assert.equal(solapaHuella(p,{x:1.9,z:0,rumbo:0}),true,'contacto cuenta como potencial solape');
assert.throws(()=>solapaHuella(p,otro,-1),RangeError);
const ensayoRecta=ensayarTramo({puntos:[[0,0],[40,0]],calzada_m:7},[1,.5]);
assert.equal(ensayoRecta[0].fuera,0);assert.equal(ensayoRecta[0].solapes,0);
assert.equal(ensayoRecta[1].fuera,0);assert.ok(ensayoRecta[1].solapes>0);
console.log('✓ Separación vial: contacto, reserva y estrechamiento en recta');

const tramoEnsayo={puntos:[[0,0],[40,0]],calzada_m:7};
const independientes=ensayarIndependientes(tramoEnsayo,[.5,1]);
assert.equal(independientes.length,4);
for(const f of [.5,1]){
  const sim=ensayarTramo(tramoEnsayo,[f])[0],ind=independientes.find(r=>r.a===f&&r.b===f);
  assert.equal(ind.fuera,sim.fuera);assert.equal(ind.solapes,sim.solapes);assert.equal(ind.reserva,sim.conMargen);assert.equal(ind.pares,sim.pares);
}
assert.ok(independientes.find(r=>r.a===.5&&r.b===.5).solapes>0);
assert.equal(independientes.find(r=>r.a===1&&r.b===1).solapes,0);
assert.throws(()=>ensayarIndependientes(tramoEnsayo,[]),RangeError);
assert.throws(()=>ensayarIndependientes(tramoEnsayo,[1.21]),RangeError);
console.log('✓ Carriles independientes: producto cartesiano y equivalencia simétrica');

const suaveRecta=ensayarSuavizado(tramoEnsayo,{config:[1,1,1,1]})[0];
assert.equal(suaveRecta.fuera,0);assert.equal(suaveRecta.solapes,0);assert.equal(suaveRecta.reserva,0);
const suaveDenso=ensayarSuavizado(tramoEnsayo,{denso:true,config:[1,1,1,1]})[0];
assert.ok(suaveDenso.n>suaveRecta.n);assert.equal(suaveDenso.fuera,0);
const sinRadio=ensayarSuavizado(tramoEnsayo,{config:[1,1,0,0]})[0];
assert.equal(sinRadio.fuera,ensayoRecta[0].fuera);assert.equal(sinRadio.solapes,ensayoRecta[0].solapes);
assert.throws(()=>ensayarSuavizado(tramoEnsayo,{config:[1,1,-1,0]}),RangeError);
console.log('✓ Suavizado: recta, radio cero, muestreo denso y argumentos');

const gDinamico=prepararTrayectoriaVial([[0,0],[40,0]]);
const cDinamico={trayectoria:gDinamico,largo:40,sentido:1,offset_m:0,transicion_m:8,y0:0,y1:0,nivel:0};
const pd=perfilDinamico(cDinamico,1);
assert.ok(Math.abs(pd.arco-40)<1e-8);
assert.ok(pd.k<1e-8);assert.equal(pd.minVcurva,8.33);
assert.ok(pd.maxA<=2.2+1e-8&&pd.maxF<=4+1e-8&&pd.maxLat<=2.5+1e-8);
assert.ok(pd.tiempo>40/8.33);
const gGiro=prepararTrayectoriaVial([[0,0],[20,0],[20,20]]);
const pc=perfilDinamico({...cDinamico,trayectoria:gGiro},1,{paso:.05});
assert.ok(pc.k>0&&pc.minVcurva<8.33&&pc.maxLat<=2.5+1e-8);
assert.throws(()=>perfilDinamico(cDinamico,1,{paso:0}),RangeError);
console.log('✓ Perfil cinemático: arco, curvatura, límites y argumentos');

const splRecta=splineCarril(cDinamico,4);
for(const s of [0,1,4,12.25,40]){
  const q=muestraSpline(splRecta,s);
  assert.ok(Math.abs(q.x-s)<1e-8&&Math.abs(q.z)<1e-8&&q.k<1e-8);
  assert.ok(Math.abs(q.speed-1)<1e-8);
}
const splGiro=splineCarril({...cDinamico,trayectoria:gGiro},4);
for(let i=1;i<splGiro.n;i++){
  const s=i*splGiro.h,a=muestraSpline(splGiro,s-1e-6),b=muestraSpline(splGiro,s+1e-6);
  for(const key of ['x','z','dx','dz','ddx','ddz'])assert.ok(Math.abs(a[key]-b[key])<1e-4,'Continuidad C2 '+key);
}
const eSpline=evaluarSpline(tramoEnsayo,4,1,1,.1);
assert.equal(eSpline.fuera,0);assert.equal(eSpline.solapes,0);assert.equal(eSpline.reserva,0);
assert.throws(()=>splineCarril(cDinamico,0),RangeError);
assert.throws(()=>muestraSpline(splRecta,41),RangeError);
console.log('✓ Spline: recta, continuidad C2, huella y argumentos');

assert.equal(giroProxy(0),0);
assert.ok(Math.abs(giroProxy(1/2.6)-45)<1e-10);
assert.equal(giroProxy(Infinity),90);
assert.throws(()=>giroProxy(-1),RangeError);
assert.throws(()=>giroProxy(1,0),RangeError);
const giroRecta=evaluarGiro(tramoEnsayo,4,.1);
assert.equal(giroRecta.length,2);
for(const r of giroRecta){
  assert.ok(r.max<35);assert.equal(r.interior,0);assert.equal(r.transicion,0);
  assert.equal(r.arcoSobreLimite,0);
}
assert.throws(()=>evaluarGiro(tramoEnsayo,4,0),RangeError);
console.log('✓ Giro proxy: batalla, recta, umbral y argumentos');

const segRecta=seguirCentro(splRecta,.1);
assert.ok(segRecta.max<1e-8&&segRecta.final<1e-8&&segRecta.retroceso===0);
const segCurva=seguirCentro(splGiro,.05);
assert.ok(segCurva.max>0&&Number.isFinite(segCurva.max));
const segFino=seguirCentro(splGiro,.025);
assert.ok(Math.abs(segFino.max-segCurva.max)<1);
const centroRecta=evaluarCentro(tramoEnsayo,4,1,1,.1);
assert.equal(centroRecta.fuera,0);assert.equal(centroRecta.solapes,0);assert.equal(centroRecta.reserva,0);
assert.equal(centroRecta.evaluado,true);
assert.throws(()=>seguirCentro(splRecta,0),RangeError);
console.log('✓ Centro y dirección: recta, refinamiento RK4, huella y argumentos');

const localRecta=splineCarril(cDinamico,4,{centro:20,radio:8,amp:.5});
for(const s of [0,40]){const q=muestraSpline(localRecta,s);assert.ok(Math.abs(q.x-s)<1e-8&&Math.abs(q.z)<1e-8);}
assert.ok(Math.abs(muestraSpline(localRecta,20).z)>.49);
assert.throws(()=>splineCarril(cDinamico,4,{centro:20,radio:0,amp:.5}),RangeError);
const hA=[{x:-.1,z:0,rumbo:0},{x:0,z:10,rumbo:0}],hB=[{x:2.3,z:0,rumbo:0},{x:2.3,z:10,rumbo:0}];
assert.equal(paresLocales(hA,hB).ok,true);
assert.equal(paresLocales(hA,hB).pares,2);
assert.equal(paresLocales(hA,[{x:.1,z:0,rumbo:0}]).ok,false);
assert.equal(paresLocales(hA,[]).ok,false);
const lp=prepararLocal(tramoEnsayo,1,{step:4,factor:1,local:{centro:20,radio:8,amp:0}},.1);
assert.equal(lp.fuera,0);assert.ok(lp.max<35&&lp.retroceso===0);
console.log('✓ Ajuste local: extremos, huella, índice espacial y argumentos');

const unionA={id:'a',tramo:'a',tipo:'experimental',desde:'x',hasta:'n',end:{x:0,z:0,rumbo:179*Math.PI/180},yFinal:2};
const unionB={id:'b',tramo:'b',tipo:'recta',desde:'n',hasta:'z',start:{x:0,z:0,rumbo:-179*Math.PI/180},yInicial:2};
const union=medirUnion(unionA,unionB);
assert.ok(Math.abs(union.angulo-2)<1e-8);assert.equal(union.gap,0);assert.equal(union.dy,0);
assert.equal(medirUnion(unionA,{...unionB,start:{x:3,z:4,rumbo:0},yInicial:3}).gap,5);
assert.throws(()=>medirUnion(unionA,{...unionB,desde:'otro'}),RangeError);
assert.equal(conexionesCandidatas([unionA,unionB],['n','sin-salida'])[0].pairs.length,1);
assert.equal(conexionesCandidatas([unionA,{...unionB,tramo:'a'}],['n'])[0].pairs.length,0);
assert.equal(conexionesCandidatas([{...unionA,tipo:'recta'},unionB],['n'])[0].pairs.length,0);
const cliUniones=fileURLToPath(new URL('../../herramientas/diagnosticar-uniones-curvas.mjs',import.meta.url));
const corridaUniones=spawnSync(process.execPath,[cliUniones],{encoding:'utf8',timeout:120000,maxBuffer:1024*1024});
assert.equal(corridaUniones.status,0,corridaUniones.error?.message||corridaUniones.stderr||'Falló diagnóstico de uniones');
const resultadoUniones=JSON.parse(corridaUniones.stdout);
assert.equal(resultadoUniones.experimental,8);
assert.ok(resultadoUniones.out.length>0);
for(const n of resultadoUniones.out)for(const p of n.pairs){
  assert.ok(Number.isFinite(p.angulo)&&p.angulo>=0&&p.angulo<=180+1e-8);
  assert.ok(Number.isFinite(p.gap)&&Number.isFinite(p.dy));
}
console.log('✓ Uniones de curvas: CLI territorial, '+resultadoUniones.out.length+' nodos');

const gSiguiente=prepararTrayectoriaVial([[40,0],[60,0],[80,10]]);
const cSiguiente={...cDinamico,trayectoria:gSiguiente,largo:gSiguiente.largo};
const spSiguiente=splineCarril(cSiguiente,4);
const conector=construirUnion(splRecta,spSiguiente,6,8);
for(const s of [conector.start,conector.end]){
  const a=conector.muestra(s-1e-6),b=conector.muestra(s+1e-6);
  for(const k of ['x','z','dx','dz','ddx','ddz'])assert.ok(Math.abs(a[k]-b[k])<1e-4,'Continuidad C2 conector '+k);
}
assert.equal(seguirUnion(conector,.1).retroceso,0);
assert.throws(()=>construirUnion(splRecta,spSiguiente,0,8),RangeError);
assert.throws(()=>conector.muestra(-1),RangeError);
const conflictosSint=medirConflictos(conector,conector,1);
assert.ok(conflictosSint.conflicts>0&&conflictosSint.rows[0].fuera>0);
for(const f of conflictosSint.rows)assert.equal(f.fuera+f.ambosDentro,conflictosSint.conflicts);
console.log('✓ Conectores C2: continuidad, seguimiento y contabilización de conflictos');

const cliReservas=fileURLToPath(new URL('../../herramientas/ensayar-reservas-curvas.mjs',import.meta.url));
const corridaReservas=spawnSync(process.execPath,[cliReservas],{encoding:'utf8',timeout:120000,maxBuffer:1024*1024});
assert.equal(corridaReservas.status,0,corridaReservas.error?.message||corridaReservas.stderr||'Falló ensayo de reservas');
const rr=JSON.parse(corridaReservas.stdout).rows;
assert.equal(rr.length,5);
for(const r of rr){assert.equal(r.conflictos,0);assert.equal(r.intrusos,0);assert.ok(r.maxOcup<=1);}
for(let i=0;i<4;i++){assert.equal(rr[i].terminados,rr[i].n*2);assert.equal(new Set(rr[i].orden).size,rr[i].n*2);}
assert.ok(rr[2].retencion>0&&rr[3].retencion>0);
assert.deepEqual(rr[0].orden,rr[1].orden);assert.deepEqual(rr[2].orden,rr[3].orden);
assert.equal(rr[4].terminados,0);assert.equal(rr[4].activos,8);assert.equal(rr[4].orden.length,0);
console.log('✓ Reservas curvas: 5 escenarios territoriales, exclusión mutua y bloqueo');

const corridaFisica=spawnSync(process.execPath,[cliReservas,'--fisica'],{encoding:'utf8',timeout:120000,maxBuffer:1024*1024});
assert.equal(corridaFisica.status,0,corridaFisica.error?.message||corridaFisica.stderr||'Falló ensayo físico');
const rf=JSON.parse(corridaFisica.stdout).rows;
assert.equal(rf.length,5);
for(const r of rf){
  assert.equal(r.excesos,0);assert.equal(r.conflictos,0);assert.equal(r.intrusos,0);
  assert.ok(r.maxOcup<=1&&r.maxA<=2.2+1e-8&&r.maxF<=4+1e-8);
  assert.ok(r.minGap>=6.4-1e-8);
}
for(let i=0;i<4;i++)assert.equal(rf[i].terminados,rf[i].n*2);
assert.equal(rf[4].activos,8);assert.equal(rf[4].terminados,0);
assert.deepEqual(rf[0].orden,rf[1].orden);assert.deepEqual(rf[2].orden,rf[3].orden);
assert.ok(rf[2].retencion>0&&rf[3].retencion>0);
const frenadaCorta=avanzarFrenado(0,.2,.005,.1);
assert.ok(Math.abs(frenadaCorta.d-.005)<1e-10);assert.equal(frenadaCorta.v,0);
assert.ok(frenadaCorta.exceso<1e-10);
assert.ok(avanzarFrenado(0,4,.1,.1).exceso>0,'No ocultar frenado inviable');
console.log('✓ Reservas curvas con frenado: 5 escenarios y parada parcial');

const barridoA={giroPorMetro:0,pose:s=>({x:s,z:0,rumbo:Math.PI/2})};
const barridoB={giroPorMetro:0,pose:s=>({x:0,z:s,rumbo:0})};
// Cruce con extremos separados: el barrido debe descubrir el centro.
assert.equal(barridoReserva(barridoA,-6,6,barridoB,-6,6),1);
assert.equal(barridoReserva(barridoA,10,11,barridoB,-6,6),0);
assert.equal(barridoReserva(barridoA,0,0,barridoB,0,0),1);
assert.throws(()=>barridoReserva(barridoA,2,1,barridoB,0,1),RangeError);
// Intervalo sin solape en el punto medio pero con posibilidad al extremo.
const barridoC={giroPorMetro:0,pose:s=>({x:s,z:0,rumbo:0})};
assert.equal(barridoReserva(barridoC,0,0,barridoC,2,4),1);
const corridaBarrido=spawnSync(process.execPath,[cliReservas,'--barrido'],{encoding:'utf8',timeout:120000,maxBuffer:1024*1024});
assert.equal(corridaBarrido.status,0,corridaBarrido.error?.message||corridaBarrido.stderr||'Falló barrido');
const rb=JSON.parse(corridaBarrido.stdout).rows;
assert.equal(rb.length,5);
for(let i=0;i<rb.length;i++){
  const r=rb[i];assert.ok(r.barridos>0);assert.equal(r.positivos,0);assert.equal(r.inciertos,0);
  assert.equal(r.terminados,rf[i].terminados);assert.deepEqual(r.orden,rf[i].orden);
  assert.equal(r.excesos,0);assert.equal(r.intrusos,0);
}
console.log('✓ Barrido conservador: 5 escenarios y cruce entre extremos');

const pPerfil={largo:4.4,ancho:1.9,batalla:2.6};
const triPerfil=triangulosCinta([[0,0],[40,0]],7);
assert.equal(huellaPerfil({x:20,z:0,rumbo:Math.PI/2},triPerfil,pPerfil),false);
assert.equal(huellaPerfil({x:20,z:0,rumbo:Math.PI/2},triPerfil,{largo:4.4,ancho:8,batalla:2.6}),true);
assert.throws(()=>huellaPerfil({x:20,z:0,rumbo:0},triPerfil,{...pPerfil,batalla:5}),RangeError);
assert.equal(clasificarPerfil([{fuera:0,retroceso:0,max:20}]),'candidato_pendiente');
assert.equal(clasificarPerfil([{fuera:0,retroceso:0,max:20},{fuera:1,retroceso:0,max:20}]),'rechazado_en_ensayo');
assert.equal(clasificarPerfil([{fuera:0,retroceso:0,max:36}]),'rechazado_en_ensayo');
assert.throws(()=>seguirUnion(conector,.1,0),RangeError);
const cliPerfiles=fileURLToPath(new URL('../../herramientas/ensayar-perfiles-curvas.mjs',import.meta.url));
const corridaPerfiles=spawnSync(process.execPath,[cliPerfiles],{encoding:'utf8',timeout:120000,maxBuffer:1024*1024});
assert.equal(corridaPerfiles.status,0,corridaPerfiles.error?.message||corridaPerfiles.stderr||'Falló cribado dimensional');
const rp=JSON.parse(corridaPerfiles.stdout);
assert.equal(rp.perfiles.length,5);assert.equal(rp.ajustes.length,11);assert.equal(rp.refinado.length,4);
for(const p of rp.perfiles){
  assert.equal(p.rows.length,2);
  assert.equal(p.estado,clasificarPerfil(p.rows.flatMap(r=>[r.coarse,r.fine])));
  for(const r of p.rows)assert.ok(r.fine.poses>r.coarse.poses);
}
console.log('✓ Perfiles curvas: cribado dimensional, refinamiento y veto ante incidencias');

const parcheSint=discoHipotetico([0,0],4.1);
assert.equal(parcheSint.length,14);
assert.throws(()=>discoHipotetico([0,0],0),RangeError);
const perfilSint={largo:2,ancho:1,batalla:1};
const qSint={x:0,z:0,rumbo:0,s:0};
const faltaSuperficie=medirSuperficieLocal([qSint],[],parcheSint,perfilSint,.2,0);
assert.equal(faltaSuperficie.original,1);assert.equal(faltaSuperficie.parche,0);assert.equal(faltaSuperficie.soloParche,1);
const sinParche=medirSuperficieLocal([qSint],[],[],perfilSint,.2,0);
assert.equal(sinParche.parche,1);assert.equal(sinParche.soloParche,0);
assert.throws(()=>medirSuperficieLocal([qSint],[],[],perfilSint,-1,0),RangeError);
const cliSuperficie=fileURLToPath(new URL('../../herramientas/diagnosticar-superficie-nodo.mjs',import.meta.url));
const corridaSuperficie=spawnSync(process.execPath,[cliSuperficie],{encoding:'utf8',timeout:120000,maxBuffer:1024*1024});
assert.equal(corridaSuperficie.status,0,corridaSuperficie.error?.message||corridaSuperficie.stderr||'Falló diagnóstico de superficie');
const superficieNodo=JSON.parse(corridaSuperficie.stdout);
assert.equal(superficieNodo.out.length,18);
assert.ok(superficieNodo.vecinos.length>=2);
assert.ok(superficieNodo.out.some(r=>r.original>0));
for(const r of superficieNodo.out){
  assert.ok(r.n>0&&r.original<=r.n);
  assert.equal(r.original,r.parche+r.soloParche);
}
console.log('✓ Superficie nodo: contrafactual, 18 escenarios y recuentos');
