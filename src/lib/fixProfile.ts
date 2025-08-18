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