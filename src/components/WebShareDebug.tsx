import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

export function WebShareDebug() {
  const [debugInfo, setDebugInfo] = useState({
    serviceWorkerRegistered: false,
    manifestLoaded: false,
    cacheSupported: false,
    webShareSupported: false,
    webShareTargetSupported: false,
    isHTTPS: false,
    isPWAInstalled: false,
    sharedDataInCache: false
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkDebugInfo();
  }, []);

  const checkDebugInfo = async () => {
    setIsLoading(true);
    const info = { ...debugInfo };

    // Check HTTPS
    info.isHTTPS = window.location.protocol === 'https:';

    // Check Service Worker
    info.serviceWorkerRegistered = 'serviceWorker' in navigator;
    if (info.serviceWorkerRegistered) {
      try {
        const registrations = await navigator.serviceWorker.getRegistrations();
        info.serviceWorkerRegistered = registrations.length > 0;
      } catch (error) {
        info.serviceWorkerRegistered = false;
      }
    }

    // Check Cache API
    info.cacheSupported = 'caches' in window;

    // Check Web Share API
    info.webShareSupported = 'share' in navigator;

    // Check Web Share Target (approximation)
    info.webShareTargetSupported = info.serviceWorkerRegistered && info.cacheSupported;

    // Check Manifest
    try {
      const response = await fetch('/manifest.json');
      const manifest = await response.json();
      info.manifestLoaded = !!manifest.share_target;
    } catch (error) {
      info.manifestLoaded = false;
    }

    // Check PWA Installation
    info.isPWAInstalled = window.matchMedia('(display-mode: standalone)').matches ||
                         (window.navigator as any).standalone === true;

    // Check for shared data in cache
    if (info.cacheSupported) {
      try {
        const cache = await caches.open('shared-data-v1');
        const keyResponse = await cache.match('/shared-data-key');
        info.sharedDataInCache = !!keyResponse;
      } catch (error) {
        info.sharedDataInCache = false;
      }
    }

    setDebugInfo(info);
    setIsLoading(false);
  };

  const clearServiceWorker = async () => {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (const registration of registrations) {
        await registration.unregister();
      }
      alert('Service worker cleared. Please refresh the page.');
    } catch (error) {
      alert('Error clearing service worker: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  const clearCache = async () => {
    try {
      const cacheNames = await caches.keys();
      for (const cacheName of cacheNames) {
        await caches.delete(cacheName);
      }
      alert('Cache cleared successfully.');
      checkDebugInfo();
    } catch (error) {
      alert('Error clearing cache: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  const DebugItem = ({ label, status, description }: { 
    label: string; 
    status: boolean; 
    description: string;
  }) => (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex-1">
        <div className="font-medium text-gray-900">{label}</div>
        <div className="text-sm text-gray-600">{description}</div>
      </div>
      <div className="ml-3">
        {status ? (
          <CheckCircle className="w-5 h-5 text-green-500" />
        ) : (
          <XCircle className="w-5 h-5 text-red-500" />
        )}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <RefreshCw className="w-5 h-5 animate-spin text-indigo-600" />
          <h3 className="font-medium text-gray-900">Checking Web Share Target Status...</h3>
        </div>
      </div>
    );
  }

  const allGood = Object.values(debugInfo).every(Boolean);

  return (
    <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center gap-2 mb-4">
        <AlertCircle className={`w-5 h-5 ${allGood ? 'text-green-500' : 'text-amber-500'}`} />
        <h3 className="font-medium text-gray-900">Web Share Target Debug Info</h3>
      </div>

      <div className="space-y-3 mb-4">
        <DebugItem
          label="HTTPS Connection"
          status={debugInfo.isHTTPS}
          description="Required for PWA features to work"
        />
        
        <DebugItem
          label="Service Worker"
          status={debugInfo.serviceWorkerRegistered}
          description="Handles share target requests"
        />
        
        <DebugItem
          label="Cache API Support"
          status={debugInfo.cacheSupported}
          description="Stores shared data temporarily"
        />
        
        <DebugItem
          label="Manifest with Share Target"
          status={debugInfo.manifestLoaded}
          description="Manifest.json contains share_target config"
        />
        
        <DebugItem
          label="Web Share API"
          status={debugInfo.webShareSupported}
          description="Browser supports outgoing sharing"
        />
        
        <DebugItem
          label="PWA Installed"
          status={debugInfo.isPWAInstalled}
          description="App is installed as PWA"
        />
        
        <DebugItem
          label="Shared Data in Cache"
          status={debugInfo.sharedDataInCache}
          description="Recent shared content available"
        />
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={checkDebugInfo}
          className="px-3 py-2 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700"
        >
          Refresh Status
        </button>
        
        <button
          onClick={clearServiceWorker}
          className="px-3 py-2 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
        >
          Clear Service Worker
        </button>
        
        <button
          onClick={clearCache}
          className="px-3 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700"
        >
          Clear Cache
        </button>
      </div>

      {!allGood && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <h4 className="font-medium text-amber-800 mb-2">Issues Detected</h4>
          <ul className="text-sm text-amber-700 space-y-1">
            {!debugInfo.isHTTPS && <li>• HTTPS required for Web Share Target API</li>}
            {!debugInfo.serviceWorkerRegistered && <li>• Service Worker not registered</li>}
            {!debugInfo.manifestLoaded && <li>• Manifest missing or invalid share_target</li>}
            {!debugInfo.isPWAInstalled && <li>• PWA not installed (required for share target)</li>}
            {!debugInfo.cacheSupported && <li>• Cache API not supported</li>}
          </ul>
        </div>
      )}

      {allGood && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-700">
            ✅ All systems ready! Web Share Target should work properly.
          </p>
        </div>
      )}
    </div>
  );
}