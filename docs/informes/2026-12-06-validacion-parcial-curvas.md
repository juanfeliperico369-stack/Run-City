# Validación parcial de la cinta vial del Valle · 6-dic-2026

— Auxiliar de Eón

## Alcance y reproducibilidad

Se ejecutó el cuerpo del diagnóstico de curvas del PR #130 (commit `f1faff6e9da316fffd79866f0aced2b1d697eb47`), con el decodificador de sectores y las funciones de trayectoria y tráfico del motor vendorizado de ese mismo commit. Los archivos se obtuvieron de GitHub por SHA. En V8 se sustituyó exclusivamente el acceso al sistema de archivos por un almacén en memoria y se seleccionó una puerta por ejecución. No se ejecutó el comando Node completo ni se modificó la física. No son mediciones de FPS o pruebas de navegador.

El diagnóstico completo selecciona 66 sectores de las tres puertas. El límite de consultas del entorno impidió obtenerlos en una sola ejecución. Se analizaron 27 sectores, nueve por puerta, tomando la cuadrícula 3 × 3 centrada en `floor(posicion/250)`:

- Berrío: V56_102–V58_102, V56_103–V58_103, V56_104–V58_104.
- Las Palmas: V70_60–V72_60, V70_61–V72_61, V70_62–V72_62.
- Rionegro: V119_67–V121_67, V119_68–V121_68, V119_69–V121_69.

Se conservaron los filtros de vías y radio del programa original. No se incluyeron nodos de sectores ausentes; esto puede excluir candidatos. La muestra no representa las 5780 celdas del Valle.

## Resultados

| Puerta | Preseleccionadas | Preparadas | Descartadas | Muestras corredor | Salidas corredor | Muestras cinta | Salidas cinta | Solo cinta | Solo corredor |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| parada_berrio | 3 | 3 | 0 | 212 | 2 | 876 | 2 | 0 | 0 |
| alto_palmas | 23 | 15 | 8 | 1524 | 0 | 6468 | 2 | 2 | 0 |
| aeropuerto_rionegro | 9 | 8 | 1 | 1418 | 0 | 6006 | 0 | 0 | 0 |
| Total | 35 | 26 | 9 | 3154 | 2 | 13350 | 4 | 2 | 0 |

No hubo pendientes desconocidas ni discrepancias de cierre vertical mayores de 0,15 m entre las 26 trayectorias preparadas. Eso no valida el relieve ni la altura durante la marcha.

Ejemplos de primeras salidas de la cinta (sentido +1, distancia desde el comienzo de ese sentido):

| Tramo | Zona | Distancia (m) | Hallado por corredor histórico |
|---|---|---:|---|
| v2juzb83ly | Berrío | 22,50 | Sí |
| v2jzzkt20r | Berrío | 28,38 | Sí |
| v35xs8fe78 | Las Palmas | 101,00 | No |
| v37cyc60y1 | Las Palmas | 73,32 | No |

El método nuevo difiere en geometría, densidad de muestreo y puntos de huella; estos resultados no aíslan cuál de los tres cambios explica las diferencias. Las 22 trayectorias sin salida detectada no están certificadas.

## Siguiente criterio de aceptación

1. Completar el barrido con el comando `node herramientas/diagnosticar-curvas.mjs` en una copia completa del PR, fijando el SHA.
2. Aislar cada caso mediante muestreo de ambos modelos en las mismas posiciones y verificar el ancho real y las uniones de la calzada.
3. Evaluar ocupación de separadores, edificios, ciclovías, cruces, relieve y giros de los vehículos; mantener deshabilitada la activación de curvas hasta disponer de pruebas jugables.
4. Validar el comportamiento del tráfico en navegador con controles reales y medir rendimiento por separado, antes de proponer activación gradual.

No se modificó el juego ni la versión de publicación.

## Seguimiento: comparación a igualdad de posiciones (6-dic)

Se evaluaron de nuevo los cuatro tramos anteriores mediante los datos originales del commit `c78f5bc830b1c6e5905f6ab06b23a9b0ec68d20b`, las funciones exactas de trayectoria y ambos modelos, con igual pose por comparación. No se reescribieron los datos.

| Tramo / sector | Sentido | Posiciones | Corredor cada 2 m (salidas) | Corredor fino 4 | Cinta fina 4 | Cinta fina 55 | Ambos 4 | Solo cinta 4 | Solo corredor 4 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| v2juzb83ly / V57_102 | +1 | 103 | 1 | 2 | 3 | 3 | 2 | 1 | 0 |
| v2juzb83ly / V57_102 | −1 | 103 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| v2jzzkt20r / V57_103 | +1 | 150 | 1 | 5 | 3 | 3 | 2 | 1 | 3 |
| v2jzzkt20r / V57_103 | −1 | 150 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| v35xs8fe78 / V71_62 | +1 | 336 | 0 | 4 | 6 | 6 | 4 | 2 | 0 |
| v35xs8fe78 / V71_62 | −1 | 336 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| v37cyc60y1 / V72_61 | +1 | 254 | 0 | 2 | 1 | 1 | 1 | 0 | 1 |
| v37cyc60y1 / V72_61 | −1 | 254 | 0 | 3 | 2 | 2 | 1 | 1 | 2 |
| **Total** | | **1686** | **2** | **16** | **15** | **15** | **10** | **5** | **6** |

Las dos vías de Las Palmas pasan a detectarse incluso con el corredor circular al densificar el muestreo. La geometría también cambia el resultado a igual pose: 5 muestras son exclusivas de la cinta, 6 del corredor. En estas cuatro vías, las 55 muestras no agregan detecciones frente a cuatro esquinas; no significa que sean redundantes en otras geometrías. La prueba de hueco interior (dos islas) demuestra una diferencia posible.

Las cuatro vías son locales, de 7 m de calzada, con pendientes registradas de +5,615%, −6,524%, +10,326% y +14,709%, respectivamente. No se atribuyen las salidas a la pendiente: el análisis fue XZ. No se recomienda estrechar lateralmente los carriles sin verificar separación de sentidos y cruces.

El diagnóstico registra ahora esos contadores en cualquier barrido, incluidos casos que el corredor histórico omitía por densidad. No se ha ejecutado la CLI completa; faltan 39 sectores del barrido original. La prueba pura de geometría pasó en V8; CI del nuevo SHA pendiente. No se modifica la jugabilidad, la versión ni el motor.

