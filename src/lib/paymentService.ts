import { supabase } from './supabase'

export const handlePaymentSuccess = async (
  userId: string,
  subscriptionId: string,
  billingCycle: 'monthly' | 'yearly',
  amount: number,
  currency: string = 'USD',
  provider: string = 'paypal'
) => {
  try {
    // Call payment webhook to update profile
    const { data, error } = await supabase.functions.invoke('payment-webhook', {
      body: {
        user_id: userId,
        subscription_id: subscriptionId,
        billing_cycle: billingCycle,
        amount: amount.toString(),
        currency,
        provider
      }
    })

    if (error) throw error
    return data
  } catch (error) {
    console.error('Payment processing error:', error)
    throw error
  }
}