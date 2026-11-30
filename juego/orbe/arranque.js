import { iniciar } from './orbe.js';
  const datos = new URLSearchParams(location.search).get('datos') || '../../datos/orbe/';
  iniciar({ datos: new URL(datos, location.href) }).catch(e => {
    document.getElementById('carga').hidden = false; document.getElementById('cargaTexto').textContent = 'No se pudo cargar Orbe: ' + e.message;
    const b = document.getElementById('reintentar'); b.hidden = false; b.onclick = () => location.reload(); console.error(e);
  });
