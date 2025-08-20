// Paddle configuration and utilities
export const PADDLE_CONFIG = {
  // Replace with your actual Paddle vendor ID
  vendorId: process.env.VITE_PADDLE_VENDOR_ID || 'your-paddle-vendor-id',
  
  // Product IDs - replace with your actual Paddle product IDs
  products: {
    monthly: process.env.VITE_PADDLE_MONTHLY_PRODUCT_ID || 'your-monthly-product-id',
    yearly: process.env.VITE_PADDLE_YEARLY_PRODUCT_ID || 'your-yearly-product-id'
  },
  
  // Environment
  environment: process.env.NODE_ENV === 'production' ? 'production' : 'sandbox'
}

// Load Paddle.js script
export const loadPaddleScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (window.Paddle) {
      resolve()
      return
    }

    const script = document.createElement('script')
    script.src = 'https://cdn.paddle.com/paddle/paddle.js'
    script.async = true
    
    script.onload = () => {
      if (window.Paddle) {
        window.Paddle.Setup({ 
          vendor: parseInt(PADDLE_CONFIG.vendorId),
          eventCallback: (data: any) => {
            console.log('Paddle event:', data)
          }
        })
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
      product: parseInt(productId),
      email: userEmail,
      passthrough: JSON.stringify({
        userId,
        billingCycle,
        timestamp: Date.now()
      }),
      successCallback: (data: any) => {
        console.log('Payment successful:', data)
        // Redirect to success page or dashboard
        window.location.href = '/dashboard?payment=success'
      },
      closeCallback: (data: any) => {
        console.log('Checkout closed:', data)
      }
    })
  } catch (error) {
    console.error('Paddle checkout error:', error)
    throw error
  }
}

// Declare Paddle types for TypeScript
declare global {
  interface Window {
    Paddle: {
      Setup: (config: { vendor: number; eventCallback?: (data: any) => void }) => void
      Checkout: {
        open: (config: {
          product: number
          email: string
          passthrough: string
          successCallback?: (data: any) => void
          closeCallback?: (data: any) => void
        }) => void
      }
    }
  }
}