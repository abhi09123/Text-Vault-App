import React from 'react'
import { useState, useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { FileText, Zap, Shield, Globe, ArrowRight, Check, Star, Gift, Share2, Upload, Folder, Search, ExternalLink, Download, Smartphone } from 'lucide-react'
import { AppHeader } from '../components/AppHeader'
import { User } from '@supabase/supabase-js'

// Currency symbols mapping
const currencySymbols: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  CAD: 'C$',
  AUD: 'A$',
  CHF: 'CHF',
  CNY: '¥',
  INR: '₹',
  KRW: '₩',
  BRL: 'R$',
  MXN: '$',
  RUB: '₽',
  ZAR: 'R',
  SGD: 'S$',
  HKD: 'HK$',
  NOK: 'kr',
  SEK: 'kr',
  DKK: 'kr',
  PLN: 'zł',
  CZK: 'Kč',
  HUF: 'Ft',
  RON: 'lei',
  BGN: 'лв',
  HRK: 'kn',
  TRY: '₺',
  ILS: '₪',
  AED: 'د.إ',
  SAR: 'ر.س',
  QAR: 'ر.ق',
  KWD: 'د.ك',
  BHD: '.د.ب',
  OMR: 'ر.ع.',
  JOD: 'د.ا',
  LBP: 'ل.ل',
  EGP: 'ج.م',
  MAD: 'د.م.',
  TND: 'د.ت',
  DZD: 'د.ج',
  LYD: 'ل.د',
  SDG: 'ج.س.',
  ETB: 'Br',
  KES: 'KSh',
  UGX: 'USh',
  TZS: 'TSh',
  RWF: 'RF',
  GHS: '₵',
  NGN: '₦',
  XOF: 'CFA',
  XAF: 'FCFA',
  MGA: 'Ar',
  MUR: '₨',
  SCR: '₨',
  MWK: 'MK',
  ZMW: 'ZK',
  BWP: 'P',
  SZL: 'L',
  LSL: 'L',
  NAD: 'N$',
  AOA: 'Kz',
  MZN: 'MT',
  STD: 'Db',
  CVE: '$',
  GMD: 'D',
  GNF: 'FG',
  LRD: 'L$',
  SLL: 'Le',
  CDF: 'FC',
  BIF: 'FBu',
  KMF: 'CF',
  DJF: 'Fdj',
  ERN: 'Nfk',
  SOS: 'S',
  SSP: '£'
}

interface LandingPageProps {
  user: User | null
}

