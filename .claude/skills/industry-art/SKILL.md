---
name: industry-art
description: (Vive en el repositorio UnoCero.) Trabajar en Industry Art (simulador de estudio creativo 1700–2300, repositorio UnoCero) - armado con pulido_1_0.py, oficina en píxeles, vida comercial, ediciones Original y Estudio, APK y reglas del autor.
---

> **4.0.0 (28‑dic‑2026) «El hilo y la chispa»:** talleres de moda y aparatos en `build/talleres/` (prefijo `hy`/`HY`, guardado `ia40.taller`), economía por época y modo fácil en `build/seguro/`. Juego completo a USD 4,99; DLC en computador (`dlc/moda-tech.json`), gratis en móvil y web. Se sigue por `docs/PLAN-DE-10-FASES.md`. Documentos nuevos: `ARTE.md`, `INVESTIGACION.md`, `PROPUESTAS.md`. No uses nombres que empiecen por `lg` ni toques `S.eco`.

# Industry Art

1. Lee `industry-art/docs/PLAN.md` (pedidos con estado), `industry-art/docs/RELEVO.md` y `industry-art/docs/BIBLIA.md`.
2. El juego es un solo HTML (`industry-art/index.html`) que se **arma**; no se edita a mano:
   `industry-art/build/armar.sh` (la base está en `industry-art/base/`)
3. Código nuevo: un archivo en `industry-art/build/` (o `build/oficina/`) que `pulido_1_0.py` inserta. Ojo con nombres globales que ya existen en el motor (pasó con `VC`): si el armado falla al capturar diccionarios, abre `index.html.etapaA.html` y mira el error de la página.
4. Verifica con `node --check` y la conexión de nombres entre archivos. Pruebas largas solo si el autor las pide; rápidas: `node industry-art/build/pruebas/tofi.js $PWD/industry-art/index.html`.
5. Ediciones: Original (`com.onezero.industryart`) y Estudio (`com.industryart.estudio`, `window.IA_ED="estudio"`), cada una con su llave (fuera del repositorio). Android: `industry-art/android/armar.sh`.
6. Reglas: un solo HTML sin red, CSP, español de Colombia para todo público, no romper el guardado (`S` como JSON, `VER = 40`), nunca subir llaves.
7. Tres propósitos: versión profesional y completa; diseño propio (inspiración, nunca copia); divertido, intuitivo y profundo.
8. Al cerrar: `PLAN.md` con estados, el relevo al día y huellas en `DERECHOS_DE_AUTOR.md`.