## Cierre de la cobertura del barrido original

En el commit `96edca630d6b6d54b7682b68972e6fb42d91e0f2` se obtuvieron además los 39 sectores restantes por lotes. Se aplicó el prefiltro exacto del diagnóstico antes de comprobar nodos y se verificó que ninguno de los 39 sectores contenía candidatos adicionales ni registros de ciclovía lateral. Los sectores exteriores son:

- Berrío: V55_102 a V55_106, V56_105–V56_106, V57_105–V57_106, V58_105–V58_106 y V59_102 a V59_106 (16).
- Las Palmas: V70_63, V71_63, V72_63 y V73_60 a V73_63 (7).
- Rionegro: V118_67 a V118_71, V119_70–V119_71, V120_70–V120_71, V121_70–V121_71 y V122_67 a V122_71 (16).

Se volvió a ejecutar el núcleo de `96edca6` en los 27 centrales, con archivos en memoria por puerta y registro explícito de faltas de nodos/altura. No hubo faltas entre los candidatos no excluidos por ciclovías laterales. La cobertura del conjunto seleccionado por el diagnóstico original es de 66/66 sectores (25+16+25), no los 5780 del Valle. La CLI completa en Node no se ejecutó en este entorno. El título histórico del informe se conserva para no romper enlaces.

| Puerta | Posiciones finas | Corredor 4 | Cinta 4 | Cinta 55 | Ambos 4 | Solo cinta 4 | Solo corredor 4 | Solo interior | Vías recuperadas por densidad |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Berrío | 876 | 7 | 6 | 6 | 4 | 2 | 3 | 0 | 0 |
| Las Palmas | 6468 | 9 | 9 | 9 | 6 | 3 | 3 | 0 | 2 |
| Rionegro | 6006 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Total | 13350 | 16 | 15 | 15 | 10 | 5 | 6 | 0 | 2 |

Se añade una prueba de integración a `juego/pruebas/diagnostico-curvas.mjs`: ejecuta la CLI con el motor vendorizado y datos del repositorio, exige evidencia en las tres puertas y valida relaciones entre los contadores. No congela cifras históricas, porque corregir las vías o actualizar el territorio puede cambiarlas. El validador puro se ejecutó en V8 sobre los tres resultados reales y rechazó una inconsistencia introducida. La ejecución Node completa y la CI del nuevo commit siguen pendientes. Las cuatro vías detectadas siguen sin corregir y no se habilita tráfico curvo.

## Ensayo de separación entre sentidos y desplazamiento lateral

Se usaron los cuatro tramos identificados, extraídos por SHA `d61dc112e7cae7779396e9b12c9496e14208ead4`, con las funciones del motor vendorizado y del diagnóstico. Se ejecutó en V8 aislado, con datos en memoria. Se conservaron las transiciones originales, y se multiplicó el offset de cada carril por un factor de 1 a 0,6. Se contó la salida de la huella de 55 puntos y se compararon pares de poses de sentidos opuestos en el interior (excluidos extremos de transición), con distancia de centros <=5,5 m. SAT en cuatro ejes para huellas de 4,4 × 1,9 m. Contacto cuenta como posible solape; la reserva de 0,3 m infla cada rectángulo en 0,15 m por lado. No es una simulación temporal de coches ni probabilidad de choque. Las poses de altura se fijan a cero porque el ensayo solo usa XZ.

| Factor | Posiciones fuera | Pares potencialmente solapados |
|---:|---:|---:|
| 1 | 15 | 89 |
| .95 | 11 | 118 |
| .90 | 9 | 157 |
| .85 | 4 | 244 |
| .80 | 4 | 347 |
| .75 | 2 | 553 |
| .70 | 2 | 1053 |
| .65 | 2 | 1718 |
| .60 | 2 | 2820 |

El número de pares comparados cambia con el offset (prefiltro espacial); los totales son recuentos de configuraciones muestreadas, no porcentajes de seguridad. Ninguno de los nueve factores elimina ambos problemas; en tres tramos algún factor elimina salidas, pero en v35xs8fe78 quedan al menos dos. En el factor original ya hay pares potenciales de solape en dos tramos. La solución requiere una corrección geométrica local o exclusión de tramos hasta tener una política de tránsito validada, no un estrechamiento global. Se publica CLI reproducible (`node herramientas/ensayar-separacion-curvas.mjs`) y prueba de SAT en la batería existente. Los ensayos reales se ejecutaron con fórmulas equivalentes en V8; la CLI nueva aún no se ejecutó en Node. Las pruebas nuevas aisladas pasaron; CI pendiente. No se cambia la física ni se activan curvas.

## Desplazamientos independientes por sentido

Se ensayaron 13 factores de 0,60 a 1,20 en incrementos de 0,05, por sentido; 169 combinaciones por cada uno de los cuatro tramos, total 676. Se usaron las mismas funciones de `964a50e714b12f68f58aa60c81017c9bd85f5b50`, datos originales y huellas, en V8 con archivos en memoria. La transición y los filtros de pares se mantienen. Cada factor se aplica al offset original de su sentido, sin modificar la calzada.

| Tramo | Sin salidas | Sin solapes | Sin ambas detecciones | Mejor pareja sin ambas (factores +/−) | Pares con reserva invadida |
|---|---:|---:|---:|---|---:|
| v2juzb83ly | 78 | 74 | 8 | 0,85 / 1,20 | 28 |
| v2jzzkt20r | 91 | 0 | 0 | — | — |
| v35xs8fe78 | 0 | 21 | 0 | — | — |
| v37cyc60y1 | 48 | 76 | 0 | — | — |

Para el primer tramo las ocho combinaciones sin salida ni solape fueron (0,75/1,20), (0,80/1,10), (0,80/1,15), (0,80/1,20), (0,85/1,05), (0,85/1,10), (0,85/1,15), (0,85/1,20); todas invaden la reserva rectangular de 0,30 m en alguna pose. El mejor de esos casos tiene 28 pares con reserva invadida de 1629 comparados; no constituye autorización. Los factores son experimentales y discretos, no una optimización continua. No se valida choque temporal, separación en extremos, obstáculos ni dinámica. No hay prueba de que reducir velocidad elimine una invasión espacial.

