import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Download, FileText, ArrowRight, Star, Check, Users, Clock, Shield, Gift } from 'lucide-react'
import { AppHeader } from '../components/AppHeader'

export function ExportChatGPTFree() {
  useEffect(() => {
    document.title = 'Export ChatGPT Conversations for Free - Easy PDF Download Tool | Text Vault';
    
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Export ChatGPT conversations for free easily. Download your AI chats as PDF, Word, text files. Free Chrome extension with no limits on basic exports.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Export ChatGPT conversations for free easily. Download your AI chats as PDF, Word, text files. Free Chrome extension with no limits on basic exports.';
      document.head.appendChild(meta);
    }
    
    // Add keywords meta tag
    const metaKeywords = document.querySelector('meta[name="keywords"]');
    if (metaKeywords) {
      metaKeywords.setAttribute('content', 'export chatgpt conversations for free, free chatgpt export, download chatgpt conversations, export chatgpt easily, free ai chat export');
    } else {
      const keywordsMeta = document.createElement('meta');
      keywordsMeta.name = 'keywords';
      keywordsMeta.content = 'export chatgpt conversations for free, free chatgpt export, download chatgpt conversations, export chatgpt easily, free ai chat export';
      document.head.appendChild(keywordsMeta);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <AppHeader />
      
      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Content */}
            <div className="text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-6">
                <Gift className="w-4 h-4" />
                100% Free Forever
              </div>
              
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Export ChatGPT Conversations
                <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent"> for Free Easily</span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Download your valuable ChatGPT conversations as PDF, Word, or text files completely free. No registration required, no hidden costs, no export limits on basic features.
              </p>

              {/* Key Benefits */}
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700">Export ChatGPT conversations for free - no payment needed</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700">Download as PDF, Word, or plain text format easily</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700">Works instantly - no account setup or registration</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700">Compatible with all AI platforms - ChatGPT, Claude, Gemini</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="https://chromewebstore.google.com/detail/text-vault-app/gcfdnpglndeaehbifimnhjmjpemdholj"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold text-lg"
                >
                  <Download className="w-5 h-5" />
                  Start Free Export Now
                </a>
                
                <Link
                  to="/blog/export-chatgpt-conversations"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl hover:border-gray-400 hover:bg-gray-50 transition-all duration-200 font-semibold text-lg"
                >
                  View Export Tutorial
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>

            {/* Right Column - Demo Video */}
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-6">
                <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl h-80 lg:h-96 flex items-center justify-center relative overflow-hidden">
                  <video
                    className="w-full h-full object-cover rounded-xl"
                    controls
                    preload="metadata"
                    poster="/ChatGPT chat organizer exporter.jpg"
                  >
                    <source src="/demo-video.mp4" type="video/mp4" />
                    <div className="text-center">
                      <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z"/>
                        </svg>
                      </div>
                      <p className="text-gray-700 font-semibold text-lg mb-2">Free ChatGPT Export Demo</p>
                      <p className="text-sm text-gray-500">Watch how easy it is to export for free</p>
                    </div>
                  </video>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Free Export */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Export ChatGPT Conversations for Free?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Don't lose your valuable AI conversations. Our free export tool helps students, researchers, and professionals save their ChatGPT chats without any cost.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Gift className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Completely Free</h3>
              <p className="text-gray-600">Export your ChatGPT conversations without paying anything. No hidden fees or premium requirements.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-r from-cyan-100 to-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-cyan-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Instant Download</h3>
              <p className="text-gray-600">Get your exported ChatGPT conversations immediately. No waiting, no processing delays.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-r from-teal-100 to-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Registration</h3>
              <p className="text-gray-600">Start exporting immediately without creating accounts or providing personal information.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-r from-green-100 to-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Privacy Protected</h3>
              <p className="text-gray-600">Your ChatGPT conversations stay private. We don't store or access your exported content.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How to Export for Free */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-cyan-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              How to Export ChatGPT Conversations for Free
            </h2>
            <p className="text-xl text-gray-600">
              Follow these simple steps to download your AI conversations at no cost
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Install Free Extension</h3>
              <p className="text-gray-600">Add our free Chrome extension - no payment or subscription required</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Open Your ChatGPT Chat</h3>
              <p className="text-gray-600">Navigate to any ChatGPT conversation you want to export for free</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Select Content</h3>
              <p className="text-gray-600">Highlight the text you want to export or select the entire conversation</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                4
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Download Free</h3>
              <p className="text-gray-600">Click export and download your ChatGPT conversation as PDF or text file</p>
            </div>
          </div>
        </div>
      </section>

      {/* Free Export Formats */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Free Export Formats Available
            </h2>
            <p className="text-xl text-gray-600">
              Choose the format that works best for your needs - all completely free
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-red-50 to-orange-50 p-8 rounded-2xl border border-red-100">
              <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">PDF Export</h3>
              <p className="text-gray-600 mb-4">Export ChatGPT conversations as clean, formatted PDF files perfect for sharing and archiving.</p>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>✓ Professional formatting</li>
                <li>✓ Preserves conversation structure</li>
                <li>✓ Easy to share and print</li>
                <li>✓ Compatible with all devices</li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8 rounded-2xl border border-blue-100">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Word Document</h3>
              <p className="text-gray-600 mb-4">Download as editable Word documents for further editing and customization of your ChatGPT chats.</p>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>✓ Fully editable format</li>
                <li>✓ Add comments and notes</li>
                <li>✓ Professional document style</li>
                <li>✓ Microsoft Office compatible</li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-2xl border border-green-100">
              <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Plain Text</h3>
              <p className="text-gray-600 mb-4">Simple text format for easy copying, pasting, and integration with other tools and applications.</p>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>✓ Lightweight file size</li>
                <li>✓ Universal compatibility</li>
                <li>✓ Easy to copy and paste</li>
                <li>✓ Perfect for note-taking apps</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-cyan-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Start Exporting ChatGPT Conversations for Free Today
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of users who export their AI conversations without paying anything
          </p>
          <a
            href="https://chromewebstore.google.com/detail/text-vault-app/gcfdnpglndeaehbifimnhjmjpemdholj"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-600 rounded-xl hover:bg-gray-50 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold text-lg"
          >
            <Download className="w-5 h-5" />
            Get Free Export Tool Now
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between mb-8">
            <div className="flex items-center gap-3 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">Text Vault - Free ChatGPT Export</span>
            </div>
            
            <div className="flex items-center gap-6">
              <Link to="/" className="text-gray-300 hover:text-white transition-colors">
                Home
              </Link>
              <Link to="/blog/export-chatgpt-conversations" className="text-gray-300 hover:text-white transition-colors">
                Export Guide
              </Link>
              <Link to="/support" className="text-gray-300 hover:text-white transition-colors">
                Support
              </Link>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Text Vault. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}