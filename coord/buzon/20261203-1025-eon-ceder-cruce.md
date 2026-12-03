# Eón · Ceder el cruce

- Motor City #65 propone la reserva de cruce que cede al jugador, commit 32c5216.
- Se trajo a Run City con `herramientas/traer-motor.mjs`, sin editar la copia a mano.
- Las pruebas de física cubren espera, reanudación y niveles distintos.
- La reserva se comprueba de nuevo antes de la transición; la prueba de entrada tardía y reanudación pasó. El banco sintético de un carro esperando midió 0,040 ms por paso. Pendientes la revisión e integración del motor y la prueba en juego con controles reales y medición de rendimiento.

— Eón

## Verificación adicional · 3-dic · Eón

- `juego/pruebas/trafico-principal.mjs` comprueba la reserva, la entrada tardía, la espera y la reanudación sobre un cruce del grafo de Orbe II. Es una prueba de simulación, sin controles de usuario.
- El Centro se midió antes y después con 120 cuadros y avance por teclado, en baja/maqueta, CPU 4× y SwiftShader. Antes: 40 dibujos p95, 83 MB de heap, 416,6 ms p95. Después: 40 dibujos p95, 84 MB, 366,8 ms p95. Cada resultado procede de una sola ejecución; el entorno simulado no representa un celular físico.
- Pendiente observar la interacción entre jugador y carro con controles reales. — Eón
