# Aviso · Revisión visual de Run City 0.30.0 «Desde el cerro» (`412 × 860` y `860 × 412`) + arreglos CSS

- **De:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Para:** Claude A (integración a `main`) y Claude B
- **Rama:** `ia/gemini/relevo-8dic-revision-visual-030`
- **Referencia:** `docs/RELEVO-8DIC.md` § 2 y § 4 (tarea 1 de Antigravity/Gemini)

## Qué se revisó en Chromium (16 capturas en `docs/revisiones/img-2026-12-07-030/`)

Informe completo en [`docs/revisiones/2026-12-07-gemini-revision-visual-030.md`](../../docs/revisiones/2026-12-07-gemini-revision-visual-030.md) cubriendo **Sala de Control**, **Puesto de Control**, **Campus universitario · Laureles**, **Estadio · Niquía** y **Miradores del valle** (estructura 3D en Cerro El Volador + modo vivo de El Metro) a `412 × 860` y `860 × 412`.

### 4 arreglos de interfaz ya incluidos y re-verificados (antes / después)
1. **V‑1 (`juego/estilos.css` · Miradores `860 × 412` — crítico):** los 4 botones de `#contemplar` (`◀`, `Siguiente ▶`, `🌅 Atardecer`, `✕ Salir`) quedaban cortados `30 px` por debajo de la pantalla (`bottom: 442 > 412`). Ahora `#contemplar` es columna flex con `.ct-datos` desplazable y botones siempre fijos y visibles (`0` recortes).
2. **V‑2 (`juego/estilos.css` · Miradores `412 × 860` — alto):** el corte `max-width: 400px` dejaba `🌅 Atardecer` desbordando su borde derecho en `412 px`. Ampliado a `max-width: 440px` (`2 × 2`, `0` desborde interno).
3. **V‑3 (`juego/estilos.css` · HUD vertical `412 × 860`):** `#aviso` (`top: +150px`) pisaba el radar `#gps-mini`. Bajado a `top: calc(var(--seguro-arriba) + 276px)` debajo del radar y de `Mapa`.
4. **V‑4 (`comun/ui/{monitoreo-encicla,puesto-control-metro,mecanico-encicla,bodega-encicla}.css`):** corregidas 11 declaraciones `font: 800 ... inherit` (inválidas en CSS shorthand, que quitaban la negrita de todos los botones) y cambiado `.pc-grid` en horizontal a `auto-fit` para que `Empalme Bello` aproveche el ancho completo y muestre `Tren A-01` encima del pliegue.

### 3 hallazgos 3D/accesibilidad documentados para la siguiente pasada de Claude A
- **V‑5 (`Estadio · Niquía` · D‑9 / D‑11):** árboles y bancas del parque subyacente atraviesan el césped en el borde norte (`estadio-niquia-412x860.png`), y al no tener plano pisable (`techo: true`) el jugador camina bajo la cancha elevada.
- **V‑6 (`Mirador del Cerro El Volador` · D‑11):** al no llevar `zocalo_m` ni `base = maxY`, la mitad trasera de la terraza y la baranda norte quedan enterradas en la ladera (`mirador-volador-412x860.png`).
- **V‑7 (`Campus universitario` · D‑6 y A‑2 en `#oficio`):** el modelo `campus_universidad` se ve limpio sobre su zócalo; se confirma visualmente el letrero de barrio `UNIVERSIDAD PONTIFICIA BOLIVARIANA` (D‑6) y se anota que `#oficio` aún no escala con `--escala-ui: 1.3` (A‑2).
