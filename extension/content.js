// Content script for Text Vault App - injecting the floating widget
(function() {
  'use strict';
  
  // Prevent multiple injections
  if (window.textVaultWidgetInjected) {
    return;
  }
  window.textVaultWidgetInjected = true;

  class TextVaultWidget {
    constructor() {
      this.isVisible = false;
      this.host = null;
      this.shadow = null;
      this.selectedText = '';
      this.fabTop = null;
      this.fabLeft = null;
      this.isDragging = false;
      this.dragOffset = { x: 0, y: 0 };
      this.clipboardMonitorEnabled = false;
      this.lastClipboardText = '';
      this.clipboardNotificationVisible = false;
      this.isVoiceCapture = false;
      this.init();
    }

    init() {
      this.createWidget();
      this.setupEventListeners();
      this.checkAuthStatus();
      this.loadFabPosition();
      this.initClipboardMonitoring();
    }

    createWidget() {
      // Create host element
      this.host = document.createElement('div');
      this.host.id = 'textcapture-widget-host';
      this.host.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 2147483647;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;

      // Create shadow DOM
      this.shadow = this.host.attachShadow({ mode: 'open' });

      // Add styles
      const style = document.createElement('style');
      style.textContent = `
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        .widget-container {
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(10px);
          width: 320px;
          max-width: 90vw;
          display: none;
          animation: slideIn 0.3s ease-out;
        }

        .widget-container.visible {
          display: block;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slideDown {
          from {
            transform: translateY(-100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .widget-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 12px 16px;
          border-radius: 12px 12px 0 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 600;
          font-size: 14px;
        }

        .widget-body {
          padding: 16px;
        }

        .form-group {
          margin-bottom: 12px;
        }

        .voice-controls {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .voice-btn {
          padding: 6px;
          border: none;
          border-radius: 50%;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .voice-btn.recording {
          background: #ef4444;
          color: white;
          animation: pulse 1.5s infinite;
        }

        .voice-btn:not(.recording) {
          background: #3b82f6;
          color: white;
        }

        .voice-btn:hover {
          transform: scale(1.1);
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }

        .voice-status {
          font-size: 12px;
          color: #ef4444;
          font-weight: 500;
        }

        .form-label {
          display: block;
          margin-bottom: 4px;
          font-size: 12px;
          font-weight: 500;
          color: #374151;
        }

        .form-textarea {
          width: 100%;
          min-height: 80px;
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
          resize: vertical;
          transition: border-color 0.2s;
        }

        .form-textarea:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .form-input {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
          transition: border-color 0.2s;
        }

        .form-input:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .button-group {
          display: flex;
          gap: 8px;
          margin-top: 16px;
        }

        .btn {
          flex: 1;
          padding: 8px 16px;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        #pdf-btn {
          flex: 0.8;
          background: #dc2626;
          color: white;
        }
        
        #pdf-btn:hover {
          background: #b91c1c;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
        }

        .btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
        }

        .btn-secondary {
          background: #f3f4f6;
          color: #374151;
        }

        .btn-secondary:hover {
          background: #e5e7eb;
        }

        .close-btn {
          background: none;
          border: none;
          color: white;
          font-size: 18px;
          cursor: pointer;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
          transition: background-color 0.2s;
        }

        .close-btn:hover {
          background-color: rgba(255, 255, 255, 0.2);
        }

        .fab {
          position: fixed;
          width: 56px;
          height: 56px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 50%;
          color: white;
          font-size: 24px;
          cursor: grab;
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          user-select: none;
          z-index: 2147483647;
        }

        .fab:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
        }

        .fab:active {
          cursor: grabbing;
        }

        .fab.dragging {
          cursor: grabbing;
          transition: none;
        }
        .auth-notice {
          text-align: center;
          padding: 16px;
          background: #fef3c7;
          border-radius: 6px;
          margin-bottom: 16px;
          font-size: 14px;
          color: #92400e;
        }

        .auth-notice a {
          color: #667eea;
          text-decoration: none;
          font-weight: 500;
        }

        .success-message {
          background: #d1fae5;
          color: #065f46;
          padding: 8px 12px;
          border-radius: 6px;
          font-size: 14px;
          margin-bottom: 12px;
        }

        .error-message {
          background: #fef2f2;
          color: #b91c1c;
          padding: 8px 12px;
          border-radius: 6px;
          font-size: 14px;
          margin-bottom: 12px;
        }

        .upgrade-notice {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 16px;
          border-radius: 8px;
          margin-bottom: 12px;
          text-align: center;
        }

        .upgrade-notice h4 {
          margin-bottom: 8px;
          font-size: 16px;
        }

        .upgrade-notice p {
          margin-bottom: 12px;
          font-size: 14px;
          opacity: 0.9;
        }

        .upgrade-btn {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.3);
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .upgrade-btn:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: translateY(-1px);
        }
        
        .clipboard-notification {
          position: fixed;
          top: 20px;
          right: 20px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          border: 1px solid #e5e7eb;
          width: 280px;
          max-width: 90vw;
          display: none;
          animation: slideDown 0.3s ease-out;
          z-index: 2147483647;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .clipboard-notification.visible {
          display: block;
        }

        .clipboard-header {
          background: #f8fafc;
          color: #374151;
          padding: 12px 16px;
          border-radius: 8px 8px 0 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 600;
          font-size: 14px;
          border-bottom: 1px solid #e5e7eb;
        }

        .clipboard-body {
          padding: 12px 16px 16px 16px;
        }

        .clipboard-preview {
          background: #f8fafc;
          padding: 8px 10px;
          border-radius: 4px;
          margin-bottom: 12px;
          font-size: 12px;
          color: #6b7280;
          max-height: 60px;
          overflow: hidden;
          line-height: 1.3;
          border: 1px solid #e5e7eb;
        }

        .clipboard-actions {
          display: flex;
          gap: 8px;
        }

        .clipboard-btn {
          flex: 1;
          padding: 6px 12px;
          border: none;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .clipboard-btn-save {
          background: #3b82f6;
          color: white;
        }

        .clipboard-btn-save:hover {
          background: #2563eb;
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
        }

        .clipboard-btn-dismiss {
          background: #f3f4f6;
          color: #374151;
        }

        .clipboard-btn-dismiss:hover {
          background: #e5e7eb;
        }
        
        @keyframes slideDown {
          from {
            transform: translateY(-100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `;

      this.shadow.appendChild(style);
      document.body.appendChild(this.host);
      
      this.renderFAB();
    }

    async loadFabPosition() {
      try {
        // Check if chrome.storage is available
        if (!chrome?.storage?.local) {
          console.warn('Chrome storage not available, using default FAB position');
          this.setDefaultFabPosition();
          return;
        }

        const result = await chrome.storage.local.get(['fabTop', 'fabLeft']);
        
        if (result.fabTop !== undefined && result.fabLeft !== undefined) {
          this.fabTop = result.fabTop;
          this.fabLeft = result.fabLeft;
        } else {
          this.setDefaultFabPosition();
        }
        
        // Apply position to existing FAB if it exists
        const fab = this.shadow.querySelector('.fab');
        if (fab) {
          this.applyFabPosition(fab);
        }
      } catch (error) {
        console.warn('Chrome storage access failed, using default FAB position:', error.message);
        this.setDefaultFabPosition();
      }
    }

    setDefaultFabPosition() {
      // Default position (bottom-right)
      this.fabTop = window.innerHeight - 76; // 56px button + 20px margin
      this.fabLeft = window.innerWidth - 76;
    }

    applyFabPosition(fab) {
      if (!fab || typeof this.fabTop !== 'number' || typeof this.fabLeft !== 'number') {
        return;
      }
      
      // Ensure position is within viewport bounds
      const maxTop = window.innerHeight - 56;
      const maxLeft = window.innerWidth - 56;
      
      this.fabTop = Math.max(0, Math.min(this.fabTop, maxTop));
      this.fabLeft = Math.max(0, Math.min(this.fabLeft, maxLeft));
      
      fab.style.top = this.fabTop + 'px';
      fab.style.left = this.fabLeft + 'px';
    }

    async saveFabPosition() {
      try {
        // Check if chrome.storage is available
        if (!chrome?.storage?.local) {
          console.warn('Chrome storage not available, FAB position will not be saved');
          return;
        }

        // Validate position values
        if (typeof this.fabTop !== 'number' || typeof this.fabLeft !== 'number') {
          console.warn('Invalid FAB position values, skipping save');
          return;
        }

        await chrome.storage.local.set({
          fabTop: this.fabTop,
          fabLeft: this.fabLeft
        });
        
        console.debug('FAB position saved successfully:', { top: this.fabTop, left: this.fabLeft });
      } catch (error) {
        // Use warn instead of error to reduce console noise
        console.warn('Unable to save FAB position (extension storage unavailable):', error.message);
        
        // Don't throw the error - just log it and continue
        // The extension should still work without position saving
      }
    }

    renderFAB() {
      const fab = document.createElement('button');
      fab.className = 'fab';
      fab.innerHTML = '✏️';
      fab.title = 'Capture Text';
      
      // Apply saved position
      if (this.fabTop !== null && this.fabLeft !== null) {
        this.applyFabPosition(fab);
      }
      
      fab.addEventListener('click', () => {
        if (!this.isDragging) {
          this.toggleWidget();
        }
      });

      this.makeFabDraggable(fab);
      this.shadow.appendChild(fab);
    }

    makeFabDraggable(fab) {
      let startX, startY;
      
      const handleMouseDown = (e) => {
        e.preventDefault();
        this.isDragging = false;
        
        startX = e.clientX;
        startY = e.clientY;
        
        const rect = fab.getBoundingClientRect();
        this.dragOffset.x = e.clientX - rect.left;
        this.dragOffset.y = e.clientY - rect.top;
        
        fab.classList.add('dragging');
        
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
      };
      
      const handleMouseMove = (e) => {
        e.preventDefault();
        
        // Check if we've moved enough to consider this a drag
        const deltaX = Math.abs(e.clientX - startX);
        const deltaY = Math.abs(e.clientY - startY);
        
        if (deltaX > 5 || deltaY > 5) {
          this.isDragging = true;
        }
        
        if (this.isDragging) {
          // Calculate new position
          let newLeft = e.clientX - this.dragOffset.x;
          let newTop = e.clientY - this.dragOffset.y;
          
          // Keep within viewport bounds
          const maxTop = window.innerHeight - 56;
          const maxLeft = window.innerWidth - 56;
          
          newTop = Math.max(0, Math.min(newTop, maxTop));
          newLeft = Math.max(0, Math.min(newLeft, maxLeft));
          
          // Update position
          this.fabTop = newTop;
          this.fabLeft = newLeft;
          
          fab.style.top = newTop + 'px';
          fab.style.left = newLeft + 'px';
        }
      };
      
      const handleMouseUp = (e) => {
        e.preventDefault();
        
        fab.classList.remove('dragging');
        
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        
        // Save position if it was actually dragged
        if (this.isDragging) {
          this.saveFabPosition();
        }
        
        // Reset dragging flag after a short delay to prevent click event
        setTimeout(() => {
          this.isDragging = false;
        }, 100);
      };
      
      fab.addEventListener('mousedown', handleMouseDown);
      
      // Handle window resize to keep FAB in bounds
      window.addEventListener('resize', () => {
        if (this.fabTop !== null && this.fabLeft !== null) {
          this.applyFabPosition(fab);
          this.saveFabPosition();
        }
      });
    }

    renderWidget() {
      const container = document.createElement('div');
      container.className = 'widget-container';
      container.innerHTML = `
        <div class="widget-header">
          <span>✏️ Capture Text</span>
          <button class="close-btn">×</button>
        </div>
        <div class="widget-body">
          <div id="auth-notice" class="auth-notice" style="display: none;">
            Please <a href="#" id="login-link">login</a> to save your captures
          </div>
          <div id="success-message" class="success-message" style="display: none;">
            Text captured successfully! 🎉
          </div>
          <div id="error-message" class="error-message" style="display: none;">
            Error message will appear here
          </div>
          <div class="form-group">
            <div class="voice-controls">
              <label class="form-label">Content</label>
              <button class="voice-btn" id="voice-btn" title="Voice recording">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m12 1-3 3 3 3 3-3-3-3Z"/>
                  <path d="M8 11v3a4 4 0 0 0 8 0v-3"/>
                  <path d="M8 10V6a4 4 0 0 1 8 0v4"/>
                  <path d="M12 19v3"/>
                  <path d="M5 19h14"/>
                </svg>
              </button>
              <span class="voice-status" id="voice-status" style="display: none;">Recording...</span>
            </div>
            <textarea class="form-textarea" id="content-input" placeholder="Enter text, paste, or use voice recording..."></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Tags (comma-separated)</label>
            <input class="form-input" id="tags-input" placeholder="productivity, important, research..." />
          </div>
          <div class="button-group">
            <button class="btn btn-primary" id="save-btn">Save Capture</button>
            <button class="btn btn-secondary" id="pdf-btn">📄 PDF</button>
            <button class="btn btn-secondary" id="cancel-btn">Cancel</button>
          </div>
        </div>
      `;

      // Clear existing widget and add new one
      const existingWidget = this.shadow.querySelector('.widget-container');
      if (existingWidget) {
        existingWidget.remove();
      }
      
      this.shadow.appendChild(container);
      this.setupWidgetEventListeners();
    }

    async setupWidgetEventListeners() {
      const closeBtn = this.shadow.querySelector('.close-btn');
      const profileResponse = await chrome.runtime.sendMessage({ action: 'getUserProfile' });
      
      const cancelBtn = this.shadow.querySelector('#cancel-btn');
      const saveBtn = this.shadow.querySelector('#save-btn');
      const pdfBtn = this.shadow.querySelector('#pdf-btn');
      const tagsInput = this.shadow.querySelector('#tags-input');
      const loginLink = this.shadow.querySelector('#login-link');
      const voiceBtn = this.shadow.querySelector('#voice-btn');

      // Store user profile for voice feature check
      this.userProfile = profileResponse?.profile;
      
      closeBtn?.addEventListener('click', () => this.hideWidget());
      cancelBtn?.addEventListener('click', () => this.hideWidget());
      saveBtn?.addEventListener('click', () => this.saveContent());
      pdfBtn?.addEventListener('click', () => this.downloadPDF());
      loginLink?.addEventListener('click', (e) => {
        e.preventDefault();
        this.openPopup();
      });
      voiceBtn?.addEventListener('click', () => this.handleVoiceClick());
      
      this.setupVoiceRecognition();
      this.updateVoiceButtonState();
    }

    setupEventListeners() {
      // Listen for text selection
      document.addEventListener('mouseup', () => {
        try {
          const selection = window.getSelection();
          if (selection && selection.toString().trim().length > 0) {
            // Capture both plain text and HTML formatting
            this.selectedText = this.getFormattedSelection(selection);
          }
        } catch (error) {
          console.warn('Error processing text selection:', error);
          // Fallback to simple text selection
          const selection = window.getSelection();
          if (selection) {
            this.selectedText = selection.toString().trim();
          }
        }
      });

      // Listen for messages from background script
      chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'authStatusChanged') {
          this.checkAuthStatus();
        } else if (request.action === 'clipboardSettingsChanged') {
          console.log('Clipboard settings changed:', request.enabled);
          this.clipboardMonitorEnabled = request.enabled;
          // Hide any existing clipboard notification if monitoring is disabled
          if (!request.enabled) {
            this.hideClipboardNotification();
          }
        }
      });
    }

    async checkAuthStatus() {
      try {
        const response = await chrome.runtime.sendMessage({ action: 'checkAuth' });
        const authNotice = this.shadow.querySelector('#auth-notice');
        const saveBtn = this.shadow.querySelector('#save-btn');
        
        if (authNotice && saveBtn) {
          if (response.isAuthenticated) {
            authNotice.style.display = 'none';
            saveBtn.disabled = false;
          } else {
            authNotice.style.display = 'block';
            saveBtn.disabled = true;
          }
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
      }
    }

    toggleWidget() {
      if (this.isVisible) {
        this.hideWidget();
      } else {
        this.showWidget();
      }
    }

    showWidget() {
      this.renderWidget();
      const widget = this.shadow.querySelector('.widget-container');
      widget.classList.add('visible');
      this.isVisible = true;

      // Pre-fill with selected text if available
      const contentInput = this.shadow.querySelector('#content-input');
      if (this.selectedText && contentInput) {
        contentInput.value = this.selectedText;
        contentInput.focus();
      }

      this.checkAuthStatus();
    }

    hideWidget() {
      const widget = this.shadow.querySelector('.widget-container');
      if (widget) {
        widget.classList.remove('visible');
      }
      this.isVisible = false;
      this.selectedText = '';
    }

    async saveContent() {
      const contentInput = this.shadow.querySelector('#content-input');
      const tagsInput = this.shadow.querySelector('#tags-input');
      const successMessage = this.shadow.querySelector('#success-message');

      const content = contentInput.value.trim();
      const tags = tagsInput.value.split(',').map(tag => tag.trim()).filter(tag => tag);

      if (!content) {
        this.showError('Please enter some content to capture');
        return;
      }

      try {
        // Check if extension context is still valid
        if (!chrome?.runtime?.id) {
          this.showExtensionReloadNotice();
          return;
        }

        // Auto-tag based on current website
        const autoTags = this.getAutoTags(window.location.href);
        
        // Add voice tag if this was a voice capture
        const voiceTags = this.isVoiceCapture ? ['voice', 'voice-note'] : [];
        
        const allTags = [...new Set([...autoTags, ...voiceTags, ...tags])];

        const response = await chrome.runtime.sendMessage({
          action: 'saveCapture',
          data: {
            title: document.title,
            content,
            sourceUrl: window.location.href,
            tags: allTags,
            timestamp: new Date().toISOString()
          }
        });

        if (response.success) {
          successMessage.style.display = 'block';
          contentInput.value = '';
          tagsInput.value = '';
          this.isVoiceCapture = false; // Reset voice flag
          
          setTimeout(() => {
            successMessage.style.display = 'none';
            this.hideWidget();
          }, 2000);
          
          // Check if user has Pro plan for tags feature
          const profileResponse = await chrome.runtime.sendMessage({ action: 'getUserProfile' });
          if (profileResponse.success && profileResponse.profile.plan === 'pro') {
            tagsInput.disabled = false;
            tagsInput.placeholder = 'productivity, important, research...';
          } else {
            tagsInput.disabled = true;
            tagsInput.placeholder = 'Tags available in Pro plan';
          }
        } else {
          if (response.sessionExpired) {
            this.showError('Your session has expired. Please log in again through the extension popup.');
            this.checkAuthStatus(); // Update auth status
          } else if (response.planLimit) {
            this.showUpgradeNotice(response.error);
          } else {
            this.showError('Error saving capture: ' + response.error);
          }
        }
      } catch (error) {
        console.error('Error saving capture:', error);
        
        if (error.message.includes('Extension context invalidated')) {
          this.showExtensionReloadNotice();
        } else {
          this.showError('Error saving capture. Please try again.');
        }
      }
    }

    showError(message) {
      // Create a simple error notification instead of trying to insert into widget
      const error = document.createElement('div');
      error.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ef4444;
        color: white;
        padding: 8px 16px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 500;
        z-index: 2147483647;
        animation: slideDown 0.3s ease-out;
        box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
        max-width: 280px;
      `;
      error.textContent = message;
      
      this.shadow.appendChild(error);
      
      setTimeout(() => {
        if (error.parentNode) {
          error.remove();
        }
      }, 5000);
    }

    showUpgradeNotice(message) {
      const upgradeDiv = this.shadow.querySelector('#upgrade-notice') || this.createUpgradeDiv();
      upgradeDiv.style.display = 'block';
      this.hideSuccess();
      this.hideError();
    }

    createErrorDiv() {
      const errorDiv = document.createElement('div');
      errorDiv.id = 'error-message';
      errorDiv.className = 'error-message';
      errorDiv.style.display = 'none';
      this.shadow.querySelector('.widget-body').insertBefore(errorDiv, this.shadow.querySelector('.form-group'));
      return errorDiv;
    }

    createUpgradeDiv() {
      const upgradeDiv = document.createElement('div');
      upgradeDiv.id = 'upgrade-notice';
      upgradeDiv.className = 'upgrade-notice';
      upgradeDiv.innerHTML = `
        <h4>🚀 Upgrade to Pro</h4>
        <p>Free plan: 2 PDFs/day, ChatGPT only. Pro: 600 PDFs/day, any website</p>
        <button class="upgrade-btn" onclick="this.openPricingPage()">View Pro Plans</button>
      `;
      upgradeDiv.style.display = 'none';
      this.shadow.querySelector('.widget-body').insertBefore(upgradeDiv, this.shadow.querySelector('.form-group'));
      
      upgradeDiv.querySelector('.upgrade-btn').addEventListener('click', () => {
        this.openPricingPage();
      });
      
      return upgradeDiv;
    }

    hideError() {
      const errorDiv = this.shadow.querySelector('#error-message');
      if (errorDiv) errorDiv.style.display = 'none';
    }

    hideSuccess() {
      const successDiv = this.shadow.querySelector('#success-message');
      if (successDiv) successDiv.style.display = 'none';
    }

    openPricingPage() {
      chrome.runtime.sendMessage({ action: 'openPopup' });
    }

    openPopup() {
      chrome.runtime.sendMessage({ action: 'openPopup' });
    }

    getFormattedSelection(selection) {
      try {
        if (!selection || selection.rangeCount === 0) {
          return selection ? selection.toString().trim() : '';
        }

        const range = selection.getRangeAt(0);
        if (!range) {
          return selection.toString().trim();
        }

        const container = document.createElement('div');
        const clonedContents = range.cloneContents();
        
        if (!clonedContents) {
          return selection.toString().trim();
        }
        
        container.appendChild(clonedContents);
        
        // Get plain text first
        const plainText = (container.textContent || container.innerText || '').trim();
        
        // If no plain text, return empty string
        if (!plainText) {
          return '';
        }
        
        // Get HTML content
        let htmlContent = container.innerHTML;
        
        // If no HTML tags or just whitespace, return plain text
        if (!htmlContent || htmlContent.trim() === plainText) {
          return plainText;
        }
        
        // Clean up the HTML - remove unnecessary attributes but keep formatting
        try {
          htmlContent = this.cleanHtml(htmlContent);
        } catch (cleanError) {
          console.warn('Error cleaning HTML, using plain text:', cleanError);
          return plainText;
        }
        
        // Check if cleaned HTML is meaningful (has actual formatting)
        const hasFormatting = /<(strong|b|em|i|u|h[1-6]|p|br|ul|ol|li|blockquote|code|pre)\b[^>]*>/i.test(htmlContent);
        
        // Return HTML only if it has meaningful formatting
        return hasFormatting ? htmlContent : plainText;
      } catch (error) {
        console.warn('Error in getFormattedSelection, falling back to plain text:', error);
        // Fallback to simple text selection
        try {
          return selection ? selection.toString().trim() : '';
        } catch (fallbackError) {
          console.error('Complete failure in text selection:', fallbackError);
          return '';
        }
      }
    }

    setupVoiceRecognition() {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        const voiceBtn = this.shadow.querySelector('#voice-btn');
        if (voiceBtn) {
          voiceBtn.style.display = 'none';
        }
        return;
      }

      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';
      this.isRecording = false;

      this.recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          const contentInput = this.shadow.querySelector('#content-input');
          if (contentInput) {
            const currentContent = contentInput.value;
            contentInput.value = currentContent ? currentContent + ' ' + finalTranscript : finalTranscript;
            // Mark this capture as voice-generated
            this.isVoiceCapture = true;
          }
        }
      };

      this.recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        this.stopVoiceRecording();
      };

      this.recognition.onend = () => {
        this.stopVoiceRecording();
      };
    }

    handleVoiceClick() {
      // Check if user has Pro access
      const hasProAccess = this.userProfile && 
        (this.userProfile.plan === 'pro' && 
         (this.userProfile.payment_status === 'trial' || this.userProfile.is_active));
      
      if (!hasProAccess) {
        this.showUpgradeNotice('Voice recording is a Pro feature. Upgrade to unlock voice notes!');
        return;
      }
      
      if (this.isRecording) {
        this.stopVoiceRecording();
      } else {
        this.startVoiceRecording();
      }
    }
    
    updateVoiceButtonState() {
      const voiceBtn = this.shadow.querySelector('#voice-btn');
      if (!voiceBtn) return;
      
      const hasProAccess = this.userProfile && 
        (this.userProfile.plan === 'pro' && 
         (this.userProfile.payment_status === 'trial' || this.userProfile.is_active));
      
      if (!hasProAccess) {
        voiceBtn.style.opacity = '0.6';
        voiceBtn.title = 'Voice recording (Pro feature)';
        
        // Add Pro badge if not exists
        if (!voiceBtn.querySelector('.pro-badge')) {
          const badge = document.createElement('span');
          badge.className = 'pro-badge';
          badge.textContent = 'Pro';
          badge.style.cssText = `
            position: absolute;
            top: -4px;
            right: -4px;
            background: #fbbf24;
            color: #92400e;
            font-size: 10px;
            padding: 2px 4px;
            border-radius: 4px;
            font-weight: bold;
          `;
          voiceBtn.style.position = 'relative';
          voiceBtn.appendChild(badge);
        }
      }
    }

    startVoiceRecording() {
      if (!this.recognition) return;
      
      try {
        this.recognition.start();
        this.isRecording = true;
        
        const voiceBtn = this.shadow.querySelector('#voice-btn');
        const voiceStatus = this.shadow.querySelector('#voice-status');
        
        if (voiceBtn) {
          voiceBtn.classList.add('recording');
          voiceBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
        }
        if (voiceStatus) {
          voiceStatus.style.display = 'inline';
        }
      } catch (error) {
        console.error('Failed to start recording:', error);
      }
    }

    stopVoiceRecording() {
      if (this.recognition) {
        this.recognition.stop();
      }
      this.isRecording = false;
      
      const voiceBtn = this.shadow.querySelector('#voice-btn');
      const voiceStatus = this.shadow.querySelector('#voice-status');
      
      if (voiceBtn) {
        voiceBtn.classList.remove('recording');
        voiceBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 1-3 3 3 3 3-3-3-3Z"/><path d="M8 11v3a4 4 0 0 0 8 0v-3"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/><path d="M12 19v3"/><path d="M5 19h14"/></svg>';
      }
      if (voiceStatus) {
        voiceStatus.style.display = 'none';
      }
    }

    initClipboardMonitoring() {
      // Check if user has Pro access and clipboard monitoring enabled
      this.checkClipboardSettings();
      
      // Listen for copy events
      document.addEventListener('copy', () => {
        setTimeout(() => this.handleCopyEvent(), 100);
      });
      
      // Listen for keyboard shortcuts
      document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
          setTimeout(() => this.handleCopyEvent(), 100);
        }
      });
    }

    async checkClipboardSettings() {
      try {
        // Check if extension context is still valid
        if (!chrome?.runtime?.id) {
          // Extension context invalidated - stop checking but don't log as error
          this.clipboardMonitorEnabled = false;
          return;
        }
        
        const response = await chrome.runtime.sendMessage({ action: 'getClipboardSettings' });
        
        if (response && response.success) {
          this.clipboardMonitorEnabled = response.enabled;
        } else {
          // Default to false if no response or error
          this.clipboardMonitorEnabled = false;
        }
        
        // Re-check periodically to catch setting changes
        setTimeout(() => {
          this.checkClipboardSettings();
        }, 5000);
      } catch (error) {
        if (error.message.includes('Extension context invalidated')) {
          // Extension was reloaded - silently disable monitoring
          this.clipboardMonitorEnabled = false;
        } else {
          // Default to disabled if extension communication fails
          this.clipboardMonitorEnabled = false;
        }
      }
    }

    async handleCopyEvent() {
      if (!this.clipboardMonitorEnabled) return;
      
      // Don't show clipboard popup on dashboard pages
      if (window.location.href.includes('/dashboard') || 
          window.location.href.includes('textvault.app') ||
          window.location.href.includes('localhost:5173')) {
        return;
      }
      
      try {
        if (!navigator.clipboard?.readText) {
          return;
        }
        
        const text = await navigator.clipboard.readText();
        
        // Only show for meaningful text changes
        if (text && text !== this.lastClipboardText && text.length > 10) {
          this.lastClipboardText = text;
          if (text.length >= 5000) {
            this.showClipboardLimitWarning(text.length);
          } else {
            this.showClipboardNotification(text);
          }
        }
      } catch (error) {
        // Ignore clipboard access errors
      }
    }

    showClipboardNotification(text) {
      if (this.clipboardNotificationVisible) {
        console.log('Clipboard notification already visible, skipping');
        return;
      }
      
      console.log('Creating clipboard notification');
      this.clipboardNotificationVisible = true;
      
      const notification = document.createElement('div');
      notification.className = 'clipboard-notification visible';
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        border: 1px solid #e5e7eb;
        width: 280px;
        max-width: 90vw;
        z-index: 2147483647;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        animation: slideDown 0.3s ease-out;
      `;
      
      notification.innerHTML = `
        <div style="background: #f8fafc; color: #374151; padding: 12px 16px; border-radius: 8px 8px 0 0; display: flex; justify-content: space-between; align-items: center; font-weight: 600; font-size: 14px; border-bottom: 1px solid #e5e7eb;">
          <span>📋 Save copied text?</span>
          <button style="background: none; border: none; color: #6b7280; font-size: 18px; cursor: pointer; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 4px; transition: background-color 0.2s;" id="clipboard-close">×</button>
        </div>
        <div style="padding: 12px 16px 16px 16px;">
          <div style="background: #f8fafc; padding: 8px 10px; border-radius: 4px; margin-bottom: 12px; font-size: 12px; color: #6b7280; max-height: 60px; overflow: hidden; line-height: 1.3; border: 1px solid #e5e7eb;">
            ${this.escapeHtml(text.substring(0, 100))}${text.length > 100 ? '...' : ''}
          </div>
          <div style="display: flex; gap: 8px;">
            <button style="flex: 1; padding: 6px 12px; border: none; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.2s; background: #3b82f6; color: white;" id="clipboard-save">Save</button>
            <button style="flex: 1; padding: 6px 12px; border: none; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.2s; background: #f3f4f6; color: #374151;" id="clipboard-dismiss">Dismiss</button>
          </div>
        </div>
      `;
      
      if (!this.shadow) {
        console.error('Shadow DOM not available for clipboard notification');
        return;
      }
      
      this.shadow.appendChild(notification);
      console.log('Clipboard notification added to DOM');
      
      // Add event listeners
      const saveBtn = this.shadow.querySelector('#clipboard-save');
      const dismissBtn = this.shadow.querySelector('#clipboard-dismiss');
      const closeBtn = this.shadow.querySelector('#clipboard-close');
      
      saveBtn?.addEventListener('click', () => this.saveClipboardText(text));
      dismissBtn?.addEventListener('click', () => this.hideClipboardNotification());
      closeBtn?.addEventListener('click', () => this.hideClipboardNotification());
      
      // Auto-hide after 10 seconds
      setTimeout(() => this.hideClipboardNotification(), 10000);
    }
    
    escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }

    async saveClipboardText(text) {
      console.log('Attempting to save clipboard text:', text.substring(0, 50) + '...');
      
      try {
        // Check if extension context is still valid
        if (!chrome?.runtime?.id) {
          this.showExtensionReloadNotice();
          this.hideClipboardNotification();
          return;
        }
        
        const clipboardTags = this.getClipboardTags(text);
        const title = text.length > 50 ? text.substring(0, 50) + '...' : text;
        
        console.log('Sending save request with data:', {
          title,
          content: text.substring(0, 100) + '...',
          sourceUrl: window.location.href,
          tags: clipboardTags
        });
        
        const response = await chrome.runtime.sendMessage({
          action: 'saveCapture',
          data: {
            title: title,
            content: text,
            sourceUrl: window.location.href,
            tags: clipboardTags,
            timestamp: new Date().toISOString()
          }
        });

        console.log('Save response:', response);

        if (response && response.success) {
          this.showSuccessMessage('Clipboard text saved! 📋');
        } else {
          const errorMsg = response?.error || 'Unknown error occurred';
          console.error('Save failed:', errorMsg);
          
          if (errorMsg.includes('Not authenticated')) {
            this.showError('Please login to the extension first! Click the extension icon to login.');
          } else {
            this.showError('Failed to save: ' + errorMsg);
          }
        }
      } catch (error) {
        console.error('Error saving clipboard text:', error);
        
        if (error.message.includes('Extension context invalidated')) {
          this.showExtensionReloadNotice();
        } else {
          this.showError('Error saving clipboard text: ' + error.message);
        }
      }
      
      this.hideClipboardNotification();
    }

    getClipboardTags(content) {
      if (!content) return ['clipboard'];
      
      const text = content.toLowerCase();
      const tags = ['clipboard'];
      
      // URL detection
      if (text.includes('http://') || text.includes('https://') || text.includes('www.')) {
        tags.push('url', 'link');
      }
      
      // Email detection
      if (text.includes('@') && text.includes('.com')) {
        tags.push('email');
      }
      
      // Code detection
      if (text.includes('function') || text.includes('const ') || text.includes('import ') || 
          text.includes('class ') || text.includes('def ') || text.includes('<?php')) {
        tags.push('code');
      }
      
      // Quote detection
      if ((text.startsWith('"') && text.endsWith('"')) || 
          (text.startsWith("'") && text.endsWith("'"))) {
        tags.push('quote');
      }
      
      // Long text (article/document)
      if (content.length > 500) {
        tags.push('article', 'long-text');
      }
      
      // Short text (note/snippet)
      if (content.length < 100) {
        tags.push('snippet', 'note');
      }
      
      return [...new Set(tags)];
    }

    hideClipboardNotification() {
      const notification = this.shadow.querySelector('.clipboard-notification');
      if (notification) {
        notification.remove();
      }
      this.clipboardNotificationVisible = false;
    }

    showSuccessMessage(message) {
      // Create temporary success notification
      const success = document.createElement('div');
      success.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 8px 16px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 500;
        z-index: 2147483647;
        animation: slideDown 0.3s ease-out;
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
      `;
      success.textContent = message;
      
      this.shadow.appendChild(success);
      
      setTimeout(() => {
        if (success.parentNode) {
          success.remove();
        }
      }, 3000);
    }

    showClipboardLimitWarning(textLength) {
      const warning = document.createElement('div');
      warning.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        border: 1px solid #f59e0b;
        width: 300px;
        max-width: 90vw;
        z-index: 2147483647;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        animation: slideDown 0.3s ease-out;
      `;
      
      warning.innerHTML = `
        <div style="background: #fef3c7; color: #92400e; padding: 12px 16px; border-radius: 8px 8px 0 0; display: flex; justify-content: space-between; align-items: center; font-weight: 600; font-size: 14px; border-bottom: 1px solid #f59e0b;">
          <span>⚠️ Text too large</span>
          <button style="background: none; border: none; color: #92400e; font-size: 18px; cursor: pointer; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 4px; transition: background-color 0.2s;" id="limit-warning-close">×</button>
        </div>
        <div style="padding: 12px 16px 16px 16px;">
          <p style="margin: 0 0 12px 0; font-size: 13px; color: #92400e; line-height: 1.4;">
            Copied text is ${textLength.toLocaleString()} characters (limit: 5,000). Use the widget to save large content.
          </p>
          <div style="display: flex; gap: 8px;">
            <button style="flex: 1; padding: 6px 12px; border: none; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.2s; background: #f59e0b; color: white;" id="open-widget-btn">Open Widget</button>
            <button style="flex: 1; padding: 6px 12px; border: none; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.2s; background: #f3f4f6; color: #374151;" id="dismiss-warning-btn">Dismiss</button>
          </div>
        </div>
      `;
      
      this.shadow.appendChild(warning);
      
      // Add event listeners
      const openWidgetBtn = this.shadow.querySelector('#open-widget-btn');
      const dismissBtn = this.shadow.querySelector('#dismiss-warning-btn');
      const closeBtn = this.shadow.querySelector('#limit-warning-close');
      
      openWidgetBtn?.addEventListener('click', () => {
        this.showWidget();
        warning.remove();
      });
      dismissBtn?.addEventListener('click', () => warning.remove());
      closeBtn?.addEventListener('click', () => warning.remove());
      
      // Auto-hide after 8 seconds
      setTimeout(() => {
        if (warning.parentNode) {
          warning.remove();
        }
      }, 8000);
    }

    showExtensionReloadNotice() {
      // Create a more informative notice for extension reload
      const notice = document.createElement('div');
      notice.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #f59e0b;
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
        font-size: 13px;
        font-weight: 500;
        z-index: 2147483647;
        animation: slideDown 0.3s ease-out;
        box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
        max-width: 300px;
        line-height: 1.4;
      `;
      notice.innerHTML = `
        <div style="margin-bottom: 8px;">🔄 Extension Updated</div>
        <div style="font-size: 12px; opacity: 0.9;">Please refresh this page to continue using Text Vault features.</div>
      `;
      
      this.shadow.appendChild(notice);
      
      // Auto-hide after 8 seconds
      setTimeout(() => {
        if (notice.parentNode) {
          notice.remove();
        }
      }, 8000);
    }

    getAutoTags(sourceUrl) {
      if (!sourceUrl) return [];
      
      try {
        const url = new URL(sourceUrl);
        const domain = url.hostname.toLowerCase().replace('www.', '');
        
        const domainTags = {
          'github.com': ['github', 'code'],
          'stackoverflow.com': ['stackoverflow', 'programming'],
          'twitter.com': ['twitter', 'social'],
          'x.com': ['twitter', 'social'],
          'medium.com': ['medium', 'article'],
          'dev.to': ['dev', 'programming'],
          'reddit.com': ['reddit', 'social'],
          'linkedin.com': ['linkedin', 'professional'],
          'youtube.com': ['youtube', 'video'],
          'docs.google.com': ['google-docs', 'document'],
          'notion.so': ['notion', 'notes'],
          'chatgpt.com': ['chatgpt', 'ai'],
          'openai.com': ['openai', 'ai'],
          'claude.ai': ['claude', 'ai'],
          'news.ycombinator.com': ['hackernews', 'tech'],
          'wikipedia.org': ['wikipedia', 'reference'],
          'aws.amazon.com': ['aws', 'cloud'],
          'vercel.com': ['vercel', 'deployment'],
          'netlify.com': ['netlify', 'deployment'],
          'supabase.com': ['supabase', 'database'],
          'firebase.google.com': ['firebase', 'database']
        };
        
        return domainTags[domain] || [domain.split('.')[0]];
      } catch {
        return [];
      }
    }

    async downloadPDF() {
      const contentInput = this.shadow.querySelector('#content-input');
      const tagsInput = this.shadow.querySelector('#tags-input');
      
      const content = contentInput.value.trim();
      if (!content) {
        this.showError('Please enter some content to generate PDF');
        return;
      }
      
      try {
        // Check PDF limits before generating
        const pdfResponse = await chrome.runtime.sendMessage({ action: 'downloadPDF' });
        
        if (!pdfResponse.success) {
          if (pdfResponse.sessionExpired) {
            this.showError('Your session has expired. Please log in again through the extension popup.');
            return;
          }
          if (pdfResponse.planLimit) {
            this.showUpgradeNotice(pdfResponse.error);
            return;
          }
          this.showError(pdfResponse.error);
          return;
        }
        
        const tags = tagsInput.value.split(',').map(tag => tag.trim()).filter(tag => tag);
        
        // Create simple PDF without external library
        const pdfData = this.createSimplePDF({
          title: document.title || 'Text Vault Capture',
          content: content,
          source: window.location.href,
          date: new Date().toLocaleString(),
          tags: tags
        });
        
        // Create blob and download
        const blob = new Blob([pdfData], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `TextVault_${new Date().toISOString().slice(0, 10)}_${Date.now()}.pdf`;
        a.style.display = 'none';
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
        
        const remainingText = pdfResponse.isPro 
          ? `PDF downloaded! ${pdfResponse.remaining}/600 remaining today` 
          : `PDF downloaded! ${pdfResponse.remaining}/2 remaining today`;
        
        this.showSuccessMessage(remainingText);
        
        // Auto-close widget after 2 seconds
        setTimeout(() => {
          this.hideWidget();
        }, 2000);
        
      } catch (error) {
        console.error('Error generating PDF:', error);
        this.showError('Failed to generate PDF. Please try again.');
      }
    }
    
    createSimplePDF(data) {
      const escapePDFString = (str) => {
        if (!str) return '';
        
        // Clean up special characters and emojis
        let cleaned = str
          // Remove emojis and special Unicode characters
          .replace(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '')
          // Replace common special characters
          .replace(/â/g, '-')
          .replace(/â¢/g, '* ')
          .replace(/ð/g, '')
          .replace(/â/g, '* ')
          .replace(/â/g, '- ')
          .replace(/â/g, 'x')
          .replace(/â/g, 'checkmark')
          // Fix encoding issues
          .replace(/â/g, "'")
          .replace(/â/g, "'")
          .replace(/â/g, '"')
          .replace(/â/g, '"')
          .replace(/â/g, '-')
          // Remove other problematic characters
          .replace(/[^\x20-\x7E]/g, '')
          // Escape PDF special characters
          .replace(/[()\\]/g, '\\$&')
          .replace(/[\r\n]/g, ' ')
          .replace(/[\t]/g, ' ');
          
        return cleaned;
      };
      
      // Convert HTML to clean text
      const htmlToText = (html) => {
        if (!html) return '';
        
        // Create temporary element to parse HTML
        const temp = document.createElement('div');
        temp.innerHTML = html;
        
        // Convert common HTML elements to readable text
        const processNode = (node) => {
          let text = '';
          
          for (let child of node.childNodes) {
            if (child.nodeType === Node.TEXT_NODE) {
              text += child.textContent;
            } else if (child.nodeType === Node.ELEMENT_NODE) {
              const tagName = child.tagName.toLowerCase();
              
              switch (tagName) {
                case 'p':
                case 'div':
                  text += '\n' + processNode(child) + '\n';
                  break;
                case 'br':
                  text += '\n';
                  break;
                case 'h1':
                case 'h2':
                case 'h3':
                case 'h4':
                case 'h5':
                case 'h6':
                  text += '\n\n=== ' + processNode(child).toUpperCase() + ' ==='+ '\n';
                  break;
                case 'strong':
                case 'b':
                  text += processNode(child).toUpperCase();
                  break;
                case 'em':
                case 'i':
                  text += processNode(child);
                  break;
                case 'li':
                  text += '\n* ' + processNode(child);
                  break;
                case 'ul':
                case 'ol':
                  text += '\n' + processNode(child) + '\n';
                  break;
                default:
                  text += processNode(child);
              }
            }
          }
          
          return text;
        };
        
        return processNode(temp)
          .replace(/\n\s*\n\s*\n/g, '\n\n') // Remove extra line breaks
          .replace(/^\n+|\n+$/g, '') // Remove leading/trailing newlines
          .trim();
      };
      
      const title = escapePDFString((data.title || 'Text Vault Capture').substring(0, 60));
      const source = escapePDFString((data.source || '').substring(0, 70));
      const date = escapePDFString(data.date || new Date().toLocaleString());
      const tags = data.tags && data.tags.length > 0 ? escapePDFString(data.tags.join(', ').substring(0, 80)) : '';
      
      // Convert HTML content to clean text
      const cleanContent = htmlToText(data.content || '');
      
      // Process content with better line wrapping
      const wrapText = (text, maxWidth = 75) => {
        const lines = [];
        const paragraphs = text.split('\n');
        
        paragraphs.forEach(paragraph => {
          if (!paragraph.trim()) {
            lines.push('');
            return;
          }
          
          const words = paragraph.trim().split(' ');
          let currentLine = '';
          
          words.forEach(word => {
            if ((currentLine + ' ' + word).length > maxWidth) {
              if (currentLine) {
                lines.push(currentLine.trim());
                currentLine = word;
              } else {
                lines.push(word.substring(0, maxWidth));
              }
            } else {
              currentLine = currentLine ? currentLine + ' ' + word : word;
            }
          });
          
          if (currentLine) {
            lines.push(currentLine.trim());
          }
        });
        
        return lines;
      };
      
      const allContentLines = wrapText(cleanContent).map(line => escapePDFString(line));
      
      // Multi-page PDF generation
      const linesPerPage = 50; // Lines that fit on one page
      const headerLines = 4; // Title, source, date, tags
      const contentLinesPerPage = linesPerPage - headerLines - 2; // Reserve space for header and margins
      
      const pages = [];
      let currentPageLines = [];
      
      // Split content into pages
      for (let i = 0; i < allContentLines.length; i += contentLinesPerPage) {
        const pageContent = allContentLines.slice(i, i + contentLinesPerPage);
        pages.push(pageContent);
      }
      
      // Ensure at least one page
      if (pages.length === 0) {
        pages.push([]);
      }
      
      // Generate PDF objects
      let pdfObjects = [];
      let objectNum = 1;
      
      // Catalog
      pdfObjects.push(`${objectNum} 0 obj\n<< /Type /Catalog /Pages ${objectNum + 1} 0 R >>\nendobj`);
      objectNum++;
      
      // Pages object
      const pageRefs = pages.map((_, i) => `${objectNum + 1 + i} 0 R`).join(' ');
      pdfObjects.push(`${objectNum} 0 obj\n<< /Type /Pages /Kids [${pageRefs}] /Count ${pages.length} >>\nendobj`);
      objectNum++;
      
      // Font object
      const fontObjNum = objectNum + pages.length;
      
      // Page objects and content streams
      pages.forEach((pageContent, pageIndex) => {
        // Page object
        const contentObjNum = objectNum + pages.length + 1 + pageIndex;
        pdfObjects.push(`${objectNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontObjNum} 0 R >> >> /Contents ${contentObjNum} 0 R >>\nendobj`);
        objectNum++;
      });
      
      // Font object
      pdfObjects.push(`${fontObjNum} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj`);
      
      // Content streams for each page
      pages.forEach((pageContent, pageIndex) => {
        let yPos = 742;
        let streamContent = `BT\n/F1 16 Tf\n50 ${yPos} Td\n(${title}) Tj\n`;
        
        yPos -= 25;
        streamContent += `0 -25 Td\n/F1 10 Tf\n(Source: ${source}) Tj\n`;
        
        yPos -= 15;
        streamContent += `0 -15 Td\n(Date: ${date}) Tj\n`;
        
        if (tags) {
          yPos -= 15;
          streamContent += `0 -15 Td\n(Tags: ${tags}) Tj\n`;
        }
        
        yPos -= 25;
        streamContent += `0 -25 Td\n/F1 11 Tf\n`;
        
        // Add page indicator if multiple pages
        if (pages.length > 1) {
          yPos -= 15;
          streamContent += `0 -15 Td\n/F1 9 Tf\n(Page ${pageIndex + 1} of ${pages.length}) Tj\n0 -10 Td\n/F1 11 Tf\n`;
        }
        
        // Add content lines for this page
        pageContent.forEach((line) => {
          if (line === '') {
            yPos -= 8;
            streamContent += `0 -8 Td\n`;
          } else {
            yPos -= 12;
            streamContent += `(${line}) Tj\n0 -12 Td\n`;
          }
        });
        
        streamContent += `ET`;
        
        // Calculate stream length
        const streamBytes = new TextEncoder().encode(streamContent);
        const streamLength = streamBytes.length;
        
        // Content stream object
        const contentObjNum = fontObjNum + 1 + pageIndex;
        pdfObjects.push(`${contentObjNum} 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamContent}\nendstream\nendobj`);
      });
      
      // Build xref table
      let xrefEntries = ['0000000000 65535 f '];
      let currentPos = 0;
      
      // Calculate positions
      const header = '%PDF-1.4\n';
      currentPos += header.length;
      
      pdfObjects.forEach(obj => {
        const pos = currentPos.toString().padStart(10, '0');
        xrefEntries.push(`${pos} 00000 n `);
        currentPos += obj.length + 1; // +1 for newline
      });
      
      // Build final PDF
      const totalObjects = pdfObjects.length + 1; // +1 for object 0
      const xrefPos = currentPos;
      
      const pdfContent = [
        '%PDF-1.4',
        ...pdfObjects,
        'xref',
        `0 ${totalObjects}`,
        ...xrefEntries,
        'trailer',
        `<< /Size ${totalObjects} /Root 1 0 R >>`,
        'startxref',
        xrefPos.toString(),
        '%%EOF'
      ].join('\n');
      
      return new TextEncoder().encode(pdfContent);
    }
    

    cleanHtml(html) {
      try {
        if (!html || typeof html !== 'string') {
          return '';
        }

        // Create a temporary div to clean the HTML
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        
        // Remove script and style tags
        try {
          const scripts = tempDiv.querySelectorAll('script, style');
          scripts.forEach(el => {
            try {
              el.remove();
            } catch (removeError) {
              // Ignore individual removal errors
            }
          });
        } catch (scriptError) {
          console.warn('Error removing scripts/styles:', scriptError);
        }
        
        // Remove empty or meaningless tags
        try {
          const emptyTags = tempDiv.querySelectorAll('span:empty, div:empty, p:empty');
          emptyTags.forEach(el => {
            try {
              el.remove();
            } catch (removeError) {
              // Ignore individual removal errors
            }
          });
        } catch (emptyError) {
          console.warn('Error removing empty tags:', emptyError);
        }
        
        // Convert meaningless spans and divs to their content
        try {
          const meaninglessSpans = tempDiv.querySelectorAll('span:not([style]):not([class])');
          meaninglessSpans.forEach(span => {
            try {
              if (span.children.length === 0) {
                span.outerHTML = span.innerHTML;
              }
            } catch (spanError) {
              // Ignore individual span errors
            }
          });
        } catch (spanError) {
          console.warn('Error processing spans:', spanError);
        }
        
        // Remove dangerous attributes but keep formatting ones
        const allowedTags = ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'code', 'pre'];
        const allowedAttributes = ['style'];
        
        try {
          const walker = document.createTreeWalker(
            tempDiv,
            NodeFilter.SHOW_ELEMENT,
            null,
            false
          );
          
          const elementsToClean = [];
          let node;
          
          while (node = walker.nextNode()) {
            elementsToClean.push(node);
          }
          
          elementsToClean.forEach(element => {
            try {
              const tagName = element.tagName.toLowerCase();
              
              // Remove non-allowed tags (unwrap content)
              if (!allowedTags.includes(tagName)) {
                // Replace element with its content
                const parent = element.parentNode;
                if (parent) {
                  while (element.firstChild) {
                    parent.insertBefore(element.firstChild, element);
                  }
                  parent.removeChild(element);
                }
                return;
              }
              
              // Clean attributes
              const attributes = Array.from(element.attributes);
              attributes.forEach(attr => {
                try {
                  if (!allowedAttributes.includes(attr.name.toLowerCase())) {
                    element.removeAttribute(attr.name);
                  }
                } catch (attrError) {
                  // Ignore individual attribute errors
                }
              });
            } catch (elementError) {
              console.warn('Error processing element:', elementError);
            }
          });
        } catch (walkerError) {
          console.warn('Error with tree walker:', walkerError);
        }
        
        // Clean up extra whitespace and normalize
        let cleaned = tempDiv.innerHTML;
        cleaned = cleaned.replace(/\s+/g, ' '); // Normalize whitespace
        cleaned = cleaned.replace(/<p>\s*<\/p>/g, ''); // Remove empty paragraphs
        cleaned = cleaned.replace(/<br>\s*<br>/g, '<br>'); // Remove double line breaks
        
        return cleaned.trim();
      } catch (error) {
        console.warn('Error in cleanHtml, returning original text:', error);
        // Return the original HTML if cleaning fails
        return html || '';
      }
    }
  }

  // Initialize the widget
  new TextVaultWidget();
})();