import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  HelpCircle, 
  BookOpen, 
  Smartphone, 
  Monitor, 
  Mic, 
  Camera, 
  Search, 
  FolderOpen, 
  Share2, 
  Settings, 
  CreditCard, 
  Download,
  ChevronDown,
  ChevronRight,
  Zap
} from 'lucide-react'
import { AppHeader } from '../components/AppHeader'
import { User } from '@supabase/supabase-js'

interface HelpPageProps {
  user: User | null
}

interface FAQItem {
  question: string
  answer: string
  category: string
}

export function HelpPage({ user }: HelpPageProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>('getting-started')
  const [searchQuery, setSearchQuery] = useState('')

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section)
  }

  const faqs: FAQItem[] = [
    {
      category: 'Getting Started',
      question: 'How do I start capturing text?',
      answer: 'First install the Chrome extension from Chrome Web Store. Then create an account and login to both the extension and dashboard. Select any text on a website, click the floating widget that appears, and save the capture. All captures are saved in your personal dashboard.'
    },
    {
      category: 'Getting Started',
      question: 'Do I need a Chrome extension to capture text?',
      answer: 'Yes! The Chrome extension is required for capturing text from websites. Install it from the Chrome Web Store, login with your account, and you can start capturing text from any website using the floating widget that appears when you select text.'
    },
    {
      category: 'Getting Started',
      question: 'What is PWA and how do I install it?',
      answer: 'PWA (Progressive Web App) gives you a native mobile app experience. On mobile, tap the "Add to Home Screen" prompt or use your browser\'s install option. On desktop, look for the install icon in your address bar.'
    },
    {
      category: 'Features',
      question: 'What are Smart Notebooks?',
      answer: 'Smart Notebooks automatically organize your captures by topic. When you save a capture, our AI suggests the best notebook or creates a new one. Pro users get unlimited notebooks with auto-organization.'
    },
    {
      category: 'Features',
      question: 'How does voice recording work?',
      answer: 'Voice recording with speech-to-text is available for Pro users on desktop only. Click the microphone icon and speak - your words will be converted to text automatically. This feature is not available on mobile devices.'
    },
    {
      category: 'Features',
      question: 'What is OCR and how many extractions do I get?',
      answer: 'OCR (Optical Character Recognition) extracts text from images. Free users get 2 total OCR extractions using mobile camera only. Pro users get 300 monthly extractions from both mobile camera and desktop upload/paste.'
    },
    {
      category: 'Mobile',
      question: 'How do I use Web Share Target on mobile?',
      answer: 'Select text in any app, tap "Share", choose "Text Vault" from the share menu. The text will be automatically saved to your account without opening the app interface.'
    },
    {
      category: 'Mobile',
      question: 'Why can\'t I use voice recording on mobile?',
      answer: 'Mobile browsers have limitations with continuous speech recognition that cause reliability issues. Voice recording is currently available only on desktop browsers for the best user experience.'
    },
    {
      category: 'Search & Organization',
      question: 'How do I search my captures?',
      answer: 'Use the search bar in your dashboard. Pro users get advanced search with filters by date, notebook, tags, and content type. You can also search within specific notebooks.'
    },
    {
      category: 'Search & Organization',
      question: 'How do tags work?',
      answer: 'Tags help organize your captures. Add tags manually when saving, or let our AI auto-suggest relevant tags. Pro users get smart auto-tagging based on content analysis.'
    },
    {
      category: 'Sharing',
      question: 'Can I share my captures with others?',
      answer: 'Yes! Pro users can create public share links for individual captures. Click the share button on any capture to generate a public link that others can view without an account.'
    },
    {
      category: 'Plans & Billing',
      question: 'What\'s the difference between Free and Pro?',
      answer: 'Free: 2 daily captures (ChatGPT only), 2 total OCR extractions, basic features. Pro: Unlimited captures (any website), voice notes (desktop), smart notebooks, advanced search, 300 monthly OCR extractions, sharing, and more.'
    },
    {
      category: 'Plans & Billing',
      question: 'Can I try Pro features before paying?',
      answer: 'Yes! New users get a 7-day free trial of all Pro features. No credit card required to start the trial.'
    },
    {
      category: 'Technical',
      question: 'Which browsers are supported?',
      answer: 'Text Vault works on all modern browsers including Chrome, Firefox, Safari, and Edge. For the best experience, we recommend Chrome or Edge on desktop, and any modern mobile browser.'
    },
    {
      category: 'Technical',
      question: 'Is my data secure?',
      answer: 'Yes! All data is encrypted and stored securely in Supabase with row-level security. Only you can access your captures. We never share your data with third parties.'
    },
    {
      category: 'Technical',
      question: 'Can I export my data?',
      answer: 'Pro users can export their captures in multiple formats including PDF, Text, and JSON. Use the export feature in your dashboard settings.'
    }
  ]

  const filteredFAQs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const categories = [
    'Getting Started',
    'Features', 
    'Mobile',
    'Search & Organization',
    'Sharing',
    'Plans & Billing',
    'Technical'
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <AppHeader user={user} logoIcon={Zap} />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <HelpCircle className="w-8 h-8 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-900">Help Center</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Everything you need to know about using Text Vault App
          </p>
        </div>

        {/* Quick Start Guide */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            Quick Start Guide
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-indigo-600 font-bold">1</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Install Extension</h3>
              <p className="text-sm text-gray-600">Install the Chrome extension from Chrome Web Store</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-indigo-600 font-bold">2</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Create Account</h3>
              <p className="text-sm text-gray-600">Sign up and login to both extension and dashboard</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-indigo-600 font-bold">3</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Select & Capture</h3>
              <p className="text-sm text-gray-600">Select text on any website, click the floating widget, save to your dashboard</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-indigo-600 font-bold">4</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Auto-Organize</h3>
              <p className="text-sm text-gray-600">Smart Notebooks automatically organize your captures</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-indigo-600 font-bold">5</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Search & Access</h3>
              <p className="text-sm text-gray-600">Find any capture instantly in your dashboard</p>
            </div>
          </div>
        </div>

        {/* Feature Overview */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Feature Overview</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Monitor className="w-5 h-5 text-indigo-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900">Desktop Features</h3>
                  <p className="text-sm text-gray-600">Chrome extension for text capture, voice recording, OCR upload, advanced search</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Smartphone className="w-5 h-5 text-indigo-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900">Mobile Features</h3>
                  <p className="text-sm text-gray-600">PWA app, camera OCR, web share target, touch-friendly interface</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Mic className="w-5 h-5 text-indigo-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900">Voice Notes (Pro, Desktop Only)</h3>
                  <p className="text-sm text-gray-600">Speech-to-text recording for hands-free capture</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Camera className="w-5 h-5 text-indigo-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900">OCR Text Extraction</h3>
                  <p className="text-sm text-gray-600">Extract text from images - mobile camera or desktop upload</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <FolderOpen className="w-5 h-5 text-indigo-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900">Smart Notebooks</h3>
                  <p className="text-sm text-gray-600">AI-powered auto-organization by topic and content</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Search className="w-5 h-5 text-indigo-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900">Advanced Search</h3>
                  <p className="text-sm text-gray-600">Filter by date, tags, notebooks, and content type</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Share2 className="w-5 h-5 text-indigo-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900">Public Sharing (Pro)</h3>
                  <p className="text-sm text-gray-600">Create public links to share captures with others</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Download className="w-5 h-5 text-indigo-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900">PDF Downloads</h3>
                  <p className="text-sm text-gray-600">Download ChatGPT chats or content from any website as clean, formatted PDFs</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Download className="w-5 h-5 text-indigo-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900">Export (Pro)</h3>
                  <p className="text-sm text-gray-600">Export captures as PDF, Text, or JSON files</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Search */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
          
          <div className="mb-6">
            <input
              type="text"
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div className="space-y-4">
            {categories.map(category => {
              const categoryFAQs = filteredFAQs.filter(faq => faq.category === category)
              if (categoryFAQs.length === 0) return null
              
              return (
                <div key={category} className="border border-gray-200 rounded-lg">
                  <button
                    onClick={() => toggleSection(category)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50"
                  >
                    <h3 className="font-semibold text-gray-900">{category}</h3>
                    {expandedSection === category ? (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-500" />
                    )}
                  </button>
                  
                  {expandedSection === category && (
                    <div className="px-6 pb-4 space-y-4">
                      {categoryFAQs.map((faq, index) => (
                        <div key={index} className="border-l-4 border-indigo-200 pl-4">
                          <h4 className="font-medium text-gray-900 mb-2">{faq.question}</h4>
                          <p className="text-gray-600 text-sm">{faq.answer}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Contact Support */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-lg text-white p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Still Need Help?</h2>
          <p className="text-indigo-100 mb-6">
            Can't find what you're looking for? Our support team is here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/contact"
              className="px-6 py-3 bg-white text-indigo-600 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
            >
              Contact Support
            </Link>
            <Link
              to="/support"
              className="px-6 py-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-400 transition-colors font-semibold"
            >
              Support Center
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}