import React from 'react'
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Crown, Zap, Gift } from 'lucide-react'
import { User } from '@supabase/supabase-js'
import { AppHeader } from '../components/AppHeader'
import { supabase } from '../lib/supabase'
import { Profile } from '../types/database'

interface PricingProps {
  user: User | null
}

export function Pricing({ user }: PricingProps) {
  const [selectedBillingCycle, setSelectedBillingCycle] = useState<'monthly' | 'yearly'>('yearly')
  const [userProfile, setUserProfile] = useState<Profile | null>(null)
  const [isProfileLoading, setIsProfileLoading] = useState(true)
  const [isActivatingTrial, setIsActivatingTrial] = useState(false)
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)

  const navigate = useNavigate()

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
      const now = new Date()
      const trialExpires = new Date(now.getTime() + (7 * 24 * 60 * 60 * 1000))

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

  const handlePaddleUpgrade = async (billingCycle: 'monthly' | 'yearly') => {
    if (!user) {
      navigate('/auth')
      return
    }

    setIsProcessingPayment(true)
    try {
      console.log('Starting Paddle checkout for:', { billingCycle, userId: user.id, userEmail: user.email })
      
      const { data, error } = await supabase.functions.invoke('create-paddle-checkout', {
        body: {
          billingCycle,
          userId: user.id,
          userEmail: user.email
        }
      })

      console.log('Supabase function response:', { data, error })

      if (error) {
        console.error('Supabase function error:', error)
        throw new Error(error.message || 'Failed to create checkout')
      }

      if (data?.success && data?.checkoutUrl) {
        console.log('Redirecting to Paddle checkout:', data.checkoutUrl)
        window.location.href = data.checkoutUrl
      } else {
        console.error('Invalid response from checkout function:', data)
        throw new Error(data?.error || 'Failed to create Paddle checkout')
      }
    } catch (error: any) {
      console.error('Paddle checkout error:', error)
      alert(`Payment Error: ${error.message}`)
    } finally {
      setIsProcessingPayment(false)
    }
  }

  const handleLoginToUpgrade = () => {
    navigate('/auth')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <AppHeader user={user} logoIcon={Zap} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Stop Losing Valuable Info. Start Saving It.
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Choose a plan that fits your research and note-taking needs.
          </p>
        </div>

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
              <span className="text-4xl font-bold text-gray-900">$0</span>
              <span className="text-gray-600">/month</span>
            </div>

            <ul className="space-y-4 mb-8">
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">2 daily captures (ChatGPT only)</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">📄 2 PDF downloads per day</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">2 total OCR extractions</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">PWA (mobile app experience)</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">Personal Dashboard</span>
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
                <span className="text-4xl font-bold">
                  ${selectedBillingCycle === 'yearly' ? '15' : '3'}
                </span>
                <span className="text-indigo-200">
                  /{selectedBillingCycle === 'yearly' ? 'year' : 'month'}
                </span>
              </div>
              <div className="text-sm text-indigo-200 mb-4">
                "Just $0.04/day to never lose valuable info"
              </div>
            </div>

            <ul className="space-y-4 mb-8">
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Unlimited captures (any website)</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>📄 600 PDF downloads per day</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>🎤 Voice notes & speech-to-text recording</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>📱 Mobile Share Target (share to save in dashboard)</span>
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
                <span>300 monthly OCR extractions</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>🔗 Zettelkasten note linking & knowledge graphs</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Export (PDF, Text, JSON)</span>
              </li>
            </ul>

            {user ? (
              <div className="space-y-3">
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
                
                <button
                  onClick={() => handlePaddleUpgrade(selectedBillingCycle)}
                  disabled={isProcessingPayment}
                  className="w-full py-3 px-4 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessingPayment ? (
                    'Processing...'
                  ) : (
                    <>
                      {userProfile?.plan === 'free' && userProfile?.trial_used !== true ? 'Or Upgrade to Pro' : 'Upgrade to Pro'} ({selectedBillingCycle === 'yearly' ? 'Yearly' : 'Monthly'})
                    </>
                  )}
                </button>
              </div>
            ) : (
              <button
                onClick={handleLoginToUpgrade}
                className="w-full py-3 px-4 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
              >
                Login to Start Free Trial
              </button>
            )}
          </div>
        </div>

        <div className="text-center mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to supercharge your text capturing?
          </h2>
          <p className="text-gray-600 mb-8">
            Join thousands of users who are already saving time with Text Vault App
          </p>
          {user ? (
            <button
              onClick={() => handlePaddleUpgrade('yearly')}
              disabled={isProcessingPayment}
              className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessingPayment ? (
                'Processing Payment...'
              ) : (
                <>
                  <Crown className="w-5 h-5" />
                  {userProfile?.plan === 'free' && userProfile?.trial_used !== true ? 'Start Free Trial or ' : ''}Upgrade to Pro (Yearly - Save 58%)
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleLoginToUpgrade}
              className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold"
            >
              <Gift className="w-5 h-5" />
              Login to Start 7-Day Free Trial
            </button>
          )}
        </div>
      </main>
    </div>
  )
}