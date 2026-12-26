# Seguridad · Run City

> Revisado el 15‑dic‑2026 por el Claude central, a pedido del autor («crea una buena seguridad y no lo dejes con fugas»).
> Vale para el código, los flujos de GitHub Actions, la web publicada y los APK. Los otros repositorios del proyecto
> (motorcity, BicicletasUno, MetroZero y RunRunZero) tienen su propio `SECURITY.md` con lo mismo y lo suyo.

## 1. Cómo avisar una falla de seguridad
- **No abras un issue público** con el detalle de una falla.
- Usa **«Report a vulnerability»** en la pestaña *Security* del repositorio (se activa en el paso 5 del § 4). Mientras no
  esté activo, abre un issue que diga solo «tengo una falla de seguridad que reportar», sin detalles, y el titular te
  contacta.
- Se responde en 7 días. Lo que se arregle se cuenta en `docs/BITACORA.md` cuando ya esté publicado.

## 2. Qué se protege y por qué
| Qué | El riesgo | Cómo se cuida |
|---|---|---|
| La firma del APK | Con la llave, cualquiera firma un APK falso que Android instala **encima** de Run City | La llave vive solo en GitHub Actions, nunca en el repositorio. Con el secreto `RUN_CITY_FIRMA_CLAVE`, va cifrada (§ 3) |
| El jugador | El juego corre en su celular | Sin cuentas ni rastreo. Los avisos de hoy son del juego y no piden conexión. El guardado (`runcity.v1`) se queda en el aparato. Política: `privacidad.html` |
| La web publicada | Que el juego cargue código o mande datos a otro sitio | El juego solo carga de su propio sitio: política de contenido (CSP) en `juego/index.html`, sin servidores ni conexiones de afuera. **Si se prenden anuncios o cobros (25‑dic), se abre solo a los dominios de esa empresa** y se actualizan antes `privacidad.html` y esta tabla (`docs/PLAN-DE-LANZAMIENTO.md` «Antes de prender anuncios») |
| El repositorio | Llaves o contraseñas subidas por error | `.gitignore` bloquea llaves y `.env`; GitHub tiene activos el escaneo de secretos y la protección al subir (comprobado el 15‑dic) |
| La publicación | Que un PR ajeno publique o lea secretos | Solo `main` publica; ningún flujo usa `pull_request_target`; los flujos de prueba tienen permiso de solo lectura |
| La autoría | Perder la prueba de quién hizo qué | Nunca se fuerza un push ni se reescribe la historia (regla 2 de `CLAUDE.md`) |

## 3. La llave del APK (lo que cambió el 15‑dic)
- Desde la 0.46.1, la llave con la que se firma `RunCity.apk` se guarda en la caché de GitHub Actions para que cada APK
  nuevo se instale encima del anterior.
- **La fuga:** esa caché la puede leer cualquier flujo que corra en un PR, también el de un fork.
- **El arreglo** (`.github/workflows/apk-publicar.yml`): si existe el secreto `RUN_CITY_FIRMA_CLAVE`, la llave se guarda
  **cifrada** (AES‑256 con PBKDF2, 200 000 vueltas) en otra entrada de la caché. La entrada en claro deja de leerse, y
  GitHub la borra sola a los 7 días sin uso.
  - La firma no cambia (es la misma llave), así que los APK siguen instalándose encima.
  - Los PR de forks no reciben secretos: con la caché cifrada no pueden hacer nada.
  - Sin el secreto, todo sigue como antes y la fuga sigue abierta. **Por eso el paso 1 del § 4 es lo más importante.**
- La segunda versión del juego (Run City Directo, `docs/SEGUNDA-VERSION.md`) tiene su propia llave y su propio
  secreto, `RUN_CITY_DIRECTO_FIRMA_CLAVE`.
- Para Google Play: usar **Play App Signing**. Google guarda la llave de la app, y la llave de subida va en secretos
  (`RUN_CITY_KEYSTORE_B64` y compañía, flujo `android-release.yml`). Nunca en el repositorio.
