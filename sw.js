/* App instalable: guarda la "cáscara" de la web para que abra al instante (y el mapa ya visto).
   La carta y los pedidos siempre se piden en vivo (Firebase), con copia en el celular. */
const V = "apamuy-v46";
const CASCARA = ["./", "pedido", "mis-pedidos", "negocio", "perfil", "enviar", "envio", "buscar", "rastreo", "privacidad", "eliminar-cuenta", "terminos", "cookies", "libro-reclamaciones", "legal.js", "styles.css", "app.js", "envios.js", "buscar.js", "mesas.js", "mudanza.js", "mudanza", "taxi.js", "taxi", "promos.js", "sorteo.js", "sorteo", "nucleo.js", "pago.js", "demo.js", "semilla.js", "ubigeo.js", "firebase-config.js", "favicon.svg", "img/icon-192.png", "img/logo-apamuy.png", "manifest.webmanifest", "lib/leaflet.js", "lib/leaflet.css"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CASCARA)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== "apamuy-mapa").map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (u.hostname === "tile.openstreetmap.org") return e.respondWith(cuadrito(e.request));   // 🗺️ mapa guardado en el celular
  if (u.origin !== location.origin) return;                                                // Firebase, fuentes, etc.: directo a la red
  e.respondWith(rapido(e.request, e.request.mode === "navigate"));
});

/* ⚡ Abrir al instante: se responde con lo guardado en el celular y se renueva por detrás.
   Cuando subes una versión nueva, cambia V: se descarga todo de nuevo y se borra lo viejo. */
async function rapido(req, pagina) {
  const c = await caches.open(V), g = await c.match(req, { ignoreSearch: pagina });
  const red = fetch(req).then(r => { if (r.ok && r.type === "basic") c.put(pagina ? new Request(new URL(req.url).pathname) : req, r.clone()); return r; });
  if (g) { red.catch(() => {}); return g; }
  return red.catch(async () => (await c.match(req, { ignoreSearch: true })) || (await c.match("./")) || Response.error());
}
/* 🗺️ Cuadritos del mapa: se guardan hasta ~2500 en el celular. Si están frescos se usan al instante;
   si pasaron unos días se muestran igual y se renuevan por detrás (así cargamos menos a OpenStreetMap). */
const MAPA = "apamuy-mapa", MAPA_MAX = 2500, MAPA_DIAS = 7; let guardados = 0;
async function cuadrito(req) {
  const c = await caches.open(MAPA), g = await c.match(req);
  const red = () => fetch(req).then(r => { if (r.ok && r.type !== "opaque") { c.put(req, r.clone()); if (++guardados % 100 === 0) recortar(c); } return r; });
  if (g) { const edad = Date.now() - new Date(g.headers.get("date") || 0).getTime(); if (edad > MAPA_DIAS * 864e5) red().catch(() => {}); return g; }
  return red().catch(() => Response.error());
}
async function recortar(c) { const ks = await c.keys(); if (ks.length > MAPA_MAX) await Promise.all(ks.slice(0, ks.length - MAPA_MAX).map(k => c.delete(k))); }

// ===== Avisos (notificaciones) que manda apamuy-servidor =====
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  const m = d.data || d, fuerte = m.fuerte === "1";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    // Si la app está abierta y a la vista, el aviso se muestra adentro (la app ya suena)
    const vista = cs.filter(c => c.visibilityState === "visible");
    if (vista.length) { vista.forEach(c => c.postMessage({ tipo: "aviso", ...m })); return; }
    return self.registration.showNotification(m.titulo || "Apamuy", { body: m.cuerpo || "", icon: "img/icon-192.png", badge: "img/icon-192.png", tag: m.tag || "apamuy", renotify: true,
      requireInteraction: fuerte, vibrate: fuerte ? [600, 200, 600, 200, 600, 200, 600] : [200, 100, 200], data: { url: m.url || "./" } });
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close(); const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => { const c = cs[0]; if (c) { c.focus(); return c.navigate ? c.navigate(url).catch(() => {}) : null; } return self.clients.openWindow(url); }));
});
