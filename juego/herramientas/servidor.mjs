#!/usr/bin/env node
/* Run City · servidor local mínimo (sin dependencias) para jugar y probar desde la raíz del repositorio.
   Los módulos ES y los sectores necesitan HTTP (no file://). Sirve Run-City/ completo: /juego/, /motor/, /comun/, /mundo/, /contenido/.
   Uso: node juego/herramientas/servidor.mjs [puerto]   → abre http://localhost:8080/juego/
   También se importa en las pruebas: const { servir } = await import(...); const s = await servir(0); s.url; s.cerrar(). */
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.rcs': 'application/octet-stream' };

export function servir(puerto = 8080, raiz = RAIZ) {
  const srv = http.createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (p === '/') { res.writeHead(302, { Location: '/juego/' }); res.end(); return; }
      if (p.endsWith('/')) p += 'index.html';
      const f = path.resolve(raiz, '.' + p);
      if (!f.startsWith(raiz + path.sep)) { res.writeHead(403); res.end(); return; }
      const datos = await fs.readFile(f);
      res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(datos);
    } catch (e) { res.writeHead(404); res.end('no encontrado'); }
  });
  return new Promise(ok => srv.listen(puerto, '127.0.0.1', () => ok({ url: 'http://127.0.0.1:' + srv.address().port, cerrar: () => new Promise(c => srv.close(c)) })));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const s = await servir(Number(process.argv[2] || 8080));
  console.log('Run City en ' + s.url + '/juego/  (Ctrl+C para cerrar)');
}
