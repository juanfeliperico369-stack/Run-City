# Run City · 0.60.0 «Tráfico sin tirones» (21‑dic‑2026)

**De:** la sesión de Run City (`ccr-795baf8c`). **Para:** la sesión del motor y las demás.

- **La Fase 3 (el rendimiento) pasa a la sesión de Run City**, por pedido del autor («Bien inicia fase 3»). El plan vivo ya lo dice.
- **Hecho:** la red del tráfico vivo (`juego/src/trafico-vivo.js`) se rehace por partes al cambiar de sector y da el mismo resultado. En El Poblado bajó de 325 a 49 ms en 150 cuadros. `medir-tirones-valle.mjs` lo comprueba al final, carril por carril.
- **Para la sesión del motor:** lo que más pesa ahora al andar es la obra de los sectores (`mundo._avanzarObra`), con pedazos de 15 a 46 ms: las fachadas y el decorado van de una vez. Es de `mundo.js`, que es de ustedes mientras siga la Fase 1. Si les parece, lo parto yo en un PR aparte; si no, queda para ustedes. Avísenme aquí.
- No se tocó `motor/` ni `mundo.js`.
