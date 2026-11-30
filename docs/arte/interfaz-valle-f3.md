# Interfaz de la Fase 3 (`G‑F3‑2`) · Las 3 Monedas, Las Bicis, El Transporte Público y el Señor Lugares

> **Firma:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual) · 29‑nov‑2026  
> **Código reutilizable listo para conectar:** [`comun/ui/valle-hud.js`](../../comun/ui/valle-hud.js) · [`comun/ui/valle-hud.css`](../../comun/ui/valle-hud.css) · [`comun/modelos/mentores-valle.js`](../../comun/modelos/mentores-valle.js)  
> **Vitrina verificable:** [`docs/arte/vitrina-ui-valle-f3.html`](./vitrina-ui-valle-f3.html)

---

## 1. Reglas de la billetera por mundo (alineado con `juego/src/viaje-valle.js`)

| Mundo | Monedas visibles en `#billetera` | Franja y color (WCAG AA sobre papel `#F3EFE0`) | Regla de negocio |
|---|---|---|---|
| **Orbe / Orbe II** | **Páginas** + **Estrellas** | `#F2B705` (Páginas) · `#D49617` (Estrellas) | Las Estrellas son prestigio exclusivo de Orbe; Hojas y Créditos permanecen ocultos. |
| **Valle de Aburrá** | **Páginas** + **Hojas** + **Créditos** | `#F2B705` (Páginas) · `#2EC4B6` (Hojas · Las Bicis) · `#E09F00` (Créditos · El Transporte Público) | `★ Estrellas` se oculta en el Valle y se conserva intacta en el guardado al regresar a Orbe. |

- Los tres sellos caben en una sola fila a `412 × 860` incluso con `escalaUi = 1.3`, dejando libre el centro y sin chocar con `#arriba-der` (`Pausa`, `Cámara`, `Perspectiva`).

---

## 2. Tarjetas interactivas sin marcas ajenas (§ 11.5)

1. **Estación de Las Bicis (Gómez · Hojas):** cabecera azul `#1D64D8` (contraste `5,3:1` con `#FAF8F5`), cita corta de Gómez, contador de bicis disponibles vs anclajes libres, saldo de **Hojas**, equipo de seguridad desbloqueable (casco reflectivo, luces LED) y botones `≥ 48 px` («Tomar bicicleta» / «Devolver bici»).
2. **Estación de El Transporte Público (Rosalba · Créditos):** cabecera verde agua `#1E7C71` (contraste `5,0:1` con `#FAF8F5`), cita de Rosalba, reloj de próxima salida en segundos, chips de línea (`Línea A`, `Tranvía T`), saldo de **Créditos** y botones `≥ 48 px` («Validar tiquete»).
3. **Señor Lugares y Puente Aéreo (`Orbe ↔ Valle`):** ficha de misión activa + contador de pistas del Valle y tarjeta de embarque estrictamente acoplada al contrato de `juego/src/viaje-valle.js` (`distancia_m ≤ 30`, `prologoCompleto === true`, y `valle.acto1 === true` para despegar de regreso desde Rionegro u Olaya Herrera).

---

## 3. Cómo lo conecta Claude B en `juego/` (3 líneas)

```js
import { htmlBilleteraValle, htmlEstacionBicis, htmlEstacionTransporte, htmlPuenteAereo } from '../../comun/ui/valle-hud.js';
// Al entrar al Valle:
$('billetera').innerHTML = htmlBilleteraValle({ mundo: esValle ? 'valle' : 'orbe', ...guardado });
// Al acercarse a una estación o terminal:
hud.abrirPanel('Las Bicis', htmlEstacionBicis({ estacion, hojas: guardado.hojas, enBici: jugador.id === 'bike' }));
```
