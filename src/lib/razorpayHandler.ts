import { supabase } from './supabase'

export const activateProPlan = async (userId: string, billingCycle: 'monthly' | 'yearly' = 'monthly') => {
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
  return { success: true }
}

export const handleRazorpaySuccess = async (response: any, userId: string, billingCycle: 'monthly' | 'yearly', userEmail: string) => {
  try {
    const subscriptionId = response.razorpay_subscription_id || response.razorpay_payment_id
    
    // Directly activate Pro plan since Razorpay webhooks may be unreliable
    const now = new Date()
    const expiresAt = new Date(now)
    if (billingCycle === 'yearly') {
      expiresAt.setFullYear(expiresAt.getFullYear() + 1)
    } else {
      expiresAt.setMonth(expiresAt.getMonth() + 1)
    }

    await supabase
      .from('profiles')
      .upsert({
        id: userId,
        plan: 'pro',
        payment_status: 'active',
        is_active: true,
        sub_started_at: now.toISOString(),
        sub_expires_at: expiresAt.toISOString(),
        billing_cycle: billingCycle,
        payu_sub_id: subscriptionId,
        updated_at: now.toISOString()
      })
    
    return { success: true, subscription_id: subscriptionId }
  } catch (error) {
    console.error('Razorpay success handler error:', error)
    throw error
  }
}