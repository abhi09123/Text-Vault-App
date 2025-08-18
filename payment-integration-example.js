// Example: Add this to your payment success callback
import { handlePaymentSuccess } from './src/lib/paymentService'

// After successful payment (PayPal, Stripe, etc.)
const onPaymentSuccess = async (paymentData) => {
  try {
    await handlePaymentSuccess(
      user.id,                    // User ID from Supabase auth
      paymentData.subscriptionId, // Subscription ID from payment provider
      'monthly',                  // or 'yearly'
      29.99,                      // Amount paid
      'USD',                      // Currency
      'paypal'                    // Payment provider
    )
    
    // Reload user profile to update UI
    window.location.reload() // or call your profile reload function
  } catch (error) {
    console.error('Failed to activate Pro plan:', error)
    alert('Payment successful but failed to activate Pro plan. Please contact support.')
  }
}