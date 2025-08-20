// Paddle configuration and utilities
export const PADDLE_CONFIG = {
  // Client token for Paddle Billing
  clientToken: process.env.VITE_PADDLE_CLIENT_TOKEN || '',
  
  // Product IDs - Paddle Billing uses string IDs (pri_xxx)
  products: {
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
        window.Paddle.Environment.set(PADDLE_CONFIG.environment === 'production' ? 'production' : 'sandbox')
        
        const clientToken = process.env.VITE_PADDLE_CLIENT_TOKEN
        const sellerId = process.env.VITE_PADDLE_VENDOR_ID
        
        if (clientToken && clientToken !== '') {
          window.Paddle.Initialize({ 
            token: clientToken,
            eventCallback: (data: any) => {
              console.log('Paddle event:', data)
            }
          })
        } else if (sellerId) {
          window.Paddle.Initialize({ 
            seller: parseInt(sellerId),
            eventCallback: (data: any) => {
              console.log('Paddle event:', data)
            }
          })
        } else {
          throw new Error('No Paddle token or seller ID provided')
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
  productId: string,
  userEmail: string,
  userId: string,
  billingCycle: 'monthly' | 'yearly'
) => {
  try {
    await loadPaddleScript()
    
    if (!window.Paddle) {
      throw new Error('Paddle not loaded')
    }

    window.Paddle.Checkout.open({
      items: [{ priceId: productId, quantity: 1 }],
      customer: { email: userEmail },
      customData: {
        userId,
        billingCycle,
        timestamp: Date.now().toString()
      },
      settings: {
        successUrl: `${window.location.origin}/dashboard?payment=success`,
        theme: 'light'
      }
    })
  } catch (error) {
    console.error('Paddle checkout error:', error)
    throw error
  }
}

// Declare Paddle types for TypeScript (Paddle Billing)
declare global {
  interface Window {
    Paddle: {
      Environment: {
        set: (env: 'production' | 'sandbox') => void
      }
      Initialize: (config: { token?: string; seller?: number; eventCallback?: (data: any) => void }) => void
      Checkout: {
        open: (config: {
          items: Array<{ priceId: string; quantity: number }>
          customer?: { email: string }
          customData?: Record<string, string>
          settings?: {
            successUrl?: string
            theme?: 'light' | 'dark'
          }
        }) => void
      }
    }
  }
}