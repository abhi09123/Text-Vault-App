import React, { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Send, Bot, User, Home, ArrowLeft } from 'lucide-react'

interface Message {
  id: string
  text: string
  isUser: boolean
  timestamp: Date
}

export function SupportPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hi! I\'m your Text Vault support assistant. I can help you with installation, features, pricing, troubleshooting, and any questions about using Text Vault. How can I help you today?',
      isUser: false,
      timestamp: new Date()
    }
  ])
  const [inputText, setInputText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const getAIResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase()
    
    // Installation questions
    if (message.includes('install') || message.includes('setup') || message.includes('chrome') || message.includes('extension')) {
      return 'I\'ll help you install Text Vault!\n\n**Chrome Extension:**\n1. Visit Chrome Web Store\n2. Search "Text Vault"\n3. Click "Add to Chrome"\n4. Extension icon appears in toolbar\n5. Click icon to create account\n\n**Desktop PWA:**\n1. Visit our web app\n2. Look for install icon in address bar\n3. Click "Install Text Vault"\n4. App installs as desktop application\n\n**Mobile PWA:**\n1. Open web app in mobile browser\n2. Tap browser menu (⋮)\n3. Select "Add to Home Screen"\n4. App icon appears on home screen\n\nNeed help with a specific step?'
    }
    
    // Pricing questions
    if (message.includes('price') || message.includes('cost') || message.includes('plan') || message.includes('free') || message.includes('billing')) {
      return '**Text Vault Pricing:**\n\n**Free Plan - $0/month:**\n• 2 daily captures (ChatGPT only)\n• 2 total OCR extractions (mobile camera only, lifetime limit)\n• Basic dashboard\n• No folders, tags, or advanced search\n\n**Pro Plan - $3/month or $15/year (58% savings):**\n• Unlimited captures from any website\n• 300 monthly OCR extractions (mobile + desktop)\n• Edit captures\n• Share via public links\n• 2-level folders (Main → Subfolder)\n• Tags and advanced search\n• Export (PDF, Text, JSON)\n• Date range filtering\n\n**Trial:** 7-day free Pro trial (one-time per user)\n\n**Payment:** Credit card, PayPal, auto-detects currency\n\nWant help upgrading?'
    }
    
    // OCR questions
    if (message.includes('ocr') || message.includes('image') || message.includes('photo') || message.includes('camera') || message.includes('extract')) {
      return '**OCR (Extract Text from Images):**\n\n**Mobile OCR:**\n• Green camera button (mobile only)\n• Take photo → Text extracted automatically\n• Free users: 2 total extractions (lifetime limit)\n• Use cases: Documents, screenshots, handwritten notes\n\n**Desktop OCR:**\n• Orange upload button (desktop only)\n• Methods: Browse files, drag & drop, paste (Ctrl+V)\n• Free users: Button shows Pro badge, upgrade required\n• Pro users: 300 monthly extractions\n• Use cases: Screenshots, scanned documents\n\n**Limits:**\n• Free: 2 total mobile OCR only (lifetime limit)\n• Pro: 300 monthly OCR (mobile + desktop, resets monthly)\n\n**Formats:** JPG, PNG, WebP images\n\n**Troubleshooting:** Use clear, high-resolution images with good lighting\n\nHaving OCR issues?'
    }
    
    // Folder questions
    if (message.includes('folder') || message.includes('organize') || message.includes('tag') || message.includes('subfolder')) {
      return '**Organization System (Pro Feature):**\n\n**Folders (2 Levels Only):**\n• Main Folder → Subfolder (no deeper nesting)\n• Create: Click "+" next to "Folders" for main folders\n• Subfolders: Click "+" next to existing main folder\n• Assign: Edit capture → Select from dropdown\n• No drag & drop functionality\n\n**Tags:**\n• Add comma-separated tags when creating/editing\n• Example: "research, important, project1"\n• Filter by tags in dashboard\n\n**Search & Filtering:**\n• Text search through titles and content\n• Tag filtering\n• Date range filtering\n• Folder filtering\n• Combined filters\n\nNeed help organizing captures?'
    }
    
    // Troubleshooting
    if (message.includes('error') || message.includes('problem') || message.includes('not working') || message.includes('bug') || message.includes('fix')) {
      return '**Common Issues & Quick Fixes:**\n\n**Widget not showing:** Refresh page, check extension enabled\n\n**Session expired:** Logout → Login again, clear browser cache\n\n**OCR limit reached:** Free: wait 1 day, Pro: wait 1 month or contact support\n\n**Can\'t save capture:** Check internet, try again, contact support\n\n**PWA won\'t install:** Clear cache, try different browser\n\n**RLS policy violation:** Logout → Login, contact support if persists\n\n**App loading slowly:** Check internet, clear cache, restart browser\n\n**Captures not syncing:** Check internet, refresh dashboard, re-login\n\nWhat specific error are you seeing?'
    }
    
    // Features questions
    if (message.includes('feature') || message.includes('how to') || message.includes('capture') || message.includes('widget')) {
      return '**Text Vault Features:**\n\n**Text Capture:**\n• Floating ✏️ button on all websites\n• Auto-fills selected text\n• Manual typing/pasting\n• One-click save to dashboard\n\n**OCR Technology:**\n• Mobile: Camera capture\n• Desktop: Upload/drag/paste images\n• Automatic text extraction\n\n**Organization (Pro):**\n• 2-level folders system\n• Tags for categorization\n• Advanced search & filtering\n\n**Export (Pro):**\n• PDF, Text, JSON formats\n• Individual or bulk export\n\n**Sharing:**\n• Public links for captures\n• Privacy controls\n\nWhich feature interests you most?'
    }
    
    // Upgrade questions
    if (message.includes('upgrade') || message.includes('pro') || message.includes('trial') || message.includes('subscription')) {
      return '**Upgrading to Pro:**\n\n**How to Upgrade:**\n1. Click "Upgrade to Pro" in the app\n2. Choose monthly ($3) or yearly ($15) - yearly saves 58%!\n3. Enter payment information\n4. Pro features activate immediately\n\n**7-Day Free Trial:**\n• Full Pro features for 7 days\n• One-time per user\n• Auto-expires to Free plan\n• No commitment\n\n**Pro Benefits:**\n• Unlimited captures from any website\n• 300 monthly OCR extractions\n• 2-level folders + subfolders\n• Tags and advanced search\n• Export capabilities\n• Date range filtering\n\n**Billing:** Monthly/yearly, cancel anytime, keep features until period ends\n\nReady to start your free trial?'
    }
    
    // Account questions
    if (message.includes('account') || message.includes('login') || message.includes('signup') || message.includes('password')) {
      return '**Account Management:**\n\n**Creating Account:**\n1. Click extension icon or open web app\n2. Click "Sign Up"\n3. Enter email and password\n4. Verify email if required\n5. Start using immediately\n\n**Login Issues:**\n• Check email format and password\n• Clear browser cache and cookies\n• Try different browser\n• Check spam folder for verification\n\n**Session Problems:**\n• "Session expired" → Logout and login again\n• Clear browser data if persists\n• Contact support for persistent issues\n\n**Data Security:**\n• All data encrypted and stored securely\n• Personal Supabase database\n• Row-level security enabled\n\nNeed help with your account?'
    }
    
    // Browser support
    if (message.includes('browser') || message.includes('chrome') || message.includes('edge') || message.includes('support')) {
      return '**Browser Support:**\n\n**Supported Browsers:**\n• Chrome 88+ (recommended)\n• Edge 88+\n• Any Chromium-based browser\n• Manifest V3 support required\n\n**PWA Support:**\n• Desktop: All modern browsers\n• Mobile: iOS Safari, Android Chrome\n\n**Extension:**\n• Chrome Web Store only\n• Developer mode for testing\n\n**Troubleshooting:**\n• Update browser to latest version\n• Enable extensions in browser settings\n• Check for conflicting extensions\n\nUsing an unsupported browser?'
    }
    
    // Export questions
    if (message.includes('export') || message.includes('download') || message.includes('pdf') || message.includes('json')) {
      return '**Export Features (Pro Only):**\n\n**Export Formats:**\n• **Text:** Plain text file download\n• **PDF:** Formatted PDF with styling\n• **JSON:** Structured data export\n\n**How to Export:**\n1. Open capture in dashboard\n2. Click export buttons at bottom\n3. Choose desired format\n4. File downloads automatically\n\n**Bulk Export:**\n• Export multiple captures at once\n• Available for Pro users\n• Maintains formatting and metadata\n\n**Use Cases:**\n• Backup your data\n• Share with others\n• Import into other tools\n• Archive important captures\n\nNeed help exporting your data?'
    }
    
    // Sharing questions
    if (message.includes('share') || message.includes('public') || message.includes('link')) {
      return '**Sharing Captures:**\n\n**Public Links:**\n• Make captures publicly accessible\n• Generate shareable URLs\n• No login required for viewers\n\n**How to Share:**\n1. Open capture in dashboard\n2. Click "Share" button\n3. Toggle public/private status\n4. Copy generated link\n5. Share link with others\n\n**Privacy Control:**\n• Toggle public/private anytime\n• Private by default\n• Only you control access\n\n**Use Cases:**\n• Share research with colleagues\n• Collaborate on projects\n• Publish findings publicly\n\nWant to share a capture?'
    }
    
    // Limits questions
    if (message.includes('limit') || message.includes('restriction') || message.includes('daily') || message.includes('monthly')) {
      return '**Usage Limits:**\n\n**Free Plan Limits:**\n• Text Captures: 2 per day (ChatGPT only)\n• Mobile OCR: 2 total extractions (lifetime limit)\n• Desktop OCR: Blocked (shows upgrade prompt)\n• Resets: Text captures reset daily, OCR never resets\n\n**Pro Plan Limits:**\n• Text Captures: Unlimited (any website)\n• OCR Extractions: 300 per month (mobile + desktop)\n• Resets: Monthly on billing date\n\n**When Limits Reached:**\n• Free mobile OCR: Permanent limit, upgrade for more\n• Free desktop OCR: Shows upgrade prompt immediately\n• Pro users: Wait for monthly reset or contact support\n• Warning notifications before limits\n\n**Upgrade Benefits:**\n• Remove daily text capture restrictions\n• Access any website\n• Desktop OCR access + 300 monthly extractions\n\nHit your limits? Ready to upgrade?'
    }
    
    // Security questions
    if (message.includes('security') || message.includes('privacy') || message.includes('data') || message.includes('safe')) {
      return '**Security & Privacy:**\n\n**Data Protection:**\n• All data encrypted in transit and at rest\n• Personal Supabase database per user\n• Row-level security (RLS) enabled\n• No data sharing with third parties\n\n**Authentication:**\n• Secure JWT-based authentication\n• Session management\n• Password encryption\n\n**Privacy:**\n• Captures private by default\n• You control public sharing\n• No tracking or analytics on content\n• GDPR compliant\n\n**Data Ownership:**\n• You own all your captures\n• Export anytime\n• Delete account and data anytime\n\n**Contact:** support@textvault.com for security questions\n\nConcerns about your data security?'
    }
    
    // Default response
    return 'I can help you with:\n\n• **Installation** - Chrome extension, PWA setup\n• **Features** - Text capture, OCR, organization\n• **Pricing** - Free vs Pro plans, trials, billing\n• **Troubleshooting** - Common issues & solutions\n• **Account** - Login, signup, session issues\n• **Organization** - Folders, tags, search\n• **Export** - PDF, Text, JSON downloads\n• **Sharing** - Public links, privacy controls\n• **Limits** - Usage restrictions and upgrades\n• **Security** - Data protection and privacy\n\nWhat would you like to know about Text Vault?'
  }

  const handleSendMessage = async () => {
    if (!inputText.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      isUser: true,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputText('')
    setIsTyping(true)

    // Simulate AI thinking time
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: getAIResponse(inputText),
        isUser: false,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, aiResponse])
      setIsTyping(false)
    }, 1000)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Link 
                to="/" 
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back</span>
              </Link>
              <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">Text Vault Support</h1>
            </div>
            <Link 
              to="/" 
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Chat Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-[600px] flex flex-col">
          
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">AI Support Assistant</h3>
                <p className="text-sm text-green-600">● Online</p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-3 max-w-[80%] ${message.isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.isUser 
                      ? 'bg-indigo-600' 
                      : 'bg-gradient-to-r from-green-500 to-emerald-600'
                  }`}>
                    {message.isUser ? (
                      <User className="w-4 h-4 text-white" />
                    ) : (
                      <Bot className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <div className={`rounded-lg px-4 py-2 ${
                    message.isUser
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}>
                    <p className="whitespace-pre-line">{message.text}</p>
                    <p className={`text-xs mt-1 ${
                      message.isUser ? 'text-indigo-200' : 'text-gray-500'
                    }`}>
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex gap-3 max-w-[80%]">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-gray-100 rounded-lg px-4 py-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex gap-2">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about Text Vault..."
                className="flex-1 resize-none border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 max-h-20"
                rows={1}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputText.trim() || isTyping}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </div>

        {/* Quick Help */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Quick Start</h4>
            <p className="text-sm text-gray-600">Learn how to install and set up Text Vault</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Features Guide</h4>
            <p className="text-sm text-gray-600">Discover all Text Vault features and capabilities</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Troubleshooting</h4>
            <p className="text-sm text-gray-600">Get help with common issues and problems</p>
          </div>
        </div>
      </div>
    </div>
  )
}