Se incorporó la CLI `node herramientas/ensayar-separacion-curvas.mjs --independientes` y la regresión de equivalencia con los factores simétricos (más validación de argumentos), aprobada en V8 aislado. Los resultados medidos usan las mismas fórmulas; la CLI nueva en Node y la CI quedan pendientes. La siguiente alternativa es corregir la geometría local de la trayectoria y repetir todos los criterios; no se cambia la física ni se activan curvas.

## Suavizado experimental y verificación densa

Se ensayó una media de cinco posiciones ponderadas 1:2:3:2:1 a distancias −r, −r/2, 0, r/2 y r respecto de la posición del motor. La ventana se reduce a cero dentro de la transición de cada extremo; se recalcula el rumbo con diferencia central de 5 cm. Se conserva el mapa y los offsets originales o sus factores. Es un ensayo XZ, no se valida velocidad física ni longitud de arco de la nueva trayectoria. Datos y funciones de `e51f561e996934e37033c719f0122b129ff236dc` en V8 con archivos en memoria.

Por tramo: 5 factores (0,85, 0,95, 1, 1,05, 1,20), 8 radios (0, 0,5, 1, 2, 3, 4, 6, 8 m) con radio común y factores independientes, más 56 combinaciones con radios independientes y factores 1. Total 256 por tramo, 1024.

| Tramo | Sin salida | Sin salida ni solape | Sin salida, solape ni reserva invadida |
|---|---:|---:|---:|
| v2juzb83ly | 157 | 132 | 75 |
| v2jzzkt20r | 187 | 89 | 34 |
| v35xs8fe78 | 51 | 39 | 25 |
| v37cyc60y1 | 135 | 129 | 91 |
| Total | 530 | 389 | 225 |

Se volvió a evaluar una propuesta por tramo cada 0,1 m y en los vértices ±0,025 m. En v2juzb83ly el radio inicial de 0,5 m (offsets 1/1) dio una salida, pese a pasar el muestreo original. Se descartó; radios de 1, 2 y 4 m pasaron esa revisión. Se selecciona 1 m por ser el menor de esos tres. Resultados de las propuestas finales:

| Tramo | Factores +/− | Radio ambos (m) | Poses | Pares comparados | Salidas | Solapes | Reserva invadida |
|---|---|---:|---:|---:|---:|---:|---:|
| v2juzb83ly | 1/1 | 1 | 924 | 27217 | 0 | 0 | 0 |
| v2jzzkt20r | 1,20/1 | 4 | 1464 | 49502 | 0 | 0 | 0 |
| v35xs8fe78 | 1/1 | 3 | 3256 | 126433 | 0 | 0 | 0 |
| v37cyc60y1 | 1/1 | 0,5 | 2286 | 84348 | 0 | 0 | 0 |
| Total | | | 7930 | 287500 | 0 | 0 | 0 |

No se afirma cobertura continua ni seguridad de producción. Las poses son discretas, se excluyen las convergencias de extremos al comparar pares, y no se evalúan separadores, peatones, edificios, relieve, frenado ni velocidad. El contraejemplo detectado en Berrío demuestra la necesidad de pruebas adicionales. Los comandos reproducibles son `node herramientas/ensayar-separacion-curvas.mjs --suavizado` y `--verificar-suavizado`. Regresiones de recta, radio cero, muestreo denso y argumentos pasaron aisladas en V8; CLI Node y CI del nuevo SHA pendientes. No se modifica motor ni se activa tráfico.

## Dinámica cinemática experimental

Sobre las cuatro propuestas finales de `b5059dd902d6b08fc9c6ccdb85e80a6bdab142a5`, se muestrea todo el tramo (incluidas transiciones) con estaciones uniformes de separación máxima 0,10 o 0,05 m. La longitud de arco se aproxima por cuerdas XZ; la curvatura se estima por ángulo entre cuerdas dividido por su longitud media. El límite local es min(8,33 m/s, sqrt(2,5/curvatura)); 2,5 m/s² es una decisión provisional de diagnóstico, no un requisito autorizado. Se propagan límites de aceleración 2,2 y frenado 4 m/s² por distancia de arco, con velocidad nula en ambos extremos. No se ejecuta el sistema de tráfico ni se comprueba el vehículo real, pendiente, adherencia, suspensión, interacción o jerk. Los límites se cumplen por construcción en los nodos; no certifican dinámica continua.

| Tramo / sentido | k base (0,10 m) | k suave (0,10 m) | k suave (0,05 m) | Radio aparente fino (m) | Límite mínimo por curva fino (m/s) | Tiempo estimado fino (s) |
|---|---:|---:|---:|---:|---:|---:|
| v2juzb83ly + | 2,401 | 1,365 | 2,162 | 0,463 | 1,075 | 17,27 |
| v2juzb83ly − | 13,992 | 4,477 | 8,769 | 0,114 | 0,534 | 16,58 |
| v2jzzkt20r + | 13,802 | 6,523 | 12,718 | 0,079 | 0,443 | 22,40 |
| v2jzzkt20r − | 15,590 | 7,941 | 15,394 | 0,065 | 0,403 | 21,58 |
| v35xs8fe78 + | 6,082 | 2,257 | 5,783 | 0,173 | 0,657 | 40,09 |
| v35xs8fe78 − | 6,671 | 2,539 | 6,585 | 0,152 | 0,616 | 39,82 |
| v37cyc60y1 + | 8,007 | 6,815 | 11,532 | 0,087 | 0,466 | 33,54 |
| v37cyc60y1 − | 5,715 | 4,982 | 7,112 | 0,141 | 0,593 | 33,66 |

La curvatura máxima aumenta al refinar en los ocho sentidos. Los valores son dependientes del paso y no representan radios físicos estables. La media ponderada con ventana variable no garantiza continuidad de tangente; los giros abruptos requieren una representación con continuidad tangencial y verificación de convergencia, además de repetir las pruebas de huella y separación. No basta reducir velocidad. Se añade CLI `node herramientas/ensayar-separacion-curvas.mjs --dinamica` y regresiones de recta, giro, arco y límites. Se ejecutaron fórmulas equivalentes y las nuevas regresiones puras en V8; CLI Node y CI pendientes. El job APK del commit previo falló por HTTP 429 al descargar dependencias de Maven Central (job 146243547903), sin evidencia de fallo de este algoritmo. No se cambia motor, juego ni versión.

