const CACHE_NAME = 'transaction-demo-offline-v31';
const APP_SHELL = [
  './',
  './index.html',
  './style.css?v=34',
  './script.js?v=20',
  './messages.js?v=26',
  './native-plugins.js?v=20',
  './manifest.webmanifest',
  './assets/app-180.png',
  './assets/app-192.png',
  './assets/app-512.png',
  './assets/roboto-latin.woff2',
  './assets/ata-more-deal.jpeg',
  './assets/balance-eye-closed.png',
  './assets/balance-eye-open.png',
  './assets/congrats.jpeg',
  './assets/contact-picker.png',
  './assets/do-more-request-money.png',
  './assets/do-more-send-many.png',
  './assets/do-more-zidi.png',
  './assets/download-transcript.jpeg',
  './assets/favorite-add.png',
  './assets/favorite.jpeg',
  './assets/form-back.png',
  './assets/logo.jpeg',
  './assets/messages-topbar.jpeg',
  './assets/mpesa logo.jpeg',
  './assets/payment-bonga.png',
  './assets/payment-mpesa.png',
  './assets/payment-selected.png',
  './assets/payment-shiriki.png',
  './assets/profile-an.png',
  './assets/qr-scan.png',
  './assets/safaricom-mpesa-logo.jpeg',
  './assets/quick-airtime.png',
  './assets/quick-bundles.png',
  './assets/quick-frequents-chevron.png',
  './assets/quick-internet.png',
  './assets/quick-lipa.png',
  './assets/quick-notifications.png',
  './assets/quick-pochi.png',
  './assets/quick-search.png',
  './assets/quick-send.png',
  './assets/quick-tunukiwa.png',
  './assets/quick-view-all-arrow.png',
  './assets/quick-withdraw.png',
  './assets/receipt-copy.png',
  './assets/schedule payment.jpeg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('transaction-demo-offline-') && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const requestUrl = new URL(request.url);
  if (request.method !== 'GET' || requestUrl.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        return response;
      }).catch(async () => {
        const cached = await caches.match(request);
        return cached || caches.match('./index.html');
      })
    );
    return;
  }

  event.respondWith(
    fetch(request).then(response => {
      if (response.ok && response.type === 'basic') {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(async () => {
      const cached = await caches.match(request);
      return cached || caches.match('./index.html');
    })
  );
});

self.addEventListener('notificationclick', event => {
  const notification = event.notification;
  notification.close();
  const sender = notification.data && notification.data.conversation;
  const destination = new URL('./', self.registration.scope);
  if (sender) destination.searchParams.set('demoConversation', sender);
  event.waitUntil(self.clients.openWindow(destination.href));
});
