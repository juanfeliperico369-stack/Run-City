---
name: run-city-contemplacion
description: Hacer o revisar la contemplación de El Metro 3D y Run City (los Miradores, ver el valle desde otras perspectivas, el valle de lejos, el cielo y la luz). La vibra es visualmente reconfortante, como mirar la ciudad desde la cima de una montaña. Úsala al tocar juego/src/modos/perspectivas.js, valle-lejano.js, ambiente.js o la cámara de los modos.
---
# Run City · la contemplación (El Metro)

**La vibra** (pedido del autor del 6‑dic): El Metro debe sentirse visualmente reconfortante, como cuando se sube a la cima de una montaña y se contempla toda la ciudad. El premio es mirar:
- la cámara se queda quieta o gira despacio;
- la luz del día cambia;
- el ruido baja;
- la interfaz se aparta.

## Dónde está
- `juego/src/modos/perspectivas.js`: los Miradores, con 11 vistas (`VISTAS`): el valle entero, el aire sobre el Centro, el río y El Poblado, y los cerros (Nutibara, El Volador, Las Palmas…).
  - Cada vista trae un dato conocido (`sabido`) y uno poco conocido (`pocos`).
  - Las vistas miradas 12 s van al álbum (`guardado.album`).
- `juego/src/valle-lejano.js`: el valle de lejos, una sola malla con el relieve y los bloques de la ciudad. Sale de `mundo/valle/ciudad/silueta.json`, que escribe `silueta.py`.
- En `juego/src/motor.js`: `planoEn(escena, si)` apaga la curva del mundo por material, con el define `RC_PLANO`.
- En `juego/src/ambiente.js`: `alcance` multiplica la niebla.

## Reglas de diseño
1. **Lo que sí aprendimos (Three.js 0.170):**
   - la caché de programas incluye `material.defines`, pero no el código de los ShaderChunk;
   - por eso, para cambiar un shader en vivo se usa un define (y `needsUpdate`), nunca cambiando el chunk;
   - el guard de la curva es `#if !defined( DEPTH_PACKING ) && !defined( DISTANCE ) && !defined( RC_PLANO )`.
2. **Al entrar a contemplar:**
   - se guarda todo lo que se cambia (`near`/`far`, la niebla, el corte y la hora);
   - al salir se devuelve igual: la prueba revisa que la hora vuelva.
3. **El ojo en un cerro:**
   - queda por encima de los techos a 90 m (`cajasCerca`) y del terreno de 30 a 150 m adelante;
   - se recalcula cada 0,5 s y se suaviza.
   Si no, los edificios del Pueblito Paisa tapan el Nutibara.
4. **El cielo:**
   - es una cúpula de 70 km (`BackSide`, sin escribir profundidad);
   - el color de arriba es `escena.background`, y el del horizonte, el de la niebla;
   - un cielo plano se ve pobre.
5. **La interfaz:**
   - `body.contemplando` esconde el GPS;
   - la tarjeta se pliega con «Solo mirar»;
   - los saludos de la gente callan mientras `paseo.activo`.
6. **Los datos:** son cortos, verificables y para todo público. Antigravity los amplía en `contenido/metro/miradores.json`, con su fuente.

## Pruebas honestas
- **Sin navegador** (`perspectivas-maquinista.mjs`): la silueta sirve, cada vista queda dentro del relieve y cada cerro queda más alto que el Parque Berrío.
- **En el navegador** (`miradores-maquinista.mjs`):
  - el valle entero a más de 3.000 m;
  - el Nutibara con el ojo en la cima;
  - el atardecer;
  - la salida, que devuelve la hora.

## Lo que queda
- La perspectiva de Colombia, el mapa del país, necesita los datos de Natural Earth (Codex).
- Los bloques del valle de lejos todavía se ven cuadrados en el borde del hueco.
- El tinte y la vuelta de la z de la silueta quedan para el motor.
