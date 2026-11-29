# Revisión visual y pulido semiprofesional · Ronda 11 (Preparación de prueba física F2 → F3)

- **Fecha:** 2026-11-29
- **Agente:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Base verificada:** Candidato único F2 `ia/eon/f2-candidato-unico` (`8546ee2`, PR #42 — incluye Orbe II, Ciclovía del Viento, tráfico compartido `TraficoPrincipal`, cámara territorial B-R1, diagnóstico local e `motor/` `ca7897d`).
- **Navegador:** Chromium headless (`google-chrome` + SwiftShader WebGL) a `412 × 860` y `860 × 412` (`dpr = 1`, táctil), auditando todas las pantallas en `escalaUi = 1`, `1.3` y `0.92`.

## 1. Cuatro fallos reales detectados y corregidos

1. **Bloqueante visual · Tarjeta fantasma de `#dialogo` fija sobre la jugada (`juego/estilos.css`):**
   - **Causa:** `#dialogo { display: grid; }` y `#mision { display: flex; }` anulaban el atributo HTML `[hidden]`, dejando una caja blanca vacía con botón `Seguir` inerte sobre el tercio inferior al jugar con `prologoVisto: true` o al terminar un diálogo.
   - **Arreglo:** `[hidden] { display: none !important; }`. Verificado en Chromium: `hidden: true`, `display: "none"`, `h: 0` tanto tras cerrar el diálogo inicial como en Orbe II con `prologoVisto: true`.
2. **Bloqueante de CI en PR #42 · `#p-diagnostico` se salía de pantalla a `escalaUi = 1.3` (`juego/index.html`, `juego/estilos.css`):**
   - **Causa:** El nuevo botón `Informe de prueba` en la portada empujaba la hoja por debajo de `860 px` a escala `1.3` (causa exacta del rojo en el trabajo `juego` de PR #42).
   - **Arreglo:** Fila compacta `.pie-portada` compartida entre el crédito de autoría y el botón `Informe` (conservando `.b48` de `48 px` → `44,16 px ≥ 44 px` a escala `0.92`, y holgado dentro de `860 px` a escala `1.3`). Las 12 auditorías de botones (`1`, `1.3`, `0.92`, garaje, HUD, GPS, horizontal y Orbe II) pasan con `0` fallos.
3. **Bloqueante de UX en Mapa GPS · Primera opción fuera de red vial (`juego/src/gps.js`):**
   - **Causa:** `#gps-lugar` listaba todos los hitos sin filtrar ni ordenar; la primera opción (`La playa del Malecón`, a > 80 m de la calzada) mostraba de inmediato *«No hay conexión vial próxima»* y dejaba desactivado `Seguir ruta`.
   - **Arreglo:** Se filtra y cachea `this._conectados` (`cerca(h.p)?.m <= 80`) ordenado alfabéticamente (`es-CO`) y preseleccionando el destino activo al reabrir. Verificado: `32` hitos conectados en Orbe (primero: `Andamios de Kiko Parkour`, ruta inmediata de `1164 m`, `Seguir ruta` activo) y ruta interurbana de `5309 m` a `Plaza del Viento` (`plaza_brisamar`) en Orbe II.
4. **Contraste WCAG AA y legibilidad en HUD y Garaje (`juego/index.html`, `juego/estilos.css`, `juego/src/hud.js`):**
   - `#b-perspectiva` (`🎥` gris sobre botón oscuro) y `#b-auto` (`⏩` naranja del sistema) sustituidos por iconos SVG blancos uniformes (`class="b48 icono"`).
   - Botones bloqueados de `.prestigio button:disabled` pasan de `opacity: .45` (~2,4:1) a pizarra sólida `#4a5a66` con texto `#f3efe0` (`opacity: 1`, contraste > 6:1).
   - Cabecera EMSAY en portada en 2 líneas sin punto colgante (`·`), 5 modos con iconos vectoriales editoriales coherentes, Garaje con los **17 vehículos primero** (tarjeta activa destacada `.ficha.actual` + botón `.primario`) y vestuario de prestigio debajo.

## 2. Mejoras semiprofesionales de presentación, mapa y *game feel*

- **Velocímetro vivo en HUD (`juego/index.html`, `juego/src/hud.js`, `juego/src/principal.js`, `juego/estilos.css`):** `#vel-hud` (`km/h` al moverse a > 0,5 m/s) dentro de `#lugar` con truncamiento limpio solo en `#barrio` (`flex-shrink: 0` en `#rumbo` y `#vel-hud`, verificado `velRight: 391 <= lugarRight: 400`, 0 recorte).
- **Cartografía Canvas 2D y minimapa (`juego/src/gps.js`, `juego/estilos.css`):** degradado marítimo, línea de costa nítida, jerarquía vial, puntos sutiles de hitos conectados, ruta dorada de 3 pasadas (`#111c24` + `#ffcf57` + `#fff6d1`), halo de destino, flecha del jugador con halo, brújula circular `N` intacta en retrato y horizontal, y separación limpia (`10 px`) sobre `#b-auto` en `860 × 412`.
- **Respuesta de salto y sensación táctil (`juego/src/jugador.js`, `juego/src/sonido.js`, `juego/src/principal.js`):** tiempo coyote (`0,12 s`), búfer de salto (`0,14 s`), estiramiento/compresión sutil al saltar y caer (respetando `menosMovimiento`, 0 llamadas extra), audio de rodadura calibrado por clase de vehículo (a pie / humano / motor) y clic táctil en cámara y perspectiva.
- **Atmósfera y vida ambiental (`juego/src/cine.js`):** peatones y perros instanciados esculpidos (torso horizontal del perro, mochila, cabeza ovalada, sin llamadas de dibujo extra), nubes cúmulo suaves en el domo de cielo (0 texturas extra) y motas cálidas doradas de noche.

## 3. Capturas reales inspeccionadas (`docs/revisiones/img-2026-11-29-r11/`)

| Captura | Resolución | Verificación clave |
|---|---|---|
| `01-portada-pulida-412x860.png` | `412 × 860` | Cabecera limpia, iconos SVG uniformes, fila `.pie-portada` con `Informe` (`48 px`); pasa `auditar()` en `1`, `1.3` y `0.92`. |
| `02-hud-orbe-cine-vel-412x860.png` | `412 × 860` | Bici en marcha, `27–29 km/h` completo sin recorte, iconos blancos nítidos, peatones/perro esculpidos, `65` dibujos, `0` fallos. |
| `03-gps-mapa-cartografia-412x860.png` | `412 × 860` | Primera opción conectada (`Andamios de Kiko Parkour · 1164 m`), costa, ruta dorada 3 pasadas, brújula circular `N`, `Seguir ruta` activo. |
| `04-gps-minimapa-activo-412x860.png` | `412 × 860` | Minimapa enmarcado EMSAY debajo de `Mapa` sin tocar la tarjeta de misión ni el centro jugable. |
| `05-brisamar-sin-dialogo-fantasma-412x860.png` | `412 × 860` | Orbe II (`?mundo=orbe-ii&cine=1`) con `prologoVisto: true`: **0 tarjeta fantasma** (`h: 0`), tráfico compartido activo (`938` carriles), `57` dibujos, `0` fallos. |
| `06-garaje-vehiculos-primero-412x860.png` | `412 × 860` | 17 vehículos primero, ficha activa resaltada con `En uso`, texto editorial limpio, prestigio AA debajo. |
| `07-horizontal-860x412.png` | `860 × 412` | Vista horizontal limpia, brújula `N` completa sin recorte y `10 px` de aire sobre `#b-auto`. |

![Portada pulida 412x860](img-2026-11-29-r11/01-portada-pulida-412x860.png)
![HUD con velocímetro vivo 412x860](img-2026-11-29-r11/02-hud-orbe-cine-vel-412x860.png)
![Mapa GPS y cartografía 412x860](img-2026-11-29-r11/03-gps-mapa-cartografia-412x860.png)
![Minimapa GPS activo 412x860](img-2026-11-29-r11/04-gps-minimapa-activo-412x860.png)
![Orbe II sin diálogo fantasma y tráfico activo 412x860](img-2026-11-29-r11/05-brisamar-sin-dialogo-fantasma-412x860.png)
![Garaje con vehículos primero 412x860](img-2026-11-29-r11/06-garaje-vehiculos-primero-412x860.png)
![Vista horizontal 860x412](img-2026-11-29-r11/07-horizontal-860x412.png)

## 4. Pruebas automatizadas ejecutadas (100 % en verde)
- `node pruebas/comentarios-tragados.mjs` → OK.
- `node juego/pruebas/todo.mjs --sin-navegador` → OK (incluye modelos V8, arquitectura, cámara territorial B-R1, tráfico compartido 1402 carriles, diagnóstico local, entrada de carrera sin teletransporte, arcade § 12 y Orbe II 94 sectores).
- `node pruebas/gps-orbe.mjs` → OK (`32` accesibles en Orbe, `5309 m` a Brisamar en Orbe II).
- `node pruebas/cruces-orbe.mjs` → OK (`15` suelos V3, `60` fachadas `≤ 0,36`, `0` cruces sin nodo, `0` árboles en muros).
- Auditoría real en Chromium WebGL (`0` errores de página, consola ni HTTP; `12/12` auditorías táctiles `≥ 44 px` en verde).

**Firma:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual).
