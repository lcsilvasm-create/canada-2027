const CORE = "core-v33";
const FOTOS = "fotos-v3";
const LIB = ["https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js", "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css"];
const FILES = ["./", "index.html", "ig.css", "nav.js", "fonts/BigShouldersDisplay-Var.woff2", "fonts/InstrumentSans-Var.woff2", "fonts/InstrumentSerif-Regular.woff2", "fonts/InstrumentSerif-Italic.woff2", "icons/logo-neve.svg", "icons/logo-noite.svg", "icons/logo-h-neve.svg", "icons/logo-h-noite.svg", "app.js", "tempo.js", "rateio.js", "wx.css", "data.js", "extra-toronto.js", "det-toronto.js", "det-ottawa.js", "det-quebec.js", "det-montreal.js", "fotos.js", "plantas.js", "compras.js", "ruas.js", "arte/skyline-dia.svg", "arte/skyline-noite.svg", "eventos.js", "ruas/tor-harbour.svg", "ruas/tor-centro.svg", "ruas/ottawa.svg", "ruas/quebec.svg", "ruas/montreal.svg", "plantas/rom.svg", "plantas/ago.svg", "plantas/ngc.svg", "plantas/mbam.svg", "dados/transit-toronto.json", "dados/transit-ottawa.json", "dados/transit-quebec.json", "dados/transit-montreal.json", "dados/museus-mapa.json", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CORE).then(c => c.addAll([...FILES, ...LIB])).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith("core-") && k !== CORE) || (k.startsWith("fotos-") && k !== FOTOS)).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin === location.origin && u.pathname.includes("/fotos/")) {
    // fotos dos lugares: guardadas para sempre depois do primeiro acesso
    e.respondWith(caches.open(FOTOS).then(async c => (await c.match(req)) || fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; })));
    return;
  }
  if (u.origin === location.origin) {
    // app: responde do cache na hora e atualiza em segundo plano
    e.respondWith(caches.open(CORE).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true });
      const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (u.hostname === "tiles.openfreemap.org") {
    if (u.pathname === "/planet") {
      // índice do mapa: tenta a rede, senão usa o guardado
      e.respondWith(fetch(req).then(async r => { if (r.ok) (await caches.open("mapa-v1")).put(req.url, r.clone()); return r; }).catch(() => caches.match(req.url)));
      return;
    }
    e.respondWith(caches.match(req.url).then(hit => hit || fetch(req).then(async r => { if (r.ok) (await caches.open("mapa-v1")).put(req.url, r.clone()); return r; })));
    return;
  }
  if (u.hostname === "cdn.jsdelivr.net") {
    e.respondWith(caches.match(req.url).then(hit => hit || fetch(req).then(async r => { (await caches.open(CORE)).put(req.url, r.clone()); return r; })));
    return;
  }
  if (u.hostname === "upload.wikimedia.org") {
    e.respondWith(caches.match(req.url).then(hit => hit || fetch(req)));
  }
});
