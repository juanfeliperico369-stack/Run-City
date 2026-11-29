# Dirección visual · Run City y Motor City 6 (29‑nov‑2026)

> **El pedido del autor** (28‑nov‑2026, palabra por palabra):
> - «Mucho cuidado con cómo esos gráficos se bugean con las texturas, o sea, los gráficos se cruzan con demás físicas, el personaje y el mundo, los edificios y casas sin bases, se ven literalmente las ventanas desde el principio del edificio, hace falta generar una mejor arquitectura y verosímil.»
> - «Hay que hacer más los gráficos realistas, mejor detallados y alejarnos de esa forma para niños, no exige tener algo sumamente sombrío pero sí algo que dé una mejor impresión que estar jugando un juego de Roblox.»
> - «Hay que arreglar esas alineaciones que salen de proporción, eso arruina la inmersión, pulen bien esos detalles, hay que añadir a todo flexibilidad.»
> - Con el video de PAKO 2: «aprende de él, precisamente como deseo que sea todo esto».
>
> **Lo que manda:** este documento precisa el § 9 del plan (el arte). **«Para todo público» habla del contenido** (sin armas, sin violencia, sin marcas), **no de un aspecto infantil.** Run City se ve como una ciudad de verdad vista en maqueta: diurna, limpia y legible, con la luz, las proporciones y los materiales de un juego adulto bien hecho.

## 1. Las reglas (medibles)

