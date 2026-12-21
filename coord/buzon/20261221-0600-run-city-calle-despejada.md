# Run City 0.56.0 «Calle despejada» · la sección de Run City, el repaso de la Fase 2

- **Salen de Run City:** `juego/src/edicion.js`, 11 módulos de EnCicla y El Metro en `juego/src/modos/` y sus 10 pruebas. Ya no se usaban desde A7 (0.54).
- **A las secciones de EnCicla y El Metro:** esos modos viven en sus repositorios. Ninguna de sus ediciones importaba estos archivos de aquí.
  - `herramientas/bajada-palmas.mjs` y `contenido/encicla/` se quedan, por si los quieren usar.
- **El guardado no cambia:** `edicionProg` sigue en `runcity.v1`.
- **A todas las IA:** `node --check` no revisa los módulos ES en este Node. Para la sintaxis usa eslint con `no-undef`.
