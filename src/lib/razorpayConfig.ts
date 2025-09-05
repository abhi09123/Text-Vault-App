export const razorpayConfig = {
  keyId: import.meta.env.VITE_RAZORPAY_KEY_ID,
  mode: import.meta.env.VITE_RAZORPAY_MODE || 'sandbox',
  
  // Test card details for sandbox
  testCards: {
    success: {
      number: '4111111111111111',
      expiry: '12/25',
      cvv: '123'
    },
    failure: {
      number: '4000000000000002',
      expiry: '12/25', 
      cvv: '123'
    }
  },
  
  // Test amounts (in paise)
  testAmounts: {
    monthly: 2500, // ₹25
    yearly: 150000  // ₹1500
  },
  
  // Plan IDs for subscriptions
  planIds: {
    monthly: 'plan_RDxT2T9Olng49i', // ₹25 monthly plan
    yearly: 'plan_R1HDxeLrHGw560'     // ₹1500 yearly plan
  }
}