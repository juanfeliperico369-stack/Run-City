// Smoke de APK debug en un emulador Android explícito. Requiere adb y Node 22 (WebSocket nativo).
// Uso: node pruebas/orbe-android.mjs emulator-5554 ruta/app-debug.apk [directorio-artefactos]
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [serial, apk, destino, ...extra] = process.argv.slice(2);
if (!/^emulator-\d+$/.test(serial || '') || !apk || extra.length || !existsSync(apk)) {
  console.error('Uso: node pruebas/orbe-android.mjs emulator-PUERTO ruta/app-debug.apk [directorio-artefactos]');
  process.exit(2);
}
const directorio = destino ? resolve(destino) : mkdtempSync(join(tmpdir(), 'orbe-android-'));
mkdirSync(directorio, { recursive: true });
const adbBin = process.env.ADB || 'adb';
function adb(args, { binario = false, timeout = 30000 } = {}) {
  const r = spawnSync(adbBin, ['-s', serial, ...args], { encoding: binario ? null : 'utf8', timeout, maxBuffer: 32 * 1024 * 1024 });
  if (r.error || r.status !== 0) throw new Error(`adb ${args[0]} falló: ${r.error?.message || String(r.stderr).trim() || r.status}`);
  return binario ? r.stdout : r.stdout.trim();
}
const shell = (...args) => adb(['shell', ...args]);
const pausa = ms => new Promise(r => setTimeout(r, ms));
// Los bordes seguros que da el sistema (env(safe-area-inset-*), medidos con un div de prueba) y los botones visibles del
// HUD que se salen de ellos
const BORDES = `(() => {
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  document.body.appendChild(d);
  const c = getComputedStyle(d);
  const seguro = { arriba: parseFloat(c.paddingTop) || 0, derecha: parseFloat(c.paddingRight) || 0, abajo: parseFloat(c.paddingBottom) || 0, izquierda: parseFloat(c.paddingLeft) || 0 };
  d.remove();
  const W = innerWidth, H = innerHeight;
  const vistos = [...document.querySelectorAll('#hud button')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]'); });
  const fuera = vistos.map(e => { const r = e.getBoundingClientRect(); return { id: e.id || e.getAttribute('aria-label') || e.className, arriba: Math.round(r.top), abajo: Math.round(r.bottom), izq: Math.round(r.left), der: Math.round(r.right) }; })
    .filter(r => r.arriba < seguro.arriba - 1 || r.abajo > H - seguro.abajo + 1 || r.izq < seguro.izquierda - 1 || r.der > W - seguro.derecha + 1);
  return { seguro, W, H, botones: vistos.length, fuera };
})()`;
// Antes de Android 11 el servicio de conectividad no ofrece «airplane-mode» por shell.
async function cambiarAvion(activar, api) {
  const estado = () => shell('settings', 'get', 'global', 'airplane_mode_on');
  if (estado() === (activar ? '1' : '0')) return;
  if (api >= 30) {
    shell('cmd', 'connectivity', 'airplane-mode', activar ? 'enable' : 'disable');
  } else {
    // Sólo emulador confirmado, nunca dispositivo físico. En imágenes antiguas
    // el broadcast protegido requiere adbd root; no depender del idioma de Ajustes.
    if(shell('id','-u')!=='0'){
      adb(['root']);adb(['wait-for-device'],{timeout:60000});
      assert.equal(shell('id','-u'),'0','La imagen API antigua debe permitir adb root');
    }
    shell('settings','put','global','airplane_mode_on',activar?'1':'0');
    // (5-dic) `am broadcast` espera a que cada receptor procese el aviso, y en la imagen 24, con la radio y el Wi-Fi volviendo,
    // pasó de los 30 s del adb y la prueba falló al devolver el modo avión, con el juego ya probado. Se le dan 2 minutos y se
    // anota si tarda: un aviso que no llega en ese tiempo sí es un fallo
    const t0 = Date.now();
    adb(['shell','am','broadcast','-a','android.intent.action.AIRPLANE_MODE','--ez','state',activar?'true':'false'], { timeout: 120000 });
    if (Date.now() - t0 > 10000) console.log(`API ${api}: el aviso del modo avión tardó ${Math.round((Date.now() - t0) / 1000)} s`);
  }
  const limite = Date.now() + 10000;
  while (estado() !== (activar ? '1' : '0')) {
    if (Date.now() >= limite) throw new Error('Android no confirmó el cambio de modo avión');
    await pausa(200);
  }
}
// CDP de página: Android WebView no soporta Browser.setDownloadBehavior ni
// gestión de contextos de Chromium de escritorio. Usar sólo el target de página.
async function conectar(url){
 const ws=new WebSocket(url),pend=new Map();let id=0;
 await new Promise((ok,no)=>{const timer=setTimeout(()=>{ws.close();no(Error('Timeout WebSocket CDP'));},15000);ws.addEventListener('open',()=>{clearTimeout(timer);ok();},{once:true});ws.addEventListener('error',()=>{clearTimeout(timer);no(Error('WebSocket CDP no conecta'));},{once:true});});
 const errores=[];
 ws.addEventListener('message',ev=>{let m;try{m=JSON.parse(ev.data);}catch{return;}
   if(m.method==='Runtime.exceptionThrown')errores.push(m.params?.exceptionDetails?.text||'Excepción WebView');
   if(m.method==='Log.entryAdded'&&m.params?.entry?.level==='error')errores.push(m.params.entry.text);
   if(m.id&&pend.has(m.id)){const p=pend.get(m.id);pend.delete(m.id);clearTimeout(p.timer);m.error?p.no(Error(m.error.message)):p.ok(m.result);}
 });
 ws.addEventListener('close',()=>{for(const p of pend.values()){clearTimeout(p.timer);p.no(Error('CDP cerrado'));}pend.clear();});
 // (25-dic) El emulador dibuja sin tarjeta gráfica: al estrenar programas de sombreado, un cuadro puede pasar de 15 s (medido en la
 // API 36) y el toque se confirma al terminarlo. El plazo es del protocolo; las esperas por estado del juego no cambian.
 function send(method,params={}){return new Promise((ok,no)=>{if(ws.readyState!==WebSocket.OPEN)return no(Error('CDP no abierto'));const n=++id,timer=setTimeout(()=>{pend.delete(n);no(Error('CDP timeout '+method));},method==='Runtime.enable'?15000:45000);pend.set(n,{ok,no,timer});ws.send(JSON.stringify({id:n,method,params}));});}
 async function evaluar(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value;}
 async function esperar(expr,ms=45000){const hasta=Date.now()+ms;while(Date.now()<hasta){if(await evaluar(expr))return;await pausa(250);}throw Error('WebView no alcanzó estado: '+expr);}
 async function tocar(sel){
   const p=await evaluar('(()=>{var e=document.querySelector('+JSON.stringify(sel)+');if(!e)return null;var r=e.getBoundingClientRect();return r.width&&r.height?{x:r.x+r.width/2,y:r.y+r.height/2}:null;})()');
   assert.ok(p,'Control visible ausente: '+sel);
   await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});
   await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 return {send,evaluar,esperar,tocar,errores,cerrar:()=>ws.close()};
}
let cliente, puerto, red, fallo;
try {
  assert.equal(adb(['get-state']), 'device', 'El emulador no está conectado');
  assert.ok(['ro.boot.qemu', 'ro.kernel.qemu'].some(p => shell('getprop', p) === '1'), 'El destino no es un emulador Android');
  const leer = clave => shell('settings', 'get', 'global', clave);
  const api = Number(shell('getprop', 'ro.build.version.sdk'));
  const wifi = leer('wifi_on'), avion = leer('airplane_mode_on');
  assert.match(wifi, /^[0-3]$/, 'Ajuste wifi_on desconocido');
  assert.match(avion, /^[01]$/, 'Ajuste airplane_mode_on desconocido');
  red = { wifi, avion, api };
  shell('input', 'keyevent', 'KEYCODE_WAKEUP');
  shell('input', 'keyevent', '82');
  // (5-dic) Primero se deja asentar la red del arranque. El emulador recién encendido conecta su Wi-Fi unos segundos
  // después de terminar de arrancar. Si el modo avión llegaba antes, ese Wi-Fi se conectaba igual después (en el
  // emulador 35 apareció 6 s después de activarlo) y la prueba fallaba al final, con el juego ya probado. Se espera
  // por estado a que Android informe su red predeterminada; si la imagen no tiene red, se sigue al minuto.
  const conRed = () => /active default network:\s*\d+/i.test(shell('dumpsys', 'connectivity'));
  const limiteArranque = Date.now() + 60000;
  while (avion === '0' && Date.now() < limiteArranque && !conRed()) await pausa(500);
  await cambiarAvion(true, api);
  shell('svc', 'wifi', 'disable');
  const limiteRed = Date.now() + 15000;
  while (!/active default network:\s*(none|null)/i.test(shell('dumpsys', 'connectivity'))) {
    if (Date.now() > limiteRed) throw new Error('Android todavía informa una red predeterminada');
    await pausa(250);
  }
  adb(['install', '-r', resolve(apk)], { timeout: 120000 });
  shell('am', 'force-stop', 'com.runcity.orbe');
  shell('am', 'start', '-W', '-n', 'com.runcity.orbe/.MainActivity');
  const limite = Date.now() + 45000;
  let pid;
  while (Date.now() < limite) {
    const p = spawnSync(adbBin, ['-s', serial, 'shell', 'pidof', 'com.runcity.orbe'], { encoding: 'utf8', timeout: 5000 });
    pid = p.status === 0 ? p.stdout.trim().split(/\s+/)[0] : '';
    if (/^\d+$/.test(pid) && shell('cat', '/proc/net/unix').includes(`@webview_devtools_remote_${pid}`)) break;
    pid = undefined;
    await pausa(500);
  }
  if (!pid) throw new Error('WebView DevTools no disponible para la aplicación debug');
  puerto = adb(['forward', 'tcp:0', `localabstract:webview_devtools_remote_${pid}`]);
  if (!/^\d+$/.test(puerto)) throw new Error('Puerto adb forward inválido');
  const base='http://127.0.0.1:'+puerto;
  const limitePagina=Date.now()+60000;
  let targets=[], diagnostico=[];
  while(Date.now()<limitePagina&&!cliente){
    try{
      targets=await (await fetch(base+'/json/list',{signal:AbortSignal.timeout(5000)})).json();
      for(const t of targets.filter(t=>t.type==='page'&&t.webSocketDebuggerUrl)){
        const url=new URL(t.webSocketDebuggerUrl);url.hostname='127.0.0.1';url.port=puerto;
        const c=await conectar(url.href);
        try {
          await c.send('Runtime.enable');
          const e=await c.evaluar(`JSON.stringify({href:location.href,ready:document.readyState,ua:navigator.userAgent,webgl2:!!document.createElement('canvas').getContext('webgl2'),texto:document.body&&document.body.innerText?document.body.innerText.slice(0,400):'',compat:window.RUN_CITY_COMPAT||null,principal:!!window.RUN_CITY,motor:!!window.RUN_CITY_MOTOR})`);
          diagnostico.push({e,errores:[...c.errores]});if(diagnostico.length>8)diagnostico.shift();
          if(await c.evaluar('Boolean(window.RUN_CITY_MOTOR || window.RUN_CITY)')){cliente=c;break;}
          if(await c.evaluar('Boolean(window.RUN_CITY_COMPAT && window.RUN_CITY_COMPAT.motivo)')){cliente=c;break;}
        } finally {if(cliente!==c)c.cerrar();}
      }
    }catch(e){console.log('Esperando target WebView: '+e.message);}
    if(!cliente)await pausa(500);
  }
  const webview=shell('dumpsys','webviewupdate').match(/Current WebView package[^\n]+/i)?.[0]||'proveedor desconocido';
  console.log('WebView: '+webview);
  writeFileSync(join(directorio,'arranque-webview.json'),JSON.stringify({webview,diagnostico},null,2));
  if(!cliente)throw Error('WebView sin juego: '+JSON.stringify(targets.map(t=>({type:t.type,url:t.url?.slice(0,240)})))+' ('+webview+')');
  await cliente.send('Runtime.enable');
  const compat=await cliente.evaluar('window.RUN_CITY_COMPAT || null');
  if(compat&&compat.motivo){
    const texto=await cliente.evaluar("(document.getElementById('carga-texto')||document.getElementById('cargaTexto')).textContent");
    assert.match(texto,/WebGL 2/);assert.match(texto,/Actualiza Android System WebView/);
    writeFileSync(join(directorio,'compatibilidad.json'),JSON.stringify({api,webview,compat,texto,jugable:false},null,2));
    // Sólo la imagen API24 tiene una prueba alternativa explícita; un fallo de módulo o arranque nunca cuenta.
    const permitido=api===24&&process.env.RC_API24_COMPAT==='1'&&['modulos','sintaxis','webgl2'].includes(compat.codigo);
    if(!permitido)throw Error('WebView incompatible; no certifica juego: '+compat.motivo);
    assert.equal(leer('airplane_mode_on'),'1');assert.match(shell('dumpsys','connectivity'),/active default network:\s*(none|null)/i);
    const visible=await cliente.evaluar("!document.getElementById('carga').hidden && !!(document.getElementById('carga-reintentar')||document.getElementById('reintentar')) && !(document.getElementById('carga-reintentar')||document.getElementById('reintentar')).hidden");assert.equal(visible,true);
    console.log('COMPATIBILIDAD API24: aviso offline aprobado; JUEGO NO CERTIFICADO ('+compat.codigo+')');
    if(process.env.GITHUB_ACTIONS)console.log('::notice::API24: aviso de actualización verificado; juego no certificado.');
  } else {
  // Probar la escena principal que abre la APK, no saltar a una demo para pasar.
  const principal=await cliente.evaluar('Boolean(window.RUN_CITY)');
  const expr=principal?'window.RUN_CITY.estado()':'window.RUN_CITY_MOTOR.estado()';
  if(principal){
    await cliente.esperar('window.RUN_CITY && window.RUN_CITY.listo');
    if(await cliente.evaluar(expr+'.portada'))await cliente.tocar('#p-jugar');
    await cliente.esperar('!'+expr+'.pausa');
  }else await cliente.esperar('window.RUN_CITY_MOTOR && '+expr+'.listo');
  const inicial=await cliente.evaluar(expr);
  await cliente.tocar(principal?'#b-pausa':'#pausa');
  await cliente.esperar(expr+'.pausa === true',15000);
  const pausado=await cliente.evaluar(expr);
  await pausa(500);
  const quieto=await cliente.evaluar(expr);
  assert.equal(quieto.pasos,pausado.pasos,'La simulación avanzó durante la pausa');
  await cliente.tocar(principal?'#z-seguir':'#pausa');
  await cliente.esperar(expr+'.pausa === false',15000);
  await cliente.esperar(expr+'.pasos > '+quieto.pasos,15000);
  const fin=await cliente.evaluar(expr);
  assert.deepEqual(cliente.errores,[],'Errores de JavaScript WebView');
  if(principal)assert.equal(fin.fallos,0,'Fallos del bucle principal');
  else assert.deepEqual(fin.carga.errores,[]);
  assert.equal(leer('airplane_mode_on'),'1');
  assert.match(shell('dumpsys','connectivity'),/active default network:\s*(none|null)/i);
  // (6-dic) Con la API 36 el juego va de borde a borde (Android 16 ya no deja salirse). Ningún botón del HUD puede quedar
  // debajo de la barra de estado ni de la de navegación: cada uno cabe entero dentro de env(safe-area-inset-*).
  let bordes=null;
  if(principal){
    bordes=await cliente.evaluar(BORDES);
    console.log('Bordes seguros: '+JSON.stringify(bordes.seguro)+' en '+bordes.W+'×'+bordes.H+', '+bordes.botones+' botones');
    assert.ok(bordes.botones>0,'No hay botones visibles en el HUD');
    assert.deepEqual(bordes.fuera,[],'Botones debajo de las barras del sistema');
  }
  writeFileSync(join(directorio,'resultado.json'),JSON.stringify({api,webview,principal,redSinConexion:true,inicial,pausado,quieto,fin,bordes},null,2));
  console.log('OK: APK en modo avión, sin red predeterminada, WebView listo, pausa y reanudación, botones dentro de los bordes seguros');
  }
} catch (e) {
  fallo = e;
} finally {
  // Guardar diagnóstico incluso si falló el arranque o la conexión DevTools.
  for (const [archivo, args, binario] of [
    ['pantalla.png', ['exec-out', 'screencap', '-p'], true],
    ['logcat.txt', ['logcat', '-d', '-v', 'threadtime'], false],
  ]) {
    try { writeFileSync(join(directorio, archivo), adb(args, { binario })); }
    catch (e) { console.error(`No se pudo guardar ${archivo}: ${e.message}`); fallo ||= e; }
  }
  try { if (cliente) cliente.cerrar(); } catch (e) { fallo ||= e; }
  try { if (puerto) adb(['forward', '--remove', `tcp:${puerto}`]); } catch (e) { fallo ||= e; }
  if (red) {
    try {
      await cambiarAvion(red.avion === '1', red.api);
      if (red.wifi === '1' || red.wifi === '2') shell('svc', 'wifi', 'enable');
    } catch (e) { fallo ||= e; }
  }
  console.log(`Artefactos: ${directorio}`);
}
if (fallo) {
  console.error(fallo.stack || fallo);
  if (process.env.GITHUB_ACTIONS) {
    const texto = String(fallo.message || fallo).replaceAll('%', '%25').replaceAll('\n', '%0A').replaceAll('\r', '%0D');
    console.error(`::error file=pruebas/orbe-android.mjs::${texto}`);
  }
  process.exitCode = 1;
}
