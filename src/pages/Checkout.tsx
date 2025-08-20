import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

export function Checkout() {
  const [searchParams] = useSearchParams()
  const transactionId = searchParams.get('_ptxn')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (transactionId) {
      console.log('Loading checkout for transaction:', transactionId)
      
      // Load Paddle.js and initialize checkout
      const script = document.createElement('script')
      script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'
      script.async = true
      
      script.onload = () => {
        console.log('Paddle.js loaded')
        
        if (window.Paddle) {
          try {
            console.log('Initializing Paddle...')
            window.Paddle.Initialize({
              token: import.meta.env.VITE_PADDLE_CLIENT_TOKEN || '',
              environment: 'sandbox'
            })
            
            console.log('Opening checkout for transaction:', transactionId)
            // Open checkout for the transaction
            window.Paddle.Checkout.open({
              transactionId: transactionId
            })
            
            setLoading(false)
          } catch (err) {
            console.error('Paddle initialization error:', err)
            setError('Failed to initialize payment system')
            setLoading(false)
          }
        } else {
          console.error('Paddle not available after script load')
          setError('Payment system not available')
          setLoading(false)
        }
      }
      
      script.onerror = () => {
        console.error('Failed to load Paddle.js')
        setError('Failed to load payment system')
        setLoading(false)
      }
      
      document.head.appendChild(script)
    } else {
      setLoading(false)
    }
  }, [transactionId])

  if (!transactionId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Checkout</h1>
          <p className="text-gray-600">No transaction ID provided.</p>
          <a href="/pricing" className="mt-4 inline-block text-indigo-600 hover:text-indigo-800">Return to Pricing</a>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Checkout Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <p className="text-sm text-gray-500 mb-4">Transaction ID: {transactionId}</p>
          <a href="/pricing" className="inline-block text-indigo-600 hover:text-indigo-800">Return to Pricing</a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          {loading ? 'Loading Checkout...' : 'Checkout Ready'}
        </h1>
        <p className="text-gray-600 mb-4">
          {loading ? 'Please wait while we prepare your payment.' : 'Payment window should open automatically.'}
        </p>
        <p className="text-sm text-gray-500">Transaction ID: {transactionId}</p>
        {!loading && (
          <a href="/pricing" className="mt-4 inline-block text-indigo-600 hover:text-indigo-800">Return to Pricing</a>
        )}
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