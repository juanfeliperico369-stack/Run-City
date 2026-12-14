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

## 4. La identidad de Run City: el valle en flor (14‑dic‑2026)
> **El pedido del autor** (14‑dic): «Hay que cambiar nuevamente el logo por otro diseño más artístico relevante a lo que es el juego y minimalista pero atractivo. Además de que hay que dejar los colores de Run Scooter y la revista EMSAY, no en su totalidad porque el juego se basa en eso, pero si conseguir una identidad más original y diferente.»

**El logo** se dibuja con números en `herramientas/logo/dibujar.mjs`, y `herramientas/logo/generar.mjs` saca de ahí los íconos de la web y de Android:
- **El emblema** (`arte/logo/emblema.svg`): una manzana del valle sobre la isla, en isométrico y con la luz de arriba a la izquierda, como el 3D. Lleva la torre de ladrillo con las ventanas encendidas, el bloque blanco, un guayacán amarillo, la vía con su línea amarilla y quien corre por ella (el punto rosado con su estela), con el sol rosado de la tarde, sobre el verde del cerro. Se lee igual a 48 px.
- **El ícono adaptable de Android** usa `emblema-adaptable.svg`, el mismo más chico: la isla cabe en la zona segura (el círculo central del 61 %) y el fondo es el verde del cerro.
- **La marca** (`arte/logo/marca.svg`): «RUN CITY» con letras de bloque propias y su lado de ladrillo hacia abajo a la derecha, como los edificios del emblema. No depende de ninguna fuente.
- **La tienda** (`arte/tienda/`): el ícono es el mismo de la web. El gráfico destacado lo dibuja `calle()` en `dibujar.mjs` y `generar.mjs` lo pasa a PNG: una calle del valle que cruza el cuadro de lado a lado, sin cortarse, con su ciclorruta y quien va por ella en su sentido, y a la izquierda la marca y el lema.

**La paleta, el valle en flor:**

| Color | Hex | Dónde |
|---|---|---|
| Cerro | `#17382f` | El fondo del ícono, la barra del navegador y el foco sobre el papel |
| Cerro medio | `#2f6b52` | El botón principal («Repartir») y las cifras sobre el papel |
| Ladrillo | `#a8442b` | El lado de la isla, el sello de EMSAY, la Racha y el nombre en el diálogo |
| Guayacán | `#f4c430` | El «HOY», la franja de la misión y el foco sobre lo oscuro |
| Rosado | `#e9879f` | El sol, quien corre y el lema |
| Niebla | `#eef1e8` | El papel de los paneles y la cara de las letras |
| Tinta | `#12201b` | La letra y los bordes sobre el papel |

Todas las parejas pasan AA (`juego/pruebas/contraste-y-formas.mjs`): la niebla sobre el cerro medio da 5,5 : 1; la letra clara sobre el ladrillo, 5,6; la tinta sobre el rosado, 6,8.

**Lo que queda de antes, a propósito:**
- de **Run Scooter**, el naranja, hecho ladrillo;
- de **EMSAY**, el papel, el «HOY» amarillo, el sello y la cabecera de la edición.

**Las reglas de la interfaz:**
1. **Cada pieza es una pieza de la maqueta**, como la isla del emblema: la cara en niebla y su lado abajo (`box-shadow: 0 Npx 0`), en vez de la sombra corrida de la historieta. La hoja de la portada lleva el lado de ladrillo, como la isla.
2. **Sin mayúsculas sostenidas** en los rótulos, los botones y los títulos. Las que quedan son palabras que ya se escriben así («HOY», «EMSAY»).
3. **La osadía va en un solo lugar:** el logo. Lo demás queda quieto: niebla, tinta y un acento por pieza.
4. **El mundo 3D no cambia:** la paleta es de la interfaz y del logo, nunca del suelo. Lo que lleva el teal en el mundo (la ropa del repartidor, la pintura del carro propio) se queda así.
5. Las ediciones (EnCicla 3D y El Metro 3D) **no llevan nada de esto**: tienen la identidad de su original.