## Spline cúbico C2 experimental

Se interpolan muestras del carril original a estaciones uniformes (separación máxima solicitada), resolviendo un sistema tridiagonal de segundas derivadas por coordenada X/Z con derivadas unilaterales estimadas en extremos. La curva es C2 dentro de cada tramo; no garantiza unión C2 con otro tramo ni regularidad si la derivada se anula. El rumbo y la curvatura se obtienen analíticamente de las derivadas del spline. Se preservan posiciones extremas, no se afirma que toda la transición interior permanezca idéntica. El mapa no cambia. Datos y funciones de `88a7ded8e890cfdd1cc27da9f0abc845f51dabc5` en V8 con archivos en memoria.

Se ensayaron nueve separaciones máximas de nudos (0,5, 1, 2, 3, 4, 5, 6, 8, 10 m) y seis parejas de factores (1/1, 1,1/1, 1,2/1, 1/1,1, 1/1,2, 1,1/1,1), 54 por tramo. Criterios: ninguna incidencia de huella, solape o reserva muestreada y rapidez paramétrica mínima >0,1 (umbral experimental; no es velocidad del coche).

| Tramo | Configuraciones favorables | Nudos máximos propuesta (m) | Factores |
|---|---:|---:|---|
| v2juzb83ly | 15/54 | 5 | 1/1 |
| v2jzzkt20r | 11/54 | 8 | 1/1 |
| v35xs8fe78 | 5/54 | 6 | 1/1 |
| v37cyc60y1 | 45/54 | 10 | 1/1 |
| Total | 76/216 | | |

Se elige una propuesta favorable por tramo con offsets originales y se verifica en estaciones a separación máxima 5 cm y nudos. Los pares se limitan a la región interior, con el mismo prefiltro espacial y reserva rectangular de 30 cm; los recuentos incluyen coincidencias entre nudos y muestras uniformes.

| Tramo | Poses de huella | Pares comparados | Curvatura máx 25 cm (m⁻¹) | Curvatura máx 5 cm (m⁻¹) | Rapidez paramétrica mínima 5 cm |
|---|---:|---:|---:|---:|---:|
| v2juzb83ly | 1812 | 100633 | 0,820916 | 0,825619 | 0,562119 |
| v2jzzkt20r | 2926 | 210374 | 0,305062 | 0,305211 | 0,691693 |
| v35xs8fe78 | 6512 | 504941 | 0,316902 | 0,316902 | 0,854949 |
| v37cyc60y1 | 4468 | 324019 | 0,209694 | 0,209694 | 0,784981 |
| Total | 15718 | 1139967 | | | |

Cero incidencias detectadas de los tres tipos en las propuestas finales. El límite local de velocidad por curvatura con aceleración lateral provisional de 2,5 m/s² equivale a aproximadamente 6,26/10,30/10,11/12,43 km/h, respectivamente; no es un perfil longitudinal ni una medición jugable. La curvatura analítica muestreada es mucho más estable que la estimación por cuerdas del suavizado anterior, sin probar máximos continuos. El mínimo radio aparente del primer tramo sigue siendo pequeño (1,21 m), por lo que falta verificar giro vehicular y factibilidad dinámica. No se evalúan cruces, obstáculos, altura, aceleración combinada o control real. La CLI `--spline` y `--verificar-spline` reproduce los ensayos; regresiones aisladas de recta, continuidad C2 y huella pasaron en V8. Node y CI nuevos pendientes. No activar tráfico ni alterar el motor.

## Cribado de dirección vehicular

Fuentes internas de `e7af8ac5081e9a7b599f1db5045a3d28e8f0cf61`: `motor/src/fisica/red-trafico.js` (actor por defecto 4 × 1,8 m), `motor/src/render/trafico.js` (CARRO: largo 4, ejes a ±1,3 m, batalla visual 2,6 m), `juego/src/trafico-principal.js` (alta sin dimensiones alternativas, límite de simulación 7 m/s). No se encontró un límite físico de dirección en estas implementaciones. Se mantiene la huella conservadora de 4,4 × 1,9 m para la geometría.

Se usa atan(batalla*k) como proxy de ángulo de una bicicleta cinemática si k correspondiera al eje trasero; en realidad el spline describe el centro del actor, por lo que no es un ángulo físico exacto ni una prueba de Ackermann. 35° es un umbral experimental, no una especificación del juego. Se muestrea a 5 cm máximos más nudos, deduplicados por igualdad numérica, con offsets originales. Se distingue interior de transiciones por la estación original. El arco sobre umbral suma cuerdas con al menos un extremo sobre 35°, no mide exactamente la longitud de la zona.

| Tramo / sentido | Muestras | Máx proxy (°) | Estación desde inicio (m) | Zona pico | Muestras interiores >35° | En transición >35° | Arco aprox sobre umbral (m) |
|---|---:|---:|---:|---|---:|---:|---:|
| v2juzb83ly + | 1007 | 39,50 | 24,93 | interior | 21 | 0 | 1,21 |
| v2juzb83ly − | 1007 | 65,02 | 25,08 | interior | 73 | 0 | 2,29 |
| v2jzzkt20r + | 1565 | 34,05 | 30,03 | interior | 0 | 0 | 0 |
| v2jzzkt20r − | 1565 | 38,43 | 47,88 | interior | 53 | 0 | 1,88 |
| v35xs8fe78 + | 3357 | 36,26 | 101,07 | interior | 9 | 0 | 0,41 |
| v35xs8fe78 − | 3357 | 39,49 | 65,40 | interior | 26 | 0 | 1,12 |
| v37cyc60y1 + | 2334 | 23,12 | 9,30 | transición | 0 | 0 | 0 |
| v37cyc60y1 − | 2334 | 28,60 | 106,51 | transición | 0 | 0 | 0 |

Cinco de ocho sentidos superan el umbral; solo el último tramo pasa ambos sentidos. No se certifica aptitud continua, vehículo físico, cruces, colisiones o integración. La herramienta `node herramientas/ensayar-separacion-curvas.mjs --giro` reproduce el diagnóstico; regresiones puras de giro, recta y argumentos aprobadas en V8 aislado. Las mediciones se hicieron con fórmulas equivalentes y datos de `e7af8ac5081e9a7b599f1db5045a3d28e8f0cf61` en V8; Node y CI del nuevo commit pendientes. No se activa tráfico ni se altera el motor.

