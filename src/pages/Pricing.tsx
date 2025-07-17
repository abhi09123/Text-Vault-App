import React from 'react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Crown, Zap, ArrowRight } from 'lucide-react'
import { User } from '@supabase/supabase-js'
import { AppHeader } from '../components/AppHeader'

interface PricingProps {
  user: User | null
}

export function Pricing({ user }: PricingProps) {
  const [selectedBillingCycle, setSelectedBillingCycle] = useState<'monthly' | 'yearly'>('yearly')
  const navigate = useNavigate()

  const handleUpgrade = (billingCycle: 'monthly' | 'yearly' = selectedBillingCycle) => {
    // Check if user is logged in
    if (!user) {
      navigate('/auth')
      return
    }

    // In a real app, this would integrate with Stripe, PayPal, etc.
    const planDetails = billingCycle === 'yearly' 
      ? 'Yearly Plan ($15/year - 50% off)'
      : 'Monthly Plan ($3/month)'
    
    alert(`🚧 Payment Integration Required\n\nUser: ${user.email}\nSelected: ${planDetails}\n\nIn a production app, this would:\n• Use ${user.email} for payment processing\n• Redirect to Razorpay/Stripe checkout with pre-filled email\n• Process payment securely\n• Update user plan and billing cycle after successful payment\n• Send confirmation email to ${user.email}\n\nFor demo purposes, payment processing is not implemented.`)
  }

  const handleLoginToUpgrade = () => {
    navigate('/auth')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <AppHeader user={user} logoIcon={Zap} />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Start with our free plan or upgrade to Pro for unlimited captures and advanced features
          </p>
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
              <span className="text-4xl font-bold text-gray-900">$0</span>
              <span className="text-gray-600">/month</span>
            </div>

            <ul className="space-y-4 mb-8">
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">Up to 25 saved messages</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">Save from ChatGPT only</span>
              </li>
              <li className="flex items-center gap-3 opacity-50">
                <span className="w-5 h-5 text-gray-400 flex-shrink-0">×</span>
                <span className="text-gray-500">No folders or tags</span>
              </li>
              <li className="flex items-center gap-3 opacity-50">
                <span className="w-5 h-5 text-gray-400 flex-shrink-0">×</span>
                <span className="text-gray-500">No search or filters</span>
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
                <span className="text-4xl font-bold">
                  ${selectedBillingCycle === 'yearly' ? '15' : '3'}
                </span>
                <span className="text-indigo-200">
                  /{selectedBillingCycle === 'yearly' ? 'year' : 'month'}
                </span>
              </div>
              {selectedBillingCycle === 'yearly' && (
                <div className="mt-2 p-3 bg-white/10 rounded-lg">
                  <p className="text-sm text-indigo-100">
                    <span className="font-semibold">Save 58%</span> compared to monthly
                  </p>
                </div>
              )}
              {selectedBillingCycle === 'monthly' && (
                <div className="mt-2 p-3 bg-white/10 rounded-lg">
                  <p className="text-sm text-indigo-100">
                    <span className="font-semibold">Or save 58% with yearly</span> ($15/year)
                  </p>
                </div>
              )}
            </div>

            <ul className="space-y-4 mb-8">
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Unlimited saved messages</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Save from any website</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Organize with folders & tags</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Advanced search & filters</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Date range filtering</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Export capabilities</span>
              </li>
            </ul>

            {user ? (
              <button
                onClick={() => handleUpgrade(selectedBillingCycle)}
                className="w-full py-3 px-4 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
              >
                Upgrade to Pro ({selectedBillingCycle === 'yearly' ? 'Yearly' : 'Monthly'})
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleLoginToUpgrade}
                className="w-full py-3 px-4 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
              >
                Login to Upgrade to Pro
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Frequently Asked Questions
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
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
                The Free plan serves as your trial. You can test the core functionality before upgrading to Pro.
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
            <button
              onClick={() => handleUpgrade('yearly')}
              className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold"
            >
              <Crown className="w-5 h-5" />
              Start Your Pro Journey (Yearly - Save 58%)
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleLoginToUpgrade}
              className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold"
            >
              <Crown className="w-5 h-5" />
              Login to Start Your Pro Journey
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </main>
    </div>
  )
}