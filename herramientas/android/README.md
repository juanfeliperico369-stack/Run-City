# Demo Android de Run City

Proyecto Capacitor 7.6.11 para empaquetar la demo web de Orbe en una APK **debug**. El identificador provisional de esta demo es `com.runcity.orbe`; no representa los identificadores de las futuras ediciones ni una publicación. Android mínimo 7.0 (API 24), compilación API 35. Los iconos y el fondo son provisionales de Run City.

Requisitos: JDK 21 completo (incluye `javac`), Node.js 20 o posterior, Python 3 y Android SDK con plataforma 35 y build-tools 35.0.0. Se necesita acceso a npm, Gradle y los repositorios de Google/Maven durante la primera compilación. Java/Gradle puede necesitar configuración de proxy propia del entorno; conservar siempre TLS y la verificación de integridad. Gradle Wrapper 8.11.1 fija el SHA-256 de su distribución.

Desde este directorio:

```sh
npm ci
export ANDROID_HOME=/ruta/al/android-sdk
./construir-debug.sh
```

La APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`. El script regenera `www` con `herramientas/construir-orbe.mjs` y la copia verificada en `motor/`, sincroniza Capacitor y construye. Solo sustituye `www` si contiene el marcador propio del script. El proyecto incluye el código web y no precisa servidor Python en el dispositivo. La APK debug usa una firma local de prueba generada por Android; no es una clave de publicación. Versiones fijadas y lockfile permiten repetir la instalación, pero la firma local y los metadatos impiden prometer APK idéntica byte por byte.

Para probar en un dispositivo o emulador disponible: `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`, luego abrir Run City. La construcción no demuestra por sí sola que el juego funcione en el dispositivo.

## APK de lanzamiento (sólo después de aceptación)

Firma documental: Eón. construir-release.sh construye release, alinea, firma y verifica con apksigner y min SDK 24. No genera clave de publicación. Configurar entorno android-release con aprobación del titular y secretos RUN_CITY_KEYSTORE_B64, RUN_CITY_KEY_ALIAS, RUN_CITY_STORE_PASSWORD, RUN_CITY_KEY_PASSWORD. Nunca compartir claves por chat ni subir a git. Localmente usar RUN_CITY_KEYSTORE (ruta) y las tres variables restantes; ejecutar bash construir-release.sh. El workflow sólo se ejecuta manualmente desde main; no publica en Play Store. Falta clave real, decisión de identificador definitivo y aceptación de debug. La firma criptográfica del titular es distinta de la documental Eón. No se ha ejecutado con clave real.
