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

export const createRazorpayOrder = async (billingCycle: 'monthly' | 'yearly', userId: string, userEmail: string) => {
  const redirectUrl = `${window.location.origin}/razorpay/success?userId=${userId}&email=${encodeURIComponent(userEmail)}&billingCycle=${billingCycle}`
  
  const { data, error } = await supabase.functions.invoke('create-razorpay-subscription', {
    body: { 
      billingCycle,
      userId,
      userEmail,
      redirectUrl
    }
  })
  
  if (error) throw error
  return data
}

export const handleRazorpaySuccess = async (response: any, userId: string, billingCycle: 'monthly' | 'yearly') => {
  try {
    // Directly activate Pro plan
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
        payu_sub_id: response.razorpay_payment_id,
        updated_at: now.toISOString()
      })
    
    if (error) throw error
    return { success: true, payment_id: response.razorpay_payment_id }
  } catch (error) {
    console.error('Razorpay success handler error:', error)
    throw error
  }
}