## 5. La firma de cada juego en el acabado (14‑dic‑2026, Claude B)
El autor, 14‑dic: «hay que mejorar la identidad visual de EnCiCla, El Metro, y Run City por una estética más única y original». Los tres juegos van sobre el mismo valle y el mismo acabado (`juego/src/acabado.js`): la tinta donde salta la profundidad, el color y la viñeta. Desde ahora, ese pase lleva **la firma de cada juego** (`FIRMAS`), como cada revista imprime con su papel y su tinta: el mismo pase, el mismo costo, otra película.

**Cómo cumple las reglas 4 y 5 de la § 4:**
- **El mundo no cambia:** los materiales del suelo, de las calles y de los edificios tienen los mismos colores. La firma vive en el pase de la imagen, no en el suelo, y no pinta nada en él.
- **Las ediciones no toman nada de Run City:** cada una tiene su firma, sacada de la paleta de su original. EnCicla toma el azul de noche y el ámbar de su interfaz, y El Metro el azul de su tinta, su papel y la cordillera de su panorámica.

| | Run City | EnCicla | El Metro |
|---|---|---|---|
| **La idea** | La tarde del valle en flor | El domingo de ciclovía, como su mapa vectorial | Su plano: la ciudad en calma, con todo su color en las líneas |
| **La tinta** | Verde casi negro (`#12201b`), con algo del color de lo que bordea | Azul de noche (`#0a2342`), gruesa como el trazo de su mapa 2D | Azul de su interfaz (`#13253a`), fina como un dibujo técnico |
| **Las sombras y las luces** | El verde azulado del cerro y la luz del guayacán | Azul y ámbar | Su azul y su papel, apenas |
| **El degradado** (4 colores, de la sombra a la luz) | Tinta, verde azulado, arena y crema | Azul de noche, azul, miel y crema | Tinta, gris azul, concreto y papel |
| **Lo propio** | — | La luz en cinco bandas, como su mapa vectorial | La saturación solo en lo de color fuerte (las líneas, los trenes) |
| **A lo lejos** | El rosado de la tarde que se vuelve niebla | El cielo de la mañana | La cordillera azul de su panorámica |

**Las reglas de las firmas:**
1. **Nunca bajar el contraste.** La primera prueba llevaba el blanco al papel y el negro a la tinta, y la imagen se lavó: ese paso quedó en 0 en las tres. El degradado va sobre los tonos medios (los techos, el asfalto) y conserva las luces y las sombras.
2. **Lo de color fuerte guarda su color.** El degradado respeta lo saturado (`gradSalva`): las líneas del Metro, la ciclorruta verde y los semáforos.
3. **La bruma va por capas, desde el foco** (la profundidad del centro de la imagen), y de noche se apaga sola: el pase mide cuánto es de día por el color de la niebla de la escena (`uDia`).
4. **Lo de siempre sigue:** nada de VHS, grano sucio ni aberración cromática, y en un teléfono que no da, el acabado se acomoda solo (§ 1 de la skill `run-city-estilo-e-interfaz`).
5. **El costo, medido:** el pase solo suma cuentas y una lectura fija de la profundidad, en el centro de la imagen. En SwiftShader, el pase solo (267 × 559, la mediana de 30 veces) tarda de 7,2 a 8,1 ms con las firmas y de 7,2 a 7,8 ms con el de antes: la diferencia queda dentro del ruido de la medida.

**Cómo se compara:**
- En Run City, `?firma=clasica`, `?firma=encicla` o `?firma=metro` en la dirección del juego; `clasica` es el acabado de antes, igualito.
- Con `?depurar`, `RUN_CITY._acabado.ponerFirma('metro')` la cambia en vivo.
- Las ediciones la escogen en su `mundo3d.js` (`new Acabado(r, { firma: 'encicla' })`).

**Lo que sigue (ideas, todavía sin hacer):**
- los techos de ladrillo y de teja de Medellín: desde arriba manda el gris de las azoteas (`AZOTEAS`), y las fachadas ya son de ladrillo (`MEDELLIN`);
- un fantasma más oscuro para lo que tapa la vista: el techo translúcido de una estación lava el cuadro;
- y, si el autor la quiere más fuerte, la luz en bandas también en Run City.
