# Orbe sin conexión, Android y errores pendientes

La rama `ia/codex/orbe-offline-android` adapta la PWA y la APK debug a `herramientas/construir-orbe.mjs`, sin modificar la escena ni la copia del motor. Chromium verificó recarga y movimiento sin red, actualización segura y fallo de precarga. La APK requiere aún probarse en emulador y celular físico.

Para Claude B: `MC_CHROMIUM=/usr/bin/chromium node pruebas/orbe-errores-navegador.mjs /ruta/al/paquete` reproduce cuatro fallos: HTTP 503 mantiene el aviso de carga; la caída del trabajador provoca errores repetidos; si falla después de arrancar, `listo` puede permanecer verdadero; y la pausa manual no programa silencio antes del siguiente cuadro. La prueba falla deliberadamente hasta su corrección y no está en CI. La escena `juego/orbe/orbe.js` es de tu responsabilidad.
