# Los diez repositorios del video (25‑dic‑2026)

El autor mandó un video de Instagram con diez repositorios de código abierto «de los juegos AAA» y dijo: «Podrías usar los siguientes repositorios a tu trabajo si te conviene algo». Se miró cada uno contra Run City, que corre en el navegador y en Android con three.js, en celulares modestos.

| Repositorio | Qué hace | ¿Para Run City? |
|---|---|---|
| meshoptimizer | Aligera y ordena mallas 3D | 🔄 **Se probó** (1.3.0, licencia MIT). Llevó a encontrar la malla más pesada del juego. La solución que quedó es propia y rinde más (abajo) |
| recastnavigation | Caminos para personajes y multitudes | ⏳ Guardado. Hay versión web (0.44.0, MIT, unos 2 MB). La gente ya camina por los andenes de los datos. Serviría si un día hay multitudes en plazas o persecuciones a pie |
| JoltPhysics | Física de cuerpos | ⏳ Guardado. Hay versión web (1.1.2, MIT). El manejo arcade y los choques son propios y ya están afinados: cambiarlos sería rehacer todos los vehículos. Serviría para algo nuevo con muchas piezas que se caen |
| Effekseer | Explosiones y efectos | ⏹ Run City no es de combate; las chispas, el humo y la lluvia ya son propios |
| FastNoise2 | Ruido para generar terreno | ⏹ El terreno del valle sale de datos reales |
| material-maker | Texturas por nodos | ⏹ Las fachadas se dibujan en el teléfono, sin archivos |
| ozz-animation | Animación de esqueletos | ⏹ Los personajes se animan con código propio, sin esqueletos |
| Terrain3D · godot_voxel | Terreno y cubos para Godot | ⏹ Solo sirven en Godot |
| The-Forge | Motor gráfico para consolas y PC | ⏹ No es para el navegador |

## Lo que salió de probar meshoptimizer
- **El hallazgo:** en el Alto de Las Palmas, un cuadro dibujaba unos 335.000 triángulos, y el valle de lejos ponía 135.618 en una sola malla de 61 × 66 km. Se dibujaba entera, también lo que quedaba a la espalda.
- **Con meshoptimizer:** aceptando 10 m de error, su suelo bajaba de 88.508 a 70.458 triángulos (20 %). A 20 m bajaba a la mitad, pero las lomas se deforman.
- **Lo que quedó** (`juego/src/valle-lejano.js`): la misma malla en 90 trozos, y cada cuadro solo dibuja los que la cámara alcanza (de 1 a 6). El cuadro baja a unos 209.000 triángulos, el 38 % menos, sin deformar nada y sin librerías.
- **La prueba:** 18 vistas a tres alturas, con y sin el recorte: ningún píxel distinto.

No se agregó ninguna dependencia al juego.