## Bicicleta cinemática ideal con centro prescrito

Con centro a distancia a=batalla/2=1,3 m delante del eje trasero, rumbo de carrocería θ y rumbo tangente φ, la restricción lateral del eje trasero da dθ/ds=|C'(s)| sin(φ−θ)/a, donde s es estación del spline, no arco. La dirección equivalente es atan2(batalla*sin(φ−θ),a*cos(φ−θ)). Se integra por RK4 con rumbo inicial igual a la tangente. Se rechazan muestras de avance longitudinal no positivo o rapidez paramétrica <0,1. Umbral experimental 35°, no especificación del juego. Huella conservadora 4,4 × 1,9 m orientada según θ, no φ. Sin deslizamiento, dinámica, velocidad, uniones entre vías ni colisión temporal; el desvío final de rumbo se informa, no se certifica.

Datos de `19dcad687f1481bde6e4cf4f62a7e51e839673a8`, V8 con archivos en memoria. 11 separaciones de nudos (3,4,5,6,7,8,9,10,12,14,16 m) y 6 parejas de factores (1/1,0,9/1,1/0,9,1,1/1,1/1,1,1,1/1,1). 66 por vía, 264 total. Muestreo inicial a máximo 0,25 m; pares interiores solo se calculan si no hay salidas, giro excedido ni retroceso; null significa no evaluado. Favorables: 0/12/0/53, total 65. Se priorizan offsets originales para las propuestas finales, conservando nudos de 10 m en Las Palmas 2 para evitar el mayor error de rumbo final y contraejemplos densos de nudos 14 m.

| Tramo | Nudos (m) | Giro máx (°) | Salidas a 5 cm | Pares comparados | Solapes / reserva | Desvío final máximo (°) |
|---|---:|---:|---:|---:|---|---:|
| v2juzb83ly | 5 | 57,10 | 44 | 0 | no evaluado | 0,19 |
| v2jzzkt20r | 12 | 23,29 | 0 | 208578 | 0 / 0 | 0,73 |
| v35xs8fe78 | 6 | 33,15 | 70 | 0 | no evaluado | 0,11 |
| v37cyc60y1 | 10 | 25,71 | 0 | 320936 | 0 / 0 | 3,90 |

En Berrío 1 hay alternativas sin salida inicial pero giro >35° (mejor observado 45,11°); en Las Palmas 1 el problema es la huella orientada, no solo el giro. Dos vías pasan los filtros muestreados, no quedan autorizadas. Falta regularidad continua, unión de rumbo, cruces, obstáculos y controlador real. CLI `--centro` y `--verificar-centro` reproducen los ensayos; regresiones nuevas aisladas en V8 aprobadas. La CI exacta de `19dcad687f1481bde6e4cf4f62a7e51e839673a8` concluyó 4/4 éxito; log del job 146252043498 confirma ejecución de la CLI territorial en Node (Berrío 3, Palmas 15, Rionegro 8) y regresiones de separación, perfil, spline y giro. CI del nuevo SHA pendiente. No se modifica motor ni juego.

## Ajustes locales de nudos y búsqueda conjunta

Se modifica solo cada muestra interior usada para construir el spline, desplazándola según normal derecha del rumbo original en amp·(1−u²)² si |u|<1, u=(s−centro)/radio; extremos y derivadas estimadas originales permanecen. No se modifica la calzada ni se cambia el modelo de bicicleta ideal. Para las dos vías pendientes: nueve pasos de nudos (4,5,6,7,8,9,10,12,14 m), tres factores (0,9,1,1,1), ocho amplitudes no nulas (±0,25/0,5/0,75/1 m) y tres radios (6,12,20 m), más amplitud cero sin repetir radios. 675 configuraciones individuales por sentido, 2700 total, muestreo 25 cm. Centros desde inicio de cada sentido: mitad de vía en Berrío, 101/65 m en Palmas. Se filtra individualmente por huella, avance y giro ≤35°. Las mejores 35 por ángulo (o menos disponibles) no dieron parejas compatibles en una primera búsqueda; minimizar ángulo por separado no garantiza separación. La búsqueda siguiente ordena por amplitud descendente, factor descendente, ángulo ascendente, y usa celdas de 5,5 m para revisar todos los pares potenciales dentro del radio en celdas vecinas. Se detiene en la primera pareja que pasa a 5 cm. No es optimización global ni se exploran todas las parejas.

| Vía | Candidatos +/− | Parejas posibles | Examinadas hasta éxito | Pares densos sin invasión |
|---|---:|---:|---:|---:|
| v2juzb83ly | 252/33 | 8316 | 265 | 105441 |
| v35xs8fe78 | 233/238 | 55454 | 477 | 524714 |

| Vía/sentido | Paso de nudos (m) | Factor | Centro (m) | Radio (m) | Amplitud (m) | Giro máx (°) | Desvío final (°) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Berrío + | 8 | 0,9 | mitad | 6 | 0,25 | 23,47 | 0,54 |
| Berrío − | 10 | 1 | mitad | 20 | −0,5 | 29,72 | 1,23 |
| Palmas + | 10 | 0,9 | 101 | 6 | 1 | 15,75 | 0,61 |
| Palmas − | 6 | 0,9 | 65 | 6 | 0,75 | 24,92 | 0,10 |

Cero salidas, retrocesos o invasiones de reserva en las propuestas densas. La huella sigue siendo 4,4 × 1,9 m; la reserva rectangular de 0,3 m incluye la prueba de solape. Las incidencias entre extremos, obstáculos, altura, transiciones entre calles, dinámica temporal y seguridad continua siguen sin evaluarse. CLI `node herramientas/ensayar-separacion-curvas.mjs --locales` reproduce la segunda búsqueda; datos de `fe3b80806e74ecfc80e30d1db4c34e5572dba450` y fórmulas equivalentes en V8. Regresiones aisladas de ajuste local y celdas aprobadas. No se cambia el motor ni se activa tráfico. CI nueva pendiente.

## Conectividad real y rumbo entre calles

