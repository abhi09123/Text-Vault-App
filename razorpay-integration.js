import { handleRazorpaySuccess } from './src/lib/razorpayHandler'

// In your Razorpay options
const options = {
  key: 'your_razorpay_key',
  amount: 2900, // 29 USD in paise
  currency: 'INR',
  name: 'Text Vault Pro',
  description: 'Monthly Pro Subscription',
  handler: async function (response) {
    try {
      // Call our success handler
      await handleRazorpaySuccess(response, user.id, 'monthly')
      
      alert('Payment successful! Pro plan activated.')
      window.location.reload() // Refresh to show Pro features
    } catch (error) {
      console.error('Payment processing failed:', error)
      alert('Payment successful but failed to activate Pro. Please contact support.')
    }
  },
  prefill: {
    email: user.email
  }
}

const rzp = new Razorpay(options)
rzp.open()