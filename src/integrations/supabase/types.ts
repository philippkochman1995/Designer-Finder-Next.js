export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      contact_requests: {
        Row: {
          created_at: string
          designer_id: string
          id: string
          is_read: boolean
          message: string
          sender_email: string
          sender_name: string
        }
        Insert: {
          created_at?: string
          designer_id: string
          id?: string
          is_read?: boolean
          message: string
          sender_email: string
          sender_name: string
        }
        Update: {
          created_at?: string
          designer_id?: string
          id?: string
          is_read?: boolean
          message?: string
          sender_email?: string
          sender_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_requests_designer_id_fkey"
            columns: ["designer_id"]
            isOneToOne: false
            referencedRelation: "designer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      designer_profiles: {
        Row: {
          bio: string | null
          budget_level: Database["public"]["Enums"]["budget_level_type"]
          bundesland: string | null
          city: string | null
          created_at: string
          experience_verified: boolean
          full_name: string | null
          id: string
          is_award_winner: boolean
          is_student: boolean
          is_verified: boolean
          is_visible: boolean
          market: Database["public"]["Enums"]["market_type"]
          membership_tier: Database["public"]["Enums"]["membership_tier_type"]
          postal_code: string | null
          profession: Database["public"]["Enums"]["profession_type"] | null
          show_award_winner: boolean
          show_student: boolean
          slug: string | null
          street: string | null
          tagline: string | null
          updated_at: string
          user_id: string
          website: string | null
          years_experience: string | null
        }
        Insert: {
          bio?: string | null
          budget_level?: Database["public"]["Enums"]["budget_level_type"]
          bundesland?: string | null
          city?: string | null
          created_at?: string
          experience_verified?: boolean
          full_name?: string | null
          id?: string
          is_award_winner?: boolean
          is_student?: boolean
          is_verified?: boolean
          is_visible?: boolean
          market?: Database["public"]["Enums"]["market_type"]
          membership_tier?: Database["public"]["Enums"]["membership_tier_type"]
          postal_code?: string | null
          profession?: Database["public"]["Enums"]["profession_type"] | null
          show_award_winner?: boolean
          show_student?: boolean
          slug?: string | null
          street?: string | null
          tagline?: string | null
          updated_at?: string
          user_id: string
          website?: string | null
          years_experience?: string | null
        }
        Update: {
          bio?: string | null
          budget_level?: Database["public"]["Enums"]["budget_level_type"]
          bundesland?: string | null
          city?: string | null
          created_at?: string
          experience_verified?: boolean
          full_name?: string | null
          id?: string
          is_award_winner?: boolean
          is_student?: boolean
          is_verified?: boolean
          is_visible?: boolean
          market?: Database["public"]["Enums"]["market_type"]
          membership_tier?: Database["public"]["Enums"]["membership_tier_type"]
          postal_code?: string | null
          profession?: Database["public"]["Enums"]["profession_type"] | null
          show_award_winner?: boolean
          show_student?: boolean
          slug?: string | null
          street?: string | null
          tagline?: string | null
          updated_at?: string
          user_id?: string
          website?: string | null
          years_experience?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "designer_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string
          designer_id: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          designer_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          designer_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_designer_id_fkey"
            columns: ["designer_id"]
            isOneToOne: false
            referencedRelation: "designer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      hero_images: {
        Row: {
          created_at: string
          designer_id: string
          id: string
          image_url: string
          is_active: boolean
        }
        Insert: {
          created_at?: string
          designer_id: string
          id?: string
          image_url: string
          is_active?: boolean
        }
        Update: {
          created_at?: string
          designer_id?: string
          id?: string
          image_url?: string
          is_active?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "hero_images_designer_id_fkey"
            columns: ["designer_id"]
            isOneToOne: false
            referencedRelation: "designer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_images: {
        Row: {
          created_at: string
          description: string | null
          designer_id: string
          display_order: number
          id: string
          image_url: string
          industry: Database["public"]["Enums"]["industry_type"]
          title: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          designer_id: string
          display_order?: number
          id?: string
          image_url: string
          industry: Database["public"]["Enums"]["industry_type"]
          title?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          designer_id?: string
          display_order?: number
          id?: string
          image_url?: string
          industry?: Database["public"]["Enums"]["industry_type"]
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_images_designer_id_fkey"
            columns: ["designer_id"]
            isOneToOne: false
            referencedRelation: "designer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_analytics: {
        Row: {
          created_at: string
          designer_id: string
          event_type: Database["public"]["Enums"]["profile_event_type"]
          id: string
          metadata: Json | null
          session_id: string
          viewer_id: string | null
        }
        Insert: {
          created_at?: string
          designer_id: string
          event_type: Database["public"]["Enums"]["profile_event_type"]
          id?: string
          metadata?: Json | null
          session_id: string
          viewer_id?: string | null
        }
        Update: {
          created_at?: string
          designer_id?: string
          event_type?: Database["public"]["Enums"]["profile_event_type"]
          id?: string
          metadata?: Json | null
          session_id?: string
          viewer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profile_analytics_designer_id_fkey"
            columns: ["designer_id"]
            isOneToOne: false
            referencedRelation: "designer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_analytics_viewer_id_fkey"
            columns: ["viewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_analytics_daily: {
        Row: {
          clicks: number
          contacts: number
          date: string
          designer_id: string
          favorites: number
          page_ones: number
          slideshows: number
          views: number
        }
        Insert: {
          clicks?: number
          contacts?: number
          date: string
          designer_id: string
          favorites?: number
          page_ones?: number
          slideshows?: number
          views?: number
        }
        Update: {
          clicks?: number
          contacts?: number
          date?: string
          designer_id?: string
          favorites?: number
          page_ones?: number
          slideshows?: number
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "profile_analytics_daily_designer_id_fkey"
            columns: ["designer_id"]
            isOneToOne: false
            referencedRelation: "designer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      shared_lists: {
        Row: {
          created_at: string
          designer_ids: string[]
          expires_at: string | null
          id: string
          share_code: string
        }
        Insert: {
          created_at?: string
          designer_ids: string[]
          expires_at?: string | null
          id?: string
          share_code: string
        }
        Update: {
          created_at?: string
          designer_ids?: string[]
          expires_at?: string | null
          id?: string
          share_code?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string
          current_period_end: string | null
          designer_id: string
          id: string
          price_id: string | null
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_period_end?: string | null
          designer_id: string
          id?: string
          price_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_period_end?: string | null
          designer_id?: string
          id?: string
          price_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_designer_id_fkey"
            columns: ["designer_id"]
            isOneToOne: true
            referencedRelation: "designer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_requests: {
        Row: {
          admin_notes: string | null
          approved_at: string | null
          designer_id: string
          document_url: string
          id: string
          reviewed_at: string | null
          status: Database["public"]["Enums"]["verification_status"]
          submitted_at: string
          type: Database["public"]["Enums"]["verification_type"]
          years_experience_value: string | null
        }
        Insert: {
          admin_notes?: string | null
          approved_at?: string | null
          designer_id: string
          document_url: string
          id?: string
          reviewed_at?: string | null
          status?: Database["public"]["Enums"]["verification_status"]
          submitted_at?: string
          type: Database["public"]["Enums"]["verification_type"]
          years_experience_value?: string | null
        }
        Update: {
          admin_notes?: string | null
          approved_at?: string | null
          designer_id?: string
          document_url?: string
          id?: string
          reviewed_at?: string | null
          status?: Database["public"]["Enums"]["verification_status"]
          submitted_at?: string
          type?: Database["public"]["Enums"]["verification_type"]
          years_experience_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "verification_requests_designer_id_fkey"
            columns: ["designer_id"]
            isOneToOne: false
            referencedRelation: "designer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      aggregate_and_cleanup_analytics: { Args: never; Returns: Json }
      check_profile_completeness: {
        Args: { designer_profile_id: string }
        Returns: boolean
      }
      check_website_domain_unique: {
        Args: { p_current_designer_id: string; p_website: string }
        Returns: boolean
      }
      expire_student_verifications: { Args: never; Returns: Json }
      extract_root_domain: { Args: { p_url: string }; Returns: string }
      generate_designer_slug: { Args: { p_user_id: string }; Returns: string }
      get_designer_stats: {
        Args: { p_days?: number; p_designer_id: string }
        Returns: {
          clicks: number
          contacts: number
          favorites: number
          page_ones: number
          prev_clicks: number
          prev_contacts: number
          prev_favorites: number
          prev_page_ones: number
          prev_slideshows: number
          prev_views: number
          slideshows: number
          views: number
        }[]
      }
      get_public_designer_profiles: {
        Args: { designer_ids: string[] }
        Returns: {
          avatar_url: string
          designer_id: string
          full_name: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      owns_designer_profile: {
        Args: { _designer_id: string; _user_id: string }
        Returns: boolean
      }
      register_as_designer: { Args: never; Returns: undefined }
      search_designers_by_name: {
        Args: { search_term: string }
        Returns: {
          designer_id: string
          similarity_score: number
        }[]
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      app_role: "admin" | "designer" | "customer"
      budget_level_type: "€" | "€€" | "€€€"
      industry_type:
        | "events"
        | "finanzen_recht"
        | "gesundheit"
        | "handel"
        | "handwerk"
        | "immobilien"
        | "kunst_kultur"
        | "mode"
        | "soziales"
        | "technologie"
        | "tourismus_gastronomie"
        | "umwelt"
      market_type: "AT" | "DE"
      membership_tier_type: "free" | "plus" | "studio" | "agency"
      profession_type:
        | "grafikdesign"
        | "webdesign"
        | "animation"
        | "illustration"
        | "fotografie"
        | "videografie"
        | "3d_artist"
      profile_event_type:
        | "view"
        | "page_one"
        | "slideshow"
        | "click"
        | "contact"
        | "favorite"
      verification_status: "pending" | "approved" | "rejected"
      verification_type: "experience" | "student" | "award_winner"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "designer", "customer"],
      budget_level_type: ["€", "€€", "€€€"],
      industry_type: [
        "events",
        "finanzen_recht",
        "gesundheit",
        "handel",
        "handwerk",
        "immobilien",
        "kunst_kultur",
        "mode",
        "soziales",
        "technologie",
        "tourismus_gastronomie",
        "umwelt",
      ],
      market_type: ["AT", "DE"],
      membership_tier_type: ["free", "plus", "studio", "agency"],
      profession_type: [
        "grafikdesign",
        "webdesign",
        "animation",
        "illustration",
        "fotografie",
        "videografie",
        "3d_artist",
      ],
      profile_event_type: [
        "view",
        "page_one",
        "slideshow",
        "click",
        "contact",
        "favorite",
      ],
      verification_status: ["pending", "approved", "rejected"],
      verification_type: ["experience", "student", "award_winner"],
    },
  },
} as const
