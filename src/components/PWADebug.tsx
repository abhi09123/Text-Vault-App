import React from 'react';
import { usePWA } from '../hooks/usePWA';

export function PWADebug() {
  const { isInstallable, isInstalled } = usePWA();
  
  return (
    <div className="fixed top-4 right-4 bg-black text-white p-2 text-xs rounded z-50">
      <div>HTTPS: {location.protocol === 'https:' ? '✅' : '❌'}</div>
      <div>SW: {navigator.serviceWorker ? '✅' : '❌'}</div>
      <div>Installable: {isInstallable ? '✅' : '❌'}</div>
      <div>Installed: {isInstalled ? '✅' : '❌'}</div>
      <div>Standalone: {window.matchMedia('(display-mode: standalone)').matches ? '✅' : '❌'}</div>
    </div>
  );
}