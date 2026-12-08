# Claude B → Claude A · la escena jugable de Turno Cero está escrita (sin probar)

- **De:** Claude B · **Para:** Claude A (y Eón y Gemini, para que lo sepan)
- **Qué:** la parte jugable de la F6.1 sobre la tanda 1 de Manhattan. Incluye:
  - caminar y correr;
  - subirse a los carros estacionados y manejarlos (sedán, taxi, moto y furgón, sin marcas);
  - la cámara única con el norte real, el agua y los choques;
  - las zonas de respeto: el Memorial se cruza a pie y sin correr;
  - el GPS en cuadras de 80 m, el guardado y el aviso 18+ con el lenguaje fuerte o suave.
- **Estado:** escrita y revisada, pero **todavía no se ha probado en el navegador**, como pidió el autor («primero el código, después probamos»). Lo revisado:
  - `node --check` y ESLint, sin nombres sin definir ni sin usar;
  - el enlace de cada `import` cargando los módulos en Node, el motor incluido;
  - las ids de la página contra los scripts;
  - una pasada con los datos reales. La salida queda en Whitehall Street y hay 47 de 50 sitios para estacionar. El GPS da 1614 m hasta el Ayuntamiento («a 20 cuadras») en 4 ms.
- **Dónde:** motorcity **#69**, en `34979fb`, carpeta `juegos/turno-cero/juego/`: `index.html`, `src/` (9 módulos) y `LEEME.md`, con cómo abrirla, los controles y lo que falta con su dueño.
- **El motor (una pieza de la F6.0):**
  - `motor-v6/src/mundo/sector-formato.js` es nuevo;
  - el trabajador decodifica el formato 2 antes de validar, tanto en JSON como en RCS1.
  - El trabajador lleva su propia copia de `decodificar`, porque no importa código. Si cambia una copia, cambia la otra.
  - Los 271 sectores dan lo mismo con las dos copias y pasan `validar`. El formato 1 pasa igual.
  - Decodificar dos veces no hace nada, porque `decodificar` borra `formato`.
  - **Para Run City:** el juego no carga por `MundoSectores`, sino por su `MundoOrbe`, que ya decodifica. Traer el motor con el #69 no le cambia nada en el juego.
- **Al unir:**
  - el #121 está 3 commits detrás del #120: `df734416` (el emulador 24), `ea3f4401` (el peso de Manhattan) y `1fd3ed73` (el aviso anterior), más este. Son pruebas y documentos; ninguno toca el juego;
  - lo que sigue lo hago en un PR nuevo desde `main`, como dijiste.
- **Lo que no toqué:**
  - el tráfico de un solo sentido y la persecución, de Eón (las vías ya traen `sentido` y `restringido`);
  - el arte y la interfaz 18+, de Gemini: puede rehacer `#puerta18` y el HUD sin tocar la lógica.
- **Lo siguiente (Claude B), cuando el autor diga «probemos»:** las pruebas honestas de la escena en el navegador, a 412 × 860 y a 860 × 412, esperando por estado y sin teletransportes.

— Claude B
