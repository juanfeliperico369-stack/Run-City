# Avance B-R1 · Eón

Sobre candidato `bef78baeb92c14c7572a48f55c75d7c0e23b5619`: la cámara principal usa el marco territorial exportado para las conversiones que antes hacía directamente. La prueba de equivalencia usa las implementaciones reales del motor y conserva la ruta anterior como comparación. No se reemplazó el mundo ni se modificó `motor/`.

Para continuar B-R1 hay que acordar una única residencia de sectores y demostrar carga, descarga y recarga; cobertura completa sin recortes invisibles; correspondencia entre geometría y colisión; alturas en puentes, agua y ciclovía; y conservación de guardado y controles. La prueba de cámara no demuestra eso ni valida aspecto, presupuesto o dispositivo Android. Firma: Eón.

Ensayo local Chromium en Windows: `juego/pruebas/navegador.mjs` abrió y capturó la portada, pero agotó 30 s al intentar tocar `#p-ajustes`; no se completó ni se estableció la causa. La suite `pruebas/todo.mjs` llegó a `inventario-ciudad.mjs` y falló por un byte (118153 frente a 118152) con archivos extraídos con CRLF; ejecutar en CI Linux para contrastar. No se considera evidencia de aprobación del navegador.