Se revisaron 12 sectores por SHA `a8375fd568b42f0ea9180d41e829758c88bd047a`: V57_102, V57_103, V71_62, V72_61, V72_62, V56_102, V56_103, V58_102, V58_103, V71_61, V73_61, V73_62. Se ejecutó el adaptador `ampliarRedRecta` exacto en V8, con datos decodificados; produjo 18 carriles rectos. Se añadieron solo al análisis los ocho sentidos de los cuatro candidatos previos. Se evaluaron pares entrada/salida con nodo común, sin retornos al mismo tramo y excluyendo pares exclusivamente rectos. No es una revisión exhaustiva de todo el mapa. Altura comparada es la altura nodal de ambos extremos, no la superficie renderizada.

| Nodo | Tipo | Vecinos viales (longitudes aprox m, excluyendo los candidatos) | Transiciones elegibles |
|---|---|---|---:|
| n2jwqnicbc | ninguno | ninguno adicional; dos candidatos | 2 |
| n2k07rih4f | cebra | v2k0uf6bta 5,8 | 0 |
| n2k71xnu1e | cebra | v2k7miwi4e 5,2 | 0 |
| n35sekla9p | prioridad | v35pwfstfb 56,3; v35svcw86e 28,9 | 0 |
| n35ocsdjm8 | prioridad | v35lexzc8p 26,3; v35owgvdsk 9,1 | 0 |
| n370y71fh6 | prioridad | v36xquaz84 28,3; v37gh6op2a 139,5 | 0 |
| n37ho6nv1s | ninguno | v37ur3y1w8 355,3 | 0 |

Todos los vecinos enumerados quedaron fuera del adaptador actual; en los de longitud <35 m la longitud por sí sola basta para excluirlos, no se adjudica motivo exacto a los demás. El nodo n2jwqnicbc, frontera entre sectores, tiene estas dos transiciones candidatas:

| Entrada | Salida | Salto de rumbo (°) | Gap XZ (m) | Diferencia nodal (m) |
|---|---|---:|---:|---:|
| v2juzb83ly:-1 | v2jzzkt20r:-1 | 20,957 | 0 | 0 |
| v2jzzkt20r:1 | v2juzb83ly:1 | 19,197 | 0 | 0 |

`RedTrafico.paso` transfiere actor a estación cero y velocidad cero en nodo, pero `estado` muestrea directamente el nuevo carril, sin interpolación de rumbo; la reserva exclusiva no resuelve el salto de orientación. `pasoProtegidoJugador` tiene una exención para interiores del mismo tramo, explícitamente justificada por bandas rectas disjuntas. Antes de curvas debe limitarse a geometría certificada o evaluarse el barrido; no se altera aquí por coordinación con Claude A. También se requiere revisar la conectividad de calles cortas y permisos de cebra, superficie, obstáculos y reservas antes de ampliar rutas. No activar candidatos.

Se añade CLI `node herramientas/diagnosticar-uniones-curvas.mjs`, con regresiones puras de unión angular (envoltura ±180°), posición, nodos y exclusión de retornos, aprobadas en V8; la ejecución real de la CLI queda incluida en la suite Node y pendiente de CI del nuevo SHA. Orbe del commit anterior falló con TimeoutError según job 146297326640; no se determinó causalidad. APK y pruebas pasaron, juego en curso al revisar. No se cambian mapa, motor ni producción.

## Conector quíntico C2 y exclusión mutua del nodo de Berrío

Se interpolan posición y derivadas primera y segunda de los splines candidatos en los puntos de recorte, con un polinomio de grado cinco por coordenada X/Z. Rumbo de carrocería integrado por RK4 en la ruta completa sin reinicio en nodo. Datos de `cffd0529f74db36ce391dd9857a1c8c4cf7b6018`. Diez recortes por lado (2,3,4,5,6,7,8,9,10,12 m), 100 por sentido, 25 cm de estación; huella 4,4 × 1,9 m sobre la unión de las cintas, excluyendo 2,5 m en extremos externos. Filtro: cero salidas, cero retrocesos, giro ≤35°.

| Sentido | Favorables iniciales | Recortes (m) | Poses a 5 cm | Giro máximo | Salidas | Retrocesos |
|---|---:|---|---:|---:|---:|---:|
| + | 91/100 | 10/10 | 2553 | 23,4708° | 0 | 0 |
| − | 75/100 | 2/2 | 2553 | 29,7163° | 0 | 0 |

Se compararon todos los pares de poses con centros a ≤5,5 m en recorridos opuestos, excluyendo 12 m en extremos externos de cada ruta. SAT con reserva rectangular 30 cm: 388631 pares próximos, 48774 invasiones; máxima distancia de cualquiera de las dos estaciones al nodo entre esos pares 8,2223 m. Ninguna invasión detectada con alguna estación fuera de ±10 m del nodo. No es radio XZ ni longitud de arco; no prueba seguridad continua ni colisión temporal. Debe adquirirse reserva antes del conector y liberarse después del paso de la huella completa; comprobar bloqueos dinámicos. No se prueban altura, obstáculos, control temporal ni extremos externos.

CLI `node herramientas/ensayar-conectores-curvas.mjs`. Cálculo exacto publicado ejecutado en V8 con datos reales, regresiones de continuidad C2, avance y contabilización de conflictos aprobadas. La primera regresión sintética usaba longitud 40 en una trayectoria de longitud distinta y fue corregida para usar la longitud real antes de publicar. CI anterior cffd052 4/4 verde; log juego 146306353338 confirma diagnóstico territorial Node. Node y CI de nuevo SHA pendientes. No se activa tráfico.

## Arbitraje temporal experimental del nodo de Berrío

Se precalculan las poses del conector cada ≤0,05 m de estación y se acumula longitud de cuerdas XZ como arco aproximado. Se interpola posición y rumbo (diferencia angular envuelta) en función de ese arco. Zona reservada: ±10 m de estación original, ampliada en 2,5 m de arco por cada extremo para el centro. Se admiten actores desde estación 12 m hasta estación final −12 m, separación longitudinal 6,4 m, huella de 4,4 × 1,9 m más reserva rectangular de 30 cm. Entrada en cola por llegada a línea de espera y desempate por ID; solo se concede al candidato con salida libre, sin bloqueo y sin dueño. Se conserva dueño durante bloqueo dentro de reserva y se libera al superar el límite. Se controla exclusión en cada paso y se comprueba SAT en todos los pares próximos, incluso del mismo sentido.

