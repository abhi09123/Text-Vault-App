import React from 'react'
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Crown, Zap, ArrowRight, Gift } from 'lucide-react'
import { User } from '@supabase/supabase-js'
import { AppHeader } from '../components/AppHeader'
import { supabase } from '../lib/supabase'
import { Profile } from '../types/database'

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

interface PricingProps {
  user: User | null
}

export function Pricing({ user }: PricingProps) {
  const [selectedBillingCycle, setSelectedBillingCycle] = useState<'monthly' | 'yearly'>('yearly')
  const [localCurrencySymbol, setLocalCurrencySymbol] = useState('$')
  const [localCurrencyCode, setLocalCurrencyCode] = useState('USD')
  const [convertedMonthlyPrice, setConvertedMonthlyPrice] = useState(3)
  const [convertedYearlyPrice, setConvertedYearlyPrice] = useState(15)
  const [isLoadingCurrency, setIsLoadingCurrency] = useState(true)
  const [currencyError, setCurrencyError] = useState<string | null>(null)
  const [userProfile, setUserProfile] = useState<Profile | null>(null)
  const [isProfileLoading, setIsProfileLoading] = useState(true)
  const [isActivatingTrial, setIsActivatingTrial] = useState(false)
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [isIndianUser, setIsIndianUser] = useState(false)
  const [isProcessingRazorpay, setIsProcessingRazorpay] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchAndConvertCurrency = async () => {
      setIsLoadingCurrency(true)
      setCurrencyError(null)

      try {
        // Step 1: Try multiple geo-detection methods (IP first, then timezone)
        let detectedCurrency = 'USD'
        let detectedCountry = 'US'
        let isIndian = false
        
        // Method 1: Check URL parameter for manual override (for testing)
        const urlParams = new URLSearchParams(window.location.search)
        const forceCountry = urlParams.get('country')
        if (forceCountry) {
          detectedCountry = forceCountry.toUpperCase()
          if (detectedCountry === 'IN') {
            isIndian = true
            detectedCurrency = 'INR'
          } else {
            isIndian = false
            detectedCurrency = 'USD'
          }
          console.log('Manual country override:', detectedCountry)
          
          // Skip all other detection methods
          console.log('Final detection - Country:', detectedCountry, 'Currency:', detectedCurrency, 'IsIndian:', isIndian)
          
          if (isIndian) {
            setIsIndianUser(true)
            setLocalCurrencyCode('INR')
            setLocalCurrencySymbol('₹')
            setConvertedMonthlyPrice(1)
            setConvertedYearlyPrice(1500)
            console.log('Set Indian pricing: ₹300/₹1500')
          } else {
            setIsIndianUser(false)
            setLocalCurrencyCode('USD')
            setLocalCurrencySymbol('$')
            setConvertedMonthlyPrice(3)
            setConvertedYearlyPrice(15)
            console.log('Set USD pricing: $3/$15')
          }
          setIsLoadingCurrency(false)
          return
        } else {
          // Method 2: Try IP geolocation API that works with CORS
          try {
            const geoResponse = await fetch('https://api.country.is/')
            if (geoResponse.ok) {
              const geoData = await geoResponse.json()
              detectedCountry = geoData.country || 'US'
              console.log('Detected via country.is:', detectedCountry, geoData)
              
              if (detectedCountry === 'IN') {
                isIndian = true
                detectedCurrency = 'INR'
              } else {
                isIndian = false
                detectedCurrency = 'USD'
              }
            }
          } catch (error) {
            console.log('IP geolocation failed:', error)
          }
        }
        
        // Method 3: Check timezone (only if IP detection failed)
        if (!isIndian) {
          const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
          console.log('User timezone:', timezone)
          
          if (timezone === 'Asia/Kolkata' || timezone === 'Asia/Calcutta') {
            isIndian = true
            detectedCountry = 'IN'
            detectedCurrency = 'INR'
            console.log('Detected India via timezone')
          }
        }
        
        // Method 4: Check browser language as fallback
        if (!isIndian) {
          const language = navigator.language || navigator.languages?.[0] || 'en-US'
          console.log('Browser language:', language)
          
          if (language.includes('hi') || language.includes('IN')) {
            isIndian = true
            detectedCountry = 'IN'
            detectedCurrency = 'INR'
            console.log('Detected India via browser language')
          }
        }
        
        console.log('Final detection - Country:', detectedCountry, 'Currency:', detectedCurrency, 'IsIndian:', isIndian)
        
        // Special handling for India - fixed pricing and payment gateway
        if (isIndian || detectedCountry === 'IN' || detectedCurrency === 'INR') {
          setIsIndianUser(true)
          setLocalCurrencyCode('INR')
          setLocalCurrencySymbol('₹')
          setConvertedMonthlyPrice(1)  // Fixed ₹1 for monthly testing
          setConvertedYearlyPrice(1500)  // Fixed ₹1500 for yearly
          setIsLoadingCurrency(false)
          console.log('Set Indian pricing: ₹300/₹1500')
          return
        }
        
        // For non-Indian users
        setIsIndianUser(false)
        console.log('Set as non-Indian user')
        
        // If already USD, no conversion needed
        if (detectedCurrency === 'USD') {
          setIsLoadingCurrency(false)
          return
        }

        // Step 2: Get exchange rates for other countries
        try {
          const exchangeResponse = await fetch('https://open.er-api.com/v6/latest/USD')
          if (exchangeResponse.ok) {
            const exchangeData = await exchangeResponse.json()
            
            const exchangeRate = exchangeData.rates[detectedCurrency]
            if (exchangeRate) {
              // Step 3: Convert prices for other currencies
              const newMonthlyPrice = Math.round(3 * exchangeRate)
              const newYearlyPrice = Math.round(15 * exchangeRate)

              // Step 4: Update state
              setLocalCurrencyCode(detectedCurrency)
              setLocalCurrencySymbol(currencySymbols[detectedCurrency] || detectedCurrency)
              setConvertedMonthlyPrice(newMonthlyPrice)
              setConvertedYearlyPrice(newYearlyPrice)
            }
          }
        } catch (exchangeError) {
          console.log('Exchange rate fetch failed, using USD')
        }

      } catch (error) {
        console.error('Currency conversion error:', error)
        setCurrencyError('Unable to load local pricing. Showing USD prices.')
        // Keep default USD values
      } finally {
        setIsLoadingCurrency(false)
      }
    }

    fetchAndConvertCurrency()
  }, [user])

  // Load user profile when user changes
  useEffect(() => {
    const loadUserProfile = async () => {
      if (!user) {
        setUserProfile(null)
        setIsProfileLoading(false)
        return
      }

      setIsProfileLoading(true)
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle()

        if (error) throw error
        
        if (data) {
          setUserProfile(data)
        } else {
          // No profile exists yet, set default profile
          setUserProfile({
            id: user.id,
            plan: 'free',
            messages_count: 0,
            billing_cycle: 'monthly',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            trial_used: false
          })
        }
      } catch (error) {
        console.error('Error loading user profile:', error)
        // Set default profile if none exists
        setUserProfile({
          id: user.id,
          plan: 'free',
          messages_count: 0,
          billing_cycle: 'monthly',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          payment_status: null,
          payu_sub_id: null,
          sub_started_at: null,
          sub_expires_at: null,
          is_active: null,
          trial_used: false
        })
      } finally {
        setIsProfileLoading(false)
      }
    }

    loadUserProfile()
  }, [user])

  const handleUpgrade = async (billingCycle: 'monthly' | 'yearly' = selectedBillingCycle) => {
    // Check if user is logged in
    if (!user) {
      navigate('/auth')
      return
    }

    setIsProcessingPayment(true)
    try {
      console.log('Initiating PayPal subscription for:', { billingCycle, userId: user.id })
      
      // Create PayPal subscription
      const { data, error } = await supabase.functions.invoke('create-paypal-subscription', {
        body: {
          billingCycle: billingCycle,
          userId: user.id
        }
      })

      console.log('PayPal subscription response:', { data, error })

      if (error) {
        console.error('Supabase function error:', error)
        throw new Error(error.message || 'Failed to connect to payment service')
      }

      if (data?.success && data?.approvalUrl) {
        console.log('Redirecting to PayPal approval URL:', data.approvalUrl)
        // Redirect to PayPal for payment
        window.location.href = data.approvalUrl
      } else {
        const errorMessage = data?.error || 'Failed to create PayPal subscription'
        console.error('PayPal subscription creation failed:', data)
        throw new Error(errorMessage)
      }
    } catch (error: any) {
      console.error('Payment error details:', {
        message: error?.message || 'Unknown error',
        stack: error?.stack,
        timestamp: new Date().toISOString()
      })
      
      // Provide user-friendly error messages
      let userMessage = 'Failed to process payment. Please try again.'
      const errorMessage = error?.message || ''
      
      if (errorMessage.includes('PayPal configuration error')) {
        userMessage = 'Payment service is temporarily unavailable. Please contact support.'
      } else if (errorMessage.includes('Invalid billing cycle')) {
        userMessage = 'Invalid payment plan selected. Please refresh and try again.'
      } else if (errorMessage.includes('User not found')) {
        userMessage = 'Account verification failed. Please log out and log back in.'
      } else if (errorMessage.includes('Failed to connect')) {
        userMessage = 'Connection error. Please check your internet and try again.'
      } else if (errorMessage && errorMessage !== 'Failed to process payment. Please try again.') {
        // Use the specific error message from PayPal if available
        userMessage = errorMessage
      }
      
      alert(`Payment Error: ${userMessage}`)
    } finally {
      setIsProcessingPayment(false)
    }
  }

  const handleRazorpayUpgrade = async (billingCycle: 'monthly' | 'yearly' = selectedBillingCycle) => {
    // Check if user is logged in
    console.log('🔍 Razorpay Upgrade Debug:', {
      user: user,
      userId: user?.id,
      userEmail: user?.email,
      billingCycle
    })
    
    if (!user) {
      console.error('❌ No user found, redirecting to auth')
      navigate('/auth')
      return
    }

    // TEST MODE: Skip backend and go directly to success page
    const isTestMode = window.location.search.includes('test=true')
    if (isTestMode) {
      console.log('🧪 TEST MODE: Bypassing backend, going to success page')
      window.location.href = `/razorpay/success?userId=${user.id}&email=${encodeURIComponent(user.email || '')}&test=true`
      return
    }

    setIsProcessingRazorpay(true)
    try {
      console.log('Creating Razorpay subscription for:', { billingCycle, userId: user.id, userEmail: user.email })
      
      // Create Razorpay order
      const { data, error } = await supabase.functions.invoke('create-razorpay-subscription', {
        body: {
          billingCycle: billingCycle,
          userId: user.id,
          userEmail: user.email,
          redirectUrl: `${window.location.origin}/razorpay/success?userId=${user.id}&email=${encodeURIComponent(user.email || '')}&billingCycle=${billingCycle}`
        }
      })

      if (error) {
        console.error('Razorpay order creation error:', error)
        throw new Error(error.message || 'Failed to create order')
      }

      console.log('🔍 Backend Response:', { data, error })
      
      if (data?.success && data?.orderId) {
        // Open Razorpay checkout
        const options = {
          key: data.keyId,
          amount: data.amount,
          currency: data.currency,
          name: 'Text Vault Pro',
          description: `Pro Plan - ${billingCycle}`,
          order_id: data.orderId,
          prefill: {
            email: user.email // Use current user's email
          },
          handler: function(response: any) {
            // Redirect to success page
            window.location.href = `${data.redirectUrl}&razorpay_payment_id=${response.razorpay_payment_id}&razorpay_order_id=${response.razorpay_order_id}&razorpay_signature=${response.razorpay_signature}`
          },
          modal: {
            ondismiss: function() {
              setIsProcessingRazorpay(false)
            }
          }
        }
        
        const rzp = new (window as any).Razorpay(options)
        rzp.open()
      } else {
        console.error('❌ Invalid response from backend:', { data, error })
        throw new Error(data?.error || error?.message || 'Failed to create Razorpay order')
      }
    } catch (error: any) {
      console.error('🚨 Razorpay subscription error:', {
        error: error,
        message: error.message,
        stack: error.stack,
        data: data,
        timestamp: new Date().toISOString()
      })
      
      let userMessage = 'Payment setup failed. '
      if (error.message?.includes('User not found')) {
        userMessage += 'Please log out and log back in.'
      } else if (error.message?.includes('credentials')) {
        userMessage += 'Payment service configuration error.'
      } else if (error.message?.includes('plan')) {
        userMessage += 'Invalid plan selected.'
      } else {
        userMessage += `Error: ${error.message || 'Unknown error'}`
      }
      
      alert(`❌ ${userMessage}\n\nCheck browser console for details.`)
    } finally {
      setIsProcessingRazorpay(false)
    }
  }

  const handleStartTrialFromPricingPage = async () => {
    if (!user) {
      navigate('/auth')
      return
    }

    if (!userProfile || userProfile.plan !== 'free' || userProfile.trial_used === true) {
      alert('Trial is only available for free plan users who haven\'t used their trial yet.')
      return
    }

    setIsActivatingTrial(true)
    try {
      // Calculate trial expiration (7 days from now)
      const now = new Date()
      const trialExpires = new Date(now.getTime() + (7 * 24 * 60 * 60 * 1000)) // 7 days

      const { error } = await supabase
        .from('profiles')
        .update({
          plan: 'pro',
          payment_status: 'trial',
          sub_started_at: now.toISOString(),
          sub_expires_at: trialExpires.toISOString(),
          is_active: true,
          trial_used: true,
          updated_at: now.toISOString()
        })
        .eq('id', user.id)

      if (error) throw error

      alert('🎉 7-day Pro trial activated! Redirecting to your dashboard...')
      navigate('/dashboard')
    } catch (error) {
      console.error('Error starting trial:', error)
      alert('Failed to start trial. Please try again.')
    } finally {
      setIsActivatingTrial(false)
    }
  }

  const handleLoginToUpgrade = () => {
    navigate('/auth')
  }

  // Calculate savings percentage
  const savingsPercentage = convertedMonthlyPrice > 0 
    ? Math.round(((convertedMonthlyPrice * 12 - convertedYearlyPrice) / (convertedMonthlyPrice * 12)) * 100)
    : 58

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <AppHeader user={user} logoIcon={Zap} />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Stop Losing Valuable Info. Start Saving It.
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Choose a plan that fits your research and note-taking needs.
          </p>
          
          {/* Account Status - Shows when logged in */}
          {user && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg max-w-md mx-auto">
              <p className="text-sm text-blue-800">
                👤 Logged in as: {user.email}
              </p>
              <p className="text-sm text-blue-600">
                User ID: {user.id}
              </p>
              {userProfile && (
                <p className="text-sm text-blue-600">
                  Current Plan: {userProfile.plan || 'free'}
                </p>
              )}
            </div>
          )}
          
          {!user && (
            <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg max-w-md mx-auto">
              <p className="text-sm text-gray-600">
                ⚠️ Not logged in - Please log in to upgrade
              </p>
            </div>
          )}


          {currencyError && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg max-w-md mx-auto">
              <p className="text-sm text-yellow-800">{currencyError}</p>
            </div>
          )}
          {isLoadingCurrency && (
            <p className="text-sm text-gray-500 mt-2">Loading local pricing...</p>
          )}
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* Free Plan */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 relative">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <Zap className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Free</h3>
                <p className="text-gray-600">Perfect for getting started</p>
              </div>
            </div>

            <div className="mb-6">
              <span className="text-4xl font-bold text-gray-900" suppressHydrationWarning>
                {isLoadingCurrency ? 'Loading...' : `${localCurrencySymbol}0`}
              </span>
              <span className="text-gray-600">/month</span>
            </div>

            <ul className="space-y-4 mb-8">
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">2 daily captures (ChatGPT only)</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">2 total OCR extractions (mobile camera only)</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">PWA (mobile app experience)</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">Personal Dashboard</span>
              </li>
              <li className="flex items-center gap-3 opacity-50">
                <span className="w-5 h-5 text-gray-400 flex-shrink-0">×</span>
                <span className="text-gray-500">No voice notes</span>
              </li>
              <li className="flex items-center gap-3 opacity-50">
                <span className="w-5 h-5 text-gray-400 flex-shrink-0">×</span>
                <span className="text-gray-500">No smart notebooks or advanced search</span>
              </li>
            </ul>

            {user ? (
              <button
                disabled
                className="w-full py-3 px-4 bg-gray-100 text-gray-500 rounded-lg font-medium cursor-not-allowed"
              >
                Current Plan
              </button>
            ) : (
              <Link
                to="/auth"
                className="w-full py-3 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium text-center block"
              >
                Get Started Free
              </Link>
            )}
          </div>

          {/* Pro Plan */}
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl shadow-xl text-white p-8 relative transform scale-105">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <span className="bg-yellow-400 text-yellow-900 px-4 py-1 rounded-full text-sm font-semibold">
                Most Popular
              </span>
            </div>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold">Pro</h3>
                <p className="text-indigo-100">Everything you need</p>
              </div>
            </div>

            {/* Billing Cycle Toggle */}
            <div className="mb-6">
              <div className="bg-white/10 rounded-lg p-1 flex">
                <button
                  onClick={() => setSelectedBillingCycle('monthly')}
                  className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                    selectedBillingCycle === 'monthly'
                      ? 'bg-white text-indigo-600'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setSelectedBillingCycle('yearly')}
                  className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                    selectedBillingCycle === 'yearly'
                      ? 'bg-white text-indigo-600'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  Yearly
                </button>
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold" suppressHydrationWarning>
                  {isLoadingCurrency ? (
                    <span className="text-2xl">Loading...</span>
                  ) : (
                    `${localCurrencySymbol}${selectedBillingCycle === 'yearly' ? convertedYearlyPrice : convertedMonthlyPrice}`
                  )}
                </span>
                <span className="text-indigo-200">
                  /{selectedBillingCycle === 'yearly' ? 'year' : 'month'}
                </span>
              </div>
              <div className="text-sm text-indigo-200 mb-4">
                "Just $0.04/day to never lose valuable info"
              </div>
              <div className="mb-4 text-center">
                <p className="font-semibold text-yellow-300">✅ "Join 280+ researchers saving hours of note-taking."</p>
                <p className="font-semibold text-yellow-300">🔒 "Lock in the $15/year price — early access."</p>
              </div>
            </div>

            <ul className="space-y-4 mb-8">
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Unlimited captures (any website)</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>🎤 Voice notes & speech-to-text recording (desktop only)</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>📚 Smart Notebooks with auto-organization</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>🔍 Advanced search with filters & tags</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>🖱️ Right-click context menus</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>🏷️ Smart auto-tagging</span>
              </li>

              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>300 monthly OCR extractions (mobile + desktop)</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Edit captures & add notes manually</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Share via public links</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Mobile share target (select text → share to app)</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>PWA (mobile app experience)</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Export (PDF, Text, JSON)</span>
              </li>
            </ul>

            {user ? (
              <div className="space-y-3">
                {/* Show trial button if user is eligible */}
                {isProfileLoading ? (
                  <button
                    disabled
                    className="w-full py-3 px-4 bg-gray-300 text-gray-500 rounded-lg font-semibold cursor-not-allowed"
                  >
                    Loading plan...
                  </button>
                ) : userProfile?.plan === 'free' && userProfile?.trial_used !== true ? (
                  <button
                    onClick={handleStartTrialFromPricingPage}
                    disabled={isActivatingTrial}
                    className="w-full py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Gift className="w-4 h-4" />
                    {isActivatingTrial ? 'Activating Trial...' : 'Start 7-Day Free Trial'}
                  </button>
                ) : null}
                
                {/* Payment Gateway Buttons - Show based on user location */}
                {isIndianUser ? (
                  /* Razorpay for Indian users */
                  <button
                    onClick={() => handleRazorpayUpgrade(selectedBillingCycle)}
                    disabled={isProcessingRazorpay}
                    className="w-full py-3 px-4 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessingRazorpay ? (
                      'Processing...'
                    ) : (
                      <>
                        {userProfile?.plan === 'free' && userProfile?.trial_used !== true ? 'Or Upgrade to Pro' : 'Upgrade to Pro'} ({selectedBillingCycle === 'yearly' ? 'Yearly' : 'Monthly'})
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                ) : (
                  /* PayPal for non-Indian users */
                  <button
                    onClick={() => handleUpgrade(selectedBillingCycle)}
                    disabled={isProcessingPayment}
                    className="w-full py-3 px-4 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessingPayment ? (
                      'Processing...'
                    ) : (
                      <>
                        {userProfile?.plan === 'free' && userProfile?.trial_used !== true ? 'Or Upgrade to Pro' : 'Upgrade to Pro'} ({selectedBillingCycle === 'yearly' ? 'Yearly' : 'Monthly'})
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={handleLoginToUpgrade}
                className="w-full py-3 px-4 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
              >
                Login to Start Free Trial
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Use Cases Section */}
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Pro is perfect for:</h3>
          <div className="flex justify-center gap-8">
            <div className="text-center">
              <p className="text-4xl">🧑‍🎓</p>
              <p className="font-semibold">Students</p>
              <p className="text-sm text-gray-600">managing reading notes</p>
            </div>
            <div className="text-center">
              <p className="text-4xl">👨‍🔬</p>
              <p className="font-semibold">Researchers</p>
              <p className="text-sm text-gray-600">organizing ChatGPT & article insights</p>
            </div>
            <div className="text-center">
              <p className="text-4xl">💬</p>
              <p className="font-semibold">Professionals</p>
              <p className="text-sm text-gray-600">saving key client chats</p>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Frequently Asked Questions
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">
                What is PWA (Progressive Web App)?
              </h3>
              <p className="text-gray-600 text-sm">
                PWA gives you a native mobile app experience through your browser. Install Text Vault on your phone's home screen for quick access, offline viewing, and app-like performance.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Can I upgrade or downgrade anytime?
              </h3>
              <p className="text-gray-600 text-sm">
                Yes! You can upgrade to Pro or downgrade to Free at any time. Changes take effect immediately.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">
                What happens to my data if I downgrade?
              </h3>
              <p className="text-gray-600 text-sm">
                Your data is never deleted. If you downgrade, you'll lose access to Pro features but keep all your captures.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Is there a free trial for Pro?
              </h3>
              <p className="text-gray-600 text-sm">
                Yes! New users get a 7-day free trial of all Pro features. No credit card required to start.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">
                How secure is my data?
              </h3>
              <p className="text-gray-600 text-sm">
                All data is encrypted and stored securely in Supabase with row-level security. Only you can access your captures.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">
                What are OCR extractions?
              </h3>
              <p className="text-gray-600 text-sm">
                OCR (Optical Character Recognition) extracts text from images. Free users can take photos with mobile camera (2 total). Pro users get mobile camera + desktop upload/paste (300/month).
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to supercharge your text capturing?
          </h2>
          <p className="text-gray-600 mb-8">
            Join thousands of users who are already saving time with Text Vault App
          </p>
          {user ? (
            isIndianUser ? (
              /* Razorpay CTA for Indian users */
              <button
                onClick={() => handleRazorpayUpgrade('yearly')}
                disabled={isProcessingRazorpay}
                className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessingRazorpay ? (
                  'Processing Payment...'
                ) : (
                  <>
                    <Crown className="w-5 h-5" />
                    {userProfile?.plan === 'free' && userProfile?.trial_used !== true ? 'Start Free Trial or ' : ''}Upgrade to Pro (Yearly - Save {savingsPercentage}%)
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            ) : (
              /* PayPal CTA for non-Indian users */
              <button
                onClick={() => handleUpgrade('yearly')}
                disabled={isProcessingPayment}
                className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessingPayment ? (
                  'Processing Payment...'
                ) : (
                  <>
                    <Crown className="w-5 h-5" />
                    {userProfile?.plan === 'free' && userProfile?.trial_used !== true ? 'Start Free Trial or ' : ''}Upgrade to Pro (Yearly - Save {savingsPercentage}%)
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )
          ) : (
            <button
              onClick={handleLoginToUpgrade}
              className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold"
            >
              <Gift className="w-5 h-5" />
              Login to Start 7-Day Free Trial
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </main>
    </div>
  )
}