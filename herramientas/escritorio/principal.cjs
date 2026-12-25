/* Run City de escritorio: una ventana que abre el mismo juego, servido desde la carpeta de la app por su propio esquema (app://).
   Sin red, sin acceso a Node desde el juego y con cada partida en la carpeta del usuario. F11 o Alt+Enter: pantalla completa. */
const { app, BrowserWindow, protocol, shell, Menu, session } = require('electron');
const fs = require('node:fs/promises'), path = require('node:path');
const JUEGO = path.join(__dirname, 'juego-web'), ORIGEN = 'app://run-city';
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.bin': 'application/octet-stream', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
let v = null;
function ventana() {
  v = new BrowserWindow({ width: 1280, height: 800, minWidth: 412, minHeight: 600, title: 'Run City', backgroundColor: '#12201b', icon: path.join(JUEGO, 'icono-512.png'), autoHideMenuBar: true, webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: true } });
  v.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  v.webContents.on('will-navigate', (e, url) => { if (url.startsWith(ORIGEN + '/')) return; e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); });
  v.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && (k.key === 'F11' || (k.key === 'Enter' && k.alt))) { v.setFullScreen(!v.isFullScreen()); e.preventDefault(); } });
  v.loadURL(ORIGEN + '/juego/index.html');
}
app.on('second-instance', () => { if (v) { if (v.isMinimized()) v.restore(); v.focus(); } });
app.whenReady().then(() => {
  protocol.handle('app', async p => {
    const u = new URL(p.url); let r = decodeURIComponent(u.pathname); if (r.endsWith('/')) r += 'index.html';
    const f = path.normalize(path.join(JUEGO, r));
    if (u.host !== 'run-city' || !f.startsWith(JUEGO + path.sep)) return new Response('', { status: 403 });
    try { return new Response(await fs.readFile(f), { headers: { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' } }); } catch { return new Response('', { status: 404 }); }
  });
  session.defaultSession.setPermissionRequestHandler((w, permiso, si) => si(permiso === 'fullscreen' || permiso === 'pointerLock' || permiso === 'clipboard-sanitized-write'));
  if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
  ventana(); app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) ventana(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