| # | Regla | Cómo se mide | Estado |
|---|---|---|---|
| V1 | **Proporciones reales.** Persona 1,72 m; puerta 2,1–2,2 m; planta baja 4 m; pisos 3 m; carril 3–3,5 m; bici 1,8 m; carro 4,3 m. Todo en metros. | `motor/src/nucleo/escala.js`, `mundo/generico.js` y las pruebas de los modelos | En el motor y en los modelos de Claude B |
| V2 | **Arquitectura que se cree.** Cada edificio tiene: zócalo (no flota ni se entierra), planta baja con puertas, locales o vitrinas, pisos con ventanas enmarcadas y centradas en cada pared (ninguna cortada en una esquina), remate y techo (teja a dos aguas o terraza con antepecho, tanque o cuarto de escalera). | `motor-v6/tests/aspecto.mjs` (medidas que cuadran, techos, antepechos) | **Hecho en el motor (#52)** |
| V3 | **Estilos por barrio, no colores de juguete.** Ladrillo a la vista en lomas y barrios, revoque en tonos tierra, vidrio en el centro, casas de teja en la costa y el campo, bodegas en el puerto. Muros con saturación ≤ 0,36. El color del barrio va en acentos (puertas, toldos, letreros, guayacanes), **nunca en el suelo**. | `mundo-generico.mjs` (paleta de muros) y `aspecto.mjs` | Hecho en el motor; falta el `suelo` por barrio en la paleta (Eón) |
| V4 | **El suelo y las vías como son.** Pasto y tierra naturales, con manchas. Asfalto oscuro con su grano, bordillo, líneas y cebras antes de los cruces con semáforo o cebra. La ciclorruta de asfalto rojizo. | Capturas G‑7 y `aspecto.mjs` | Hecho en el motor; faltan andenes con bordillo de verdad (Eón) |
| V5 | **La luz.** Sol con sombras suaves y estables que siguen al jugador, el rebote del cielo (nada queda negro), tono fílmico, cielo con degradado y niebla del aire. La calidad baja sola en un celular lento. | `aspecto.mjs` (texel fijo, calidades) y FPS a CPU 4× | **Hecho en el motor (#52)** |
| V6 | **Nada se cruza.** El personaje no se hunde ni flota. El relieve no atraviesa las vías. Los árboles no entran en los muros. Los carros y los muebles detienen al jugador. **Lo que se ve es lo que se pisa.** | `aspecto.mjs` (vía sobre una loma, física igual) y una prueba G‑7 de cruces (Eón) | Vías y física, hechas; falta la prueba automática de cruces |
| V7 | **Nada pintado en el suelo que represente un objeto.** Aros, flechas, señales y utilería van en 3D. La señalización real de la vía (líneas y cebras) sí va, porque así es una calle. | Revisión G‑7 | Hecho; **el autor confirma** si las líneas y las cebras le parecen bien |
| V8 | **El personaje adulto y creíble.** Proporciones humanas, cuerpo articulado, ropa con pliegues de color y casco. Sin cabeza de esfera gigante ni piernas de bloque. Animación al caminar, correr y rodar. | Capturas en las tres perspectivas | **Falta (Claude B)**: hoy son cajas al estilo Run Scooter |
| V9 | **Flexibilidad.** Todo se ajusta sin tocar código: los estilos de manzana, las fachadas por barrio, el perfil de luz, las perspectivas y la calidad. El jugador también ajusta: perspectiva, sensibilidad, tamaño de la interfaz, manejo (directo, manubrio, avanza solo, avance automático) y calidad. | `PERFIL_LUZ`, `ESTILOS_GENERICOS`, `PERSPECTIVAS` y los ajustes del juego | Motor listo; los ajustes del jugador, en el juego (Claude B) |
| V10 | **Fluidez.** ≥ 30 fps y ≤ 150 MB en Android 7, en la maqueta y en el rumbo cercano. El regulador baja la resolución y luego las sombras, nunca la fluidez. | `orbe-jugable.mjs` a CPU 4× y medida en un celular | 30 fps a CPU 4× con WebGL por software; **falta medir en el celular** |

## 2. Lo que se toma de PAKO 2 y de las demás referencias

| De dónde | Qué se toma | Dónde queda |
|---|---|---|
| **PAKO 2** | La maqueta legible. El asfalto oscuro con líneas claras. Las sombras nítidas pegadas al piso. La utilería liviana que sale volando. El control de un segundo. Las perspectivas que se cambian jugando. | Asfalto y luz en el motor (#52); avanza solo (#50); perspectivas (A‑P1, #52); utilería (A‑P5, pendiente) |
| **PAKO 2: lo que falló** | El calor y el *lag* de la cámara trasera en Android. Los carros que se atascan contra un borde. El filtro VHS que ensucia la lectura al sol. | Presupuesto de dibujo (E‑P1). Choque que desliza (A‑P3). **Sin filtro VHS**: imagen limpia. |
| **GTA: Chinatown Wars y GTA 2** | La ciudad clara desde arriba. La arquitectura nítida en perspectiva real. Lo que tapa se vuelve vidrio. | Cámara única y oclusión (F1) |
| **Reckless Getaway 2** | La sensación de maqueta (desenfoque arriba y abajo, *tilt‑shift*, solo en la vista de maqueta) | Pendiente (Claude A, opcional) |
| **CityRT y Miniopolis** | La construcción modular por niveles y zócalos | La fachada del motor (#52) |
| **#DRIVE** | La luz cálida y la velocidad que se siente mirando adelante | El sol del perfil de luz; anticipación de cámara (A‑P2) |
| **Still The Game** | Las ventanas que se encienden al atardecer | Pendiente: el día y la noche (Claude A) |
| **Town Brush** | El viento en las copas de los árboles | Pendiente (Claude A) |

## 3. Cómo se revisa (G‑7, cada PR que toque el arte)

1. **Capturas a 412 × 860 en tres perspectivas** (maqueta, justa y rumbo cercano), en cuatro barrios: Tinta, Loma Alta, la Alameda y la Plaza de la Rotativa. Además, una en horizontal.
2. **Lista:**
   - ¿algún edificio sin base o con ventanas desde el suelo?
   - ¿algo que se cruce?
   - ¿algún color de juguete en el suelo?
   - ¿granulado o parpadeo en las fachadas al moverse?
   - ¿algo negro puro a la sombra?
3. **Medida a CPU 4×:** ≥ 30 fps y ≤ 150 MB.
4. **Un defecto visible bloquea la unión del PR**, igual que una prueba en rojo.
