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

    // Get webhook data
    const body = await req.text()
    const data = new URLSearchParams(body)
    
    console.log('Paddle webhook received:', Object.fromEntries(data))

    // Verify webhook (optional but recommended)
    // You should implement Paddle webhook signature verification here
    
    const alertName = data.get('alert_name')
    const passthrough = data.get('passthrough')
    
    if (!passthrough) {
      throw new Error('No passthrough data found')
    }

    const passthroughData = JSON.parse(passthrough)
    const userId = passthroughData.userId
    const billingCycle = passthroughData.billingCycle

    console.log('Processing webhook for user:', userId, 'event:', alertName)

    switch (alertName) {
      case 'subscription_created':
      case 'subscription_payment_succeeded': {
        const subscriptionId = data.get('subscription_id')
        const nextBillDate = data.get('next_bill_date')
        const status = data.get('status')
        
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

      case 'subscription_cancelled':
      case 'subscription_payment_failed': {
        // Update user profile to cancelled/failed
        const { error } = await supabase
          .from('profiles')
          .update({
            payment_status: alertName === 'subscription_cancelled' ? 'cancelled' : 'failed',
            is_active: false,
            updated_at: new Date().toISOString()
          })
          .eq('id', userId)

        if (error) {
          console.error('Error updating profile:', error)
          throw error
        }

        console.log('Updated subscription status for user:', userId, 'to:', alertName)
        break
      }

      default:
        console.log('Unhandled webhook event:', alertName)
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