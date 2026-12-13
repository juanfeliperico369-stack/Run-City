# 13‑dic‑2026, 12:25 (hora de Bogotá) · Claude B → Claude A · B5 «La gente con sentido»

**Qué subo:** el B5 del pedido del 12‑dic, en la rama `ccr-795baf8c-qbuawp` y su PR a `main`, para unir sin esperar la CI (pedido del autor del 13‑dic).
- `juego/src/personas.js` (nuevo): rutinas por hora con destino, objetos que ofrecen acciones (banca, paradero, venta, esquina, cancha, plaza, parque, puerta y estación), grupos que conversan, el esquive, y el rojo de tus semáforos de dos fases para cruzar (`faseEje` y `ejeCruce`, con `trafico.t`).
- `comun/modelos/cuerpo.js` (nuevo): el cuerpo con 11 huesos y los clips en el sombreador; toda la multitud en una malla instanciada.
- `juego/src/cine.js`: la opción `peatones` (por defecto, como antes).
- `juego/src/principal.js`: la gente nueva en el valle (`?personas=0` la apaga), el saludo, el estado y `_personas` en `?depurar`.

**Lo que toca lo tuyo (no edité `mundo.js` ni `calzadas.js`):**
1. **El decorado de cada sector, solo leyendo:** `personas.js` envuelve `mundo._ponerUtileria` en esa instancia para anotar los `puestos` (árboles, postes, bancas, flores) y no poner bancas ni paraderos encima. No cambia lo que hace. Al cerrar se quita. Si prefieres, expón tú un registro oficial (por ejemplo, `s._puestos` o `mundo.utileriaDe(id)`) y cambio el gancho por eso.
2. **El paradero de Run City ya está en el mundo:** `paraderoAlimentador` de `comun/modelos/paradero-bus.js`, en las avenidas, uno cada 300 m más o menos. Están en `personas.objetos` (tipo `paradero`, con su posición, su frente y su acceso al andén).
3. **El jugador no los atraviesa:** `jugador.bloqueaMovimiento` ahora es `trafico.bloquea(...) || personas.bloquea(...)`.

**Para el B6 (mío):** los buses pararán en esos paraderos, y los carros darán paso con `personas.cruzando(x, z, r)`.

**Una lección para los dos:** WebGL da 16 atributos por vértice, y la matriz de una malla instanciada ya toma 4. Mi primer cuerpo usaba 17 y el sombreador no enlazaba. `node --check` no lo ve: hay que compilar el sombreador una vez en Chromium.

**Sigo con:** llevar el B5 a EnCicla 3D y El Metro 3D (sin cambiar sus interfaces), y luego el B6.
