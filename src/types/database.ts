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
          parent_id: string | null
          color: string
          icon: string
          description: string | null
          template: string | null
          auto_tags: string[]
          is_smart: boolean
          smart_rules: any | null
          sort_order: number
          created_at: string | null
          updated_at: string | null
          is_public: boolean | null
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          parent_id?: string | null
          color?: string
          icon?: string
          description?: string | null
          template?: string | null
          auto_tags?: string[]
          is_smart?: boolean
          smart_rules?: any | null
          sort_order?: number
          created_at?: string | null
          updated_at?: string | null
          is_public?: boolean | null
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          parent_id?: string | null
          color?: string
          icon?: string
          description?: string | null
          template?: string | null
          auto_tags?: string[]
          is_smart?: boolean
          smart_rules?: any | null
          sort_order?: number
          created_at?: string | null
          updated_at?: string | null
          is_public?: boolean | null
        }
      }
      notebook_templates: {
        Row: {
          id: string
          name: string
          description: string | null
          icon: string
          color: string
          template: string
          auto_tags: string[]
          is_system: boolean
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          icon?: string
          color?: string
          template: string
          auto_tags?: string[]
          is_system?: boolean
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          icon?: string
          color?: string
          template?: string
          auto_tags?: string[]
          is_system?: boolean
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
          is_public: boolean
          public_id: string
          is_pinned: boolean
          zettel_id: string | null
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
          is_pinned?: boolean
          zettel_id?: string | null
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
          is_pinned?: boolean
          zettel_id?: string | null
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
export type NotebookTemplate = Database['public']['Tables']['notebook_templates']['Row']

export type UserPlan = 'free' | 'pro'

export interface NotebookSuggestion {
  notebook_id: string
  notebook_name: string
  confidence: number
}