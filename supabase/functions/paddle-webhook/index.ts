import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Get webhook data (JSON format for new API)
    const webhookData = await req.json()
    
    console.log('Paddle webhook received:', webhookData)

    const eventType = webhookData.event_type
    const customData = webhookData.data?.custom_data
    
    if (!customData?.user_id) {
      throw new Error('No user ID found in webhook data')
    }

    const userId = customData.user_id
    const billingCycle = customData.billing_cycle

    console.log('Processing webhook for user:', userId, 'event:', eventType)

    switch (eventType) {
      case 'subscription.created':
      case 'transaction.completed': {
        const subscriptionId = webhookData.data?.subscription?.id
        const nextBillDate = webhookData.data?.subscription?.next_billed_at
        const status = webhookData.data?.status
        
        // Update user profile to Pro
        const { error } = await supabase
          .from('profiles')
          .upsert({
            id: userId,
            plan: 'pro',
            payment_status: 'active',
            billing_cycle: billingCycle,
            paddle_subscription_id: subscriptionId,
            sub_started_at: new Date().toISOString(),
            sub_expires_at: nextBillDate ? new Date(nextBillDate).toISOString() : null,
            is_active: true,
            updated_at: new Date().toISOString()
          })

        if (error) {
          console.error('Error updating profile:', error)
          throw error
        }

        console.log('Successfully activated Pro subscription for user:', userId)
        break
      }

      case 'subscription.canceled':
      case 'transaction.payment_failed': {
        // Update user profile to cancelled/failed
        const { error } = await supabase
          .from('profiles')
          .update({
            payment_status: eventType === 'subscription.canceled' ? 'cancelled' : 'failed',
            is_active: false,
            updated_at: new Date().toISOString()
          })
          .eq('id', userId)

        if (error) {
          console.error('Error updating profile:', error)
          throw error
        }

        console.log('Updated subscription status for user:', userId, 'to:', eventType)
        break
      }

      default:
        console.log('Unhandled webhook event:', eventType)
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Webhook processed successfully' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Paddle webhook error:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Internal server error' 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})