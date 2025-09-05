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

export const createRazorpaySubscription = async (planType: 'monthly') => {
  const { data, error } = await supabase.functions.invoke('create-razorpay-order', {
    body: { planType }
  })
  
  if (error) throw error
  return data
}

export const handleRazorpaySuccess = async (response: any, userId: string, billingCycle: 'monthly' | 'yearly', userEmail: string) => {
  try {
    // Verify payment with backend
    const { error: verifyError } = await supabase.functions.invoke('verify-razorpay-payment', {
      body: {
        razorpay_subscription_id: response.razorpay_subscription_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature
      }
    })
    
    if (verifyError) throw verifyError
    
    return { success: true, subscription_id: response.razorpay_subscription_id }
  } catch (error) {
    console.error('Razorpay success handler error:', error)
    throw error
  }
}