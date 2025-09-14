// Background service worker
class BackgroundService {
  constructor() {
    // TODO: Replace with your actual Supabase credentials
    this.supabaseUrl = 'https://gophivshczfltpnnuzto.supabase.co';
    this.supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdvcGhpdnNoY3pmbHRwbm51enRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI1NjI1NjQsImV4cCI6MjA2ODEzODU2NH0.EsZO29gDSzmRw_kyqfHLGCnFXJd5p6R3cQP9rN0D_EQ';
    this.user = null;
    this.init();
  }

  init() {
    this.setupEventListeners();
  }

  // Helper function to check if user has active Pro access
  hasActiveProAccess(profile) {
    if (!profile || profile.plan !== 'pro') return false
    
    // If payment_status is 'trial', check if trial has expired
    if (profile.payment_status === 'trial') {
      if (!profile.sub_expires_at) return false
      const now = new Date()
      const expiresAt = new Date(profile.sub_expires_at)
      return now < expiresAt
    }
    
    // For paid Pro users, check if subscription is active
    return profile.is_active === true
  }

  setupEventListeners() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      this.handleMessage(request, sender, sendResponse);
      return true; // Keep the message channel open for async response
    });

    chrome.runtime.onInstalled.addListener(() => {
      console.log('Text Capture Pro installed');
    });
  }

  async handleMessage(request, sender, sendResponse) {
    try {
      switch (request.action) {
        case 'checkAuth':
          const authStatus = await this.checkAuthStatus();
          sendResponse(authStatus);
          break;
        
        case 'getUserProfile':
          const profile = await this.getUserProfile();
          sendResponse(profile);
          break;
        
        case 'saveCapture':
          const saveResult = await this.saveCapture(request.data);
          sendResponse(saveResult);
          break;
        
        case 'login':
          const loginResult = await this.login(request.credentials);
          sendResponse(loginResult);
          break;
        
        case 'signup':
          const signupResult = await this.signup(request.credentials);
          sendResponse(signupResult);
          break;
        
        case 'logout':
          const logoutResult = await this.logout();
          sendResponse(logoutResult);
          break;
        
        case 'getCaptures':
          const captures = await this.getCaptures();
          sendResponse(captures);
          break;
        
        case 'deleteCapture':
          const deleteResult = await this.deleteCapture(request.id);
          sendResponse(deleteResult);
          break;
        
        case 'startProTrial':
          const trialResult = await this.startProTrial();
          sendResponse(trialResult);
          break;
        
        case 'openPopup':
          chrome.action.openPopup();
          sendResponse({ success: true });
          break;
        
        case 'getClipboardSettings':
          const clipboardSettings = await this.getClipboardSettings();
          sendResponse(clipboardSettings);
          break;
        
        case 'setClipboardSettings':
          const setResult = await this.setClipboardSettings(request.data);
          sendResponse(setResult);
          break;
        
        case 'downloadPDF':
          const pdfResult = await this.trackPDFDownload();
          sendResponse(pdfResult);
          break;
        
        default:
          sendResponse({ error: 'Unknown action' });
      }
    } catch (error) {
      console.error('Background script error:', error);
      sendResponse({ error: error.message });
    }
  }

  isAuthError(response, error) {
    // Only treat as auth error if it's clearly authentication related
    if (response && !response.ok) {
      if (response.status === 401) {
        console.log('401 Unauthorized - treating as auth error');
        return true;
      }
      // Don't treat 403 as auth error immediately - could be RLS policy
      if (response.status === 403) {
        console.log('403 Forbidden - checking if auth related');
        // Only if it's specifically about JWT/token
        return false; // Let it be handled as regular error first
      }
    }
    
    if (error && error.message) {
      const authErrorKeywords = ['JWT expired', 'invalid JWT', 'token expired'];
      const isAuthError = authErrorKeywords.some(keyword => 
        error.message.toLowerCase().includes(keyword.toLowerCase())
      );
      if (isAuthError) {
        console.log('Error message indicates auth issue:', error.message);
      }
      return isAuthError;
    }
    
    return false;
  }

  async handleAuthError() {
    console.log('Handling auth error - clearing session');
    // Clear stored session when auth error occurs
    await chrome.storage.local.remove(['user', 'session']);
    this.user = null;
    this.notifyContentScripts('authStatusChanged');
  }
  async checkAuthStatus() {
    try {
      const result = await chrome.storage.local.get(['user', 'session']);
      console.log('Auth check result:', {
        hasUser: !!result.user,
        hasSession: !!result.session,
        sessionKeys: result.session ? Object.keys(result.session) : null
      });
      return {
        isAuthenticated: !!result.user,
        user: result.user || null
      };
    } catch (error) {
      console.error('Error checking auth status:', error);
      console.error('Error details:', error.message, error.stack);
      return { isAuthenticated: false, user: null };
    }
  }

  async login(credentials) {
    try {
      // Input validation
      if (!credentials || !credentials.email || !credentials.password) {
        return { success: false, error: 'Email and password are required' };
      }
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(credentials.email) || credentials.email.length > 254) {
        return { success: false, error: 'Invalid email format' };
      }
      
      if (credentials.password.length < 6 || credentials.password.length > 128) {
        return { success: false, error: 'Password must be 6-128 characters' };
      }
      
      const response = await fetch(`${this.supabaseUrl}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.supabaseKey,
          'X-CSRF-Token': crypto.randomUUID()
        },
        body: JSON.stringify({
          email: credentials.email.trim(),
          password: credentials.password
        })
      });

      const data = await response.json();

      if (response.ok) {
        await chrome.storage.local.set({
          user: data.user,
          session: data
        });
        
        this.user = data.user;
        this.notifyContentScripts('authStatusChanged');
        
        return { success: true, user: data.user };
      } else {
        return { success: false, error: data.error_description || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message };
    }
  }

  async signup(credentials) {
    try {
      const response = await fetch(`${this.supabaseUrl}/auth/v1/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.supabaseKey,
          'X-CSRF-Token': crypto.randomUUID()
        },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password
        })
      });

      const data = await response.json();

      if (response.ok) {
        // Check if email confirmation is required
        if (!data.session) {
          // Email confirmation is required - don't store session yet
          return { 
            success: true, 
            emailConfirmationRequired: true,
            user: data.user,
            message: 'Account created successfully! Please check your email inbox for a confirmation link to activate your account.'
          };
        } else {
          // User was immediately logged in (email confirmation disabled)
          await chrome.storage.local.set({
            user: data.user,
            session: data
          });
          
          this.user = data.user;
          this.notifyContentScripts('authStatusChanged');
          
          return { success: true, user: data.user };
        }
      } else {
        return { success: false, error: data.error_description || data.message || 'Sign up failed' };
      }
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, error: error.message };
    }
  }

  async logout() {
    try {
      await chrome.storage.local.remove(['user', 'session']);
      this.user = null;
      this.notifyContentScripts('authStatusChanged');
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: error.message };
    }
  }

  async saveCapture(data) {
    try {
      const session = await chrome.storage.local.get(['session']);
      if (!session.session || !session.session.access_token) {
        return { success: false, error: 'Not authenticated', sessionExpired: true };
      }

      // Get user profile to check plan limits
      const profileResponse = await this.getUserProfile();
      if (!profileResponse.success) {
        if (profileResponse.sessionExpired) {
          return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
        }
        return { success: false, error: 'Failed to get user profile' };
      }

      const profile = profileResponse.profile;
      
      // Enforce Pro-only features on the backend
      let processedData = { ...data };
      
      // Remove tags for non-active Pro users (backend enforcement)
      if (!this.hasActiveProAccess(profile)) {
        processedData.tags = [];
      }

      // Check plan restrictions
      if (!this.hasActiveProAccess(profile)) {
        // Check daily message limit (2 per day)
        const today = new Date().toISOString().split('T')[0];
        const dailyCount = profile.last_message_date === today ? profile.daily_messages_count : 0;
        
        if (dailyCount >= 2) {
          const errorMsg = profile.plan === 'pro' && profile.payment_status === 'trial' 
            ? 'Your Pro trial has expired. Daily limit reached (2 messages per day). Upgrade to Pro for unlimited messages or try again tomorrow.'
            : 'Daily limit reached (2 messages per day). Upgrade to Pro for unlimited messages or try again tomorrow.';
          return { 
            success: false, 
            error: errorMsg,
            planLimit: true
          };
        }

        // Check source URL restriction for ChatGPT domain
        if (!processedData.sourceUrl || 
            (!processedData.sourceUrl.startsWith('https://chatgpt.com') && 
             !processedData.sourceUrl.startsWith('https://chat.openai.com'))) {
          const errorMsg = profile.plan === 'pro' && profile.payment_status === 'trial' 
            ? 'Your Pro trial has expired. Free plan can only save from ChatGPT. Upgrade to Pro to save from any website.'
            : 'Free plan can only save from ChatGPT. Upgrade to Pro to save from any website.';
          return { 
            success: false, 
            error: errorMsg,
            planLimit: true
          };
        }
      }

      // Input validation and sanitization
      const sanitizedData = {
        title: (processedData.title || 'Untitled').slice(0, 200),
        content: (processedData.content || '').slice(0, 50000),
        source_url: processedData.sourceUrl,
        folder_id: processedData.folderId || null,
        tags: (processedData.tags || []).slice(0, 20).map(tag => tag.slice(0, 50)),
        created_at: processedData.timestamp,
        user_id: session.session.user.id
      };
      
      const response = await fetch(`${this.supabaseUrl}/rest/v1/captures`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.supabaseKey,
          'Authorization': `Bearer ${session.session.access_token}`,
          'X-CSRF-Token': crypto.randomUUID()
        },
        body: JSON.stringify(sanitizedData)
      });

      if (response.ok) {
        // Update message count after successful save
        await this.getUserProfile();
        
        // Notify dashboard to refresh captures
        this.notifyDashboardRefresh();
        
        return { success: true };
      } else {
        if (this.isAuthError(response)) {
          await this.handleAuthError();
          return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
        }
        
        try {
          const error = await response.json();
          return { success: false, error: error.message || 'Failed to save capture' };
        } catch {
          return { success: false, error: `Failed to save capture (${response.status})` };
        }
      }
    } catch (error) {
      console.error('Save capture error:', error);
      if (this.isAuthError(null, error)) {
        await this.handleAuthError();
        return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
      }
      return { success: false, error: error.message || 'Failed to save capture' };
    }
  }

  async getCaptures() {
    try {
      const session = await chrome.storage.local.get(['session']);
      if (!session.session) {
        return { success: false, error: 'Not authenticated', sessionExpired: true };
      }

      const response = await fetch(
        `${this.supabaseUrl}/rest/v1/captures?user_id=eq.${session.session.user.id}&order=created_at.desc`,
        {
          headers: {
            'apikey': this.supabaseKey,
            'Authorization': `Bearer ${session.session.access_token}`
          }
        }
      );

      if (response.ok) {
        const captures = await response.json();
        return { success: true, captures };
      } else {
        if (this.isAuthError(response)) {
          await this.handleAuthError();
          return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
        }
        
        try {
          const error = await response.json();
          return { success: false, error: error.message || 'Failed to fetch captures' };
        } catch {
          return { success: false, error: 'Failed to fetch captures' };
        }
      }
    } catch (error) {
      console.error('Get captures error:', error);
      if (this.isAuthError(null, error)) {
        await this.handleAuthError();
        return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
      }
      return { success: false, error: error.message || 'Failed to fetch captures' };
    }
  }

  async deleteCapture(id) {
    try {
      const session = await chrome.storage.local.get(['session']);
      if (!session.session) {
        return { success: false, error: 'Not authenticated', sessionExpired: true };
      }

      const response = await fetch(`${this.supabaseUrl}/rest/v1/captures?id=eq.${id}`, {
        method: 'DELETE',
        headers: {
          'apikey': this.supabaseKey,
          'Authorization': `Bearer ${session.session.access_token}`,
          'X-CSRF-Token': crypto.randomUUID()
        }
      });

      if (response.ok) {
        return { success: true };
      } else {
        if (this.isAuthError(response)) {
          await this.handleAuthError();
          return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
        }
        
        try {
          const error = await response.json();
          return { success: false, error: error.message || 'Failed to delete capture' };
        } catch {
          return { success: false, error: 'Failed to delete capture' };
        }
      }
    } catch (error) {
      console.error('Delete capture error:', error);
      if (this.isAuthError(null, error)) {
        await this.handleAuthError();
        return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
      }
      return { success: false, error: error.message || 'Failed to delete capture' };
    }
  }

  async getUserProfile() {
    try {
      const session = await chrome.storage.local.get(['session']);
      if (!session.session || !session.session.access_token) {
        console.log('No valid session found');
        return { success: false, error: 'Not authenticated', sessionExpired: true };
      }
      
      console.log('Fetching profile for user:', session.session.user?.id);

      const response = await fetch(
        `${this.supabaseUrl}/rest/v1/profiles?id=eq.${session.session.user.id}`,
        {
          headers: {
            'apikey': this.supabaseKey,
            'Authorization': `Bearer ${session.session.access_token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      console.log('Profile fetch response status:', response.status);

      if (response.ok) {
        const profiles = await response.json();
        console.log('Profile fetch successful, profiles found:', profiles.length);
        if (profiles.length > 0) {
          return { success: true, profile: profiles[0] };
        } else {
          // Profile doesn't exist, create a new one
          const createResponse = await fetch(`${this.supabaseUrl}/rest/v1/profiles`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'apikey': this.supabaseKey,
              'Authorization': `Bearer ${session.session.access_token}`
            },
            body: JSON.stringify({
              id: session.session.user.id,
              plan: 'free',
              messages_count: 0,
              daily_messages_count: 0,
              last_message_date: new Date().toISOString().split('T')[0],
              daily_pdf_count: 0,
              last_pdf_date: new Date().toISOString().split('T')[0],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })
          });

          if (createResponse.ok) {
            const newProfile = await createResponse.json();
            return { success: true, profile: Array.isArray(newProfile) ? newProfile[0] : newProfile };
          } else {
            if (this.isAuthError(createResponse)) {
              await this.handleAuthError();
              return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
            }
            
            try {
              const createError = await createResponse.json();
              return { success: false, error: `Failed to create profile: ${createError.message || 'Unknown error'}` };
            } catch {
              return { success: false, error: 'Failed to create profile' };
            }
          }
        }
      } else {
        console.log('Profile fetch failed with status:', response.status);
        
        try {
          const errorData = await response.json();
          console.log('Error response:', errorData);
          
          if (this.isAuthError(response)) {
            await this.handleAuthError();
            return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
          }
          
          return { success: false, error: errorData.message || 'Failed to fetch profile' };
        } catch (parseError) {
          console.log('Could not parse error response:', parseError);
          
          if (this.isAuthError(response)) {
            await this.handleAuthError();
            return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
          }
          
          return { success: false, error: 'Failed to fetch profile' };
        }
      }
    } catch (error) {
      console.error('Get profile error:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      if (this.isAuthError(null, error)) {
        await this.handleAuthError();
        return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
      }
      return { success: false, error: error.message || 'Failed to fetch profile' };
    }
  }

  async notifyContentScripts(action) {
    try {
      const tabs = await chrome.tabs.query({});
      for (const tab of tabs) {
        chrome.tabs.sendMessage(tab.id, { action }).catch(() => {
          // Ignore errors for tabs that don't have the content script
        });
      }
    } catch (error) {
      console.error('Error notifying content scripts:', error);
    }
  }

  async startProTrial() {
    try {
      const session = await chrome.storage.local.get(['session']);
      if (!session.session) {
        return { success: false, error: 'Not authenticated', sessionExpired: true };
      }

      // Get current user profile
      const profileResponse = await this.getUserProfile();
      if (!profileResponse.success) {
        return profileResponse;
      }

      const profile = profileResponse.profile;

      // Check if user is eligible for trial
      if (profile.plan !== 'free') {
        return { success: false, error: 'Trial is only available for free plan users' };
      }

      if (profile.trial_used) {
        return { success: false, error: 'You have already used your free trial' };
      }

      // Calculate trial expiration (7 days from now)
      const now = new Date();
      const trialExpires = new Date(now.getTime() + (7 * 24 * 60 * 60 * 1000)); // 7 days

      // Update profile to start trial
      const response = await fetch(`${this.supabaseUrl}/rest/v1/profiles?id=eq.${session.session.user.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.supabaseKey,
          'Authorization': `Bearer ${session.session.access_token}`,
          'X-CSRF-Token': crypto.randomUUID()
        },
        body: JSON.stringify({
          plan: 'pro',
          payment_status: 'trial',
          sub_started_at: now.toISOString(),
          sub_expires_at: trialExpires.toISOString(),
          is_active: true,
          trial_used: true,
          updated_at: now.toISOString()
        })
      });

      if (response.ok) {
        this.notifyContentScripts('authStatusChanged');
        return { 
          success: true, 
          message: '7-day Pro trial activated! Enjoy unlimited features.',
          expiresAt: trialExpires.toISOString()
        };
      } else {
        if (this.isAuthError(response)) {
          await this.handleAuthError();
          return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
        }
        
        try {
          const error = await response.json();
          return { success: false, error: error.message || 'Failed to start trial' };
        } catch {
          return { success: false, error: 'Failed to start trial' };
        }
      }
    } catch (error) {
      console.error('Start trial error:', error);
      if (this.isAuthError(null, error)) {
        await this.handleAuthError();
        return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
      }
      return { success: false, error: error.message || 'Failed to start trial' };
    }
  }

  async notifyDashboardRefresh() {
    try {
      // Send message to all tabs that might be the dashboard
      const tabs = await chrome.tabs.query({});
      tabs.forEach(tab => {
        if (tab.url && (tab.url.includes('/dashboard') || tab.url.includes('localhost') || tab.url.includes('textvault'))) {
          chrome.tabs.sendMessage(tab.id, {
            action: 'refreshCaptures'
          }).catch(() => {});
        }
      });
      
      console.log('Notified dashboard tabs to refresh');
    } catch (error) {
      console.warn('Could not notify dashboard:', error);
    }
  }

  async getClipboardSettings() {
    try {
      const result = await chrome.storage.local.get(['clipboardMonitorEnabled']);
      // Default to false and persist it
      let enabled = result.clipboardMonitorEnabled;
      if (enabled === undefined || enabled === null) {
        enabled = false;
        await chrome.storage.local.set({ clipboardMonitorEnabled: false });
        console.log('Set clipboard monitoring to disabled by default');
      }
      console.log('Retrieved clipboard settings:', enabled);
      return { 
        success: true, 
        enabled: enabled
      };
    } catch (error) {
      console.error('Error getting clipboard settings:', error);
      return { success: false, enabled: false }; // Default to disabled even on error
    }
  }

  async setClipboardSettings(data) {
    try {
      await chrome.storage.local.set({ 
        clipboardMonitorEnabled: data.enabled 
      });
      
      console.log('Clipboard settings updated:', data.enabled);
      
      // Notify all content scripts about the change immediately
      const tabs = await chrome.tabs.query({});
      console.log(`Broadcasting clipboard setting change to ${tabs.length} tabs`);
      
      const promises = tabs.map(tab => {
        return chrome.tabs.sendMessage(tab.id, {
          action: 'clipboardSettingsChanged',
          enabled: data.enabled
        }).catch((error) => {
          // Ignore errors for tabs without content script
          console.debug(`Could not notify tab ${tab.id}:`, error.message);
        });
      });
      
      // Wait for all messages to be sent
      await Promise.allSettled(promises);
      
      return { success: true };
    } catch (error) {
      console.error('Error setting clipboard settings:', error);
      return { success: false, error: error.message };
    }
  }

  async trackPDFDownload() {
    try {
      const session = await chrome.storage.local.get(['session']);
      if (!session.session || !session.session.access_token) {
        return { success: false, error: 'Not authenticated', sessionExpired: true };
      }

      // Get user profile to check PDF limits
      const profileResponse = await this.getUserProfile();
      if (!profileResponse.success) {
        return profileResponse;
      }

      const profile = profileResponse.profile;
      const today = new Date().toISOString().split('T')[0];
      const dailyPdfCount = profile.last_pdf_date === today ? (profile.daily_pdf_count || 0) : 0;
      
      // Check PDF limits
      if (!this.hasActiveProAccess(profile)) {
        if (dailyPdfCount >= 2) {
          return { 
            success: false, 
            error: 'Daily PDF limit reached (2 per day). Upgrade to Pro for 600 PDFs per day.',
            planLimit: true
          };
        }
      } else {
        if (dailyPdfCount >= 600) {
          return { 
            success: false, 
            error: 'Daily PDF limit reached (600 per day). Try again tomorrow.',
            planLimit: true
          };
        }
      }

      // Update PDF count
      const newCount = dailyPdfCount + 1;
      const updateData = {
        daily_pdf_count: newCount,
        last_pdf_date: today,
        updated_at: new Date().toISOString()
      };

      const response = await fetch(`${this.supabaseUrl}/rest/v1/profiles?id=eq.${session.session.user.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.supabaseKey,
          'Authorization': `Bearer ${session.session.access_token}`,
          'X-CSRF-Token': crypto.randomUUID()
        },
        body: JSON.stringify(updateData)
      });

      if (response.ok) {
        const remaining = this.hasActiveProAccess(profile) ? (600 - newCount) : (2 - newCount);
        return { 
          success: true, 
          remaining: remaining,
          isPro: this.hasActiveProAccess(profile)
        };
      } else {
        if (this.isAuthError(response)) {
          await this.handleAuthError();
          return { success: false, error: 'Your session has expired. Please log in again.', sessionExpired: true };
        }
        return { success: false, error: 'Failed to track PDF download' };
      }
    } catch (error) {
      console.error('Track PDF download error:', error);
      return { success: false, error: error.message };
    }
  }
}

// Initialize the background service
new BackgroundService();