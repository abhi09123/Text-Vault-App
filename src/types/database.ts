export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          plan: 'free' | 'pro'
          messages_count: number
          billing_cycle: 'monthly' | 'yearly'
          created_at: string | null
          updated_at: string | null
          trial_used: boolean
        }
        Insert: {
          id: string
          plan?: 'free' | 'pro'
          messages_count?: number
          billing_cycle?: 'monthly' | 'yearly'
          created_at?: string | null
          updated_at?: string | null
          trial_used?: boolean
        }
        Update: {
          id?: string
          plan?: 'free' | 'pro'
          messages_count?: number
          billing_cycle?: 'monthly' | 'yearly'
          created_at?: string | null
          updated_at?: string | null
          trial_used?: boolean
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