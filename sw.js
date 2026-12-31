// Guarda la casita en el telefono para que funcione sin conexion. Lo genera herramientas/crear_web.py
const CAJA = 'george-14a65483d5', DIBUJOS = 'pets-b1f35c21cb', ARCHIVOS = ["./", "estilo.css", "montserrat.woff2", "idioma.js", "textos/en.js", "textos/es.js", "textos/fr.js", "textos/it.js", "textos/de.js", "pets/datos.js", "catalogo.js", "propio.js", "juego.js", "iconos.js", "ajustes.js", "legal.js", "cerebro.js", "objetos.js", "volumen.js", "casita.js", "ropa.js", "sonidos.js", "tareas.js", "minijuegos.js", "paneles.js", "crear-pet.js", "tour.js", "nativo.js", "cuenta.js", "app.js", "pets/ropa.webp", "pets/retratos.webp", "pets/george.webp", "pets/luna.webp", "widget.js", "manifest.webmanifest", "manifest-es.webmanifest", "manifest-fr.webmanifest", "manifest-it.webmanifest", "manifest-de.webmanifest", "manifest-luna.webmanifest", "manifest-luna-es.webmanifest", "manifest-luna-fr.webmanifest", "manifest-luna-it.webmanifest", "manifest-luna-de.webmanifest", "iconos/icono-180.png", "iconos/icono-192.png", "iconos/icono-512.png", "iconos/luna-180.png", "iconos/luna-192.png", "iconos/luna-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(CAJA).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' }))))));  // la version nueva espera a que se cierre la vieja: asi nunca se mezclan
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => (k.startsWith('george-') && k !== CAJA) || (k.startsWith('pets-') && k !== DIBUJOS)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
async function dar(q) {
  const r = await (await caches.open(CAJA)).match(q, { ignoreSearch: true });
  if (r) return r;
  if (!/\/(pets|fondos)\/[\w-]+\.webp$/.test(new URL(q.url).pathname)) return fetch(q);
  const c = await caches.open(DIBUJOS), g = await c.match(q, { ignoreSearch: true });
  if (g) return g;
  const n = await fetch(q);
  if (n.ok) await c.put(q, n.clone());                    // el Pet o el fondo nuevo ya se quedan para cuando no haya conexion
  return n;
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(dar(e.request));
});
