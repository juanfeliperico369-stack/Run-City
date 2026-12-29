# Relevo · 25‑dic‑2026 · Run City 0.66.0, 0.67.0, 0.68.0, 0.69.0, 0.70.0, 0.71.0 y 0.72.0

> El autor, el 25‑dic: «Publica todo lo que hiciste, dile a la otra IA que lo agregue y para que la otra IA continúe». Aquí está lo que recibe la sección que sigue. Las reglas son las de `CLAUDE.md`; los estados, los de `docs/PLAN-VIVO.md`.

> **Al día (25‑dic, 0.68.0 «La ciudad moderna»):** el punto 1 está ✅. Del punto 3 están ✅ la historia, el plan de lanzamiento y el de comunidad, y los documentos que contradecían el modelo. El punto 2 está ⏹: el autor descartó la bajada por Las Palmas. Lo que sigue: lo demás del punto 3. El detalle, en `docs/BITACORA.md`.

> **La 0.72.0 «El cielo abierto»** (29‑dic): el cielo (`juego/src/cielo.js`), el espejo del agua (`espejo.js`), el polen y las luciérnagas (`aire-vivo.js`) y la luz con volumen y el desenfoque (`acabado.js`). Todo se apaga con calidad baja o si el teléfono no da. La auditoría, aplicada: `docs/auditorias/20261226-claude/RESPUESTA.md`. Pruebas nuevas: `juego/pruebas/luz-y-cielo.mjs`, `entradas.mjs` y `guardado-a-salvo.mjs`. **Falta** medir en un teléfono.
>
> **La 0.71.0 «En doce idiomas»** (26‑dic): los 2.119 textos en los once diccionarios, también los que el código arma por partes (`juego/src/idioma.js`, `buscarTexto`). Un texto nuevo va en los once: `node pruebas/idiomas.mjs` falla si a uno le falta algo que esté en `en.json`; para hallar los que no están en ninguno, `&faltan`. **Falta** que los lean hablantes nativos. La auditoría total que pidió el autor: `docs/auditorias/PROMPT-AUDITORIA-TOTAL.md`.
>
> **La 0.70.0 «La luz del valle»** (26‑dic): relieve, brillo, oclusión, borde, trasluz, agua, neblina, resplandor y ACES (`acabado.js`, `mundo.js`, `malla.js`; la lista, en la bitácora) y la historia en los 12 idiomas (`herramientas/idiomas/completar/`).
>
> **La 0.69.0 «Hecho a mano»** (25‑dic): letras, dibujos, retratos y marcos propios (`juego/taller.css`, `juego/tipos/`, `herramientas/tipos/tallar.py`); los menús en los 12 idiomas; el valle de lejos en trozos y el tráfico más liviano. Un ícono nuevo se agrega en `tallar.py` y se corre: no se pega un emoji suelto ni un SVG de línea.

## El prompt (para pegar)
> Sigues Run City (`juanfeliperico369-stack/Run-City`) desde la 0.72.0. Trae `main` a tu rama, lee `CLAUDE.md`, `docs/RELEVO-25DIC.md` y `docs/PLAN-VIVO.md`, y continúa por el punto 3 de «Lo que sigue». Trabaja en tu rama, con PR a `main`; nunca fuerces un push. Al terminar: versión, bitácora, plan vivo, un aviso en `coord/buzon/` y un informe corto al autor.

## Lo que pidió el autor ese día
| Pedido | Estado |
|---|---|
| Gratis, 100 niveles en temporadas, todo se gana jugando; tienda, donación y un anuncio por nivel | ✅ programado · ⏳ apagado hasta tener las cuentas del autor |
| Versión desbloqueada de US$ 3, ediciones por tienda, web y descargas de escritorio | ✅ programado · 🔄 el escritorio: Linux ✅, Windows ✅ (corregido en la 0.68), Mac por ver |
| Idiomas | ✅ 0.71: 12 completos · ⏳ la lectura de hablantes nativos |
| Estética de novela gráfica, cosméticos con historia | ✅ |
| «Mejora la música» | ✅ banda sonora propia, 13 temas |
| «Modernizar los diseños de la ciudad, más fieles a la realidad» | ✅ 0.68 |
| «Nos van ganando la carrera… hagamos esto en grande» | ⏳ ver el punto 2 |
| Simulación del negocio | ✅ `docs/negocio/` |
| Documento de la historia, plan de lanzamiento, plan de comunidad, documentos al día | ✅ 0.67 |

