import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const raiz=resolve(process.argv[2]||'build-orbe'),mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.rcs':'application/octet-stream'};
const server=createServer(async(req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;if(p==='/favicon.ico'){res.writeHead(204);res.end();return;}const f=resolve(raiz,'.'+(p==='/'?'/index.html':p));if(!f.startsWith(raiz+sep)){res.writeHead(403);res.end();return;}res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.end(await readFile(f));}catch(e){res.writeHead(404);res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
  const page=await browser.newPage({viewport:{width:412,height:860},isMobile:true,hasTouch:true});
  const errores=[],externos=[];page.on('pageerror',e=>errores.push(String(e)));page.on('console',m=>{if(m.type()==='error')errores.push(m.text());});page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:')&&!r.url().startsWith('data:'))externos.push(r.url());});
  const estado=()=>page.evaluate(()=>window.RUN_CITY_MOTOR.estado());
  try{
    await page.goto('http://127.0.0.1:'+server.address().port);
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR?.estado().listo,undefined,{timeout:30000});
    const ini=await estado();assert.equal(ini.x,1350);assert.equal(ini.z,1110);assert.ok(ini.drawCalls>1);assert.ok(ini.carga.lotes>0);assert.ok(ini.cajasCam>0);assert.ok(ini.camZoom>.5);
    await page.keyboard.down('KeyW');
    await page.waitForFunction(x=>window.RUN_CITY_MOTOR.estado().x>x+3,ini.x,{timeout:20000});
    await page.keyboard.up('KeyW');
    await page.locator('#pausa').click();
    const pausa=await estado();assert.equal(pausa.pausa,true);
    await page.keyboard.down('KeyW');
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await page.keyboard.up('KeyW');
    const congelado=await estado();assert.equal(congelado.x,pausa.x);assert.equal(congelado.z,pausa.z);assert.equal(congelado.pasos,pausa.pasos);
    await page.locator('#pausa').click();
    await page.locator('#modo').tap();
    const pie=await estado();assert.equal(pie.modo,'A pie');
    await page.screenshot({path:resolve(raiz,'captura-orbe-inicio.png')});
    const cdp=await page.context().newCDPSession(page),palanca=await page.locator('#joystick').boundingBox();
    assert.ok(palanca && palanca.width>=48 && palanca.height>=48);
    const jx=palanca.x+palanca.width/2,jy=palanca.y+palanca.height/2;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:jx,y:jy,id:1}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:jx,y:jy-40,id:1}]});
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR.estado().joy.y<-.5,undefined,{timeout:5000});
    await page.waitForFunction(x=>window.RUN_CITY_MOTOR.estado().x>x+1,pie.x,{timeout:20000});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR.estado().joy.y===0,undefined,{timeout:5000});
    // El control alternativo sigue disponible y responde a un toque real.
    await page.locator('#ajustes').tap();await page.locator('#tipoControl').tap();await page.locator('#ajustes').tap();
    assert.equal(await page.locator('#joystick').isHidden(),true);
    const boton=await page.locator('#avanzar').boundingBox();assert.ok(boton);
    const x=boton.x+boton.width/2,y=boton.y+boton.height/2,antesFlecha=await estado();
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:2}]});
    await page.waitForFunction(x=>window.RUN_CITY_MOTOR.estado().x>x+1,antesFlecha.x,{timeout:20000});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    // Un dedo gira la cámara y dos dedos cambian el zoom mediante el canvas real.
    const camAntes=await estado();
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:160,y:420,id:3}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:220,y:420,id:3}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForFunction(yaw=>Math.abs(window.RUN_CITY_MOTOR.estado().camYaw-yaw)>.05,camAntes.camYaw,{timeout:5000});
    const zoomAntes=(await estado()).camZoom;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:160,y:420,id:4},{x:220,y:420,id:5}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:140,y:420,id:4},{x:240,y:420,id:5}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForFunction(z=>Math.abs(window.RUN_CITY_MOTOR.estado().camZoom-z)>.03,zoomAntes,{timeout:5000});
    await page.locator('#ajustes').tap();await page.locator('#tipoControl').tap();await page.locator('#ajustes').tap();
    await page.locator('#pausa').tap();
    const fin=await estado();assert.equal(fin.pausa,true);assert.ok(fin.x>ini.x+4);assert.equal(fin.carga.errores.length,0);assert.equal(fin.carga.omisiones.length,0);assert.ok(Object.values(fin.carga.carga.formatos).includes('RCS1'));
    for(const sel of ['#joystick','#freno','#modo','#pausa']){const b=await page.locator(sel).boundingBox();assert.ok(b.width>=48&&b.height>=48&&b.x>=0&&b.y>=0&&b.x+b.width<=412&&b.y+b.height<=860,sel);}
    assert.equal(await page.locator('#velo').isVisible(),true);
    await page.locator('#ajustes').tap();await page.locator('#tipoControl').tap();
    for(const sel of ['#avanzar','#izquierda','#derecha'])assert.ok(await page.locator(sel).isVisible());
    const arriba=await page.locator('#avanzar').boundingBox(),izq=await page.locator('#izquierda').boundingBox(),der=await page.locator('#derecha').boundingBox();
    assert.ok(arriba.y<izq.y&&arriba.y<der.y);assert.ok(izq.x<arriba.x&&arriba.x<der.x);
    await page.locator('#tipoControl').tap();await page.locator('#ajustes').tap();
    await page.screenshot({path:resolve(raiz,'captura-hud-vertical.png')});
    await page.setViewportSize({width:860,height:412});
    await page.waitForFunction(()=>innerWidth===860);
    const rotado=await estado();assert.equal(rotado.x,fin.x);assert.equal(rotado.z,fin.z);assert.equal(rotado.vehiculo,fin.vehiculo);
    for(const sel of ['#joystick','#freno','#modo','#pausa']){const b=await page.locator(sel).boundingBox();assert.ok(b.width>=48&&b.height>=48&&b.x>=0&&b.y>=0&&b.x+b.width<=860&&b.y+b.height<=412,sel);}
    await page.screenshot({path:resolve(raiz,'captura-hud-horizontal.png')});
    await page.setViewportSize({width:412,height:860});
    console.log('OK: palanca táctil, alternativa de flechas, velo de pausa y rotación sin reinicio');
    // Carrera en el mapa real: recargar para comenzar en el Km 0, sin mutar posiciones.
    await page.reload();
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR?.estado().listo,undefined,{timeout:30000});
    const antesCarrera=await estado();
    await page.locator('#carrera').tap();
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR.estado().carrera?.fase==='carrera',undefined,{timeout:10000});
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR.estado().carrera?.distancia>4,undefined,{timeout:20000});
    await page.locator('#pausa').tap();
    const carrera=await estado();assert.ok(carrera.carrera.distancia>4);assert.ok(Math.hypot(carrera.x-antesCarrera.x,carrera.z-antesCarrera.z)>3);
    await page.locator('#pausa').tap();
    await page.locator('#carrera').tap();
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR.estado().carrera===null,undefined,{timeout:10000});
    const libre=await estado();assert.ok(libre.distanciaUltima>4);assert.ok(Math.hypot(libre.x-carrera.x,libre.z-carrera.z)<4);
    await page.locator('#pausa').tap();
    assert.deepEqual(errores,[]);assert.deepEqual(externos,[]);
    console.log('OK: carrera sobre Orbe, transición, distancia y salida continua',JSON.stringify({antes:antesCarrera.x,carrera:carrera.carrera,fin:{x:libre.x,z:libre.z,distancia:libre.distanciaUltima}}));
    // Garaje real: selección por UI, no mutación del juego. Verificar 18 modos.
    await page.locator('#pausa').tap();
    const modos=['bike','foot','correr','quad','inline','skate','long','scooter','uni','trike','ebike','escooter','euc','moped','moto','auto','camion','jetpack'];
    await page.locator('#vehiculos').tap();assert.ok(await page.locator('#cerrarGaraje').isVisible());await page.locator('#cerrarGaraje').tap();assert.equal(await page.locator('#garaje').isVisible(),false);
    for(const id of modos){
      await page.locator('#vehiculos').tap();
      await page.locator('#garaje button[data-vehiculo="'+id+'"]').click();
      await page.waitForFunction(id=>window.RUN_CITY_MOTOR.estado().vehiculo===id,id,{timeout:5000});
    }
    await page.keyboard.down('KeyJ');
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR.estado().vuelo>.3,undefined,{timeout:5000});
    await page.keyboard.up('KeyJ');
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR.estado().vuelo===0,undefined,{timeout:10000});
    await page.locator('#vehiculos').tap();await page.locator('#garaje button[data-vehiculo="bike"]').click();
    await page.locator('#ajustes').tap();
    await page.locator('#sonido').click();
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR.estado().sonido,undefined,{timeout:5000});
    await page.locator('#sonido').click();
    const previo=await estado();
    await page.locator('#zoom').click();
    await page.waitForFunction(z=>Math.abs(window.RUN_CITY_MOTOR.estado().camZoom-z)>.03,previo.camZoom,{timeout:5000});
    await page.locator('#pausa').tap();
    const punto=await estado();await page.locator('#guardar').click();
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR.estado().guardado,undefined,{timeout:5000});
    await page.reload();await page.waitForFunction(()=>window.RUN_CITY_MOTOR?.estado().listo&&window.RUN_CITY_MOTOR.estado().guardado,undefined,{timeout:30000});
    const recuperado=await estado();assert.ok(Math.hypot(recuperado.x-punto.x,recuperado.z-punto.z)<1e-6);assert.equal(recuperado.vehiculo,'bike');assert.equal(recuperado.distanciaUltima,punto.distanciaUltima);
    assert.deepEqual(errores,[]);assert.deepEqual(externos,[]);
    console.log('OK: 17 vehículos + correr, jetpack, sonido, zoom y guardado restaurado',JSON.stringify({vehiculos:modos.length,guardado:{x:recuperado.x,z:recuperado.z,distancia:recuperado.distanciaUltima}}));
    await page.screenshot({path:resolve(raiz,'captura-orbe.png')});
    console.log('OK: Orbe G-0 jugable, teclado, toque real, pausa, RCS1 y cero solicitudes externas',JSON.stringify({ini,fin}));
    // Contexto independiente: punto guardado de ensayo en el acceso sur del puente G-0.
    // No se altera la física ni la posición durante la conducción.
    const puentePage=await browser.newPage({viewport:{width:412,height:860},isMobile:true,hasTouch:true});
    const erroresPuente=[];puentePage.on('pageerror',e=>erroresPuente.push(String(e)));
    await puentePage.addInitScript(()=>{if(!localStorage.getItem('run-city.orbe.v1'))localStorage.setItem('run-city.orbe.v1',JSON.stringify({version:1,mundo:'orbe-g0',x:1350,z:670,rumbo:0,vehiculo:'bike',distancia:0,cruces:0}));});
    await puentePage.goto('http://127.0.0.1:'+server.address().port);
    await puentePage.waitForFunction(()=>window.RUN_CITY_MOTOR?.estado().listo&&window.RUN_CITY_MOTOR.estado().guardado,undefined,{timeout:30000});
    const inicioPuente=await puentePage.evaluate(()=>window.RUN_CITY_MOTOR.estado());assert.equal(inicioPuente.z,670);assert.ok(inicioPuente.ambiente.puente);
    await puentePage.keyboard.down('KeyW');
    await puentePage.waitForFunction(()=>{const s=window.RUN_CITY_MOTOR.estado();return s.z>750&&s.nivel===1&&s.y>20&&s.y<23;},undefined,{timeout:90000});
    await puentePage.keyboard.up('KeyW');await puentePage.locator('#pausa').click();
    const mitad=await puentePage.evaluate(()=>window.RUN_CITY_MOTOR.estado());assert.ok(mitad.z>750&&mitad.nivel===1);assert.equal(mitad.carga.errores.length,0);assert.deepEqual(erroresPuente,[]);
    await puentePage.screenshot({path:resolve(raiz,'captura-puente.png')});
    console.log('OK: conducción libre sobre el Río Mundo, rasante y puente nivel 1',JSON.stringify({inicio:{z:inicioPuente.z,y:inicioPuente.y},mitad:{z:mitad.z,y:mitad.y,nivel:mitad.nivel,choques:mitad.choques}}));
    await puentePage.close();
  }catch(e){console.error('Diagnóstico Orbe',errores,externos,await page.locator('#aviso').textContent().catch(()=>null),await estado().catch(()=>null));throw e;}
}finally{try{if(browser)await browser.close();}finally{await new Promise(resolve=>server.close(resolve));}}
