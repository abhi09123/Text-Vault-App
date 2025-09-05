import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle, Crown } from 'lucide-react'
import { User } from '@supabase/supabase-js'
import { AppHeader } from '../components/AppHeader'
import { supabase } from '../lib/supabase'

interface RazorpaySuccessProps {
  user: User | null
}

export function RazorpaySuccess({ user }: RazorpaySuccessProps) {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [isProcessing, setIsProcessing] = useState(true)
  const [message, setMessage] = useState('Processing your payment...')

  useEffect(() => {
    const processPayment = async () => {
      console.log('🔍 Razorpay Success Debug:', {
        user: user,
        userId: user?.id,
        userEmail: user?.email,
        urlParams: Object.fromEntries(searchParams.entries())
      })
      
      if (!user) {
        console.error('❌ No user found on success page')
        navigate('/auth')
        return
      }

      try {
        // Get payment details from URL
        const paymentId = searchParams.get('razorpay_payment_id')
        const subscriptionId = searchParams.get('razorpay_subscription_id')
        const signature = searchParams.get('razorpay_signature')
        const urlUserId = searchParams.get('userId')
        const urlEmail = searchParams.get('email')
        
        console.log('💳 Payment Details:', {
          paymentId,
          subscriptionId,
          signature,
          urlUserId,
          urlEmail,
          currentUserId: user.id,
          currentUserEmail: user.email
        })
        
        // Validate user matches
        if (urlUserId && urlUserId !== user.id) {
          throw new Error(`User mismatch: URL user ${urlUserId} vs current user ${user.id}`)
        }
        
        if (!paymentId && !subscriptionId) {
          throw new Error('No payment information found')
        }

        // Verify payment with Razorpay
        if (paymentId && subscriptionId && signature) {
          const { data: verifyData, error: verifyError } = await supabase.functions.invoke('verify-razorpay-payment', {
            body: {
              razorpay_subscription_id: subscriptionId,
              razorpay_payment_id: paymentId,
              razorpay_signature: signature
            }
          })

          if (verifyError) {
            throw new Error(`Payment verification failed: ${verifyError.message}`)
          }

          if (!verifyData?.success) {
            throw new Error('Payment verification failed')
          }

          setMessage('✅ Payment successful! Pro plan activated.')
        } else {
          // Fallback: Directly activate Pro plan (less secure)
          const now = new Date()
          const expiresAt = new Date(now)
          expiresAt.setFullYear(expiresAt.getFullYear() + 1) // 1 year

          const { error } = await supabase
            .from('profiles')
            .upsert({
              id: user.id,
              plan: 'pro',
              payment_status: 'active',
              is_active: true,
              sub_started_at: now.toISOString(),
              sub_expires_at: expiresAt.toISOString(),
              billing_cycle: searchParams.get('billingCycle') || 'monthly',
              payu_sub_id: subscriptionId || paymentId,
              updated_at: now.toISOString()
            })

          if (error) throw error

          setMessage('✅ Payment successful! Pro plan activated.')
        }
        
        // Redirect to dashboard after 2 seconds
        setTimeout(() => {
          navigate('/dashboard')
        }, 2000)

      } catch (error) {
        console.error('Payment processing error:', error)
        setMessage('❌ Payment processing failed. Please contact support.')
      } finally {
        setIsProcessing(false)
      }
    }

    processPayment()
  }, [user, searchParams, navigate])

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <AppHeader user={user} />
      
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            {isProcessing ? (
              <div className="animate-spin w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-6"></div>
            ) : (
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
            )}
            
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {isProcessing ? 'Processing Payment' : 'Payment Successful!'}
            </h1>
            
            <p className="text-lg text-gray-600 mb-8">
              {message}
            </p>

            {!isProcessing && (
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center justify-center gap-2">
                  <Crown className="w-6 h-6 text-indigo-600" />
                  Pro Plan Activated
                </h2>
                <p className="text-sm text-gray-600">
                  Redirecting to your dashboard...
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}