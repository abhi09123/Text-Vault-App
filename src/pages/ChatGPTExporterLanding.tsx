import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Download, FileText, ArrowRight, Star, Check, Zap, Shield } from 'lucide-react'
import { AppHeader } from '../components/AppHeader'

export function ChatGPTExporterLanding() {
  useEffect(() => {
    document.title = 'ChatGPT Exporter - Save & Export ChatGPT Conversations as PDF | Text Vault';
    
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Best ChatGPT exporter Chrome extension. Export ChatGPT conversations as PDF, Word, text instantly. Free ChatGPT export tool with smart organization.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Best ChatGPT exporter Chrome extension. Export ChatGPT conversations as PDF, Word, text instantly. Free ChatGPT export tool with smart organization.';
      document.head.appendChild(meta);
    }
    
    // Add keywords meta tag
    const metaKeywords = document.querySelector('meta[name="keywords"]');
    if (metaKeywords) {
      metaKeywords.setAttribute('content', 'chatgpt exporter, export chatgpt conversations, chatgpt pdf export, save chatgpt chat, chatgpt chrome extension, export ai conversations');
    } else {
      const keywordsMeta = document.createElement('meta');
      keywordsMeta.name = 'keywords';
      keywordsMeta.content = 'chatgpt exporter, export chatgpt conversations, chatgpt pdf export, save chatgpt chat, chatgpt chrome extension, export ai conversations';
      document.head.appendChild(keywordsMeta);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <AppHeader />
      
      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Content */}
            <div className="text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium mb-6">
                <Star className="w-4 h-4" />
                #1 ChatGPT Exporter Extension
              </div>
              
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Export ChatGPT Conversations
                <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent"> Instantly as PDF</span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Never lose your valuable ChatGPT conversations again. One-click Chrome extension exports your AI chats as clean PDFs, Word docs, or organized text files.
              </p>

              {/* Key Benefits */}
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600" />
                  <span className="text-gray-700">Export any ChatGPT conversation as PDF in 1 click</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600" />
                  <span className="text-gray-700">Works on ChatGPT, Claude, Bard, and all AI websites</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600" />
                  <span className="text-gray-700">Smart organization with folders and tags</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600" />
                  <span className="text-gray-700">Free forever - 2 PDF exports daily</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="https://chromewebstore.google.com/detail/text-vault-app/gcfdnpglndeaehbifimnhjmjpemdholj"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-xl hover:from-green-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold text-lg"
                >
                  <Download className="w-5 h-5" />
                  Get ChatGPT Exporter Free
                </a>
                
                <Link
                  to="/blog/export-chatgpt-conversations"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl hover:border-gray-400 hover:bg-gray-50 transition-all duration-200 font-semibold text-lg"
                >
                  Learn How to Export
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
                      <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z"/>
                        </svg>
                      </div>
                      <p className="text-gray-700 font-semibold text-lg mb-2">Watch ChatGPT Export Demo</p>
                      <p className="text-sm text-gray-500">See how easy it is to export your conversations</p>
                    </div>
                  </video>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Export ChatGPT
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              The most powerful ChatGPT exporter with advanced features for professionals, students, and researchers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-r from-green-100 to-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Download className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">One-Click PDF Export</h3>
              <p className="text-gray-600">Export any ChatGPT conversation as a clean, formatted PDF with one click. Perfect for sharing and archiving.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Universal Compatibility</h3>
              <p className="text-gray-600">Works on ChatGPT, Claude, Bard, Perplexity, and any AI website. One extension for all your AI conversations.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Smart Organization</h3>
              <p className="text-gray-600">Automatically organize exports with folders, tags, and search. Never lose track of important conversations.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-br from-green-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Export ChatGPT in 3 Simple Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Install Extension</h3>
              <p className="text-gray-600">Add our free Chrome extension from the Chrome Web Store in seconds</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Open ChatGPT</h3>
              <p className="text-gray-600">Go to any ChatGPT conversation you want to export, Select and highlight the text</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Click Export</h3>
              <p className="text-gray-600">Click the floating export button and download your PDF instantly</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Start Exporting Your ChatGPT Conversations Today
          </h2>
          <p className="text-xl text-green-100 mb-8">
            Join thousands of users who never lose their valuable AI conversations
          </p>
          <a
            href="https://chromewebstore.google.com/detail/text-vault-app/gcfdnpglndeaehbifimnhjmjpemdholj"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-green-600 rounded-xl hover:bg-gray-50 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold text-lg"
          >
            <Download className="w-5 h-5" />
            Get Free ChatGPT Exporter
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between mb-8">
            <div className="flex items-center gap-3 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-r from-green-600 to-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">Text Vault - ChatGPT Exporter</span>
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