Avance fijo 4 m/s con detenciones instantáneas, sin acelerar o frenar físicamente. Llegadas nominales cada 1 s por sentido, sujetas a espacio en el inicio. Bloqueos temporales [0,12), [20,32), [65,78) s; permanente [0,600) con horizonte 120 s. Cálculo equivalente en V8 con datos y funciones de `063ded77e96facc48ea0ab8bb810328a848a8761`.

| Escenario | Paso (s) | Terminados | Tiempo último destino (s) | Espera máxima en línea hasta concesión (s) | Tiempo de retención (s) | Conflictos SAT / intrusiones |
|---|---:|---:|---:|---:|---:|---|
| Normal | 0,10 | 16/16 | 115,2 | 12,4 | 0 | 0 / 0 |
| Normal | 0,05 | 16/16 | 114,8 | 12,35 | 0 | 0 / 0 |
| Bloqueos temporales | 0,10 | 24/24 | 196,1 | 24,1 | 25 | 0 / 0 |
| Bloqueos temporales | 0,05 | 24/24 | 195,5 | 24,05 | 25 | 0 / 0 |
| Bloqueo permanente | 0,10 | 0/8 | no completado | no concedido | 0 | 0 / 0 |

Máximo de ocupantes 1 en escenarios que avanzan, 0 en permanente. Orden de concesión idéntico al refinar en cada escenario finito. El tiempo de espera no incluye cola anterior a la línea ni solicitudes no concedidas; el bloqueo permanente conserva 8 activos. Recuentos SAT son pares por instante, no barridos ni accidentes observados. No se evalúan aceleración, frenado, prioridad semafórica real, obstáculos, altura, spawn externo, extremos ni tráfico general; no se garantiza ausencia de conflictos continuos. CLI `node herramientas/ensayar-reservas-curvas.mjs`, prueba territorial Node añadida a la suite. CI nueva pendiente. No se modifica Motor City ni el juego.

## Reserva con aceleración y frenado progresivos

Se mantiene el mismo arbitraje y geometría; se sustituye el movimiento de velocidad fija por integración longitudinal con objetivo 4 m/s, aceleración 2,2 y frenado 4 m/s². El paso trapezoidal más distancia de parada v²/(2freno) debe caber antes de la línea o posición anterior del líder menos 6,4 m. Si el coche se detiene antes de terminar dt, solo se integra el tiempo de frenado. Un límite repentino físicamente inviable se informa como exceso, no se recorta la posición. Los bloqueos son órdenes abstractas de frenado al dueño, no obstáculos físicos con posición ni reacción. La primera variante con trapecio completo al detenerse produjo excesos de hasta unos milímetros e intrusiones de estación; se corrigió antes de publicar.

| Escenario | dt (s) | Completan | Tiempo (s) | Espera máx concedidos (s) | Excesos / intrusiones / SAT |
|---|---:|---:|---:|---:|---|
| Normal | 0,10 | 16/16 | 130,70 | 11,40 | 0/0/0 |
| Normal | 0,05 | 16/16 | 130,25 | 11,40 | 0/0/0 |
| Bloqueos temporales | 0,10 | 24/24 | 219,20 | 24,40 | 0/0/0 |
| Bloqueos temporales | 0,05 | 24/24 | 218,60 | 24,40 | 0/0/0 |
| Permanente | 0,10 | 0/8 | no completado | no concedido | 0/0/0 |

Máximo un ocupante (ninguno en bloqueo permanente); separación conservadora longitudinal mínima 6,4 m, aceleración y desaceleración medias por paso dentro de límites. Orden de concesión idéntico entre pasos. Se ejecutó cálculo equivalente en V8 con datos del SHA `ddbf1848dcee4c92abe12db78bce0eb500510c25`; CLI `node herramientas/ensayar-reservas-curvas.mjs --fisica` y regresión territorial añadidas, Node/CI del nuevo SHA pendientes. Se añade regresión de parada parcial y caso físicamente inviable. No se certifica seguridad continua, dinámica lateral, frenado ante obstáculos reales, reacción, altura ni juego. No se altera motor ni producción.

## Barrido conservador de huellas sobre tabla de arco

Se analiza la interpolación lineal de centros y rumbo envuelto de la tabla usada por el simulador. Cada segmento tiene rapidez espacial unitaria por construcción del arco de cuerdas; la máxima pendiente absoluta de rumbo por metro es 0,163197 y 0,211096 rad/m según sentido. Para un intervalo de semilongitud h, la desviación de cualquier punto de la huella inflada respecto a la pose central queda acotada por h(1+R·K), con R=hypot(2,35,1,10) y K la cota de pendiente. Se descarta por discos y luego SAT con margen ampliado para contener ambas envolventes. Si no se logra descartar, se subdividen ambos intervalos en producto cartesiano; un solape de poses es positivo, y al límite de profundidad 6 o semilongitud <0,001 m un caso no separado se marca indeterminado. Se consideran incluso combinaciones no simultáneas: un positivo sería potencial, no accidente. No se ignora un caso indeterminado. La garantía de separación se restringe al modelo interpolado con sus cotas y precisión numérica; no abarca spline continuo original, terreno, alturas, obstáculos o física real.

| Escenario | dt (s) | Pares de intervalos | Positivos | Indeterminados |
|---|---:|---:|---:|---:|
| Normal | 0,10 | 45853 | 0 | 0 |
| Normal | 0,05 | 91894 | 0 | 0 |
| Bloqueos temporales | 0,10 | 128704 | 0 | 0 |
| Bloqueos temporales | 0,05 | 257997 | 0 | 0 |
| Permanente | 0,10 | 31988 | 0 | 0 |
| Total | | 556436 | 0 | 0 |

Se ejecutó cálculo equivalente en V8 con datos de `5f1daaf0dd1d1af8aa81fba2dcdfc5c1ee3f3954`; los tiempos, órdenes, llegadas y exclusión mutua coinciden con el ensayo de frenado. CLI `node herramientas/ensayar-reservas-curvas.mjs --barrido` y regresión territorial Node añadidas. Regresiones sintéticas aisladas de separación, cruce con extremos separados, contacto estacionario y argumentos aprobadas. Node y CI del nuevo SHA pendientes. No se modifica motor ni juego; falta validar dimensiones alternativas, obstáculos, alturas, rendimiento y tránsito real.

