// Paddle configuration and utilities
export const PADDLE_CONFIG = {
  // Client token for Paddle Billing
  clientToken: process.env.VITE_PADDLE_CLIENT_TOKEN || '',
  
  // Price IDs - Paddle Billing uses price IDs (pri_xxx)
  prices: {
    monthly: process.env.VITE_PADDLE_MONTHLY_PRODUCT_ID || '',
    yearly: process.env.VITE_PADDLE_YEARLY_PRODUCT_ID || ''
  },
  
  // Environment
  environment: process.env.NODE_ENV === 'production' ? 'production' : 'sandbox'
}

// Load Paddle.js script (Paddle Billing - new version)
export const loadPaddleScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (window.Paddle) {
      resolve()
      return
    }

    const script = document.createElement('script')
    script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'
    script.async = true
    
    script.onload = () => {
      if (window.Paddle) {
        const clientToken = process.env.VITE_PADDLE_CLIENT_TOKEN
        
        if (clientToken) {
          console.log('Initializing Paddle with client token')
          window.Paddle.Initialize({ 
            token: clientToken,
            environment: PADDLE_CONFIG.environment
          })
          console.log('Paddle initialized successfully')
        } else {
          throw new Error('No Paddle client token provided')
        }
        resolve()
      } else {
        reject(new Error('Paddle failed to load'))
      }
    }
    
    script.onerror = () => reject(new Error('Failed to load Paddle script'))
    document.head.appendChild(script)
  })
}

// Initialize Paddle checkout
export const initiatePaddleCheckout = async (
  priceId: string,
  userEmail: string,
  userId: string,
  billingCycle: 'monthly' | 'yearly'
) => {
  try {
    await loadPaddleScript()
    
    if (!window.Paddle) {
      throw new Error('Paddle not loaded')
    }

    console.log('Opening Paddle checkout with price ID:', priceId)
    
    window.Paddle.Checkout.open({
      items: [{ priceId: priceId, quantity: 1 }]
    })
  } catch (error) {
    console.error('Paddle checkout error:', error)
    throw error
  }
}

// Declare Paddle types for TypeScript (Paddle Billing v2)
declare global {
  interface Window {
    Paddle: {
      Initialize: (config: { token: string; environment: string }) => void
      Checkout: {
        open: (config: {
          items: Array<{ priceId: string; quantity: number }>
        }) => void
      }
    }
  }
}