## Lo que sigue, en orden
### 1. La ciudad moderna y fiel
**El hallazgo:** todos los edificios comparten una sola textura de 256 px (`juego/src/texturas.js`, `texturaFachada`: 4 × 4 ventanas iguales). Por eso El Poblado, el Centro y las laderas se ven iguales. Los techos, que son lo que más se ve con la cámara de arriba, son lisos. La tipología de cada edificio ya se conoce (`o.tipologia`); solo cambia el color.

**El diseño propuesto, sin llamadas de dibujo de más:**
- un `DataArrayTexture` (512 px por capa; 256 en equipos modestos) con una capa por fachada: ladrillo con balcones y losa clara, torre blanca de vidrio de piso a techo, cortina de vidrio, bandas del Centro de los 60 y 70, ladrillo hueco con columnas de concreto de la ladera, casa pintada, casona con postigos, concreto con parasoles y bloque de interés social; y tres de techo: teja, azotea y zinc;
- la capa viaja en `aLiso.x` (hoy 0 = con ventanas, 1 = lisa): 0, −1, −2… `juego/pruebas/arquitectura.mjs` mira `=== 0` y pasaría a `<= 0`;
- en el alfa, qué es vidrio y qué concreto, para que el color de la fachada no tiña los vidrios. El color y el alfa se dibujan en dos lienzos y se juntan en datos: con alfa 0, el lienzo pierde el color;
- en el sombreador (`conCorte`, `juego/src/mundo.js`): el vidrio refleja el cielo y el sol según la vista, y de noche cada ventana se prende por el azar de su celda. Un corrimiento entero de `u` por edificio evita que se repitan. Así sobra el `emissiveMap` y el cambio de programa de `luzBarrio`;
- la medida de siempre (12,8 × 12,4 m por baldosa) se conserva: los balcones de `arquitectura.js` caen frente a su ventana;
- `oficinas_vidrio` hoy usa las ventanas genéricas: va con la cortina de vidrio. Los edificios de menos de 400 m² no llevan tanque: es lo que más vida le da a un techo de Medellín.

**Al terminar:** capturas antes y después en El Poblado (14000, 20455), el Centro (14574, 26030) y Las Palmas (15439, 23640), de día y de noche; y el rendimiento medido. La sección de EnCicla también está trabajando en los edificios 3D: conviene hablarlo para no hacerlo dos veces.

### 2. Adelantarse
> ⏹ **Nada de Las Palmas** (el autor, 25‑dic). La bajada en moto que abría el juego se quitó entera antes de publicarse, con el lema y los planes que la nombraban. No volver a proponerla. Una partida nueva empieza en Orbe, a pie y sin nada.

Hay otro juego de Medellín en Instagram, «Metrallo City» (cuenta saamur.ai), con unos 3.100 me gusta. Según sus textos (los videos no se pudieron ver): beta gratuita para mayores de 18, primero en Android, con bajada nocturna por Las Palmas, carreras por El Poblado, robo de carros y helicóptero. **No se copia nada.** Lo que Run City tiene y ese juego no anuncia: todo público, historia de 100 niveles, el valle con datos reales, Orbe y Guatapé.

### 3. Lo que quedó sin probar o sin hacer
- jugar la M‑15 entera en el navegador (hoy la cubre su lógica, `pruebas/mision-guatape.mjs`) y oír la música en un celular modesto;
- ✅ (0.68) «Abrir todo» en la web, la página de nivel, la pantalla horizontal y 360 × 640: `juego/pruebas/web-pantallas.mjs`;
- antes de prender anuncios o donaciones, mudar la web de GitHub Pages (no admite sitios comerciales) a otro servidor, por ejemplo Cloudflare Pages.

### 4. Lo que solo puede hacer el autor
Las cuentas y cuotas de las tiendas, la cuenta de anuncios y sus identificadores, el medio de donación, las llaves de firma, la cuenta de Apple y un correo de contacto para `privacidad.html`.
