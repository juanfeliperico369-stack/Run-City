#!/usr/bin/env bash
set -euo pipefail
# Usar el almacén del titular, nunca generar claves privadas en git.
raiz="$(cd "$(dirname "$0")/../.." && pwd)"
aqui="$raiz/herramientas/android"
: "${RUN_CITY_KEYSTORE:?Ruta del almacén del titular}"
: "${RUN_CITY_KEY_ALIAS:?Alias}"
: "${RUN_CITY_STORE_PASSWORD:?Contraseña del almacén}"
: "${RUN_CITY_KEY_PASSWORD:?Contraseña de clave}"
test -f "$RUN_CITY_KEYSTORE"
test -d "$aqui/node_modules/@capacitor/android"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
test -n "$sdk"
tools="$sdk/build-tools/35.0.0"
test -x "$tools/apksigner" && test -x "$tools/zipalign"
if [[ -e "$aqui/www" ]]; then
  test -f "$aqui/www/.run-city-generado" || { echo 'www no pertenece al generador' >&2; exit 1; }
  rm -rf "$aqui/www"
fi
cd "$raiz"
RUN_CITY_NEGOCIO=movil node herramientas/construir-orbe.mjs "$aqui/www" --publicar
python3 -B "$aqui/preparar-entrada.py" "$aqui/www"
touch "$aqui/www/.run-city-generado"
cd "$aqui"
./node_modules/.bin/cap sync android
cd android
./gradlew --no-daemon assembleRelease bundleRelease
apk="$aqui/android/app/build/outputs/apk/release/app-release-unsigned.apk"
test -f "$apk"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
"$tools/zipalign" -P 16 -f 4 "$apk" "$tmp/aligned.apk"
"$tools/apksigner" sign --ks "$RUN_CITY_KEYSTORE" --ks-key-alias "$RUN_CITY_KEY_ALIAS" --ks-pass env:RUN_CITY_STORE_PASSWORD --key-pass env:RUN_CITY_KEY_PASSWORD --min-sdk-version 24 --out "$tmp/firmado.apk" "$tmp/aligned.apk"
"$tools/apksigner" verify --verbose --print-certs --min-sdk-version 24 "$tmp/firmado.apk"
"$tools/zipalign" -c -P 16 4 "$tmp/firmado.apk"
out="$aqui/.generated/release"
mkdir -p "$out"
cp "$tmp/firmado.apk" "$out/run-city-release.apk"
(cd "$out" && sha256sum run-city-release.apk > run-city-release.apk.sha256)
# Google Play pide el .aab firmado con la clave de subida (Play App Signing firma después los APK que instala la gente).
# El .aab se firma con jarsigner, no con apksigner, y no debe traer librerías nativas (las páginas de 16 KB).
aab="$aqui/android/app/build/outputs/bundle/release/app-release.aab"
test -s "$aab"
if unzip -Z1 "$aab" | grep -E '(^|/)lib/[^/]+/[^/]+\.so$'; then echo 'El .aab trae librerías nativas: hay que comprobar las páginas de 16 KB' >&2; exit 1; fi
cp "$aab" "$tmp/run-city-release.aab"
jarsigner -keystore "$RUN_CITY_KEYSTORE" -storepass:env RUN_CITY_STORE_PASSWORD -keypass:env RUN_CITY_KEY_PASSWORD -sigalg SHA256withRSA -digestalg SHA-256 "$tmp/run-city-release.aab" "$RUN_CITY_KEY_ALIAS"
# sin -strict: la clave de subida es autofirmada (así la pide Google) y -strict la toma por error
jarsigner -verify "$tmp/run-city-release.aab" | grep -q '^jar verified' || { echo 'El .aab no quedó firmado' >&2; exit 1; }
cp "$tmp/run-city-release.aab" "$out/run-city-release.aab"
(cd "$out" && sha256sum run-city-release.aab > run-city-release.aab.sha256)
echo "APK firmada y verificada: $out/run-city-release.apk"
echo ".aab para Google Play firmado y verificado: $out/run-city-release.aab"
