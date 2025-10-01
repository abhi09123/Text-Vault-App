import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Create admin client with service role key
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get all users from auth
    const { data: authUsers, error: authError } = await supabaseAdmin.auth.admin.listUsers()
    if (authError) throw authError

    // Get profiles data
    const { data: profiles, error: profilesError } = await supabaseAdmin
      .from('profiles')
      .select('*')
    if (profilesError) throw profilesError

    // Get captures count
    const { count: capturesCount, error: capturesError } = await supabaseAdmin
      .from('captures')
      .select('*', { count: 'exact', head: true })
    if (capturesError) throw capturesError

    // Calculate stats
    const totalUsers = authUsers.users.length
    const proUsers = profiles?.filter(p => p.plan === 'pro').length || 0
    const totalCaptures = capturesCount || 0
    const totalPayments = profiles?.filter(p => p.payment_status === 'active').length || 0

    // Combine users with profiles
    const usersWithProfiles = authUsers.users.map(user => {
      const profile = profiles?.find(p => p.id === user.id)
      return {
        id: user.id,
        email: user.email,
        created_at: user.created_at,
        profile
      }
    })

    return new Response(
      JSON.stringify({
        stats: {
          totalUsers,
          proUsers,
          totalCaptures,
          totalPayments
        },
        users: usersWithProfiles
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})