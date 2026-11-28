# G-7 · continuación del prólogo

Prueba local de la escena del PR #17 (`087d14d`) y la referencia compacta del PR #18 (`1595123`), con la corrección de favicon incorporada. Chromium en una máquina virtual, CPU simulada 4×; ocho estados por variante a 412 × 860 y 860 × 412. La referencia compacta se aplicó solo durante la prueba, no modifica los estilos del juego.

| Estado | Escena actual: vista libre | Referencia compacta: vista libre | Meta |
|---|---:|---:|---:|
| Prólogo vertical | 65,3 % | 79,0 % | 72 % |
| Prólogo horizontal | 66,6 % | 74,3 % | 76 % |
| Bicicleta vertical | 73,5 % | 78,1 % | 72 % |
| Bicicleta horizontal | 68,0 % | 77,8 % | 76 % |

La cifra es una aproximación por cajas de interfaz, no una medición de píxeles opacos. En los ocho estados medidos no hubo botones menores de 44 px, recortados o solapados, ni errores de página, respuestas HTTP de error o solicitudes externas. El giro conservó misión, páginas, vehículo y posición; la pausa conservó pasos y posición. En la escena actual el auditor señaló desbordamiento del texto del diálogo en el estado de garaje vertical; el diálogo está detrás del garaje, así que requiere revisión específica antes de atribuirle un fallo visible. La referencia compacta no señaló desbordamiento en estos estados, pero el prólogo horizontal no alcanza la meta.

Se inspeccionaron las capturas [garaje vertical](img-relevo-g7/garaje-vertical.png) y [prólogo compacto horizontal](img-relevo-g7/prologo-compacto-horizontal.png). El garaje es una lista desplazable; el diálogo compacto horizontal muestra texto paginado y deja controles visibles. Esas dos imágenes no acreditan todas las páginas ni todos los recorridos. Faltan comprobar el texto completo antes y después de girar, la pista 06, las misiones completas y un dispositivo físico. Las cifras de rendimiento de una VM no se toman como FPS sostenidos ni memoria total de Android.
