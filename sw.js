// Einfacher Offline-Cache für die PWA
const CACHE = 'azure-realms-v105';
const FILES = ['./', './index.html', './css/style.css', './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png', './manifest.json',
  './js/core.js', './js/data_classes.js', './js/data_abil.js', './js/data_talents.js', './js/data_content.js', './js/stats.js',
  './js/items.js', './js/combat.js', './js/progress.js', './js/data_endgame.js', './js/data_world.js', './js/data_adv.js', './js/data_saga.js', './js/data_chest.js', './js/data_fame.js', './js/data_work.js', './js/data_legend.js', './js/data_power.js', './js/ui/base.js', './js/ui/combat.js', './js/ui/hero.js', './js/ui/talents.js', './js/ui/bags.js', './js/ui/map.js', './js/ui/shop.js', './js/ui/fame.js', './js/ui/chars.js', './js/ui/settings.js', './js/ui/actions.js', './js/ui/adv.js', './js/ui/saga.js', './js/ui/legend.js', './js/ui/report.js', './js/main.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Netzwerk zuerst, damit Updates sofort ankommen; Cache als Rückfall
self.addEventListener('fetch', e => {
  // no-cache: beim Server nachfragen, statt alte Dateien aus dem Browser-Cache zu nehmen
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