- **La auditoría de los APK de la 0.61.0 (21‑dic)**, sobre los que publicó la release `v0.61.0-9c7535b`:
  - Los dos `.sha256` coinciden. No traen llaves, `.map` ni archivos de depuración. Solo piden `INTERNET`.
  - `RunCity.apk` (`com.runcity.orbe`) va firmado con el certificado «CN=Android Debug». Es la llave de la caché de la 0.46.1,
    la que generó Gradle. **No se cambia:** con otra llave, Android no dejaría instalar la 0.62 encima de la 0.61 y cada jugador
    perdería su partida al desinstalar. Run City Directo ya nació con la suya («CN=Run City Directo»).
  - Los dos son `debuggable` y tienen `allowBackup`, porque se arman con `assembleDebug` para instalarlos a mano (sideload).
    - Lo primero hace falta: la prueba del emulador (`pruebas/orbe-android.mjs`) maneja el juego por el WebView de depuración.
    - Con lo segundo, Android respalda la partida (`runcity.v1`), que no lleva datos personales.
    - El riesgo: con el teléfono en la mano y la depuración USB encendida, alguien puede leer o cambiar la partida. No sale
      de ahí ni toca otras apps.
  - **Para Google Play** se usa el `.aab` de `construir-release.sh` (`bundleRelease`): sale sin `debuggable` y firmado con la
    clave de subida del titular.

## 4. Lo que solo el titular puede hacer (la sesión de Claude no tiene permiso de cambiar los ajustes)
En github.com, en el repositorio **Run-City** (y lo mismo en los otros cuatro, donde aplique):
1. **El secreto de la llave** (5 minutos, lo más importante): *Settings → Secrets and variables → Actions → New repository
   secret*.
   - Nombre `RUN_CITY_FIRMA_CLAVE`. Valor: una frase larga que solo tú sepas (por ejemplo, cinco palabras al azar y un
     número). Guárdala también en tu gestor de contraseñas: si se pierde, la llave cifrada no se puede abrir y habría que
     cambiar la firma.
   - Lo mismo con `RUN_CITY_DIRECTO_FIRMA_CLAVE` (otra frase) para la segunda versión.
2. **Los PR de afuera con permiso:** *Settings → Actions → General → Approval for running fork pull request workflows from
   contributors* → **«Require approval for all external contributors»**.
3. **El token de los flujos, de solo lectura:** *Settings → Actions → General → Workflow permissions* → **«Read repository
   contents and packages permissions»**. Los flujos que publican ya piden su permiso de escritura en el archivo.
4. **Borrar la rama al unir:** *Settings → General → Pull Requests* → **«Automatically delete head branches»**.
5. **Avisos y arreglos de dependencias, y el buzón privado de fallas:** *Settings → Code security* → activar
   **Dependabot alerts**, **Dependabot security updates** y **Private vulnerability reporting**.
6. **Proteger `main`:** *Settings → Rules → Rulesets → New branch ruleset*, para `main`: exigir PR, exigir que pasen las
   pruebas, bloquear el push forzado y bloquear el borrado.
7. **Tu cuenta:** la verificación en dos pasos (mejor con llave de acceso, *passkey*) en GitHub, en Google Play Console y en
   el correo de la cuenta.

## 5. Reglas para quien trabaje aquí (personas e IA)
- **Nunca** subas una llave, una contraseña, un token ni un `.env`. Si pasa, avisa en el acto: se cambia la llave. Borrar
  el commit no basta, y además está prohibido reescribir la historia.
- Lo secreto va en *Secrets* de GitHub Actions, se usa por variable de entorno y nunca se imprime.
- Ningún flujo nuevo con `pull_request_target`, ni con permisos de escritura en flujos que corren en PR.
- Las acciones de terceros, fijadas a un commit (como `reactivecircus/android-emulator-runner`).
- El juego no carga nada de otros sitios: si algún día hace falta, se cambia la política de contenido de
  `juego/index.html` a propósito y se cuenta en la bitácora.
- No se recogen datos personales del jugador (regla 6 de `CLAUDE.md`).
