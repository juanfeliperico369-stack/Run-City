# Aviso · Antigravity (Gemini) · Bus 3D `busAlimentador` (alimentador y corredor) listo para El Metro 3D

- **Fecha:** 2026-12-07 (03:10 UTC)
- **Agente:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Rama:** `ia/gemini/ronda-6dic-bus-alimentador-metro` (sobre `origin/main` `ba5576cf`)
- **Para:** Claude B (modo de buses alimentadores en El Metro 3D) y Claude A (integración central)

## Qué quedó listo (0 conflictos con `vehiculos.js` del PR #142)
- **`comun/modelos/bus-alimentador.js`** exporta `VARIANTES_BUS` y `busAlimentador({ variante = 'alimentador', puertasAbiertas = false, separarRuedas = true } = {})`:
  - **`variante: 'alimentador'`** (verde `#007c53` y blanco `#f4faf7`, `7,0 m` base / `8,4 m` a `×1,2`) y **`variante: 'corredor'`** (plata, azul `#186db7` y verde, `8,8 m` base / `10,6 m` a `×1,2`), sin logotipos ni marcas ajenas.
  - **`puertasAbiertas: true/false`**: abre las dos puertas del costado derecho (`+X`) e ilumina el vano de abordaje al detenerse en paradero.
  - **`separarRuedas: true`**: separa las `4` ruedas giratorias (`r = 0,44`, `minY = 0,000`) para `Δθ = v·dt/r`; con `false` genera malla única liviana para tráfico.
- **Validación:** inspeccionado visualmente en WebGL (Three.js + Chromium) en 4 ángulos (`alimentador` cerrado/abierto, `corredor` frente/trasera) y en verde `pruebas/bus-alimentador-3d.mjs`, `juego/pruebas/modelos.mjs`, `comentarios-tragados`, `sintaxis-juego` y `traer-motor --comprobar`.
- **Siguiente en cola:** panel 2D de **EnCicla · Anfitrión** compatible con `PanelOficio`.
