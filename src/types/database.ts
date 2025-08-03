export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          plan: 'free' | 'pro'
          messages_count: number
          daily_messages_count: number
          last_message_date: string | null
          ocr_count: number
          daily_ocr_count: number
          last_ocr_date: string | null
          monthly_ocr_count: number
          last_ocr_month: string | null
          billing_cycle: 'monthly' | 'yearly' | null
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
          daily_messages_count?: number
          last_message_date?: string | null
          ocr_count?: number
          daily_ocr_count?: number
          last_ocr_date?: string | null
          monthly_ocr_count?: number
          last_ocr_month?: string | null
          billing_cycle?: 'monthly' | 'yearly' | null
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
          daily_messages_count?: number
          last_message_date?: string | null
          ocr_count?: number
          daily_ocr_count?: number
          last_ocr_date?: string | null
          monthly_ocr_count?: number
          last_ocr_month?: string | null
          billing_cycle?: 'monthly' | 'yearly' | null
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
          parent_id: string | null
          is_public: boolean | null
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          created_at?: string | null
          updated_at?: string | null
          parent_id?: string | null
          is_public?: boolean | null
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          created_at?: string | null
          updated_at?: string | null
          parent_id?: string | null
          is_public?: boolean | null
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
          is_public: boolean
          public_id: string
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
          is_public?: boolean
          public_id?: string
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
          is_public?: boolean
          public_id?: string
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
export type Folder = Database['public']['Tables']['folders']['Row'] & { children?: Folder[] }
export type Profile = Database['public']['Tables']['profiles']['Row']

export type UserPlan = 'free' | 'pro'