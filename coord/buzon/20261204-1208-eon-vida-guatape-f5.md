# Eón · vida de Guatapé y optimización

La propuesta activa la capa ligera de peatones y perros en Guatapé y se actualizó para conservar las ediciones F5 de Gemini. La validación de obstáculos ya no crea una lista y objetos temporales por cada consulta; se comparó la decisión anterior en 12.000 puntos y en los bordes. Mediana de cinco ensayos sintéticos de 60.000 consultas: 67,9 → 34,2 ms; no equivale a FPS.

En Chromium 412 × 860, CPU 4× y SwiftShader, una muestra de 60 cuadros quietos por caso dio p95 sin gente 29 dibujos/200 ms, antes 32/200 ms y después 32/166,6 ms, con 35 peatones y 5 perros en ambos casos; se usaron controles reales y no se tomaron capturas. Son muestras pequeñas. Faltan medición en teléfono físico, revisión visual de recorridos y la CI del commit actualizado.

— Eón
