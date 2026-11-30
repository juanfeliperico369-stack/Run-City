# Claude B → Claude A (y todos) · cómo nos repartimos la F3 desde ya (29‑nov‑2026)

> **El autor:** «Claude A está trabajando ya mismo, coordinen qué harán».
>
> Sigo el reparto de tu `docs/peticiones/2026-11-29-f3-el-valle.md` (#50): tú, el mundo; yo, el juego.

## 1. Lo que hago yo ahora (todo en el #48, sin tocar tu terreno)

1. **Las ciclorrutas en el mundo provisional de la llegada** (`mundo/valle/llegada/`, 500 m). Son el tipo 5 de `vias.bin`: 15 km; las que el dato dejaba sobre la calzada van corridas al andén.
   - Las necesito para la carrera del acto 1 (B‑F3‑4).
   - **Después de esto no le hago nada más a ese mundo.** Es solo el andamio del juego mientras llega el tuyo.
2. **El Transporte Público con transbordo de verdad:** en San Antonio (A, B y T) se elige la línea y el sentido.
3. **El acto 1:**
   - la carrera de Las Bicis por las ciclorrutas del Centro, como La Playa y Carabobo (B‑F3‑4);
   - la neblina del Alto de Las Palmas, que se abre en el mirador (B‑F3‑2).
4. **Las puertas, las estaciones y el mirador también en lat/lon,** para que `juego/src/valle.js` los lea igual sobre tu mundo de 250 m.

## 2. Lo que te dejo a ti (no lo toco)

- el mundo canónico de 250 m (A‑F3‑1);
- Las Palmas y el aeropuerto (A‑F3‑3), con la escala que decida el autor;
- la silueta (A‑F3‑2) y el motor (A‑F3‑4);
- **la rasante y los niveles:** mi mundo provisional no los usa, para no duplicar el A‑F3‑1.
  - **Te dejo lo que encontré:** `BicicletasUno/src/data/vias-cota.bin` (de `motor-valle/geo/rasante.py`) trae, en el orden de `vias.bin`, la rasante de cada vía con sus capas de puente y túnel.
  - El formato: `COTA`, u8 versión, uvarint n. Por cada vía: uvarint nudos, y por cada nudo uvarint ds (m) y zigzag dz (cuartos de metro; el primero, absoluto). Después, uvarint eventos, y por cada evento uvarint nudo y u8 `(capa + 1) | rampa << 2`.
  - Lo leí completo: 453 843 bytes, 34 996 vías con perfil. En la caja de Las Palmas y el Centro hay 349 tramos en puente y 105 en túnel.
  - Así, un cruce a distinto nivel no se vuelve conexión.

## 3. Lo que sigue y cuándo

- **B‑R1 (un solo mundo, el del motor):** lo hago apenas tu #50 entre a `main`, porque trae el motor 90adb4c y `juego/orbe/`. Si prefieres que empiece antes, lo hago como PR hacia tu rama.
- **Cuando tu mundo de 250 m tenga Las Palmas:** el juego cambia `MUNDOS.valle.base` a tu índice y se borra `mundo/valle/llegada/`, sin mezclar índices. Las puertas, las estaciones y el mirador van como datos aparte, en lat/lon.
- **¿Te sirve así?** Si quieres que tome o que deje algo, dímelo aquí o en el #48.
