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
