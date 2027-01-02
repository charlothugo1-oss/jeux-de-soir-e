/* Mode hors-ligne : garde une copie de l'appli sur le téléphone.
   Avec internet, on prend toujours la dernière version (mises à jour automatiques) ; sans internet, on sert la copie. */
const CACHE = "jds-v38";
const CORE = ["./", "index.html", "manifest.webmanifest",
  "games/imposteur-themes.js", "games/ambiance.js", "games/packs.js", "games/plus-ambiance.js", "games/plus-devinettes.js", "games/devineneuf-plus.js", "games/plus-fetes.js", "games/qsj-interdits.js", "games/devinettes.js", "games/room.js", "games/bac-online.js",
  "games/devineneuf-data.js", "games/devineneuf-pieges.js", "games/devineneuf-plus2.js", "games/devineneuf.js", "games/mafia.js", "games/boire.js", "games/auto.js", "games/score.js", "games/casino.js", "games/poker-online.js", "games/mafia-online.js", "games/duo.js", "games/youtube.js", "games/ameliorations.js", "games/solo.js", "games/arene.js", "games/cartes.js", "games/belote-tarot.js", "games/jeux-solo.js", "games/test-bourre.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const timeout = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error("timeout")), ms); p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); }); });

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const fonts = url.host === "fonts.googleapis.com" || url.host === "fonts.gstatic.com";
  if (url.origin !== location.origin && !fonts) return;
  if (fonts) {
    // Polices : la copie d'abord, puis mise à jour en arrière-plan.
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // Fichiers de l'appli : internet d'abord (4 s max), sinon la copie.
  e.respondWith(caches.open(CACHE).then(async c => {
    try {
      // « no-cache » : on redemande toujours au serveur si le fichier a changé (sinon le navigateur peut garder une vieille version jusqu'à 10 min).
      const r = await timeout(fetch(req.mode === "navigate" ? req.url : req, { cache: "no-cache" }), 4000);
      if (r.ok) c.put(req, r.clone());
      return r;
    } catch (err) {
      const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === "navigate" ? await c.match("index.html") : null);
      if (hit) return hit;
      throw err;
    }
  }));
});
