import React from 'react'
import { razorpayConfig } from '../lib/razorpayConfig'
import { supabase } from '../lib/supabase'

declare global {
  interface Window {
    Razorpay: any
  }
}

export function TestPayment({ user }: { user: any }) {
  const handleTestPayment = async (billingCycle: 'monthly' | 'yearly') => {
    try {
      // Create order
      const { data, error } = await supabase.functions.invoke('create-razorpay-order', {
        body: {
          amount: razorpayConfig.testAmounts[billingCycle],
          currency: 'INR',
          billingCycle,
          userId: user.id
        }
      })

      if (error) throw error

      // Open Razorpay checkout
      const options = {
        key: razorpayConfig.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Text Vault Pro',
        description: `${billingCycle} Pro Subscription`,
        order_id: data.orderId,
        handler: async function (response: any) {
          console.log('Payment success:', response)
          alert('Payment successful! Check if Pro plan is activated.')
          window.location.reload()
        },
        prefill: {
          email: user.email,
          name: user.email?.split('@')[0]
        },
        theme: {
          color: '#6366f1'
        },
        modal: {
          ondismiss: function() {
            console.log('Payment cancelled')
          }
        }
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (error) {
      console.error('Payment error:', error)
      alert('Payment failed: ' + error.message)
    }
  }

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
      <h3 className="text-lg font-semibold text-yellow-800 mb-3">🧪 Test Payment (Sandbox)</h3>
      <p className="text-sm text-yellow-700 mb-4">
        Use test card: <code>4111111111111111</code> | Expiry: <code>12/25</code> | CVV: <code>123</code>
      </p>
      <div className="flex gap-2">
        <button
          onClick={() => handleTestPayment('monthly')}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Test Monthly (₹29)
        </button>
        <button
          onClick={() => handleTestPayment('yearly')}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          Test Yearly (₹299)
        </button>
      </div>
    </div>
  )
}