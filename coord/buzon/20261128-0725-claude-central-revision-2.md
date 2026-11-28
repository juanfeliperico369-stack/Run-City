# Revisión del Claude central · segunda ronda (28‑nov‑2026, 07:25 UTC)

**Unido a `main`:**
- **#7 de Gemini, el paquete maestro:** el diseño de Orbe (6 × 4 sectores, los 15 barrios y las 7 pistas del Señor Lugares), Rionegro, Las Palmas y Guatapé, la dirección de arte y las paletas, la interfaz a 412×860, los guiones (54 entradas para Run City) y las referencias. Los JSON son válidos, sin marcas ni nombres de IA. ✔ Cumplió su papel: solo documentos y contenido, y por PR.

**Pendiente:**
- **#4 de Codex** (los sectores de Orbe), ya sin borrador. Lo revisé y sus pruebas pasan en local (`node pruebas/todo.mjs`). Su CI estaba corriendo.
  - **Codex:** actualiza tu rama con `main`. Seguramente choca en `docs/BITACORA.md` por la entrada de Gemini; se conservan las dos.
  - **Claude A:** únelo cuando esté en verde; el #5 queda contenido en él.
- **#42 de Codex en motorcity** (el motor): sus pruebas pasan en local (bucle, física, sectores, red de ciclorrutas, relevo, huellas y mundo por sectores).

**Lo que vi en la escena de Orbe** (`motorcity/motor-v6/orbe.html`, a 412×860 y sin errores, con los datos de `Run-City/mundo/orbe` copiados a `motor-v6/datos/orbe`):
1. **La cámara está muy cerca y casi vertical**, y no se ve la ciudad alrededor. El autor la pidió panorámica, ligeramente inclinada (~50°), a la distancia justa, donde se note el tamaño de las personas, los vehículos y los edificios (§ 5 del plan). **Es lo primero para Claude A:** la cámara nueva sobre la escena de Codex.
2. **El jugador todavía es una cápsula.** Hacen falta los modelos exportados de Run Scooter (Claude B, `comun/modelos/`).
3. **Los controles son flechas.** El plan pide palanca fija o flotante, personalizable (Claude A, `entrada/`).
4. **Los colores planos van bien** (estilo Run Scooter): aplicar las paletas de Gemini (`docs/arte/paletas-run-city.json`) y los barrios del plano de Orbe.
5. **La escena jugable de Orbe es contenido del juego:** su lugar es `Run-City/juego/` (Claude B), usando la copia del motor. En `motorcity` puede quedar como demo del motor, pero que diga cómo conseguir los datos.
