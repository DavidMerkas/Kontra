// Uz internet uvijek uzima najnoviju verziju, bez interneta igra iz spremljene kopije.
const CACHE = 'kontra';
const FILES = [
  './',
  'manifest.webmanifest',
  'css/font.css',
  'css/stil.css',
  'vendor/three.min.js',
  'js/aplikacija.js',
  'ikone/ikona-192.png',
  'js/teren.js',
  'js/mreza.js',
  'js/likovi.js',
  'js/pokreti.js',
  'js/zvuk.js',
  'js/stanje.js',
  'js/kretanje.js',
  'js/potezi.js',
  'js/botovi.js',
  'js/akcije.js',
  'js/pasiv.js',
  'js/sut.js',
  'js/utakmica.js',
  'js/centar.js',
  'js/strijelac.js',
  'js/tutorial.js',
  'js/golmani.js',
  'js/lopta.js',
  'js/kamera.js',
  'js/korak.js',
  'js/verzija.js',
  'js/kontrole.js',
  'fonts/sofia-sans-condensed-latin-600-normal.woff2',
  'fonts/sofia-sans-condensed-latin-700-normal.woff2',
  'fonts/sofia-sans-condensed-latin-800-normal.woff2',
  'fonts/sofia-sans-condensed-latin-900-normal.woff2',
  'fonts/sofia-sans-condensed-latin-ext-600-normal.woff2',
  'fonts/sofia-sans-condensed-latin-ext-700-normal.woff2',
  'fonts/sofia-sans-condensed-latin-ext-800-normal.woff2',
  'fonts/sofia-sans-condensed-latin-ext-900-normal.woff2',
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // three.js i fontovi se ne mijenjaju, pa idu odmah iz spremljene kopije
  const fixed = /\/(vendor|fonts)\//.test(url.pathname);
  const fresh = () =>
    fetch(e.request, { cache: 'no-cache' }).then((r) => {
      if (r.ok) {
        const copy = r.clone();
        e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy)));
      }
      return r;
    });
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  e.respondWith(
    fixed ? saved().then((r) => r || fresh()) : fresh().catch(() => saved().then((r) => r || Response.error())),
  );
});
