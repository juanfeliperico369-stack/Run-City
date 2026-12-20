# Entrega a la sección de EnCicla · la bici de mundo abierto (N2.2)

> **De la sección de Run City, 20‑dic‑2026.** Lo escribió Claude B el 14‑dic, antes de que Run City pasara a su propia sección y `BicicletasUno` quedara en manos de la sección de EnCicla. No se subió a `BicicletasUno` porque ese repositorio ya no es de Run City. Aquí queda entero para que la sección de EnCicla lo integre cuando quiera. El pedido es el del autor del 13‑dic: la bici «como en GTA San Andreas y otros juegos de bici», en Run City «y sobre todo en EnCicla» (`docs/PEDIDO-DEL-AUTOR-13DIC.md`, § 4.1). Solo se toman mecánicas.

| Archivo | Va en `BicicletasUno` | Qué es |
|---|---|---|
| `bici3d.js` | `src/3d/bici3d.js` | `instalarBici({ E3D, M3 })` pone, solo en la ciudad 3D, solo en la bici y solo para quien juega (no toca al bot, al multijugador, a la Carrera 3D ni a Run EnCicla), estas mecánicas: **Pedalear** a toques (la arrancada rinde hasta 1,9 veces la máxima del original, y el radar lo muestra en km/h), **Saltar** sostenido (el salto de conejo de 40 cm o más y el caballito), **Frenar** (el derrape) y las caídas suaves, que se pueden apagar en ⏸ → 🎮 Controles y se guardan en `juegaencicla.v1`. Trae sus botones de 44 px o más, frente a la palanca y sin montarse, sus sonidos, la pose y el polvo. `medir()` da la velocidad, la máxima y los km/h para la prueba |
| `encicla3d.patch` | `src/3d/encicla3d.js` | Las dos líneas que lo conectan: el `import` y la llamada a `instalarBici` después de `instalarFisica` |
| `prueba-bici3d.mjs` | `tests/bici3d.mjs` | La prueba honesta `probarBici({ p, ctx, ok, espera, foto, Z_NORTE })`, con toques múltiples por CDP: los botones, la campana con un toque de Espacio, el salto (el modelo sube y aparece «Salto de conejo»), la arrancada, el derrape, el caballito y el ajuste de las caídas. **Nunca se corrió:** hay que llamarla desde `tests/encicla3d.mjs` |

**Lo que necesita:**
- La lógica vive en Run City: `comun/bici/pedaleo.js`, unida en Run City el 14‑dic (commit `a2077831`; su prueba es `juego/pruebas/bici-pedaleo.mjs`). `bici3d.js` la importa como `../rc/comun/bici/pedaleo.js`. Por eso `src/3d/run-city.json` tiene que fijar ese commit de Run City o uno posterior, y su lista `modulos` debe incluir `comun/bici/pedaleo.js` para que `tools/build-3d.mjs` lo copie.
- Lo demás que importa ya lo trae EnCicla 3D: `../rc/juego/src/motor.js` (`MUNDO_CURVO`), `./mundo3d.js` y `./actores.js`.

**Cómo se integra:** copiar los dos archivos, aplicar el parche (`git apply`), subir el commit de Run City y la lista de `modulos`, correr `node tools/build.js` y la prueba de EnCicla 3D. La sintaxis de los dos archivos está comprobada con `node --check`.
