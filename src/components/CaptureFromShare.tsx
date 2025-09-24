import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { getSharedData, generateTitleFromUrl, SharedData } from '../lib/webShareUtils';
import { Share2, Save, X, ExternalLink, Tag, Folder } from 'lucide-react';

interface CaptureFromShareProps {
  user: User | null;
}

export function CaptureFromShare({ user }: CaptureFromShareProps) {
  const [sharedData, setSharedData] = useState<SharedData | null>(null);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [tags, setTags] = useState('');
  const [folderId, setFolderId] = useState<string | null>(null);
  const [folders, setFolders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isShared = searchParams.get('shared') === 'true';

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    loadUserProfile();
    loadFolders();
    
    if (isShared) {
      // Add timeout to prevent infinite loading
      const timeout = setTimeout(() => {
        if (isLoading) {
          console.warn('Loading timeout, showing manual form');
          setIsLoading(false);
          setError('Loading timeout. Please enter content manually or try sharing again.');
        }
      }, 10000); // 10 second timeout
      
      loadSharedDataAndAutoSave();
      
      return () => clearTimeout(timeout);
    } else {
      setIsLoading(false);
    }
  }, [user, isShared, navigate]);

  const loadUserProfile = async () => {
    try {
      console.log('🔄 Loading user profile for:', user?.id);
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (error) {
        console.error('Profile load error:', error);
        
        // If profile doesn't exist, create a default one
        if (error.code === 'PGRST116' || error.message?.includes('No rows')) {
          console.log('📝 Creating default profile...');
          const { data: newProfile, error: createError } = await supabase
            .from('profiles')
            .insert({
              id: user?.id,
              plan: 'free',
              messages_count: 0,
              daily_messages_count: 0,
              last_message_date: new Date().toISOString().split('T')[0],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })
            .select()
            .single();

          if (createError) {
            console.error('Failed to create profile:', createError);
            // Set a default profile to prevent blocking
            setUserProfile({ plan: 'free', daily_messages_count: 0 });
          } else {
            console.log('✅ Profile created:', newProfile);
            setUserProfile(newProfile);
          }
        } else {
          // Set a default profile to prevent blocking
          setUserProfile({ plan: 'free', daily_messages_count: 0 });
        }
      } else {
        console.log('✅ Profile loaded:', data);
        setUserProfile(data);
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
      // Set a default profile to prevent blocking the save process
      setUserProfile({ plan: 'free', daily_messages_count: 0 });
    }
  };

  const loadFolders = async () => {
    try {
      console.log('🔄 Loading folders for user:', user?.id);
      
      const { data, error } = await supabase
        .from('folders')
        .select('*')
        .eq('user_id', user?.id)
        .order('name');

      if (error) {
        console.error('Folders load error:', error);
        setFolders([]);
      } else {
        console.log('✅ Folders loaded:', data?.length || 0);
        setFolders(data || []);
      }
    } catch (error) {
      console.error('Error loading folders:', error);
      setFolders([]);
    }
  };

  const loadSharedDataAndAutoSave = async () => {
    try {
      console.log('Loading shared data...');
      
      // First check sessionStorage for Android shared data
      const sessionText = sessionStorage.getItem('sharedText') || sessionStorage.getItem('androidSharedText');
      const sessionTitle = sessionStorage.getItem('sharedTitle') || sessionStorage.getItem('androidSharedTitle');
      
      if (sessionText) {
        console.log('Found shared data in sessionStorage');
        const data = {
          text: sessionText,
          title: sessionTitle || '',
          url: '',
          timestamp: new Date().toISOString()
        };
        
        setSharedData(data);
        setContent(data.text);
        setTitle(data.title || 'Shared Content');
        
        // Clear sessionStorage
        sessionStorage.removeItem('sharedText');
        sessionStorage.removeItem('sharedTitle');
        
        // Auto-save after loading shared data
        setTimeout(() => {
          if (data.text.trim()) {
            autoSaveSharedContent(data);
          }
        }, 500);
        return;
      }
      
      // Fallback to Web Share API
      const data = await getSharedData();
      console.log('Shared data result:', data);
      
      if (data && data.text) {
        setSharedData(data);
        setContent(data.text);
        setTitle(data.title || generateTitleFromUrl(data.url));
        
        // Auto-save after loading shared data
        setTimeout(() => {
          if (data.text.trim()) {
            autoSaveSharedContent(data);
          }
        }, 500);
      } else {
        console.warn('No shared data found, checking URL params...');
        // Fallback: check URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const textParam = urlParams.get('text');
        const titleParam = urlParams.get('title');
        const urlParam = urlParams.get('url');
        
        if (textParam) {
          const fallbackData = {
            text: decodeURIComponent(textParam),
            title: titleParam ? decodeURIComponent(titleParam) : '',
            url: urlParam ? decodeURIComponent(urlParam) : '',
            timestamp: new Date().toISOString()
          };
          
          setSharedData(fallbackData);
          setContent(fallbackData.text);
          setTitle(fallbackData.title || generateTitleFromUrl(fallbackData.url));
          
          setTimeout(() => {
            autoSaveSharedContent(fallbackData);
          }, 500);
        } else {
          setError('No shared content found. Please try sharing again.');
          setIsLoading(false);
        }
      }
    } catch (error) {
      console.error('Error loading shared data:', error);
      setError('Failed to load shared content. Please try again.');
      setIsLoading(false);
    }
  };

  const autoSaveSharedContent = async (data: SharedData) => {
    if (!userProfile) {
      // Wait for profile to load
      setTimeout(() => autoSaveSharedContent(data), 1000);
      return;
    }

    setIsSaving(true);
    
    try {
      // Check plan limits for free users
      if (userProfile?.plan === 'free') {
        const today = new Date().toISOString().split('T')[0];
        const dailyCount = userProfile.last_message_date === today ? userProfile.daily_messages_count : 0;
        
        if (dailyCount >= 2) {
          setError('Daily limit reached (2 captures per day). Upgrade to Pro for unlimited captures.');
          setIsLoading(false);
          return;
        }

        if (data.url &&
            !data.url.includes('chatgpt.com') &&
            !data.url.includes('chat.openai.com')) {
          setError('Free plan can only save from ChatGPT. Upgrade to Pro to save from any website.');
          setIsLoading(false);
          return;
        }
      }

      const captureData = {
        title: data.title || generateTitleFromUrl(data.url) || 'Shared Content',
        content: data.text.trim(),
        source_url: data.url || null,
        folder_id: null,
        tags: [],
        user_id: user?.id
      };

      const { data: result, error } = await supabase
        .from('captures')
        .insert(captureData)
        .select();

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
      
    } catch (error: any) {
      console.error('Auto-save error:', error);
      setError('Failed to save automatically. Please try manual save.');
    } finally {
      setIsSaving(false);
      setIsLoading(false);
    }
  };

  const handleSaveInternal = async (retryCount = 0) => {
    if (!content.trim()) {
      setError('Please enter some content to save');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      console.log(`🔄 Starting save process... (attempt ${retryCount + 1})`);
      console.log('User:', user?.id);
      console.log('User Profile:', userProfile);
      console.log('Environment:', {
        supabaseUrl: import.meta.env.VITE_SUPABASE_URL ? 'Set' : 'Missing',
        supabaseKey: import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Set' : 'Missing',
        isDev: import.meta.env.DEV
      });

      // Enhanced network connectivity test with multiple endpoints
      console.log('🌐 Testing network connectivity...');
      let networkOk = false;
      const testEndpoints = [
        'https://www.google.com/favicon.ico',
        'https://httpbin.org/status/200',
        'https://jsonplaceholder.typicode.com/posts/1'
      ];

      for (const endpoint of testEndpoints) {
        try {
          const connectivityTest = await Promise.race([
            fetch(endpoint, {
              method: 'HEAD',
              mode: 'no-cors',
              cache: 'no-cache'
            }),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error('Timeout')), 5000)
            )
          ]);
          console.log(`✅ Network connectivity confirmed via ${endpoint}`);
          networkOk = true;
          break;
        } catch (netError) {
          console.warn(`⚠️ Network test failed for ${endpoint}:`, netError);
        }
      }

      if (!networkOk) {
        console.error('❌ All network connectivity tests failed');
        throw new Error('No internet connection detected. Please check your network and try again.');
      }

      // Test Supabase connectivity specifically
      console.log('🔍 Testing Supabase connectivity...');
      try {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
        
        if (!supabaseUrl || !supabaseKey) {
          throw new Error('Supabase configuration missing');
        }

        const supabaseTest = await Promise.race([
          fetch(`${supabaseUrl}/rest/v1/`, {
            method: 'HEAD',
            headers: {
              'apikey': supabaseKey,
              'Authorization': `Bearer ${supabaseKey}`
            }
          }),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Supabase timeout')), 10000)
          )
        ]) as Response;
        
        console.log('✅ Supabase connectivity confirmed:', supabaseTest.status);
      } catch (supabaseError) {
        console.error('❌ Supabase connectivity test failed:', supabaseError);
        throw new Error('Unable to connect to database. Please try again later.');
      }

      // Check if user is still authenticated with enhanced retry logic
      let session;
      let sessionError;
      
      console.log('🔐 Checking authentication...');
      for (let i = 0; i < 5; i++) {
        try {
          const result = await Promise.race([
            supabase.auth.getSession(),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error('Auth timeout')), 8000)
            )
          ]) as any;
          session = result.data.session;
          sessionError = result.error;
          console.log(`✅ Auth check ${i + 1} successful`);
          break;
        } catch (authError) {
          console.warn(`⚠️ Auth check attempt ${i + 1} failed:`, authError);
          if (i === 4) throw authError;
          await new Promise(resolve => setTimeout(resolve, 2000 * (i + 1))); // Exponential backoff
        }
      }

      if (sessionError) {
        console.error('❌ Session error:', sessionError);
        throw new Error('Authentication session expired. Please log in again.');
      }

      if (!session) {
        console.error('❌ No active session found');
        throw new Error('No active session. Please log in again.');
      }

      console.log('✅ Session valid, user authenticated');

      // Check plan limits for free users
      if (userProfile?.plan === 'free') {
        const today = new Date().toISOString().split('T')[0];
        const dailyCount = userProfile.last_message_date === today ? userProfile.daily_messages_count : 0;
        
        if (dailyCount >= 2) {
          setError('Daily limit reached (2 captures per day). Upgrade to Pro for unlimited captures.');
          return;
        }

        // Check source URL restriction for free users
        if (sharedData?.url &&
            !sharedData.url.includes('chatgpt.com') &&
            !sharedData.url.includes('chat.openai.com')) {
          setError('Free plan can only save from ChatGPT. Upgrade to Pro to save from any website.');
          return;
        }
      }

      const tagsArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag);
      
      // Remove tags for free users (backend will enforce this too)
      const finalTags = userProfile?.plan === 'pro' ? tagsArray : [];

      const captureData = {
        title: title.trim() || 'Untitled Capture',
        content: content.trim(),
        source_url: sharedData?.url || null,
        folder_id: folderId,
        tags: finalTags,
        user_id: user?.id
      };

      console.log('📝 Saving capture data:', captureData);

      // Enhanced save operation with multiple approaches
      let saveResult;
      let saveError;

      // Approach 1: Direct insert with timeout
      try {
        console.log('🔄 Attempting direct save...');
        const saveOperation = supabase
          .from('captures')
          .insert(captureData)
          .select();

        saveResult = await Promise.race([
          saveOperation,
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Save operation timeout')), 15000)
          )
        ]) as any;

        if (saveResult.error) {
          throw saveResult.error;
        }

        console.log('✅ Direct save successful:', saveResult.data);
      } catch (directSaveError) {
        console.warn('⚠️ Direct save failed:', directSaveError);
        saveError = directSaveError;

        // Approach 2: Retry with different configuration
        try {
          console.log('🔄 Attempting save with retry configuration...');
          
          // Create a new supabase client instance for this operation
          const { createClient } = await import('@supabase/supabase-js');
          const retryClient = createClient(
            import.meta.env.VITE_SUPABASE_URL,
            import.meta.env.VITE_SUPABASE_ANON_KEY,
            {
              auth: {
                persistSession: false, // Don't persist for this retry
                autoRefreshToken: false
              },
              global: {
                headers: {
                  'x-retry-attempt': 'true'
                }
              }
            }
          );

          // Set the session manually
          await retryClient.auth.setSession({
            access_token: session.access_token,
            refresh_token: session.refresh_token
          });

          const retryResult = await Promise.race([
            retryClient.from('captures').insert(captureData).select(),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error('Retry save timeout')), 20000)
            )
          ]) as any;

          if (retryResult.error) {
            throw retryResult.error;
          }

          saveResult = retryResult;
          console.log('✅ Retry save successful:', saveResult.data);
        } catch (retrySaveError) {
          console.error('❌ Retry save also failed:', retrySaveError);
          
          // Approach 3: Store locally and sync later
          try {
            console.log('🔄 Storing locally for later sync...');
            const localData = {
              ...captureData,
              id: `local_${Date.now()}`,
              created_at: new Date().toISOString(),
              sync_status: 'pending'
            };

            localStorage.setItem(`pending_capture_${localData.id}`, JSON.stringify(localData));
            
            setSuccess(true);
            setError('Saved locally. Will sync when connection improves.');
            
            setTimeout(() => {
              navigate('/dashboard');
            }, 3000);
            return;
          } catch (localSaveError) {
            console.error('❌ Local save also failed:', localSaveError);
            throw saveError; // Throw the original error
          }
        }
      }

      if (saveResult?.data) {
        console.log('✅ Capture saved successfully:', saveResult.data);
        setSuccess(true);
        
        // Redirect to dashboard after a short delay
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        throw new Error('Save operation completed but no data returned');
      }

    } catch (error: any) {
      console.error('❌ Save error details:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
        stack: error.stack,
        name: error.name,
        cause: error.cause
      });

      // Check if this is a network error and we should retry
      const isNetworkError = error.message?.includes('Failed to fetch') ||
                            error.message?.includes('NetworkError') ||
                            error.message?.includes('ERR_NETWORK') ||
                            error.message?.includes('timeout') ||
                            error.name === 'TypeError' && error.message?.includes('fetch');

      if (isNetworkError && retryCount < 2) {
        console.log(`🔄 Network error detected, retrying... (attempt ${retryCount + 2})`);
        setError(`Network error. Retrying... (${retryCount + 2}/3)`);
        
        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Retry the save operation
        return handleSaveInternal(retryCount + 1);
      }

      // Test Supabase connectivity
      console.log('🔍 Testing Supabase connectivity...');
      try {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
        
        console.log('🔧 Supabase URL:', supabaseUrl ? 'Set' : 'Missing');
        console.log('🔧 Supabase Key:', supabaseKey ? 'Set' : 'Missing');
        
        if (supabaseUrl) {
          const connectivityTest = await fetch(`${supabaseUrl}/rest/v1/`, {
            method: 'HEAD',
            headers: {
              'apikey': supabaseKey || ''
            }
          });
          console.log('🌐 Supabase connectivity test:', connectivityTest.status, connectivityTest.statusText);
        }
      } catch (connectError) {
        console.error('❌ Supabase connectivity test failed:', connectError);
      }

      // Provide more specific error messages
      let errorMessage = 'Failed to save capture';
      
      // Check for specific Supabase errors first
      if (error.code === 'PGRST301') {
        errorMessage = 'Permission denied: You do not have permission to save captures. Please contact support.';
      } else if (error.code === 'PGRST116') {
        errorMessage = 'Database error: The captures table was not found. Please contact support.';
      } else if (error.code === 'PGRST103') {
        errorMessage = 'Database error: Invalid request format. Please try again.';
      } else if (error.code === 'PGRST204') {
        errorMessage = 'Database error: No matching records found.';
      } else if (error.message?.includes('JWT expired') || error.message?.includes('invalid JWT')) {
        errorMessage = 'Your session has expired. Please refresh the page and log in again.';
      } else if (error.message?.includes('JWT') || error.message?.includes('session') || error.message?.includes('token')) {
        errorMessage = 'Authentication error. Please refresh the page and log in again.';
      } else if (error.message?.includes('Failed to fetch') || (error.name === 'TypeError' && error.message?.includes('fetch'))) {
        if (retryCount >= 2) {
          errorMessage = 'Network connection failed after 3 attempts. Please check your internet connection and try again.';
        } else {
          errorMessage = 'Network connection failed. Please check your internet connection and try again.';
        }
      } else if (error.message?.includes('NetworkError') || error.message?.includes('ERR_NETWORK')) {
        errorMessage = 'Network error occurred. Please check your connection and try again.';
      } else if (error.message?.includes('CORS')) {
        errorMessage = 'Cross-origin request blocked. This might be a browser security issue.';
      } else if (error.message?.includes('timeout')) {
        errorMessage = 'Request timed out. Please check your connection and try again.';
      } else if (error.code && error.code.startsWith('PGRST')) {
        errorMessage = `Database error (${error.code}): ${error.message || 'Unknown database error'}`;
      } else if (error.message) {
        // Don't automatically assume it's a network error
        errorMessage = `Save failed: ${error.message}`;
      }

      // Add debug information in development
      if (import.meta.env.DEV) {
        errorMessage += `\n\nDebug Info:\nCode: ${error.code || 'N/A'}\nName: ${error.name || 'N/A'}\nMessage: ${error.message || 'N/A'}`;
      }

      setError(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  // Wrapper function for button click handler
  const handleSave = () => {
    handleSaveInternal(0);
  };

  if (!user) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{isSaving ? 'Saving to Text Vault...' : 'Loading shared content...'}</p>
          <button
            onClick={() => {
              setIsLoading(false);
              setError('Loading timeout. Please enter content manually.');
            }}
            className="mt-4 px-4 py-2 text-sm text-gray-600 hover:text-gray-800 underline"
          >
            Skip loading
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Share2 className="w-6 h-6 text-indigo-600" />
                <h1 className="text-xl font-semibold text-gray-900">
                  {isShared ? 'Capture Shared Content' : 'Quick Capture'}
                </h1>
              </div>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-400 hover:text-gray-600 p-1 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {sharedData?.url && (
              <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                <ExternalLink className="w-4 h-4" />
                <span>From: </span>
                <a 
                  href={sharedData.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:text-indigo-700 truncate max-w-md"
                >
                  {sharedData.url}
                </a>
              </div>
            )}
          </div>

          {/* Success Message */}
          {success && (
            <div className="mx-6 mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800 font-medium">✅ Content saved automatically!</p>
              <p className="text-green-600 text-sm mt-1">Redirecting to dashboard...</p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {/* Form */}
          <div className="p-6 space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a title for this capture..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content *
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Enter or paste the content you want to capture..."
                rows={8}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-vertical"
              />
            </div>

            {/* Folder Selection */}
            {folders.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Folder className="w-4 h-4 inline mr-1" />
                  Folder (Optional)
                </label>
                <select
                  value={folderId || ''}
                  onChange={(e) => setFolderId(e.target.value || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">No folder</option>
                  {folders.map((folder) => (
                    <option key={folder.id} value={folder.id}>
                      {folder.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Tag className="w-4 h-4 inline mr-1" />
                Tags (comma-separated)
                {userProfile?.plan !== 'pro' && (
                  <span className="text-xs text-amber-600 ml-2">Pro feature</span>
                )}
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder={userProfile?.plan === 'pro' ? "productivity, important, research..." : "Upgrade to Pro to use tags"}
                disabled={userProfile?.plan !== 'pro'}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>

            {/* Plan Limit Warning for Free Users */}
            {userProfile?.plan === 'free' && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-amber-800 text-sm">
                  <strong>Free Plan:</strong> 2 captures per day, ChatGPT only. 
                  <button 
                    onClick={() => navigate('/pricing')}
                    className="text-indigo-600 hover:text-indigo-700 underline ml-1"
                  >
                    Upgrade to Pro
                  </button> for unlimited captures from any website.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleSave}
                disabled={isSaving || !content.trim()}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Save className="w-4 h-4" />
                {isSaving ? 'Saving...' : 'Save Capture'}
              </button>
              
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}