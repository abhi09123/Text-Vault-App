import React from 'react';
import { Download, X } from 'lucide-react';
import { usePWA } from '../hooks/usePWA';

export function InstallPrompt() {
  const { isInstallable, installApp } = usePWA();
  const [dismissed, setDismissed] = React.useState(false);

  if (!isInstallable || dismissed) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg shadow-lg p-3 z-50 max-w-sm mx-auto">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Download className="w-4 h-4 flex-shrink-0" />
          <h3 className="font-semibold text-sm">Install Text Vault</h3>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-white/80 hover:text-white p-1 rounded transition-colors"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
      <p className="text-xs opacity-90 mb-3 leading-relaxed">
        Add to home screen for quick access
      </p>
      <div className="flex gap-2">
        <button
          onClick={installApp}
          className="flex-1 bg-white/20 hover:bg-white/30 py-2 rounded text-xs font-medium transition-colors"
        >
          Install
        </button>
        <button
          onClick={() => setDismissed(true)}
          className="flex-1 text-white/80 hover:text-white py-2 rounded text-xs transition-colors"
        >
          Later
        </button>
      </div>
    </div>
  );
}