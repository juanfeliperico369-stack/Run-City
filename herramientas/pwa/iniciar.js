(() => {
  const base = new URL('.', document.currentScript.src);
  const estado = window.RUN_CITY_PWA = { estado: 'no-disponible' };
  function fallo() {
    if (navigator.serviceWorker?.controller) { estado.estado = 'lista'; return; }
    estado.estado = 'error';
    if (document.documentElement.dataset.entradaOrbe === 'si') return;
    const aviso = document.createElement('div');
    aviso.setAttribute('role', 'status');
    aviso.textContent = 'No se pudo preparar Orbe para jugar sin conexión. Revisa la conexión y vuelve a abrirlo.';
    Object.assign(aviso.style, {position:'fixed', top:'0', left:'0', right:'0', padding:'8px', background:'#633', color:'#fff', zIndex:'20'});
    document.body.append(aviso);
  }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    estado.estado = 'preparando';
    navigator.serviceWorker.register(new URL('sw.js', base), { scope: base.pathname }).then(registro => {
      if (registro.active) estado.estado = 'lista';
      const trabajador = registro.installing;
      if (trabajador) {
        const cambio = () => {
          if (trabajador.state === 'activated') estado.estado = 'lista';
          if (trabajador.state === 'redundant' && !registro.active) fallo();
        };
        trabajador.addEventListener('statechange', cambio);
        cambio();
      }
    }).catch(fallo);
  } else {
    fallo();
  }
  if (document.documentElement.dataset.entradaOrbe === 'si') {
    location.replace(new URL('motor-v6/orbe.html', base));
  }
})();
