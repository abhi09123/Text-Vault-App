import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Share2, TestTube, ExternalLink } from 'lucide-react';
import { isWebShareTargetSupported, isWebShareSupported } from '../lib/webShareUtils';

export function TestWebShare() {
  const [testData, setTestData] = useState({
    title: 'Test Article Title',
    text: 'This is a sample text that would be shared from another app or website. It contains some interesting content that the user wants to capture and save to their Text Vault.',
    url: 'https://example.com/test-article'
  });
  const navigate = useNavigate();

  const simulateWebShare = async () => {
    try {
      // Simulate what the service worker does
      const sharedData = {
        ...testData,
        timestamp: new Date().toISOString()
      };

      // Store in cache like the service worker would
      const cache = await caches.open('shared-data-v1');
      const dataKey = '/shared-data-' + Date.now();
      
      await cache.put(dataKey, new Response(JSON.stringify(sharedData), {
        headers: { 'Content-Type': 'application/json' }
      }));
      
      await cache.put('/shared-data-key', new Response(dataKey));

      // Navigate to capture page with shared parameter
      navigate('/capture?shared=true');
    } catch (error) {
      console.error('Error simulating web share:', error);
      alert('Error simulating web share. Check console for details.');
    }
  };

  const testNativeWebShare = async () => {
    if (!isWebShareSupported()) {
      alert('Web Share API is not supported in this browser');
      return;
    }

    try {
      await navigator.share({
        title: testData.title,
        text: testData.text,
        url: testData.url
      });
    } catch (error) {
      console.error('Error with native web share:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <TestTube className="w-6 h-6 text-indigo-600" />
            <h1 className="text-xl font-semibold text-gray-900">
              Web Share Target API Test
            </h1>
          </div>

          {/* Feature Support Status */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Browser Support</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span>Web Share Target API:</span>
                <span className={`px-2 py-1 rounded text-xs ${
                  isWebShareTargetSupported() 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {isWebShareTargetSupported() ? 'Supported' : 'Not Supported'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Web Share API:</span>
                <span className={`px-2 py-1 rounded text-xs ${
                  isWebShareSupported() 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {isWebShareSupported() ? 'Supported' : 'Not Supported'}
                </span>
              </div>
            </div>
          </div>

          {/* Test Data Form */}
          <div className="space-y-4 mb-6">
            <h3 className="font-medium text-gray-900">Test Data</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={testData.title}
                onChange={(e) => setTestData({ ...testData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Text Content
              </label>
              <textarea
                value={testData.text}
                onChange={(e) => setTestData({ ...testData, text: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source URL
              </label>
              <input
                type="url"
                value={testData.url}
                onChange={(e) => setTestData({ ...testData, url: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Test Buttons */}
          <div className="space-y-3">
            <button
              onClick={simulateWebShare}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              Simulate Web Share Target
            </button>

            {isWebShareSupported() && (
              <button
                onClick={testNativeWebShare}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Test Native Web Share
              </button>
            )}

            <button
              onClick={() => navigate('/dashboard')}
              className="w-full px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>

          {/* Instructions */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">How to Test</h4>
            <div className="text-sm text-blue-800 space-y-2">
              <p><strong>Desktop Testing:</strong></p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Use "Simulate Web Share Target" button above</li>
                <li>This mimics what happens when content is shared to your PWA</li>
              </ul>
              
              <p><strong>Mobile Testing:</strong></p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Install the PWA on your mobile device</li>
                <li>Go to any website (like ChatGPT)</li>
                <li>Select text and tap "Share"</li>
                <li>Look for "Text Vault" in the share menu</li>
                <li>Tap it to test the real functionality</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}