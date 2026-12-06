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
