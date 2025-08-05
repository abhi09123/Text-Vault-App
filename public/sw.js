const CACHE_NAME = 'text-vault-v3';
const urlsToCache = [
  '/',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

// Install event
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache).catch(err => {
          console.log('Cache addAll failed:', err);
          // Continue installation even if some resources fail to cache
          return Promise.resolve();
        });
      })
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  // Handle Web Share Target API POST requests
  if ((event.request.url.includes('/capture') || event.request.url.includes('./capture')) && event.request.method === 'POST') {
    event.respondWith(handleSharedContent(event.request));
    return;
  }
  
  // Only handle GET requests for caching
  if (event.request.method !== 'GET') return;
  
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        return response || fetch(event.request);
      })
      .catch(() => {
        // Fallback for offline
        if (event.request.destination === 'document') {
          return caches.match('/');
        }
      })
  );
});

// Handle shared content from Web Share Target API
async function handleSharedContent(request) {
  console.log('🔄 Web Share Target triggered:', request.url, request.method);
  
  try {
    const formData = await request.formData();
    const sharedData = {
      title: formData.get('title') || '',
      text: formData.get('text') || '',
      url: formData.get('url') || '',
      timestamp: new Date().toISOString()
    };
    
    console.log('📝 Shared data received:', sharedData);
    
    // Store shared data in cache for retrieval by the app
    const cache = await caches.open('shared-data-v1');
    const dataKey = '/shared-data-' + Date.now();
    await cache.put(dataKey, new Response(JSON.stringify(sharedData), {
      headers: { 'Content-Type': 'application/json' }
    }));
    
    // Store the key for the app to find the latest shared data
    await cache.put('/shared-data-key', new Response(dataKey));
    
    console.log('💾 Data stored in cache with key:', dataKey);
    
    // For React SPA, we need to redirect to the root and let React handle routing
    // The React app will detect the shared=true parameter and route accordingly
    const baseUrl = new URL(request.url).origin;
    const captureUrl = new URL('/', baseUrl);
    captureUrl.searchParams.set('shared', 'true');
    captureUrl.searchParams.set('redirect', 'capture');
    
    console.log('🔀 Redirecting to:', captureUrl.toString());
    
    return Response.redirect(captureUrl.toString(), 302);
  } catch (error) {
    console.error('❌ Error handling shared content:', error);
    // Fallback to root page
    const baseUrl = new URL(request.url).origin;
    const fallbackUrl = new URL('/', baseUrl);
    fallbackUrl.searchParams.set('shared', 'true');
    fallbackUrl.searchParams.set('redirect', 'capture');
    return Response.redirect(fallbackUrl.toString(), 302);
  }
}

// Activate event
self.addEventListener('activate', (event) => {
  self.clients.claim();
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});