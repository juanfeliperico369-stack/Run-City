#!/usr/bin/env node
/* Run City · prende los anuncios y las compras de verdad en Android (25‑dic). Se corre UNA vez, cuando el autor tenga su cuenta de
   AdMob y la app creada en Google Play. Hasta entonces el APK va sin ninguno de los dos: ni permisos, ni bibliotecas, ni identificadores.
   Uso: node herramientas/android/activar-tienda.mjs --app ca-app-pub-XXXX~YYYY --nivel ca-app-pub-XXXX/ZZZZ [--ios-nivel ca-app-pub-XXXX/WWWW]
   Hace: instala los dos complementos (versiones que van con Capacitor 8), pone el identificador de la app en el manifiesto de Android y
   el del anuncio en contenido/run-city/negocio.json. Esos identificadores son públicos: van en cualquier app. No escribe llaves.
   Después: node herramientas/productos-tienda.mjs para el catálogo, y cambiar privacidad.html (nombrar a Google AdMob) antes de publicar. */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '../..'), arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : ''; };
const app = arg('app'), nivel = arg('nivel'), ios = arg('ios-nivel'), salir = m => { console.error('✗ ' + m); process.exit(1); };
if (!/^ca-app-pub-\d+~\d+$/.test(app)) salir('--app debe ser ca-app-pub-…~… (el identificador de la app en AdMob)');
if (!/^ca-app-pub-\d+\/\d+$/.test(nivel)) salir('--nivel debe ser ca-app-pub-…/… (el bloque intersticial «nivel»)');
if (ios && !/^ca-app-pub-\d+\/\d+$/.test(ios)) salir('--ios-nivel no es un bloque de anuncios');
execFileSync('npm', ['install', '--prefix', AQUI, '--save-dev', '--save-exact', '--no-audit', '--no-fund', '@capacitor-community/admob@8.5.1', 'cordova-plugin-purchase@13.20.1'], { stdio: 'inherit' });
const M = path.join(AQUI, 'android/app/src/main/AndroidManifest.xml'), ID = 'com.google.android.gms.ads.APPLICATION_ID'; let m = fs.readFileSync(M, 'utf8');
if (m.includes(ID)) m = m.replace(new RegExp(`(android:name="${ID.replace(/\./g, '\\.')}"\\s+android:value=")[^"]*`), '$1' + app);
else m = m.replace('    </application>', `        <meta-data android:name="${ID}" android:value="${app}" />\n    </application>`);
fs.writeFileSync(M, m);
const N = path.join(RAIZ, 'contenido/run-city/negocio.json'); let n = fs.readFileSync(N, 'utf8').replace(/("admob_android": ")[^"]*/, '$1' + nivel); if (ios) n = n.replace(/("admob_ios": ")[^"]*/, '$1' + ios); JSON.parse(n); fs.writeFileSync(N, n);
console.log('✓ Anuncios y compras prendidos. Falta: actualizar privacidad.html y la sección «Seguridad de los datos» de Google Play, y probar con una cuenta de prueba.');
