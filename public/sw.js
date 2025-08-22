const CACHE_NAME = 'text-vault-v8';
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
        return Promise.resolve();
      })
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  try {
    // Handle Web Share Target API POST requests
    if (event.request.method === 'POST' && 
        (event.request.url.includes('/capture') || event.request.url.includes('./capture')) &&
        !event.request.url.includes('supabase.co') &&
        event.request.headers.get('content-type')?.includes('multipart/form-data')) {
      console.log('📨 Handling Web Share Target request');
      event.respondWith(handleSharedContent(event.request));
      return;
    }
    
    // Skip API requests
    if (event.request.url.includes('supabase.co') ||
        event.request.url.includes('/rest/v1/') ||
        event.request.url.includes('/auth/v1/') ||
        event.request.url.includes('/functions/v1/') ||
        event.request.url.includes('/api/') ||
        event.request.url.includes('api.') ||
        event.request.url.includes('.supabase.') ||
        event.request.url.includes('gophivshczfltpnnuzto.supabase.co')) {
      return;
    }
    
    if (event.request.method !== 'GET') return;
    if (!event.request.url.startsWith('http')) return;
    
    const requestUrl = new URL(event.request.url);
    const currentUrl = new URL(self.location.href);
    
    if (requestUrl.origin !== currentUrl.origin) {
      return;
    }
    
    event.respondWith(
      caches.match(event.request)
        .then((response) => {
          if (response) {
            return response;
          }
          
          return fetch(event.request).catch(err => {
            if (event.request.destination === 'document') {
              return caches.match('/').then(fallback => {
                if (fallback) {
                  return fallback;
                }
              });
            }
            throw err;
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
    
    if (!sharedData.text.trim()) {
      return new Response('No content', { status: 400 });
    }

    // Store in cache
    const cache = await caches.open('shared-data-v1');
    const dataKey = '/shared-data-' + Date.now();
    await cache.put(dataKey, new Response(JSON.stringify(sharedData)));
    await cache.put('/shared-data-key', new Response(dataKey));
    
    // Redirect to dashboard with auto-save flag
    const baseUrl = new URL(request.url).origin;
    const dashboardUrl = new URL('/dashboard', baseUrl);
    dashboardUrl.searchParams.set('autosave', 'true');
    
    return Response.redirect(dashboardUrl.toString(), 302);
  } catch (error) {
    console.error('❌ Error:', error);
    return new Response('Error', { status: 500 });
  }
}

// Activate event
self.addEventListener('activate', (event) => {
  console.log('🚀 Service Worker activating...');
  
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME && !cacheName.startsWith('shared-data')) {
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