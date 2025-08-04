import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle, Crown, ArrowRight } from 'lucide-react'
import { User } from '@supabase/supabase-js'
import { AppHeader } from '../components/AppHeader'

interface PaymentSuccessProps {
  user: User | null
}

export function PaymentSuccess({ user }: PaymentSuccessProps) {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(true)

  const subscriptionId = searchParams.get('subscription_id')
  const token = searchParams.get('token')

  useEffect(() => {
    // Simulate loading time for PayPal webhook processing
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 3000)

    return () => clearTimeout(timer)
  }, [])

  const handleGoToDashboard = () => {
    navigate('/dashboard')
  }

  if (!user) {
    navigate('/auth')
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <AppHeader user={user} />
      
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          {isLoading ? (
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="animate-spin w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-6"></div>
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Processing Your Payment...
              </h1>
              <p className="text-gray-600">
                Please wait while we confirm your subscription with PayPal.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Welcome to Text Vault Pro! 🎉
              </h1>
              
              <p className="text-lg text-gray-600 mb-8">
                Your subscription has been activated successfully. You now have access to all Pro features!
              </p>

              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center justify-center gap-2">
                  <Crown className="w-6 h-6 text-indigo-600" />
                  Your Pro Features
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Unlimited captures from any website</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>300 monthly OCR extractions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Folders and tags organization</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Advanced search and filters</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Edit captures</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Export (PDF, Text, JSON)</span>
                  </div>
                </div>
              </div>

              {subscriptionId && (
                <div className="bg-gray-50 rounded-lg p-4 mb-8">
                  <p className="text-sm text-gray-600">
                    <strong>Subscription ID:</strong> {subscriptionId}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    You can manage your subscription anytime in your dashboard.
                  </p>
                </div>
              )}

              <button
                onClick={handleGoToDashboard}
                className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold"
              >
                Go to Dashboard
                <ArrowRight className="w-5 h-5" />
              </button>

              <p className="text-sm text-gray-500 mt-6">
                Need help? Contact us at support@textvault.app
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}