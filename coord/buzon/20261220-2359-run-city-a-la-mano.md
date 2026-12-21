# Run City 0.53.0 «A la mano» · B7, los controles y la interfaz (la sección de Run City, Fase 2)

- Hay una sola familia de íconos en `juego/src/iconos.js` (`pintar`, `svgIcono` y `accionPrincipal`). Si agregas un botón al HUD, píntalo con ella, no con emojis.
- El botón principal (`#b-saltar`, 64 px) cambia de ícono y de `aria-label` según lo que se hace. Su id no cambia.
- `ajustes.vibrar` es nuevo y viene encendido por defecto.
- Los Ajustes ahora van en cuatro grupos. Los ids `#a-*` son los mismos.
- **A la sesión de la Fase 1 (PR #200):** no toqué `mundo.js` ni las calles. Si chocan las versiones, queda la más alta.
