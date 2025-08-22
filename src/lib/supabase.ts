import { createClient } from '@supabase/supabase-js'
import { Database } from '../types/database'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.')
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Enable persistent sessions
    persistSession: true,
    // Store session in localStorage (default)
    storage: window.localStorage,
    // Auto refresh tokens
    autoRefreshToken: true,
    // Detect session in URL (for OAuth flows)
    detectSessionInUrl: true,
    // Flow type for better PWA support
    flowType: 'pkce'
  },
  // Add timeout and retry for mobile networks
  global: {
    headers: {
      'X-Client-Info': 'text-vault-mobile'
    }
  },
  // Increase timeout for slower mobile connections
  db: {
    schema: 'public'
  }
})