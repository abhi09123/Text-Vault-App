import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { User } from '@supabase/supabase-js'
import { CheckCircle, Crown } from 'lucide-react'
import { supabase } from '../lib/supabase'

interface PaddleSuccessProps {
  user: User | null
}

export function PaddleSuccess({ user }: PaddleSuccessProps) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [isActivating, setIsActivating] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const activateProPlan = async () => {
      if (!user) {
        navigate('/auth')
        return
      }

      try {
        // Get transaction details from URL params (Paddle uses _ptxn)
        const transactionId = searchParams.get('_ptxn') || searchParams.get('transaction_id')
        const billingCycle = searchParams.get('billing_cycle') || 'yearly' // Default to yearly

        console.log('Paddle success params:', { transactionId, billingCycle, allParams: Object.fromEntries(searchParams) })

        if (!transactionId) {
          throw new Error('Missing transaction ID from Paddle')
        }

        // Activate Pro plan
        const now = new Date()
        const expiresAt = billingCycle === 'yearly' 
          ? new Date(now.getTime() + (365 * 24 * 60 * 60 * 1000))
          : new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000))

        // Try to update first, then insert if not exists
        let { error } = await supabase
          .from('profiles')
          .update({
            plan: 'pro',
            payment_status: 'active',
            billing_cycle: billingCycle,
            sub_started_at: now.toISOString(),
            sub_expires_at: expiresAt.toISOString(),
            is_active: true,
            payment_provider: 'paddle',
            updated_at: now.toISOString()
          })
          .eq('id', user.id)

        // If update failed (profile doesn't exist), create it
        if (error && error.code === 'PGRST116') {
          const { error: insertError } = await supabase
            .from('profiles')
            .insert({
              id: user.id,
              plan: 'pro',
              payment_status: 'active',
              billing_cycle: billingCycle,
              sub_started_at: now.toISOString(),
              sub_expires_at: expiresAt.toISOString(),
              is_active: true,
              payment_provider: 'paddle',
              messages_count: 0,
              daily_messages_count: 0,
              monthly_ocr_count: 0,
              ocr_count: 0,
              daily_ocr_count: 0,
              trial_used: false,
              trial_warning_sent: false
            })
          error = insertError
        }

        if (error) throw error

        setIsActivating(false)
        
        // Redirect to dashboard after 3 seconds
        setTimeout(() => {
          navigate('/dashboard')
        }, 3000)

      } catch (err: any) {
        console.error('Error activating Pro plan:', err)
        setError(err.message)
        setIsActivating(false)
      }
    }

    activateProPlan()
  }, [user, navigate, searchParams])

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
        {isActivating ? (
          <>
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto mb-6"></div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Activating Your Pro Plan...
            </h1>
            <p className="text-gray-600">
              Please wait while we set up your Pro features.
            </p>
          </>
        ) : error ? (
          <>
            <div className="text-red-500 text-6xl mb-6">❌</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Activation Failed
            </h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Go to Dashboard
            </button>
          </>
        ) : (
          <>
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              🎉 Welcome to Pro!
            </h1>
            <p className="text-gray-600 mb-6">
              Your Pro plan has been activated successfully. You now have access to unlimited captures and all Pro features!
            </p>
            <div className="flex items-center justify-center gap-2 text-indigo-600 mb-6">
              <Crown className="w-5 h-5" />
              <span className="font-semibold">Pro Plan Active</span>
            </div>
            <p className="text-sm text-gray-500">
              Redirecting to your dashboard in a few seconds...
            </p>
          </>
        )}
      </div>
    </div>
  )
}