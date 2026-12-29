// Guarda la casita en el telefono para que funcione sin conexion. Lo genera herramientas/crear_web.py
const CAJA = 'george-867a9889ad', DIBUJOS = 'pets-78f70f99b0', ARCHIVOS = ["./", "estilo.css", "montserrat.woff2", "pets/datos.js", "catalogo.js", "juego.js", "iconos.js", "ajustes.js", "cerebro.js", "objetos.js", "casita.js", "ropa.js", "sonidos.js", "tareas.js", "minijuegos.js", "paneles.js", "app.js", "pets/ropa.webp", "pets/retratos.webp", "pets/george.webp", "pets/luna.webp", "widget.js", "manifest.webmanifest", "iconos/icono-180.png", "iconos/icono-192.png", "iconos/icono-512.png", "manifest-luna.webmanifest", "iconos/luna-180.png", "iconos/luna-192.png", "iconos/luna-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(CAJA).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' }))))));  // la version nueva espera a que se cierre la vieja: asi nunca se mezclan
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => (k.startsWith('george-') && k !== CAJA) || (k.startsWith('pets-') && k !== DIBUJOS)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
async function dar(q) {
  const r = await (await caches.open(CAJA)).match(q, { ignoreSearch: true });
  if (r) return r;
  if (!/\/pets\/\w+\.webp$/.test(new URL(q.url).pathname)) return fetch(q);
  const c = await caches.open(DIBUJOS), g = await c.match(q, { ignoreSearch: true });
  if (g) return g;
  const n = await fetch(q);
  if (n.ok) await c.put(q, n.clone());                    // el Pet nuevo ya se queda para cuando no haya conexion
  return n;
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(dar(e.request));
});
