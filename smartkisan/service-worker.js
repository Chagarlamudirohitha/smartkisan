// This service worker is designed to make the SmartKisan app offline-first.
// It caches all the essential static assets so the app shell can load without network.

const CACHE_NAME = 'smartkisan-v1';
// List of assets to be cached on installation.
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/index.tsx', // The main script entry point
    'https://cdn.tailwindcss.com?plugins=forms,container-queries',
    'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap',
    'https://fonts.googleapis.com/icon?family=Material+Icons',
    'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined'
];

/**
 * Install event: triggered when the service worker is first installed.
 * It opens a cache and adds all specified assets to it.
 */
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('Service Worker: Caching essential assets.');
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
    (self as any).skipWaiting();
});

/**
 * Activate event: triggered when the service worker is activated.
 * This is a good place to clean up old caches to save storage space.
 */
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Service Worker: Clearing old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    (self as any).clients.claim();
});

/**
 * Fetch event: triggered for every network request made by the page.
 * It implements a cache-first strategy. If a resource is in the cache, it's served from there.
 * Otherwise, a network request is made.
 */
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request).then((response) => {
            // If the request is in the cache, return the cached response.
            if (response) {
                return response;
            }
            // Otherwise, fetch the resource from the network.
            return fetch(event.request);
        })
    );
});
