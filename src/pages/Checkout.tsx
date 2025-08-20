import React, { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

export function Checkout() {
  const [searchParams] = useSearchParams()
  const transactionId = searchParams.get('_ptxn')

  useEffect(() => {
    if (transactionId) {
      // Load Paddle.js and initialize checkout
      const script = document.createElement('script')
      script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'
      script.async = true
      
      script.onload = () => {
        if (window.Paddle) {
          window.Paddle.Initialize({
            token: import.meta.env.VITE_PADDLE_CLIENT_TOKEN || '',
            environment: 'sandbox'
          })
          
          // Open checkout for the transaction
          window.Paddle.Checkout.open({
            transactionId: transactionId
          })
        }
      }
      
      document.head.appendChild(script)
    }
  }, [transactionId])

  if (!transactionId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Checkout</h1>
          <p className="text-gray-600">No transaction ID provided.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Loading Checkout...</h1>
        <p className="text-gray-600">Please wait while we prepare your payment.</p>
      </div>
    </div>
  )
}

// Paddle types
declare global {
  interface Window {
    Paddle: {
      Initialize: (config: { token: string; environment: string }) => void
      Checkout: {
        open: (config: { transactionId: string }) => void
      }
    }
  }
}