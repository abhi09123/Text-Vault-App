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
      loadSharedData();
    } else {
      setIsLoading(false);
    }
  }, [user, isShared, navigate]);

  const loadUserProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (error) throw error;
      setUserProfile(data);
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  };

  const loadFolders = async () => {
    try {
      const { data, error } = await supabase
        .from('folders')
        .select('*')
        .eq('user_id', user?.id)
        .order('name');

      if (error) throw error;
      setFolders(data || []);
    } catch (error) {
      console.error('Error loading folders:', error);
    }
  };

  const loadSharedData = async () => {
    try {
      const data = await getSharedData();
      if (data) {
        setSharedData(data);
        setContent(data.text);
        setTitle(data.title || generateTitleFromUrl(data.url));
      }
    } catch (error) {
      console.error('Error loading shared data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) {
      setError('Please enter some content to save');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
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

      const { error: saveError } = await supabase
        .from('captures')
        .insert({
          title: title.trim() || 'Untitled Capture',
          content: content.trim(),
          source_url: sharedData?.url || null,
          folder_id: folderId,
          tags: finalTags,
          user_id: user?.id
        });

      if (saveError) throw saveError;

      setSuccess(true);
      
      // Redirect to dashboard after a short delay
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);

    } catch (error: any) {
      setError(error.message || 'Failed to save capture');
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading shared content...</p>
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
              <p className="text-green-800 font-medium">✅ Content saved successfully!</p>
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