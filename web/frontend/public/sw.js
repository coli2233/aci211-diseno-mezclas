/* Service worker (Equipo 6): guarda la interfaz en caché para que la
   web abra sin internet. Nunca intercepta las llamadas a la API: los
   cálculos siempre van al servidor. */
const CACHE = "aci211-shell-v2";
const SHELL = ["/", "/index.html", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const c = await caches.open(CACHE);
      await c.addAll(SHELL);
      /* Guardamos también el JS y el CSS del despliegue actual: sus
         nombres tienen hash y aún no pasaron por el service worker
         cuando el navegador terminó de cargar la primera visita. */
      try {
        const res = await fetch("/index.html");
        const html = await res.text();
        const archivos = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)]
          .map((m) => m[1]);
        if (archivos.length) await c.addAll(archivos);
      } catch { /* sin red, queda solo la carcasa */ }
    })().catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((claves) =>
      Promise.all(claves.filter((c) => c !== CACHE).map((c) => caches.delete(c)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  /* Navegación: primero la red (para ver despliegues nuevos) y, si
     no hay internet, sirve la página guardada */
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copia = res.clone();
          caches.open(CACHE).then((c) => c.put("/index.html", copia));
          return res;
        })
        .catch(() => caches.match("/index.html"))
    );
    return;
  }

  /* Archivos estáticos (JS, CSS, fuentes, iconos): caché primero */
  event.respondWith(
    caches.match(req).then((guardado) =>
      guardado ||
      fetch(req).then((res) => {
        if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone()));
        return res;
      })
    )
  );
});
