const CACHE_NAME = 'text-vault-v7';
const urlsToCache = [
  '/',
  '/manifest.json'
];

// Mobile-specific optimizations
const MOBILE_TIMEOUT = 10000; // 10 seconds for mobile networks

// Install event
self.addEventListener('install', (event) => {
  console.log('🔧 Service Worker installing...');
  // Don't skip waiting on mobile to avoid conflicts
  const isMobile = self.registration.scope.includes('mobile') || 
                   event.request?.headers?.get('user-agent')?.includes('Mobile');
  if (!isMobile) {
    self.skipWaiting();
  }
  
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
    // Handle Web Share Target API POST requests ONLY from external sources (not from our app)
    if (event.request.method === 'POST' && 
        (event.request.url.includes('/capture') || event.request.url.includes('./capture')) &&
        !event.request.url.includes('supabase.co') &&
        event.request.headers.get('content-type')?.includes('multipart/form-data')) {
      console.log('📨 Handling Web Share Target request');
      event.respondWith(handleSharedContent(event.request));
      return;
    }
    
    // Skip ALL API requests - let them go directly to the network
    if (event.request.url.includes('supabase.co') ||
        event.request.url.includes('/rest/v1/') ||
        event.request.url.includes('/auth/v1/') ||
        event.request.url.includes('/functions/v1/') ||
        event.request.url.includes('/api/') ||
        event.request.url.includes('api.') ||
        event.request.url.includes('.supabase.') ||
        event.request.url.includes('gophivshczfltpnnuzto.supabase.co')) {
      console.log('🔄 Completely bypassing service worker for API request:', event.request.url);
      return; // Let the request go through normally without any service worker intervention
    }
    
    // Only handle GET requests for static resources
    if (event.request.method !== 'GET') return;
    
    // Skip chrome-extension and other non-http requests
    if (!event.request.url.startsWith('http')) return;
    
    // Only cache same-origin requests (your app's static files)
    const requestUrl = new URL(event.request.url);
    const currentUrl = new URL(self.location.href);
    
    if (requestUrl.origin !== currentUrl.origin) {
      console.log('🌐 Skipping cross-origin request:', event.request.url);
      return; // Let cross-origin requests go through normally
    }
    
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
            
            // Only provide fallback for document requests (HTML pages)
            if (event.request.destination === 'document') {
              return caches.match('/').then(fallback => {
                if (fallback) {
                  console.log('🔄 Serving fallback page');
                  return fallback;
                }
              });
            }
            
            // For other resources, let the error propagate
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
    
    // Validate that we have actual content
    if (!sharedData.text && !sharedData.title) {
      console.warn('⚠️ No text content in shared data');
      // Redirect with error parameter
      const baseUrl = new URL(request.url).origin;
      const errorUrl = new URL('/capture', baseUrl);
      errorUrl.searchParams.set('shared', 'true');
      errorUrl.searchParams.set('error', 'no-content');
      return Response.redirect(errorUrl.toString(), 302);
    }

    // Store shared data in cache for retrieval by the app
    const cache = await caches.open('shared-data-v1');
    const dataKey = '/shared-data-' + Date.now();
    await cache.put(dataKey, new Response(JSON.stringify(sharedData), {
      headers: { 'Content-Type': 'application/json' }
    }));
    
    // Store the key for the app to find the latest shared data
    await cache.put('/shared-data-key', new Response(dataKey));
    
    console.log('💾 Data stored in cache with key:', dataKey);
    
    // Direct redirect to capture page
    const baseUrl = new URL(request.url).origin;
    const captureUrl = new URL('/capture', baseUrl);
    captureUrl.searchParams.set('shared', 'true');
    
    console.log('🔀 Redirecting to:', captureUrl.toString());
    
    return Response.redirect(captureUrl.toString(), 302);
  } catch (error) {
    console.error('❌ Error handling shared content:', error);
    // Fallback with URL parameters
    const baseUrl = new URL(request.url).origin;
    const fallbackUrl = new URL('/capture', baseUrl);
    fallbackUrl.searchParams.set('shared', 'true');
    fallbackUrl.searchParams.set('error', 'cache-failed');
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