export function LandingPage({ user }: LandingPageProps) {
  // Redirect authenticated users to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />
  }
  
  const [localCurrencySymbol, setLocalCurrencySymbol] = useState('$')
  const [localCurrencyCode, setLocalCurrencyCode] = useState('USD')
  const [convertedMonthlyPrice, setConvertedMonthlyPrice] = useState(3)
  const [convertedYearlyPrice, setConvertedYearlyPrice] = useState(15)
  const [isLoadingCurrency, setIsLoadingCurrency] = useState(true)
  const [currencyError, setCurrencyError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAndConvertCurrency = async () => {
      setIsLoadingCurrency(true)
      setCurrencyError(null)

      try {
        // Step 1: Get user's country and currency from IP geolocation (try multiple services)
        let detectedCurrency = 'USD'
        
        try {
          // Try ip-api.com first (HTTPS)
          const geoResponse = await fetch('https://ip-api.com/json?fields=currency')
          if (geoResponse.ok) {
            const geoData = await geoResponse.json()
            detectedCurrency = geoData.currency || 'USD'
          } else {
            throw new Error('ip-api failed')
          }
        } catch (error) {
          console.log('ip-api failed, trying backup service...')
          try {
            // Backup: Try ipapi.co
            const backupResponse = await fetch('https://ipapi.co/currency/')
            if (backupResponse.ok) {
              const currencyText = await backupResponse.text()
              detectedCurrency = currencyText.trim() || 'USD'
            }
          } catch (backupError) {
            console.log('Backup geolocation service also failed')
          }
        }
        
        console.log('Detected currency:', detectedCurrency)
        
        // If already USD, no conversion needed
        if (detectedCurrency === 'USD') {
          setIsLoadingCurrency(false)
          return
        }

        // Step 2: Get exchange rates
        const exchangeResponse = await fetch('https://open.er-api.com/v6/latest/USD')
        if (!exchangeResponse.ok) {
          throw new Error('Failed to fetch exchange rates')
        }
        const exchangeData = await exchangeResponse.json()
        
        const exchangeRate = exchangeData.rates[detectedCurrency]
        if (!exchangeRate) {
          throw new Error(`Exchange rate not found for ${detectedCurrency}`)
        }

        // Step 3: Convert prices
        const newMonthlyPrice = Math.round(3 * exchangeRate)
        const newYearlyPrice = Math.round(15 * exchangeRate)

        // Step 4: Update state
        setLocalCurrencyCode(detectedCurrency)
        setLocalCurrencySymbol(currencySymbols[detectedCurrency] || detectedCurrency)
        setConvertedMonthlyPrice(newMonthlyPrice)
        setConvertedYearlyPrice(newYearlyPrice)

      } catch (error) {
        console.error('Currency conversion error:', error)
        setCurrencyError('Unable to load local pricing. Showing USD prices.')
        // Keep default USD values
      } finally {
        setIsLoadingCurrency(false)
      }
    }

    fetchAndConvertCurrency()
  }, [])

  // Calculate savings percentage
  const savingsPercentage = convertedMonthlyPrice > 0 
    ? Math.round(((convertedMonthlyPrice * 12 - convertedYearlyPrice) / (convertedMonthlyPrice * 12)) * 100)
    : 58

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <AppHeader />

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Content */}
            <div className="text-left">
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium mb-6">
                  <Star className="w-4 h-4" />
                  Lose ChatGPT responses? Save them instantly.
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                  Stop Copying & Pasting.
                  <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"> One Click Saves It All.</span>
                </h1>
                <p className="text-lg sm:text-xl text-gray-600 mb-8 leading-relaxed">
                  Research overload? Organize highlights from any page. Create your own personal dashboard with saved content from any website.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Link
                  to="/auth"
                  className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold text-base sm:text-lg"
                >
                  {user ? 'Go to Dashboard' : 'Start Capturing Now'}
                  <ArrowRight className="w-5 h-5" />
                </Link>
                {!user && (
                  <Link
                    to="/auth"
                    className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold text-base sm:text-lg"
                  >
                    <Gift className="w-5 h-5" />
                    Start 7-Day Free Trial
                  </Link>
                )}
              </div>
              
              <a
                href="YOUR_CHROME_WEB_STORE_EXTENSION_LINK_HERE"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-white text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 shadow-md hover:shadow-lg font-semibold text-base sm:text-lg border border-gray-200"
              >
                Get the Extension
              </a>
            </div>

            {/* Right Column - Video Space */}
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-4 sm:p-8">
                <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl h-64 sm:h-80 lg:h-96 flex items-center justify-center relative overflow-hidden">
                  {/* Video placeholder - replace with actual video */}
                  <div className="text-center">
                    <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z"/>
                      </svg>
                    </div>
                    <p className="text-gray-700 font-semibold text-lg mb-2">Watch Text Vault in Action</p>
                    <p className="text-sm text-gray-500">See how easy it is to capture and organize content</p>
                  </div>
                  
                  {/* Optional: Add actual video element */}
                  {/*
                  <video
                    className="w-full h-full object-cover rounded-lg"
                    poster="/path-to-video-thumbnail.jpg"
                    controls
                  >
                    <source src="/path-to-your-demo-video.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                  */}
                </div>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-full opacity-20 blur-xl"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full opacity-20 blur-xl"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Organize Your Digital Life
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              Stop losing valuable information. Text Vault helps you keep everything in one place.
            </p>
            
            {/* Comprehensive Features Grid */}
            <div className="max-w-6xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                    <Globe className="w-6 h-6 text-blue-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">Universal Text Capture</h4>
                  <p className="text-sm text-gray-600 mb-3">Works on any website including ChatGPT, Twitter, GitHub, research papers, and documentation.</p>
                  <p className="text-xs text-blue-600 font-medium">✓ Solves: Losing valuable ChatGPT responses and web content</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                    <Share2 className="w-6 h-6 text-green-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">Mobile Share Target</h4>
                  <p className="text-sm text-gray-600 mb-3">Select any text on mobile → Share → Text Vault. Instantly save to your dashboard.</p>
                  <p className="text-xs text-green-600 font-medium">✓ Solves: Tedious copy-paste workflow on mobile devices</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                    <Upload className="w-6 h-6 text-purple-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">OCR Text Extraction</h4>
                  <p className="text-sm text-gray-600 mb-3">Upload images from gallery (mobile) or drag & drop (desktop) to extract text from screenshots and documents.</p>
                  <p className="text-xs text-purple-600 font-medium">✓ Solves: Manual retyping of text from images and PDFs</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                    <Folder className="w-6 h-6 text-orange-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">Smart Organization</h4>
                  <p className="text-sm text-gray-600 mb-3">2-level folders, custom tags, and powerful search to organize thousands of captures effortlessly.</p>
                  <p className="text-xs text-orange-600 font-medium">✓ Solves: Information chaos and inability to find saved content</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                    <Search className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">Advanced Search & Filters</h4>
                  <p className="text-sm text-gray-600 mb-3">Full-text search, tag filtering, date ranges, and folder-specific searches to find anything instantly.</p>
                  <p className="text-xs text-indigo-600 font-medium">✓ Solves: Spending hours searching through scattered notes</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                    <ExternalLink className="w-6 h-6 text-red-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">Public Sharing</h4>
                  <p className="text-sm text-gray-600 mb-3">Generate secure public links to share your captures with colleagues, students, or team members.</p>
                  <p className="text-xs text-red-600 font-medium">✓ Solves: Difficulty sharing research findings and insights</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mb-4">
                    <Download className="w-6 h-6 text-teal-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">Export & Backup</h4>
                  <p className="text-sm text-gray-600 mb-3">Export your captures as PDF, plain text, or JSON. Never lose your valuable research and notes.</p>
                  <p className="text-xs text-teal-600 font-medium">✓ Solves: Vendor lock-in and data portability concerns</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
                    <Smartphone className="w-6 h-6 text-yellow-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">PWA Mobile App</h4>
                  <p className="text-sm text-gray-600 mb-3">Install as a native app on your phone. Works offline, fast loading, and appears in your app drawer.</p>
                  <p className="text-xs text-yellow-600 font-medium">✓ Solves: Need for separate mobile app development</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                    <Shield className="w-6 h-6 text-gray-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">Secure & Private</h4>
                  <p className="text-sm text-gray-600 mb-3">End-to-end encryption, row-level security, and personal cloud database. Your data stays yours.</p>
                  <p className="text-xs text-gray-600 font-medium">✓ Solves: Privacy concerns with note-taking apps</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Personal Dashboard</h3>
              <p className="text-gray-600">Save messages from ChatGPT or highlights from any website with a single click to your personal dashboard.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-r from-green-100 to-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Lightning Fast</h3>
              <p className="text-gray-600">Capture text instantly with our floating widget that doesn't interfere with websites</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Smart Organization</h3>
              <p className="text-gray-600">Organize captures with folders, tags, and powerful search capabilities</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Secure & Private</h3>
              <p className="text-gray-600">Your data is encrypted and stored securely with row-level security</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Get started in just 3 simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Install Extension</h3>
              <p className="text-gray-600">Add our Chrome extension to your browser in seconds</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Create Account</h3>
              <p className="text-gray-600">Sign up for free and start capturing</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Start Capturing</h3>
              <p className="text-gray-600">Click the floating button on any website to capture text</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-gray-600 mb-12">
            Start free, upgrade when you need more
          </p>
          {currencyError && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg max-w-md mx-auto">
              <p className="text-sm text-yellow-800">{currencyError}</p>
            </div>
          )}
          {isLoadingCurrency && (
            <p className="text-sm text-gray-500 mt-2">Loading local pricing...</p>
          )}

          <div className="grid grid-cols-1 gap-6 sm:gap-8 max-w-2xl mx-auto">
            <div className="bg-gray-50 rounded-2xl p-6 sm:p-8 border border-gray-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Free</h3>
              <p className="text-4xl font-bold text-gray-900 mb-4" suppressHydrationWarning>
                {isLoadingCurrency ? 'Loading...' : `${localCurrencySymbol}0`}
                <span className="text-lg text-gray-600">/month</span>
              </p>
              <ul className="space-y-3 mb-8 text-left">
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>2 daily captures (ChatGPT only)</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>2 total OCR extractions (mobile camera only)</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>PWA (mobile app experience)</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>Personal Dashboard</span>
                </li>
              </ul>
              <Link 
                to="/auth"
                className="w-full inline-block px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
              >
                {user ? 'Current Plan' : 'Get Started Free'}
              </Link>
            </div>

            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 sm:p-8 text-white relative">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-yellow-400 text-yellow-900 px-4 py-1 rounded-full text-sm font-semibold">
                  Most Popular
                </span>
              </div>
              <h3 className="text-2xl font-bold mb-2">Pro</h3>
              <p className="text-4xl font-bold mb-4" suppressHydrationWarning>
                {isLoadingCurrency ? 'Loading...' : `${localCurrencySymbol}${convertedMonthlyPrice}`}
                <span className="text-lg opacity-80">/month</span>
              </p>
              <ul className="space-y-3 mb-8 text-left">
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-400" />
                  <span>Unlimited captures (any website)</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-400" />
                  <span>Add notes manually</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-400" />
                  <span>300 monthly OCR extractions (mobile + desktop)</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-400" />
                  <span>Edit captures</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-400" />
                  <span>Share via public links</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-400" />
                  <span>Mobile share target (select text → share to app)</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-400" />
                  <span>PWA (mobile app experience)</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-400" />
                  <span>2-level folders & tags</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-400" />
                  <span>Advanced search & filters</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-400" />
                  <span>Export (PDF, Text, JSON)</span>
                </li>
              </ul>
              {!isLoadingCurrency && (
                <div className="mb-4 p-3 bg-white/10 rounded-lg">
                  <p className="text-sm opacity-90">
                    <span className="font-semibold">Or save {savingsPercentage}% with yearly</span> ({localCurrencySymbol}{convertedYearlyPrice}/year)
                  </p>
                </div>
              )}
              <Link 
                to="/pricing"
                className="w-full inline-block px-6 py-3 bg-white text-indigo-600 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
              >
                {user ? 'Manage Plan' : 'Try Pro Free'}
              </Link>
            </div>
          </div>

          <div className="mt-12">
            <Link 
              to="/pricing"
              className="text-indigo-600 hover:text-indigo-700 font-medium"
            >
              View detailed pricing →
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-indigo-600 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Start Capturing?
          </h2>
          <p className="text-xl text-indigo-100 mb-8">
            Join thousands of users who are already saving time with Text Vault App
          </p>
          <Link 
            to="/auth"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-indigo-600 rounded-xl hover:bg-gray-50 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold text-lg"
          >
            {user ? 'Go to Dashboard' : 'Start 7-Day Free Trial'}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between mb-8">
            <div className="flex items-center gap-3 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">Text Vault App</span>
            </div>
            
            <div className="flex items-center gap-6">
              <Link to="/pricing" className="text-gray-300 hover:text-white transition-colors">
                Pricing
              </Link>
              <Link to="/dashboard" className="text-gray-300 hover:text-white transition-colors">
                Dashboard
              </Link>
              <Link to="/support" className="text-gray-300 hover:text-white transition-colors">
                Support
              </Link>
            </div>
          </div>
          
          {/* Policy Links */}
          <div className="flex flex-wrap justify-center gap-6 mb-8 text-sm">
            <Link to="/privacy-policy" className="text-gray-400 hover:text-gray-300 transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-of-service" className="text-gray-400 hover:text-gray-300 transition-colors">
              Terms of Service
            </Link>
            <Link to="/cookie-policy" className="text-gray-400 hover:text-gray-300 transition-colors">
              Cookie Policy
            </Link>
            <Link to="/data-deletion" className="text-gray-400 hover:text-gray-300 transition-colors">
              Data Deletion
            </Link>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Text Vault. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}