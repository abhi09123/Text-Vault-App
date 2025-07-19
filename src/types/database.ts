export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          plan: 'free' | 'pro'
          messages_count: number
          billing_cycle: 'monthly' | 'yearly' | null
          billing_cycle: 'monthly' | 'yearly'
          created_at: string | null
          updated_at: string | null
          payment_status: string | null
          payu_sub_id: string | null
          sub_started_at: string | null
          sub_expires_at: string | null
          is_active: boolean | null
          trial_used: boolean | null
        }
        Insert: {
          id: string
          plan?: 'free' | 'pro'
          messages_count?: number
          billing_cycle?: 'monthly' | 'yearly' | null
          billing_cycle?: 'monthly' | 'yearly'
          created_at?: string | null
          updated_at?: string | null
          payment_status?: string | null
          payu_sub_id?: string | null
          sub_started_at?: string | null
          sub_expires_at?: string | null
          is_active?: boolean | null
          trial_used?: boolean | null
        }
        Update: {
          id?: string
          plan?: 'free' | 'pro'
          messages_count?: number
          billing_cycle?: 'monthly' | 'yearly' | null
          billing_cycle?: 'monthly' | 'yearly'
          created_at?: string | null
          updated_at?: string | null
          payment_status?: string | null
          payu_sub_id?: string | null
          sub_started_at?: string | null
          sub_expires_at?: string | null
          is_active?: boolean | null
          trial_used?: boolean | null
        }
      }
      folders: {
        Row: {
          id: string
          user_id: string
          name: string
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          created_at?: string | null
          updated_at?: string | null
        }
      }
      captures: {
        Row: {
          id: string
          user_id: string
          title: string
          content: string
          source_url: string | null
          folder_id: string | null
          tags: string[] | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          title?: string
          content: string
          source_url?: string | null
          folder_id?: string | null
          tags?: string[] | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          content?: string
          source_url?: string | null
          folder_id?: string | null
          tags?: string[] | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

export type Capture = Database['public']['Tables']['captures']['Row']
export type Folder = Database['public']['Tables']['folders']['Row']
export type Profile = Database['public']['Tables']['profiles']['Row']

export type UserPlan = 'free' | 'pro'