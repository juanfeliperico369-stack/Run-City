#!/usr/bin/env bash
set -euo pipefail
# Fase 5 · Construye el APK independiente de EnCicla (com.runcity.encicla) o El Metro (com.runcity.elmetro)
# sobre el mismo mundo 3D único del Valle de Aburrá y Motor City, sin tocar RunCity.apk ni ensuciar git.
# Uso: bash herramientas/android/construir-edicion.sh <encicla|metro> [ruta-salida.apk]
ed="${1:-}"
case "$ed" in
  encicla)
    app_id="com.runcity.encicla"
    app_name="EnCicla"
    salida_def="EnCicla.apk"
    ;;
  metro)
    app_id="com.runcity.elmetro"
    app_name="El Metro"
    salida_def="ElMetro.apk"
    ;;
  *)
    echo "Uso: $0 <encicla|metro> [ruta-salida.apk]" >&2
    exit 1
    ;;
esac

raiz="$(cd "$(dirname "$0")/../.." && pwd)"
aqui="$raiz/herramientas/android"
salida="${2:-$raiz/$salida_def}"
# (7-dic) una salida relativa es relativa a donde se llamó el script, no a herramientas/android/android, adonde el script se
# mueve antes de copiar: sin esto, apks-derivados.yml no encontraba EnCicla.apk en la raíz (su primera corrida falló así)
case "$salida" in /*) ;; *) salida="$PWD/$salida" ;; esac
test -d "$aqui/node_modules/@capacitor/android" || { echo 'Ejecuta npm ci en herramientas/android' >&2; exit 1; }
test -n "${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}" || { echo 'Configura ANDROID_HOME o ANDROID_SDK_ROOT' >&2; exit 1; }

if [[ -e "$aqui/www" ]]; then
  test -f "$aqui/www/.run-city-generado" || { echo "www no es una salida creada por este script" >&2; exit 1; }
  rm -rf "$aqui/www"
fi

cd "$raiz"
node herramientas/construir-orbe.mjs "$aqui/www" --publicar
python3 -B "$aqui/preparar-entrada.py" "$aqui/www" --edicion "$ed"
touch "$aqui/www/.run-city-generado"

cd "$aqui"
./node_modules/.bin/cap sync android
cd android
./gradlew --no-daemon assembleDebug -PrunCityAppId="$app_id" -PrunCityAppName="$app_name"
cp "$aqui/android/app/build/outputs/apk/debug/app-debug.apk" "$salida"
printf 'APK %s (%s): %s\n' "$app_name" "$app_id" "$salida"
