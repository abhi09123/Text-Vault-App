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
    monthly: 100, // ₹1
    yearly: 150000  // ₹1500
  },
  
  // Plan IDs for subscriptions
  planIds: {
    monthly: 'plan_RDwywGCc9ITd0Z', // ₹1 monthly plan
    yearly: 'plan_xxxxxxxxxxxxx'     // ₹1500 yearly plan (update when created)
  }
}