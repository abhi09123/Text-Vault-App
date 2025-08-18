import { supabase } from './supabase'

export const handleRazorpaySuccess = async (response: any, userId: string, billingCycle: 'monthly' | 'yearly') => {
  try {
    // Update profile immediately after Razorpay success
    const now = new Date()
    const expiresAt = new Date(now)
    if (billingCycle === 'yearly') {
      expiresAt.setFullYear(expiresAt.getFullYear() + 1)
    } else {
      expiresAt.setMonth(expiresAt.getMonth() + 1)
    }

    const { error } = await supabase
      .from('profiles')
      .upsert({
        id: userId,
        plan: 'pro',
        payment_status: 'active',
        is_active: true,
        sub_started_at: now.toISOString(),
        sub_expires_at: expiresAt.toISOString(),
        billing_cycle: billingCycle,
        updated_at: now.toISOString()
      })

    if (error) throw error

    // Record payment
    await supabase.from('payments').insert({
      user_id: userId,
      provider: 'razorpay',
      provider_payment_id: response.razorpay_payment_id,
      subscription_id: response.razorpay_subscription_id || response.razorpay_payment_id,
      amount: billingCycle === 'yearly' ? 299 : 29,
      currency: 'USD',
      status: 'completed',
      billing_cycle: billingCycle
    })

    return { success: true }
  } catch (error) {
    console.error('Razorpay success handler error:', error)
    throw error
  }
}