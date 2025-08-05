/**
 * Utility functions for Web Share Target API functionality
 */

export interface SharedData {
  title: string;
  text: string;
  url: string;
  timestamp: string;
}

/**
 * Check if Web Share Target API is supported
 */
export function isWebShareTargetSupported(): boolean {
  return 'serviceWorker' in navigator && 'caches' in window;
}

/**
 * Check if Web Share API is supported (for sharing content from the app)
 */
export function isWebShareSupported(): boolean {
  return 'share' in navigator;
}

/**
 * Retrieve shared data from service worker cache
 */
export async function getSharedData(): Promise<SharedData | null> {
  try {
    if (!isWebShareTargetSupported()) {
      return null;
    }

    const cache = await caches.open('shared-data-v1');
    const keyResponse = await cache.match('/shared-data-key');
    
    if (!keyResponse) {
      return null;
    }

    const dataKey = await keyResponse.text();
    const dataResponse = await cache.match(dataKey);
    
    if (!dataResponse) {
      return null;
    }

    const data: SharedData = await dataResponse.json();
    
    // Clean up the cache entries after retrieval
    await cache.delete(dataKey);
    await cache.delete('/shared-data-key');
    
    return data;
  } catch (error) {
    console.error('Error retrieving shared data:', error);
    return null;
  }
}

/**
 * Clear any remaining shared data from cache
 */
export async function clearSharedData(): Promise<void> {
  try {
    if (!isWebShareTargetSupported()) {
      return;
    }

    const cache = await caches.open('shared-data-v1');
    const keys = await cache.keys();
    
    // Delete all shared data entries
    const deletePromises = keys
      .filter(request => request.url.includes('shared-data'))
      .map(request => cache.delete(request));
    
    await Promise.all(deletePromises);
  } catch (error) {
    console.error('Error clearing shared data:', error);
  }
}

/**
 * Generate a title from URL if no title is provided
 */
export function generateTitleFromUrl(url: string): string {
  if (!url) return 'Shared Content';
  
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.replace('www.', '');
    
    // Special handling for common sites
    const siteNames: Record<string, string> = {
      'chatgpt.com': 'ChatGPT',
      'chat.openai.com': 'ChatGPT',
      'twitter.com': 'Twitter',
      'x.com': 'X (Twitter)',
      'reddit.com': 'Reddit',
      'github.com': 'GitHub',
      'stackoverflow.com': 'Stack Overflow',
      'medium.com': 'Medium',
      'linkedin.com': 'LinkedIn',
      'youtube.com': 'YouTube',
      'wikipedia.org': 'Wikipedia'
    };
    
    const siteName = siteNames[hostname] || hostname;
    return `Content from ${siteName}`;
  } catch {
    return 'Shared Content';
  }
}

/**
 * Share content using Web Share API (if supported)
 */
export async function shareContent(data: {
  title?: string;
  text?: string;
  url?: string;
}): Promise<boolean> {
  try {
    if (!isWebShareSupported()) {
      return false;
    }

    await navigator.share({
      title: data.title,
      text: data.text,
      url: data.url
    });

    return true;
  } catch (error) {
    // User cancelled or error occurred
    console.error('Error sharing content:', error);
    return false;
  }
}

/**
 * Copy content to clipboard as fallback
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if ('clipboard' in navigator) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const result = document.execCommand('copy');
      document.body.removeChild(textArea);
      return result;
    }
  } catch (error) {
    console.error('Error copying to clipboard:', error);
    return false;
  }
}

/**
 * Detect if the app was launched via Web Share Target
 */
export function isLaunchedFromShare(): boolean {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('shared') === 'true';
}

/**
 * Get source domain from URL for display purposes
 */
export function getSourceDomain(url: string): string {
  if (!url) return '';
  
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch {
    return '';
  }
}

/**
 * Validate shared content
 */
export function validateSharedContent(data: Partial<SharedData>): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (!data.text || data.text.trim().length === 0) {
    errors.push('Content text is required');
  }
  
  if (data.text && data.text.length > 10000) {
    errors.push('Content text is too long (max 10,000 characters)');
  }
  
  if (data.url && !isValidUrl(data.url)) {
    errors.push('Invalid source URL');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Check if a string is a valid URL
 */
function isValidUrl(string: string): boolean {
  try {
    new URL(string);
    return true;
  } catch {
    return false;
  }
}

/**
 * Format shared data for display
 */
export function formatSharedDataForDisplay(data: SharedData): {
  displayTitle: string;
  displayContent: string;
  displaySource: string;
  displayTime: string;
} {
  return {
    displayTitle: data.title || generateTitleFromUrl(data.url),
    displayContent: data.text.length > 200 
      ? data.text.substring(0, 200) + '...' 
      : data.text,
    displaySource: getSourceDomain(data.url),
    displayTime: new Date(data.timestamp).toLocaleString()
  };
}