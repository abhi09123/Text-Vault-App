import React, { useState, useEffect } from 'react';
import { Clipboard, Check, X, Settings } from 'lucide-react';

interface ClipboardMonitorProps {
  isEnabled: boolean;
  onToggle: (enabled: boolean) => void;
  onSaveClipboard: (text: string) => void;
  isProUser: boolean;
}

export const ClipboardMonitor: React.FC<ClipboardMonitorProps> = ({
  isEnabled,
  onToggle,
  onSaveClipboard,
  isProUser
}) => {
  const [clipboardText, setClipboardText] = useState('');
  const [showNotification, setShowNotification] = useState(false);
  const [lastClipboard, setLastClipboard] = useState('');

  useEffect(() => {
    if (!isEnabled || !isProUser) return;

    const checkClipboard = async () => {
      try {
        if (!navigator.clipboard?.readText) return;
        
        const text = await navigator.clipboard.readText();
        
        // Only show notification for meaningful text changes
        if (text && text !== lastClipboard && text.length > 10 && text.length < 5000) {
          setClipboardText(text);
          setLastClipboard(text);
          setShowNotification(true);
          
          // Auto-hide after 10 seconds
          setTimeout(() => setShowNotification(false), 10000);
        }
      } catch (error) {
        // Clipboard access denied or not available
        console.warn('Clipboard access denied');
      }
    };

    // Check clipboard every 2 seconds when tab is active
    const interval = setInterval(checkClipboard, 2000);
    
    // Also check when window gains focus
    const handleFocus = () => checkClipboard();
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isEnabled, isProUser, lastClipboard]);

  const handleSave = () => {
    onSaveClipboard(clipboardText);
    setShowNotification(false);
  };

  const handleDismiss = () => {
    setShowNotification(false);
  };

  if (!isProUser) {
    return (
      <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border">
        <Clipboard className="w-5 h-5 text-gray-400" />
        <div className="flex-1">
          <h3 className="font-medium text-gray-900">Clipboard Monitoring</h3>
          <p className="text-sm text-gray-600">Auto-save copied text to Text Vault</p>
        </div>
        <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">
          Pro
        </span>
      </div>
    );
  }

  return (
    <>
      {/* Settings Toggle */}
      <div className="flex items-center gap-3 p-4 bg-white rounded-lg border">
        <Clipboard className="w-5 h-5 text-blue-600" />
        <div className="flex-1">
          <h3 className="font-medium text-gray-900">Clipboard Monitoring</h3>
          <p className="text-sm text-gray-600">
            {isEnabled ? 'Watching for copied text' : 'Auto-save copied text to Text Vault'}
          </p>
        </div>
        <button
          onClick={() => onToggle(!isEnabled)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            isEnabled ? 'bg-blue-600' : 'bg-gray-200'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              isEnabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Clipboard Notification */}
      {showNotification && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm bg-white rounded-lg shadow-lg border p-4 animate-slide-up">
          <div className="flex items-start gap-3">
            <Clipboard className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-gray-900 text-sm">Save copied text?</h4>
              <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                {clipboardText.substring(0, 100)}
                {clipboardText.length > 100 ? '...' : ''}
              </p>
            </div>
          </div>
          
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleSave}
              className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors"
            >
              <Check className="w-3 h-3" />
              Save
            </button>
            <button
              onClick={handleDismiss}
              className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200 transition-colors"
            >
              <X className="w-3 h-3" />
              Dismiss
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </>
  );
};