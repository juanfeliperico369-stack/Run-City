# La segunda versión: Run City Directo (15‑dic‑2026)

> El autor, 15‑dic: «Tienes todos los permisos, puedes hacer inclusive dos versiones: la original, que es mi idea como ha quedado
> el proyecto siguiendo mi dirección, y la segunda versión, con firmas diferentes pero compartiendo lo mismo que las hace el
> mismo videojuego, con las mejoras y como crees que sería mejor el videojuego».

## 1. Qué es
| | **Run City** (la original) | **Run City Directo** (la segunda) |
|---|---|---|
| Quién la dirige | El autor | El Claude central, con permiso del autor |
| Dónde empieza la primera partida | En la isla de Orbe, con el prólogo de EMSAY | En el **Alto de Las Palmas**, con la bajada a Medellín (acto 1 del valle) |
| Con qué empieza | A pie | **En bici** (y a pie) |
| La cámara al empezar | «Maqueta», la vista de pájaro | **«Justa»**: la misma cámara, el doble de cerca: se ve al repartidor y la calle |
| La hora al empezar | La mañana de Orbe | **La tarde, a las 5** (la luz dorada del valle) |
| El guardado | `runcity.v1` | `runcity-directo.v1`: nunca se pisan |
| La web | https://juanfeliperico369-stack.github.io/Run-City/ | https://juanfeliperico369-stack.github.io/Run-City/directo/ |
| La app | `com.runcity.orbe`, `RunCity.apk` | `com.runcity.directo`, `RunCityDirecto.apk` |
| La firma | Su llave | **Otra llave**: se instalan las dos, una al lado de la otra |

**Lo demás es lo mismo:** el código, el mundo (Orbe, el valle y Guatapé), los vehículos con el manejo nuevo de la 0.47.0, las
misiones, las monedas, las carreras, los miradores y los modos. Lo que mejore en una mejora en la otra: no se bifurca el código.

## 2. Por qué así (lo que creo que hace mejor al juego)
1. **El valle es el corazón del proyecto.** La isla de Orbe es linda, pero lo que nadie más tiene es Medellín fiel, de cerro a
   cerro. Quien abre el juego por primera vez debería verlo en el primer minuto, no después del prólogo.
2. **La bici es la fantasía central.** Run City nace de Run Scooter y de EnCicla: rodar la ciudad. Empezar a pie, en un juego de
   ruedas, retrasa lo mejor.
3. **La bajada por Las Palmas es la mejor primera misión que tiene el juego:** baja del alto a la ciudad, con el valle abierto
   enfrente, y enseña a manejar sin explicar nada.
4. **En el celular hay que ver al personaje.** La vista de pájaro es la del autor (y se queda en la original). En Directo, la
   misma cámara empieza más cerca. Sigue siendo una sola cámara, como pidió el autor el 25‑nov.
5. **La tarde es la mejor luz del acabado** («el valle en flor»): la primera impresión es la foto.
6. **Dos versiones sin dos juegos:** una bandera (`juego/src/variante.js`) y no una copia. Así la sección que siga con Run City
   mantiene un solo código, y el autor puede comparar las dos con la gente y quedarse con lo que funcione.

## 3. Cómo está hecho
- `juego/src/variante.js`: las dos versiones (`VARIANTES`), cuál es la de esta página (`detectarVariante`), lo que la versión le
  pone a una partida nueva (`aplicarInicio`: nunca toca una partida que ya existe) y la portada (`vestirPagina`).
- `juego/src/guardado.js`: `fijarBase()` cambia la clave del guardado; `existe()` dice si hay partida.
- `juego/src/principal.js`: elige la versión al arrancar (las ediciones derivadas, si las hubiera, mandan sobre ella).
- `herramientas/construir-orbe.mjs` arma `juego/directo.html` (la misma página con `<meta name="run-city-variante"
  content="directo">`), `directo/index.html` y `manifest-directo.webmanifest` (se instala como otra app web).
- `herramientas/android/construir-debug.sh` con `RUN_CITY_VARIANTE=directo` arma la otra app (`com.runcity.directo`, «Run City
  Directo») y `preparar-entrada.py --variante directo` le pone su entrada.
- `.github/workflows/apk-publicar.yml` arma los dos APK, cada uno con su llave (la de Directo, cifrada con el secreto
  `RUN_CITY_DIRECTO_FIRMA_CLAVE` cuando el titular lo cree; ver `SECURITY.md`). No publica si Directo no salió con su propia
  llave o con otro paquete.
- Para probar en el navegador: `juego/?variante=directo`.
- La prueba: `pruebas/publicado.mjs` (§ 5) juega lo publicado y comprueba que Directo empieza en el valle, en bici, en el Alto de
  Las Palmas, y que no toca la partida de la original.

## 4. Lo que sigue (para la sección de Run City)
- Si al autor le gusta algo de Directo para la original, se pasa con una línea en `VARIANTES.original`.
- Ideas que quedaron para Directo, en orden: la carrera rápida desde la portada («una bajada, un récord»), el minimapa
  minimalista del pedido del 13‑dic, la bici de mundo abierto (N2, `comun/bici/pedaleo.js`) y un ícono propio para la app.
- Reglas que no cambian: ningún nombre de IA ni marca ajena en lo que ve el jugador, español de Colombia, todo público y no
  romper ningún guardado.
