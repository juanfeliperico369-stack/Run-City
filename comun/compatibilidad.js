/* Arranque clásico ES5: un WebView antiguo no debe quedar eternamente en Cargando.
   No transpila Three ni promete que un WebView sin WebGL2 pueda jugar. */
(function () {
  'use strict';
  var cargador = document.currentScript, entrada = cargador.getAttribute('data-entrada');
  var estado = { listo: false, motivo: '', codigo: '', webgl2: false, modulos: false, sintaxis: false };
  function fallo(motivo, codigo) {
    estado.motivo = motivo; estado.codigo = codigo || 'arranque'; estado.listo = false;
    var aviso = document.getElementById('carga-texto') || document.getElementById('cargaTexto');
    var carga = document.getElementById('carga');
    if (carga) carga.hidden = false;
    var reintentar=document.getElementById('carga-reintentar')||document.getElementById('reintentar');if(reintentar){reintentar.hidden=false;reintentar.onclick=function(){location.reload();};}
    if (aviso) aviso.textContent = 'Run City necesita un navegador actualizado con WebGL 2. ' + motivo + ' Actualiza Android System WebView o Chrome y vuelve a abrir el juego.';
  }
  window.RUN_CITY_COMPAT = estado;
  try {
    estado.modulos = 'noModule' in document.createElement('script') && !!window.Promise && !!window.Map && !!window.fetch && !!window.URLSearchParams;
    if (!estado.modulos) return fallo('Este navegador no admite los módulos modernos de JavaScript.', 'modulos');
    // El código del motor utiliza encadenamiento opcional, nullish y campos modernos.
    try { estado.sintaxis = !!new Function('var a={x:1}; return (a?.x ?? 0)===1;')(); } catch (e) {
      if (e && e.name === 'SyntaxError') return fallo('JavaScript del navegador es demasiado antiguo.', 'sintaxis');
      throw e;
    }
    if (!estado.sintaxis) return fallo('JavaScript del navegador es demasiado antiguo.', 'sintaxis');
    var canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2');
    estado.webgl2 = !!gl;
    if (!gl) return fallo('WebGL 2 no está disponible.', 'webgl2');
    var ext = gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext();
    var script = document.createElement('script');
    script.type = 'module'; script.src = entrada;
    script.onerror = function () { fallo('No se pudo iniciar el módulo del juego.'); };
    estado.listo = true; document.body.appendChild(script);
  } catch(e) { fallo('El entorno no cumple los requisitos de ejecución.'); }
}());
