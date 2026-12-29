// Guarda la casita en el telefono para que funcione sin conexion. Lo genera herramientas/crear_web.py
const CAJA = 'george-403cc33c23', ARCHIVOS = ["./", "estilo.css", "ajustes.js", "montserrat.woff2", "luna.webp", "cerebro.js", "casita.js", "tareas.js", "app.js", "widget.js", "atlas.webp", "manifest.webmanifest", "iconos/icono-180.png", "iconos/icono-192.png", "iconos/icono-512.png", "manifest-luna.webmanifest", "iconos/luna-180.png", "iconos/luna-192.png", "iconos/luna-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(CAJA).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' }))))));  // la version nueva espera a que se cierre la vieja: asi nunca se mezclan
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('george-') && k !== CAJA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CAJA).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