## Cribado dimensional de cinco perfiles y contraejemplos de refinamiento

Perfiles experimentales (no catálogo): moto 2,2×0,85 m batalla 1,45; auto 4,4×1,9 m batalla 2,6; camioneta 4,8×2 m batalla 2,85; bus 10,5×2,5 m batalla 5,5; camión 8×2,5 m batalla 4,5. Bicicleta cinemática ideal con batalla parametrizable, sin inclinación de moto, ruedas múltiples, articulación ni dinámica real. Se usan los conectores de Berrío anteriores (ida recorte 10/10 m, retorno 2/2 m), solo zona entre estación 12 y final menos 12 m; giro medido en ruta completa. Malla de huella al menos 11×5 puntos, separación longitudinal ≤0,44 m, lateral ≤0,475 m; sin demostrar cobertura continua. Datos de `43bfabdc2cdfbdb3e7208b3ba4c5af1935928cbb`, cálculo equivalente en V8.

| Perfil | Salidas ida / regreso a 5 cm | Salidas ida / regreso a 2,5 cm | Giro máximo (°) |
|---|---|---|---:|
| Moto | 0 / 1 | 0 / 1 | 18,074 |
| Auto | 0 / 0 | 0 / 4 | 29,716 |
| Camioneta | 31 / 16 | 62 / 32 | 31,891 |
| Bus | 549 / 288 | 1098 / 576 | 48,704 |
| Camión | 365 / 196 | 730 / 392 | 43,506 |

2071 poses interiores por sentido a 5 cm, 4143 a 2,5 cm. Sin retroceso detectado. El retorno original queda rechazado incluso para auto: la conclusión geométrica favorable previa se restringía al muestreo más grueso. Esto no invalida los recuentos de exclusión mutua sobre las tablas interpoladas anteriores, pero sí impide usarlos para autorizar la circulación. Los perfiles pesados requieren geometría propia y no se permiten por el diagnóstico actual.

Se exploraron 11 recortes alternativos del retorno para moto/auto a 2,5 cm: 2/3, 2/5, 2/6, 2/8, 3/3, 4/4, 5/5, 6/6, 8/8, 10/10, 12/12 m. Solo 2/5 obtuvo cero salidas en ambos perfiles. Al refinar simultáneamente a 1,25 cm y malla ≥21×9, 8286 poses interiores por sentido/perfil, se detectaron 6 salidas de moto (primera estación 48,7586) y 17 de auto (47,9212) en ese retorno alternativo; ida 10/10 permaneció sin incidencias detectadas en ambos ligeros. No se puede separar el efecto temporal de la malla en esta última comparación. No se sustituye el retorno de los ensayos de reservas por el alternativo. No se declaran trayectorias autorizadas; buscar margen geométrico positivo, cobertura continua y volver a comprobar colisiones con dimensiones mixtas.

CLI `node herramientas/ensayar-perfiles-curvas.mjs`; clasificación `rechazado_en_ensayo` si algún muestreo detecta salida, retroceso o giro >35°; en otro caso `candidato_pendiente` (no autorizado). Se añade regresión sintética y territorial a Node, pendiente de CI. La CI del SHA anterior 43bfabd completó 4/4 y el log juego 146372428158 confirma frenado y barrido. No se cambia motor ni juego.

## Contrafactual de superficie de unión en nodo de dos vías

En `juego/src/mundo.js` se dibuja un disco de asfalto de 14 lados y radio max(calzada_m)/2+0,6 cuando hay al menos tres vías no aeroportuarias. El nodo compartido n2jwqnicbc ([14404,81;25750]) tiene dos vías identificadas en los dos sectores auditados V57_102 y V57_103; las cintas terminan con bordes planos. Se ensaya un disco hipotético con esa misma regla de radio (4,1 m para 7 m de calzada), añadido únicamente a la unión XZ del diagnóstico. No se modifica el renderizador, la red, el mapa ni los datos de producción. El disco no es una recomendación de ampliación física sin revisar contexto.

Se usan las tres configuraciones anteriores de ida (10/10), regreso (2/2) y regreso alternativo (2/5), moto/auto, y se inflan largo/ancho por 2m con margen m=0/0,10/0,20 m por lado. Malla densidad 2 de huella, paso máximo de estación 1,25 cm, 960 poses por combinación en ±6 m de estación alrededor del nodo. 18 combinaciones, 17 280 poses totales contabilizadas con repetición. Cálculo equivalente en V8 sobre datos de `3c2015237068afe7ae789d5c75c4f7de86338d60`.

| Trayectoria | Perfil | Incidencias originales m=0 / 0,10 / 0,20 | Restantes con disco |
|---|---|---|---|
| Ida 10/10 | Moto | 0 / 0 / 0 | 0 / 0 / 0 |
| Ida 10/10 | Auto | 0 / 0 / 1 | 0 / 0 / 0 |
| Regreso 2/2 | Moto | 10 / 6 / 10 | 0 / 0 / 0 |
| Regreso 2/2 | Auto | 15 / 16 / 20 | 0 / 0 / 0 |
| Regreso 2/5 | Moto | 6 / 15 / 7 | 0 / 0 / 0 |
| Regreso 2/5 | Auto | 17 / 17 / 21 | 0 / 0 / 0 |

Total 161 incidencias originales (recuento acumulado de poses por escenario, no posiciones únicas), cero restantes. Las incidencias originales se concentran aproximadamente entre −2,584 y +2,541 m de estación respecto del nodo. El número de puntos de huella y sus posiciones cambian al inflar dimensiones; por eso los conteos pueden no ser monótonos, y no certifican margen continuo. Se apoya la hipótesis de discontinuidad de superficie XZ, no se prueba que todo el espacio añadido sea transitable. Revisar alturas, pendientes, drenaje/andenes, ciclovías, obstáculos y propiedad del sector antes de proponer cambios visuales; verificar cobertura continua y ruta completa, barridos, reservas y controlador con superficie final. No extrapolar a vehículos pesados. CLI `node herramientas/diagnosticar-superficie-nodo.mjs`, regresión sintética/territorial añadida, pendiente ejecución Node. CI anterior `3c20152` 4/4 éxito. Primer barrido más amplio agotó tiempo de ejecución; se redujo a ventana local de ±6 m sin afirmar validación de toda la ruta. No activar.
