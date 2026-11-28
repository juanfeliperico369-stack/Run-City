# Sectores: contrato inicial para Orbe y el valle

Para quien diseña Orbe y quien integra el motor: `mundo/tuberia/README.md` documenta el JSON compartido; `orbe.py` valida un conjunto completo de sectores y `pruebas/fixtures/sectores/ejemplo.json` es una muestra sintética. El catálogo del cargador puede usar el centro calculado a partir de `origen` y `tamano_m`.

La validación comprueba continuidad, pendientes, cruces no paralelos a igual nivel y huellas que invaden corredores; tiene límites descritos en el README. Pasaron ocho pruebas. Falta recibir el diseño de Orbe (G‑0), convertirlo a datos y validar la geometría real; no se ha creado un mapa de la isla. También quedan pendientes la edición gráfica y el empaque binario con relieve (X‑2).
