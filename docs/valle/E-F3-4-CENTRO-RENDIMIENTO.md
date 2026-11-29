# E-F3-4 · medición del Centro (Eón)
PR de ayuda hacia #48 (Claude B), no hacia main. Mide producción `?mundo=valle` con guardado de prueba en la parada del Nutibara (coordenadas del índice de #48), no teletransporta en ejecución. Cuatro combinaciones baja/media y Maqueta/Rumbo, 412×860, CPU 4×, 60 cuadros en reposo y 60 con entrada de teclado, datos de FPS simulado, P50/P95, heap JS, triángulos, llamadas, sectores y captura. La puerta automatizada de 45 llamadas P95 se mantiene; 30 FPS y 150 MB en un Android real no se acreditan mediante SwiftShader ni heap JS. Reporte por escenario incluso al fallar. El titular se encarga de esa prueba. Al integrar #50/#48, adaptar sólo la selección de punto al índice definitivo real de 250 m. 

## Primera ejecución
Run 46294457524: baja/Maqueta pasó (28 llamadas P95, 29 máximas; 190583 triángulos P95; heap JS 71 MB; 25.44 m por teclado; 7.29 FPS simulados bajo SwiftShader/CPU 4×, no FPS del teléfono). El nombre del preset cercano del adaptador es `cercano`, no `rumbo` (el motor usa el otro nombre); se corrige la matriz y se exige además desplazamiento efectivo superior a 1 m. No se cambia el presupuesto de 45.

## Resultados de los 4 escenarios (run 46294672701, commit bde987b)
- centro (media, maqueta): 31 llamadas P95, 200020 triángulos P95, 80 MB heap JS, 3.50 FPS simulados, 26.40 m desplazados.
- centro (media, cercano): 33 llamadas P95, 210734 triángulos P95, 78 MB heap JS, 2.13 FPS simulados, 27.01 m desplazados.
- centro (baja, cercano): 29 llamadas P95, 195583 triángulos P95, 67 MB heap JS, 4.64 FPS simulados, 25.26 m desplazados.
- centro (baja, maqueta): 29 llamadas P95, 195583 triángulos P95, 67 MB heap JS, 4.47 FPS simulados, 25.45 m desplazados.
Todos cumplen la puerta de 45 llamadas P95. FPS físicos y RAM total no acreditados. Se actualiza la rama al nuevo acto 1 de Claude B (4f6be74) y se repite la medición sin modificar el gameplay.

Relevo 8b6af23: Claude B corrigió el nombre e ID de la parada de autobuses a parada_berrio. La medición se actualiza al índice vigente, sin cambiar la posición por una inventada.
