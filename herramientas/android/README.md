# Demo Android de Run City

Proyecto Capacitor 8.6.3 para empaquetar el juego web de Run City en una APK **debug**. El identificador provisional es `com.runcity.orbe`; no representa los identificadores de las futuras ediciones ni una publicación. Android mínimo 7.0 (API 24); compilación y destino API 36 (Android 16), la que exige Google Play desde el 31‑ago‑2026 (6‑dic‑2026: se pasó de Capacitor 7.6.11 y la API 35). Los iconos y el fondo son provisionales de Run City.

Requisitos: JDK 21 completo (incluye `javac`), Node.js 22 o posterior (lo pide Capacitor 8), Python 3 y Android SDK con plataforma 36 y build-tools 35.0.0. Se necesita acceso a npm, Gradle y los repositorios de Google/Maven durante la primera compilación. Java/Gradle puede necesitar configuración de proxy propia del entorno; conservar siempre TLS y la verificación de integridad. Gradle Wrapper 8.14.3 fija el SHA-256 de su distribución; el plugin de Android para Gradle es el 8.13.0.

Desde este directorio:

```sh
npm ci
export ANDROID_HOME=/ruta/al/android-sdk
./construir-debug.sh
```

La APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`. El script regenera `www` con `herramientas/construir-orbe.mjs` y la copia verificada en `motor/`, sincroniza Capacitor y construye. Solo sustituye `www` si contiene el marcador propio del script. El proyecto incluye el código web y no precisa servidor Python en el dispositivo. La APK debug usa una firma local de prueba generada por Android; no es una clave de publicación. Versiones fijadas y lockfile permiten repetir la instalación, pero la firma local y los metadatos impiden prometer APK idéntica byte por byte.

Para probar en un dispositivo o emulador disponible: `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`, luego abrir Run City. La construcción no demuestra por sí sola que el juego funcione en el dispositivo.

## Android 16: de borde a borde

Con la API 36, Android 16 ya no deja salirse del modo de borde a borde: la app dibuja detrás de la barra de estado y de la de navegación. El plugin `SystemBars` de Capacitor 8 lo resuelve solo (`insetsHandling: "css"`, el valor por omisión): con Android System WebView 140 o posterior pasa los bordes seguros a la página, que ya usa `viewport-fit=cover` y `env(safe-area-inset-*)`; con una WebView más vieja, deja la vista entre las barras. La prueba del emulador (`pruebas/orbe-android.mjs`, API 24, 35 y 36) comprueba que ningún botón del HUD quede debajo de las barras.

## El .aab para Google Play

Google Play pide un Android App Bundle (`.aab`) firmado con la clave de subida. La CI («Android · prueba de Orbe en emulador») lo arma sin firmar con `./gradlew bundleRelease`, después del APK, comprueba que no trae librerías nativas (así cumple las páginas de memoria de 16 KB) y lo guarda como artefacto `Run-City-aab-sin-firmar`. Desde la 0.58, `construir-release.sh` arma también el `.aab` y lo firma con la clave de subida del titular (`jarsigner`; el flujo manual «Android · lanzamiento firmado manual» lo deja en el artefacto `Run-City-Orbe-release-firmada` como `run-city-release.aab`, con su suma SHA‑256). Ese `.aab` es el que se sube a Play Console.

## APK de lanzamiento (sólo después de aceptación)

Firma documental: Eón. construir-release.sh construye release, alinea, firma y verifica con apksigner y min SDK 24. No genera clave de publicación. Configurar entorno android-release con aprobación del titular y secretos RUN_CITY_KEYSTORE_B64, RUN_CITY_KEY_ALIAS, RUN_CITY_STORE_PASSWORD, RUN_CITY_KEY_PASSWORD. Nunca compartir claves por chat ni subir a git. Localmente usar RUN_CITY_KEYSTORE (ruta) y las tres variables restantes; ejecutar bash construir-release.sh. El workflow sólo se ejecuta manualmente desde main; no publica en Play Store. Falta clave real, decisión de identificador definitivo y aceptación de debug. La firma criptográfica del titular es distinta de la documental Eón. No se ha ejecutado con clave real.
