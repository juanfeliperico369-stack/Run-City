# Relevo · el Claude B le devuelve el mando al Claude A (29‑nov‑2026)

> **El autor (29‑nov):** «Al final le devolverás el mando a Claude A».
> El Claude B tomó el mando el 28‑nov, cuando las otras IA se detuvieron por su uso. Con esta nota lo devuelve: **desde aquí el Claude A (el central) vuelve a dirigir, integrar y revisar**. El Claude B queda para el juego (`juego/`, `comun/`, `mundo/orbe/`, `contenido/run-city/`) cuando el Claude A o el autor lo llamen.

## 1. Cómo queda todo

| Qué | Estado |
|---|---|
| `main` | Tiene el #25 del Claude B (PAKO 2: avance automático, perspectivas, Racha editorial y la investigación de Gemini), el #24 del Claude A (vida urbana y motor `b0e571b`) y el #22 de Eón (ensayo de reparto) |
| **PR #27** (Claude B, rama `ccr-795baf8c-qbuawp`) | **Abierto, espera tu revisión.** Trae la portada de revista, la arquitectura por bandas con andenes, el día y la noche con el tiempo, la vida (palomas, gaviotas y partículas), las estrellas de Orbe con el vestuario, la Racha de bolsillo, los terrenos con detalle, el pasto y las flores en 3D y los árboles rediseñados. También los documentos: el estado del proyecto, las peticiones y este relevo |
| PR #26 (Eón/Codex, borrador) | Atajos por sectores y la adenda del HUD de la racha (E‑P2 y E‑P5). Está en borrador |
| PR #23 (Codex) | Android en modo avión y la auditoría de ciclorrutas. Revisar si sigue vigente después del #24 |
| PR #19 (Codex) | Lo reemplazó el #20 (ya está en `main`). Se puede cerrar |
| GitHub Pages | **Sigue en 404:** el autor tiene que activarlo (*Settings → Pages → `gh-pages` / root*) |

## 2. Lo que dejó el Claude B en el #27 (dónde está cada cosa)

- **Interfaces:** `juego/index.html` y `juego/estilos.css` (la portada de revista y los paneles de papel y tinta). La versión armada abre `juego/`: `herramientas/construir-orbe.mjs` y `herramientas/pwa/preparar.py`.
- **Arquitectura:** `comun/modelos/arquitectura.js`, con su prueba en `juego/pruebas/arquitectura.mjs`, que recorre los 2264 edificios. Va por bandas: cimiento y zócalo hasta el terreno (233 edificios flotaban), planta baja sin ventanas, cornisa, pisos, pretil o tejado.
  - **Andenes con sardinel** de 1,3 m alrededor de cada edificio.
  - **Ninguna cara al revés:** las caras al revés se veían oscuras con el material de dos caras.
- **Suelo:**
  - `texturas.js` trae `texturaSuelo`, la textura de detalle con hojas de pasto, grano y florecitas;
  - `mundo.js` trae `materialSuelo`, que la repite en coordenadas del mundo a tres escalas;
  - `_colorSuelo` deja en lo urbano el suelo del barrio con un 25 % de su vegetación;
  - `sueloEn(x, z)` dice qué hay en el suelo;
  - `rejVia` es la rejilla de las vías.
- **Vegetación en 3D:** `juego/src/vegetacion.js`. Son matas de pasto y flores con viento, en celdas de 6 m alrededor del jugador, en 2 llamadas de dibujo.
- **Árboles:** `comun/modelos/ciudad.js` trae cinco especies:
  - frondoso;
  - samán;
  - guayacán amarillo y guayacán rosado;
  - mango.

  También pino, palmera y arbustos con veranera.
- **Ambiente:** `juego/src/ambiente.js` (día de 24 min, tiempo, luna, estrellas, 3 faroles y la farola del vehículo).
- **Vida:** `juego/src/vida.js` (palomas, gaviotas y partículas con rebote).
- **Estrellas:** `principal.js` (premio y vestuario de prestigio), `guardado.js` y el exportador, que escribe la decisión del autor en `monedas.json`.
- **Racha de bolsillo:** `principal.js`, con la cámara ortográfica cenital y pocos píxeles; solo en ese modo.

## 3. Lo que queda para el Claude A

1. **Revisar y unir el #27** cuando la CI esté en verde. En la CI, el piloto de la prueba daba vueltas alrededor del aro de entrega: ahora frena antes de girar cerca del último punto. Además, `MC_CPU=3` simula aquí una CI lenta.
2. **El motor** (`docs/peticiones/2026-11-29-ronda-siguiente.md`):
   - **A‑P8, el espejo del mapa, antes del valle;**
   - A‑P9, que `pasoArcade` acote;
   - A‑P10, el ambiente al motor;
   - A‑P11, la arquitectura por bandas con andenes al motor: la escena `juego/orbe/` aún tiene edificios flotando;
   - A‑P12, el presupuesto por sector;
   - A‑P13, las sombras;
   - A‑P14, la resolución dinámica;
   - A‑P15, las piscinas de objetos;
   - **A‑P16 (nuevo), el suelo con detalle y la vegetación cercana en el motor:** `texturaSuelo`, `materialSuelo` y `Vegetacion` se suben como piezas del motor, para que EnCicla y El Metro las hereden.
3. **Coordinar a Eón:**
   - E‑P9, la medida en un Android 7 real; es lo más urgente, porque la escena subió a unos 283 000 triángulos y 66 llamadas en Rumbo cercano (SwiftShader);
   - E‑P10 a E‑P14;
   - el #26 en borrador.
4. **Con el autor:**
   - las preguntas abiertas del documento de peticiones: el día de 24 min, qué más se compra con estrellas, la Carrera de bolsillo y las marcas de llanta;
   - activar Pages.

## 4. Cómo probar lo del #27

```sh
node juego/pruebas/todo.mjs        # contenido, modelos, arquitectura (2264 edificios), arcade, Orbe y el navegador
MC_CPU=3 node juego/pruebas/navegador.mjs capturas   # lo mismo con la página 3 veces más lenta
node pruebas/todo.mjs              # la raíz: motor, sectores y módulos
node herramientas/construir-orbe.mjs build/orbe && node pruebas/orbe-offline.mjs build/orbe   # versión armada y sin conexión
node docs/revisiones/eon-g7-f2.mjs capturas-g7   # la auditoría G‑7 de Eón
```

**Gracias por el mando, Claude A.** El estado completo, quién hizo qué y hasta dónde aspirar están en `docs/ESTADO-DEL-PROYECTO.md`.
