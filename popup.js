class PopupController {
  constructor() {
    this.currentSection = 'captures';
    this.userProfile = null;
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.loadSavedCredentials();
    this.checkAuthStatus();
    this.loadClipboardSettings();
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
    // Authentication
    document.getElementById('login-btn').addEventListener('click', () => {
      this.login();
    });

    document.getElementById('signup-btn').addEventListener('click', () => {
      this.signup();
    });

    document.getElementById('logout-btn').addEventListener('click', () => {
      this.logout();
    });

    // Upgrade button
    document.getElementById('upgrade-btn').addEventListener('click', () => {
      this.upgradeToPro();
    });

    // Start trial button
    document.getElementById('start-trial-btn').addEventListener('click', () => {
      this.startProTrial();
    });

    // Policy links
    document.getElementById('privacy-policy-link').addEventListener('click', (e) => {
      e.preventDefault();
      this.openPolicyPage('/privacy-policy');
    });

    document.getElementById('terms-link').addEventListener('click', (e) => {
      e.preventDefault();
      this.openPolicyPage('/terms-of-service');
    });

    // Go to Dashboard button
    document.getElementById('go-to-dashboard-btn').addEventListener('click', () => {
      this.goToDashboardWithSessionSync();
    });

    // Enter key for login
    document.getElementById('password').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.login();
      }
    });

    // Tab switching
    document.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        this.switchTab(tab.dataset.section);
      });
    });

    // Clipboard toggle
    document.getElementById('clipboard-toggle').addEventListener('change', (e) => {
      this.toggleClipboardMonitor(e.target.checked);
    });
  }

  async checkAuthStatus() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'checkAuth' });
      if (response.isAuthenticated) {
        this.showDashboard(response.user);
      } else {
        this.showAuth();
      }
    } catch (error) {
      console.error('Error checking auth:', error);
      this.showAuth();
    }
  }

  async login() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('remember-me').checked;

    if (!email || !password) {
      this.showError('Please enter both email and password');
      return;
    }

    try {
      const response = await chrome.runtime.sendMessage({
        action: 'login',
        credentials: { email, password }
      });

      if (response.success) {
        // Save credentials if remember me is checked
        await this.saveCredentials(email, password, rememberMe);
        
        this.showSuccess('Login successful! You are now logged into the Chrome extension. Note: You\'ll need to log in separately on the web dashboard.');
        this.showDashboard(response.user);
      } else {
        if (response.sessionExpired) {
          this.showAuth();
        }
        this.showError(response.error || 'Login failed');
      }
    } catch (error) {
      this.showError('Error during login: ' + error.message);
    }
  }

  async signup() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!email || !password) {
      this.showError('Please enter both email and password');
      return;
    }

    if (password.length < 6) {
      this.showError('Password must be at least 6 characters long');
      return;
    }

    try {
      const response = await chrome.runtime.sendMessage({
        action: 'signup',
        credentials: { email, password }
      });

      if (response.success) {
        if (response.emailConfirmationRequired) {
          // Show detailed email confirmation instructions
          this.showEmailConfirmationMessage();
        } else {
          // User was immediately logged in
          this.showSuccess('Account created successfully! You are now logged into the Chrome extension. Note: You\'ll need to log in separately on the web dashboard.');
          this.showDashboard(response.user);
        }
      } else {
        if (response.sessionExpired) {
          this.showAuth();
        }
        this.showError(response.error || 'Sign up failed');
      }
    } catch (error) {
      this.showError('Error during sign up: ' + error.message);
    }
  }

  async logout() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'logout' });
      if (response.success) {
        // Clear saved credentials on logout
        await this.clearSavedCredentials();
        this.showSuccess('Logged out successfully!');
        this.showAuth();
      } else {
        this.showError(response.error || 'Logout failed');
      }
    } catch (error) {
      this.showError('Error during logout: ' + error.message);
    }
  }

  showAuth() {
    document.getElementById('auth-section').classList.remove('hidden');
    document.getElementById('dashboard-section').classList.add('hidden');
    document.getElementById('dashboard-section-nav').classList.add('hidden');
    
    // Hide email confirmation section if it exists
    const confirmationSection = document.getElementById('email-confirmation-section');
    if (confirmationSection) {
      confirmationSection.classList.add('hidden');
    }
    
    // Don't clear fields - they might be pre-filled from saved credentials
    // Only clear if no saved credentials exist
    this.loadSavedCredentials().then(() => {
      const emailInput = document.getElementById('email');
      const passwordInput = document.getElementById('password');
      if (!emailInput.value && !passwordInput.value) {
        // No saved credentials, safe to clear
        emailInput.value = '';
        passwordInput.value = '';
        document.getElementById('remember-me').checked = false;
      }
    });
  }

  showDashboard(user) {
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.remove('hidden');
    document.getElementById('dashboard-section-nav').classList.remove('hidden');
    document.getElementById('user-email').textContent = user.email;
    this.loadUserProfile();
    this.loadCaptures();
  }

  switchTab(section) {
    this.currentSection = section;
    
    // Update tab buttons
    document.querySelectorAll('.tab').forEach(tab => {
      tab.classList.remove('active');
    });
    document.querySelector(`[data-section="${section}"]`).classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
      content.classList.add('hidden');
    });
    document.getElementById(`${section}-tab`).classList.remove('hidden');

    // Load content based on section
    if (section === 'captures') {
      this.loadCaptures();
    }
  }

  async loadUserProfile() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getUserProfile' });
      if (response.success) {
        this.userProfile = response.profile;
        this.updatePlanDisplay();
      } else {
        if (response.sessionExpired) {
          this.showError('Your session has expired. Please log in again.');
          this.showAuth();
          return;
        }
        console.error('Failed to load user profile:', response.error);
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  }

  updatePlanDisplay() {
    if (!this.userProfile) return;

    const planBadge = document.getElementById('plan-badge');
    const messageCount = document.getElementById('message-count');
    const upgradeSection = document.getElementById('upgrade-section');
    const startTrialBtn = document.getElementById('start-trial-btn');
    const upgradeBtn = document.getElementById('upgrade-btn');

    if (planBadge) {
      let planText = 'Free';
      let planClass = 'free';
      
      if (this.hasActiveProAccess(this.userProfile)) {
        if (this.userProfile.payment_status === 'trial') {
          const expiresAt = new Date(this.userProfile.sub_expires_at);
          const now = new Date();
          const daysLeft = Math.ceil((expiresAt - now) / (1000 * 60 * 60 * 24));
          planText = `Pro Trial (${daysLeft} days left)`;
          planClass = 'pro';
        } else {
          planText = `Pro (${this.userProfile.billing_cycle || 'monthly'})`;
          planClass = 'pro';
        }
      } else if (this.userProfile.plan === 'pro' && this.userProfile.payment_status === 'trial') {
        // Expired trial
        planText = 'Free (Trial Expired)';
        planClass = 'free';
      }
      
      planBadge.textContent = planText;
      planBadge.className = `plan-badge ${planClass}`;
    }

    if (messageCount && !this.hasActiveProAccess(this.userProfile)) {
      const today = new Date().toISOString().split('T')[0];
      const dailyCount = this.userProfile.last_message_date === today ? this.userProfile.daily_messages_count : 0;
      messageCount.textContent = `${dailyCount}/2 messages today`;
      messageCount.style.display = 'block';
    } else if (messageCount) {
      messageCount.style.display = 'none';
    }

    // Show/hide trial and upgrade buttons based on user status
    if (startTrialBtn && upgradeBtn && upgradeSection) {
      if (!this.hasActiveProAccess(this.userProfile)) {
        upgradeSection.style.display = 'block';
        if (!this.userProfile.trial_used) {
          // Show trial button for eligible users
          startTrialBtn.style.display = 'block';
          upgradeBtn.textContent = 'Or View Pro Plans & Pricing';
        } else {
          // Hide trial button if already used
          startTrialBtn.style.display = 'none';
          const isExpiredTrial = this.userProfile.plan === 'pro' && this.userProfile.payment_status === 'trial';
          upgradeBtn.textContent = isExpiredTrial ? 'Upgrade to Continue Pro Features' : 'View Pro Plans & Pricing';
        }
      } else {
        // Hide upgrade section for active Pro users
        upgradeSection.style.display = 'none';
      }
    }
  }

  async upgradeToPro() {
    try {
      // Show message and redirect to pricing page for payment processing
      this.showSuccess('Redirecting to pricing page to complete your Pro upgrade...');
      
      // Open the pricing page in a new tab
      this.openPricingPage();
      
    } catch (error) {
      console.error('Upgrade error:', error);
      this.showError('Error during upgrade: ' + error.message);
    }
  }

  async loadCaptures() {
    const loading = document.getElementById('captures-loading');
    const empty = document.getElementById('captures-empty');
    const list = document.getElementById('captures-list');

    loading.classList.remove('hidden');
    empty.classList.add('hidden');
    list.innerHTML = '';

    try {
      const response = await chrome.runtime.sendMessage({ action: 'getCaptures' });
      
      if (response.success) {
        const captures = response.captures.slice(0, 5); // Show only last 5 captures
        
        if (captures.length === 0) {
          empty.classList.remove('hidden');
        } else {
          this.renderCaptures(captures);
        }
      } else {
        if (response.sessionExpired) {
          this.showError('Your session has expired. Please log in again.');
          this.showAuth();
          return;
        }
        this.showError(response.error || 'Failed to load captures');
      }
    } catch (error) {
      this.showError('Error loading captures: ' + error.message);
    } finally {
      loading.classList.add('hidden');
    }
  }

  renderCaptures(captures) {
    const list = document.getElementById('captures-list');
    list.innerHTML = '';

    captures.forEach(capture => {
      const item = document.createElement('div');
      item.className = 'capture-item';
      
      const tags = capture.tags || [];
      const tagsHtml = tags.map(tag => `<span class="tag">${tag}</span>`).join('');
      
      const date = new Date(capture.created_at).toLocaleDateString();
      
      item.innerHTML = `
        <div class="capture-title">${this.escapeHtml(capture.title || 'Untitled')}</div>
        <div class="capture-content">${this.escapeHtml(capture.content)}</div>
        <div class="capture-meta">
          <div class="capture-tags">${tagsHtml}</div>
          <div>
            <span>${date}</span>
            <button class="delete-btn" data-id="${capture.id}">Delete</button>
          </div>
        </div>
      `;

      // Add delete event listener
      const deleteBtn = item.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', () => {
        this.deleteCapture(capture.id);
      });

      list.appendChild(item);
    });
  }

  async deleteCapture(id) {
    if (!confirm('Are you sure you want to delete this capture?')) {
      return;
    }

    try {
      const response = await chrome.runtime.sendMessage({
        action: 'deleteCapture',
        id: id
      });

      if (response.success) {
        this.showSuccess('Capture deleted successfully!');
        this.loadCaptures();
      } else {
        if (response.sessionExpired) {
          this.showError('Your session has expired. Please log in again.');
          this.showAuth();
          return;
        }
        this.showError(response.error || 'Failed to delete capture');
      }
    } catch (error) {
      this.showError('Error deleting capture: ' + error.message);
    }
  }

  showError(message) {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
    this.hideSuccess();
    setTimeout(() => {
      errorDiv.classList.add('hidden');
    }, 5000);
  }

  showSuccess(message) {
    const successDiv = document.getElementById('success-message');
    successDiv.textContent = message;
    successDiv.classList.remove('hidden');
    this.hideError();
    setTimeout(() => {
      successDiv.classList.add('hidden');
    }, 3000);
  }

  hideError() {
    document.getElementById('error-message').classList.add('hidden');
  }

  hideSuccess() {
    document.getElementById('success-message').classList.add('hidden');
  }

  openPolicyPage(path) {
    this.openWebDashboardPage(path);
  }

  openPricingPage() {
    this.openWebDashboardPage('/pricing');
  }

  goToDashboard() {
    this.openWebDashboardPage('/dashboard');
  }

  goToDashboardWithSessionSync() {
    this.openWebDashboardPage('/logout-and-redirect');
  }

  openWebDashboardPage(path) {
    // Get the current tab's URL to determine the base URL
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const currentUrl = tabs[0].url;
      let baseUrl;
      
      // Try to determine if we're on localhost or production
      if (currentUrl.includes('localhost')) {
        baseUrl = 'http://localhost:5173';
      } else {
        // Use the actual production domain
        baseUrl = 'https://textvault.app';
      }
      
      chrome.tabs.create({
        url: baseUrl + path
      });
    });
  }

  async startProTrial() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'startProTrial' });
      
      if (response.success) {
        this.showSuccess(response.message || '7-day Pro trial activated! 🎉');
        // Reload user profile to update UI
        this.loadUserProfile();
      } else {
        if (response.sessionExpired) {
          this.showError('Your session has expired. Please log in again.');
          this.showAuth();
          return;
        }
        this.showError(response.error || 'Failed to start trial');
      }
    } catch (error) {
      console.error('Trial activation error:', error);
      this.showError('Error activating trial: ' + error.message);
    }
  }

  // Simple encryption helpers
  encrypt(text) {
    return btoa(text + '|textvault|' + Date.now());
  }

  decrypt(encrypted) {
    try {
      const decoded = atob(encrypted);
      return decoded.split('|textvault|')[0];
    } catch {
      return null;
    }
  }

  async loadSavedCredentials() {
    try {
      const result = await chrome.storage.local.get(['savedCredentials']);
      if (result.savedCredentials) {
        const { email, password, timestamp, rememberMe } = result.savedCredentials;
        
        // Check if credentials are expired (1 day = 24 hours)
        const oneDay = 24 * 60 * 60 * 1000;
        const now = Date.now();
        const savedTime = new Date(timestamp).getTime();
        
        if (now - savedTime > oneDay) {
          // Expired - clear them
          await chrome.storage.local.remove(['savedCredentials']);
          return;
        }
        
        // Valid credentials - pre-fill form
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        const rememberCheckbox = document.getElementById('remember-me');
        
        if (emailInput && passwordInput && rememberCheckbox) {
          emailInput.value = this.decrypt(email) || '';
          passwordInput.value = this.decrypt(password) || '';
          rememberCheckbox.checked = rememberMe;
        }
      }
    } catch (error) {
      console.error('Error loading saved credentials:', error);
    }
  }

  async saveCredentials(email, password, remember) {
    if (remember) {
      try {
        await chrome.storage.local.set({
          savedCredentials: {
            email: this.encrypt(email),
            password: this.encrypt(password),
            timestamp: new Date().toISOString(),
            rememberMe: true
          }
        });
      } catch (error) {
        console.error('Error saving credentials:', error);
      }
    }
  }

  async clearSavedCredentials() {
    try {
      await chrome.storage.local.remove(['savedCredentials']);
    } catch (error) {
      console.error('Error clearing credentials:', error);
    }
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  showEmailConfirmationMessage() {
    // Hide auth form and show confirmation message
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.add('hidden');
    
    // Create or show email confirmation section
    let confirmationSection = document.getElementById('email-confirmation-section');
    if (!confirmationSection) {
      confirmationSection = document.createElement('div');
      confirmationSection.id = 'email-confirmation-section';
      confirmationSection.innerHTML = `
        <div class="config-section" style="background: #f0fdf4; border: 1px solid #bbf7d0;">
          <div style="text-align: center; margin-bottom: 16px;">
            <div style="font-size: 32px; margin-bottom: 8px;">📧</div>
            <h3 style="color: #065f46; margin-bottom: 12px;">Check Your Email!</h3>
          </div>
          
          <div style="color: #047857; font-size: 14px; line-height: 1.5; margin-bottom: 16px;">
            <p style="margin-bottom: 12px;"><strong>Account created successfully!</strong></p>
            <p style="margin-bottom: 12px;">Please check your email inbox for a confirmation link to activate your account.</p>
            
            <div style="background: #ecfdf5; padding: 12px; border-radius: 6px; margin: 12px 0;">
              <p style="margin-bottom: 8px; font-weight: 500;">📁 Don't forget to check your:</p>
              <ul style="margin: 0; padding-left: 16px;">
                <li>Spam/Junk folder</li>
                <li>Promotions folder (Gmail)</li>
                <li>Social folder (Gmail)</li>
              </ul>
            </div>
            
            <p style="margin-bottom: 0;">Once you click the confirmation link in the email, you'll be able to log in to both the web dashboard and Chrome extension.</p>
          </div>
          
          <button id="back-to-login-btn" class="btn btn-primary" style="margin-bottom: 8px;">
            Back to Login
          </button>
          <button id="resend-confirmation-btn" class="btn btn-secondary">
            Didn't receive email? Try again
          </button>
        </div>
      `;
      
      document.querySelector('.content').appendChild(confirmationSection);
      
      // Add event listeners
      document.getElementById('back-to-login-btn').addEventListener('click', () => {
        this.showAuth();
        confirmationSection.classList.add('hidden');
      });
      
      document.getElementById('resend-confirmation-btn').addEventListener('click', () => {
        this.showAuth();
        confirmationSection.classList.add('hidden');
        this.showSuccess('Please try signing up again if you didn\'t receive the confirmation email.');
      });
    }
    
    confirmationSection.classList.remove('hidden');
  }

  async loadClipboardSettings() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getClipboardSettings' });
      const toggle = document.getElementById('clipboard-toggle');
      const proBadge = document.getElementById('clipboard-pro-badge');
      
      if (response.success) {
        toggle.checked = response.enabled;
      }
      
      // Show/hide Pro badge based on user plan
      const profile = await chrome.runtime.sendMessage({ action: 'getUserProfile' });
      if (profile.success && profile.profile) {
        const hasProAccess = this.hasActiveProAccess(profile.profile);
        if (!hasProAccess) {
          proBadge.style.display = 'inline';
          toggle.disabled = true;
          toggle.parentElement.style.opacity = '0.6';
        }
      }
    } catch (error) {
      console.error('Error loading clipboard settings:', error);
    }
  }

  async toggleClipboardMonitor(enabled) {
    try {
      // Check if user has Pro access
      const profile = await chrome.runtime.sendMessage({ action: 'getUserProfile' });
      if (profile.success && profile.profile) {
        const hasProAccess = this.hasActiveProAccess(profile.profile);
        if (!hasProAccess) {
          this.showError('Clipboard monitoring is a Pro feature. Upgrade to Pro to enable this feature.');
          document.getElementById('clipboard-toggle').checked = false;
          return;
        }
      }
      
      const response = await chrome.runtime.sendMessage({ 
        action: 'setClipboardSettings',
        data: { enabled }
      });
      
      if (response.success) {
        this.showSuccess(enabled ? 'Clipboard monitoring enabled!' : 'Clipboard monitoring disabled');
      } else {
        this.showError('Failed to update clipboard settings');
        document.getElementById('clipboard-toggle').checked = !enabled;
      }
    } catch (error) {
      console.error('Error toggling clipboard monitor:', error);
      this.showError('Failed to update clipboard settings');
      document.getElementById('clipboard-toggle').checked = !enabled;
    }
  }
}

// Initialize the popup controller
new PopupController();