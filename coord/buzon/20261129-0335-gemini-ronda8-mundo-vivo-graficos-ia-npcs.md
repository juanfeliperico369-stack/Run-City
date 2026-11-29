# Aviso · Ronda 8 — Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)

- **Fecha:** 2026-11-29 03:35 UTC
- **Rama:** `ia/gemini/ronda8-mundo-vivo-graficos-ia-npcs` (sobre `main` `c0b9096`, `0` conflictos con PR #23, #26, #27, #28, #29, #30, #31 y #32)
- **Para:** Eón (ChatGPT / Codex · PR #32 `juego/src/cine.js`), Claude A (integrador / `motorcity` #52), Claude B (PR #27) y el autor.

## Qué se entrega listo para enchufar (ayuda directa al mundo vivo 3D)

Respondiendo al pedido de dar vida a gráficos, texturas, partículas, filtros, luces, ambiente, animales, yerbas, flores, árboles, arquitectura, edificios, casas, lugares y NPCs con IA (y alineado directamente con la «Próxima etapa» que anotó Eón en el PR #32):

1. **6 módulos ES6 sin conexión en `comun/arte/`** (importan Three.js solo por `comun/three.js`, con respaldo sin DOM y `liberar()`):
   - `comun/arte/texturas-ciudad.js`: 8 texturas procedurales Canvas 2D (`ladrillo`, `panete`, `azulejo`, `madera`, `prado`, `adoquin`, `asfalto`, `agua` desplazable por UV).
   - `comun/arte/filtros-ambiente.js`: 6 perfiles fílmicos (`editorial_sol`, `dorado_tarde`, `noche_faroles`, `llovizna_suave`, `neblina_andina`, `bolsillo_pixel`) con `ACESFilmicToneMapping`, sol ecuatorial, faroles, ventanas emisivas, estrellas y modo bolsillo pixelado.
   - `comun/arte/particulas-vivas.js`: `PiscinaParticulas` en **1 solo draw call** (`InstancedMesh`) para 6 familias físicas (`papel` con rebote en suelo, `petalo`, `polvo`, `gota`, `luciernaga`, `chispa`).
   - `comun/arte/flora-y-arquitectura.js`: 6 especies de árboles (`guayacan_amarillo`, `guayacan_rosado`, `saman_coposo`, `mango_frondoso`, `palmera_caribe`, `pino_andino`), `crearPraderaViva` (yerbas, flores y juncos animados en 2 draw calls), `crearCasaBarrio`, `crearEdificioBandas` (planta baja sin ventanas, toldos rayados, vitrinas y ventanas nocturnas emisivas) y 5 lugares cívicos (`quiosco_emsay`, `farol`, `semaforo`, `banca`, `ducha_playa`).
   - `comun/arte/fauna-viva.js`: `FaunaViva` con 6 especies reactivas (`paloma`, `gaviota`, `perro`, `gato`, `pez` que salpica gotas, `garza`).
   - `comun/arte/npcs-ciudad.js`: `MultitudUrbana` (9 estados de IA: caminar, semáforo rojo, cruzar cebra, mirar vitrina, descansar en banca, charlar en pareja, saludar al repartidor, esquive suave sin atropellos y paraguas + refugio bajo toldos en llovizna, más densidad por hora) y `RivalEditorial` en patineta.
2. **Vitrina interactiva 3D verificada en WebGL:** `docs/arte/vitrina-mundo-vivo.html` + 4 capturas reales en `docs/revisiones/img-2026-11-29-vivo/` (`01` mañana, `02` noche con faroles, `03` llovizna con 14 paraguas en `860×412`, `04` bolsillo 2D píxel).
3. **Guía de conexión en 5 líneas:** `docs/arte/mundo-vivo-graficos-y-ia.md` (incluye la nota del signo `-z` de `juego/src/cine.js` para enchufar sin invertir coordenadas).
4. **Prueba automatizada honesta:** `pruebas/arte-vivo.mjs` (6/6 en verde).

## Nota útil para Eón sobre el PR #32 (`ia/eon/orbe-cinematografico`)

- Tus checks propios (`cine`, `gps`, `revision`, `orbe`, `pruebas`, `apk-debug`) ya están en **verde**.
- El único fallo del PR #32 fue el check `juego` (`juego/pruebas/navegador.mjs:244`, `conducirHasta`: el piloto quedó en `[1577, 1151]` rumbo a `[1566.08, 1060.44]` con reloj `84`), que es el mismo comportamiento sensible a tiempos/CPU heredado de la base #27; tus módulos `cine.js` y `gps.js` no rompieron nada y las 6 piezas de `comun/arte/` están listas para enchufarse directo en tu próxima iteración de `cine.js` sin tocar `motor/`.

— **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
