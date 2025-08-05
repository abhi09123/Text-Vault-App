const CACHE_NAME = 'text-vault-v4';
const urlsToCache = [
  '/',
  '/manifest.json'
];

// Install event
self.addEventListener('install', (event) => {
  console.log('🔧 Service Worker installing...');
  self.skipWaiting();
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('📦 Caching essential resources...');
        // Cache resources individually to handle failures gracefully
        return Promise.allSettled(
          urlsToCache.map(url =>
            cache.add(url).catch(err => {
              console.warn(`Failed to cache ${url}:`, err);
              return null;
            })
          )
        );
      })
      .then(() => {
        console.log('✅ Service Worker installed successfully');
      })
      .catch(err => {
        console.error('❌ Service Worker installation failed:', err);
        // Don't fail installation due to cache errors
        return Promise.resolve();
      })
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  try {
    // Handle Web Share Target API POST requests
    if ((event.request.url.includes('/capture') || event.request.url.includes('./capture')) && event.request.method === 'POST') {
      console.log('📨 Handling Web Share Target request');
      event.respondWith(handleSharedContent(event.request));
      return;
    }
    
    // Only handle GET requests for caching
    if (event.request.method !== 'GET') return;
    
    // Skip chrome-extension and other non-http requests
    if (!event.request.url.startsWith('http')) return;
    
    event.respondWith(
      caches.match(event.request)
        .then((response) => {
          if (response) {
            console.log('📦 Serving from cache:', event.request.url);
            return response;
          }
          
          console.log('🌐 Fetching from network:', event.request.url);
          return fetch(event.request).catch(err => {
            console.warn('❌ Network fetch failed:', event.request.url, err);
            
            // Fallback for offline document requests
            if (event.request.destination === 'document') {
              return caches.match('/').then(fallback => {
                if (fallback) {
                  console.log('🔄 Serving fallback page');
                  return fallback;
                }
                // Return a basic offline page if no cache available
                return new Response('App is offline', {
                  status: 503,
                  statusText: 'Service Unavailable',
                  headers: { 'Content-Type': 'text/plain' }
                });
              });
            }
            
            throw err;
          });
        })
        .catch(err => {
          console.error('❌ Cache/fetch error:', err);
          // Don't fail silently, but don't break the app either
          return new Response('Resource unavailable', {
            status: 503,
            statusText: 'Service Unavailable'
          });
        })
    );
  } catch (error) {
    console.error('❌ Fetch event error:', error);
  }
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
  console.log('🚀 Service Worker activating...');
  
  event.waitUntil(
    Promise.all([
      // Take control of all clients immediately
      self.clients.claim(),
      
      // Clean up old caches
      caches.keys().then((cacheNames) => {
        console.log('🧹 Cleaning up old caches...');
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME && !cacheName.startsWith('shared-data')) {
              console.log('🗑️ Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
    ])
    .then(() => {
      console.log('✅ Service Worker activated successfully');
    })
    .catch(err => {
      console.error('❌ Service Worker activation failed:', err);
    })
  );
});