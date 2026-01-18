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
      accounts: {
        Row: {
          account_name: string
          account_number: string | null
          account_type: Database["public"]["Enums"]["account_type_enum"]
          balance: number | null
          created_at: string | null
          currency: string | null
          id: string
          is_active: boolean | null
          last_synced: string | null
          provider: string | null
          sync_enabled: boolean | null
          update_frequency: string | null
          updated_at: string | null
          user_id: string
          visuals: Json | null
        }
        Insert: {
          account_name: string
          account_number?: string | null
          account_type: Database["public"]["Enums"]["account_type_enum"]
          balance?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          is_active?: boolean | null
          last_synced?: string | null
          provider?: string | null
          sync_enabled?: boolean | null
          update_frequency?: string | null
          updated_at?: string | null
          user_id: string
          visuals?: Json | null
        }
        Update: {
          account_name?: string
          account_number?: string | null
          account_type?: Database["public"]["Enums"]["account_type_enum"]
          balance?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          is_active?: boolean | null
          last_synced?: string | null
          provider?: string | null
          sync_enabled?: boolean | null
          update_frequency?: string | null
          updated_at?: string | null
          user_id?: string
          visuals?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_conversations: {
        Row: {
          context: Json | null
          created_at: string | null
          id: string
          message: string
          message_type: Database["public"]["Enums"]["ai_msg_type_enum"]
          user_id: string
        }
        Insert: {
          context?: Json | null
          created_at?: string | null
          id?: string
          message: string
          message_type: Database["public"]["Enums"]["ai_msg_type_enum"]
          user_id: string
        }
        Update: {
          context?: Json | null
          created_at?: string | null
          id?: string
          message?: string
          message_type?: Database["public"]["Enums"]["ai_msg_type_enum"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_conversations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets: {
        Row: {
          alert_threshold: number | null
          amount: number
          category_id: string
          created_at: string | null
          end_date: string | null
          id: string
          period: Database["public"]["Enums"]["budget_period_enum"] | null
          rollover_enabled: boolean | null
          spent: number | null
          start_date: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          alert_threshold?: number | null
          amount: number
          category_id: string
          created_at?: string | null
          end_date?: string | null
          id?: string
          period?: Database["public"]["Enums"]["budget_period_enum"] | null
          rollover_enabled?: boolean | null
          spent?: number | null
          start_date: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          alert_threshold?: number | null
          amount?: number
          category_id?: string
          created_at?: string | null
          end_date?: string | null
          id?: string
          period?: Database["public"]["Enums"]["budget_period_enum"] | null
          rollover_enabled?: boolean | null
          spent?: number | null
          start_date?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "budgets_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budgets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          budget_limit: number | null
          color: string | null
          created_at: string | null
          icon: string | null
          id: string
          is_system: boolean | null
          name: string
          type: Database["public"]["Enums"]["category_type_enum"]
          user_id: string
        }
        Insert: {
          budget_limit?: number | null
          color?: string | null
          created_at?: string | null
          icon?: string | null
          id?: string
          is_system?: boolean | null
          name: string
          type: Database["public"]["Enums"]["category_type_enum"]
          user_id: string
        }
        Update: {
          budget_limit?: number | null
          color?: string | null
          created_at?: string | null
          icon?: string | null
          id?: string
          is_system?: boolean | null
          name?: string
          type?: Database["public"]["Enums"]["category_type_enum"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          contribution_amount: number | null
          contribution_frequency:
            | Database["public"]["Enums"]["contribution_freq_enum"]
            | null
          created_at: string | null
          current_amount: number | null
          goal_type: Database["public"]["Enums"]["goal_type_enum"]
          id: string
          is_achieved: boolean | null
          name: string
          target_amount: number
          target_date: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          contribution_amount?: number | null
          contribution_frequency?:
            | Database["public"]["Enums"]["contribution_freq_enum"]
            | null
          created_at?: string | null
          current_amount?: number | null
          goal_type: Database["public"]["Enums"]["goal_type_enum"]
          id?: string
          is_achieved?: boolean | null
          name: string
          target_amount: number
          target_date?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          contribution_amount?: number | null
          contribution_frequency?:
            | Database["public"]["Enums"]["contribution_freq_enum"]
            | null
          created_at?: string | null
          current_amount?: number | null
          goal_type?: Database["public"]["Enums"]["goal_type_enum"]
          id?: string
          is_achieved?: boolean | null
          name?: string
          target_amount?: number
          target_date?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      investments: {
        Row: {
          asset_name: string
          average_buy_price: number | null
          created_at: string | null
          current_price: number | null
          id: string
          investment_type: Database["public"]["Enums"]["investment_type_enum"]
          quantity: number
          symbol: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          asset_name: string
          average_buy_price?: number | null
          created_at?: string | null
          current_price?: number | null
          id?: string
          investment_type: Database["public"]["Enums"]["investment_type_enum"]
          quantity: number
          symbol: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          asset_name?: string
          average_buy_price?: number | null
          created_at?: string | null
          current_price?: number | null
          id?: string
          investment_type?: Database["public"]["Enums"]["investment_type_enum"]
          quantity?: number
          symbol?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "investments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string | null
          id: string
          is_read: boolean | null
          message: string
          notification_type: Database["public"]["Enums"]["notif_type_enum"]
          title: string
          user_id: string
        }
        Insert: {
          action_url?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          notification_type: Database["public"]["Enums"]["notif_type_enum"]
          title: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          notification_type?: Database["public"]["Enums"]["notif_type_enum"]
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      recurring_transactions: {
        Row: {
          account_id: string | null
          amount: number
          category_id: string | null
          created_at: string | null
          description: string | null
          frequency: Database["public"]["Enums"]["recurring_frequency_enum"]
          id: string
          is_active: boolean | null
          merchant: string | null
          next_occurrence: string
          transaction_type: Database["public"]["Enums"]["transaction_type_enum"]
          user_id: string
        }
        Insert: {
          account_id?: string | null
          amount: number
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          frequency: Database["public"]["Enums"]["recurring_frequency_enum"]
          id?: string
          is_active?: boolean | null
          merchant?: string | null
          next_occurrence: string
          transaction_type: Database["public"]["Enums"]["transaction_type_enum"]
          user_id: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          frequency?: Database["public"]["Enums"]["recurring_frequency_enum"]
          id?: string
          is_active?: boolean | null
          merchant?: string | null
          next_occurrence?: string
          transaction_type?: Database["public"]["Enums"]["transaction_type_enum"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recurring_transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          amount: number
          billing_frequency: Database["public"]["Enums"]["billing_freq_enum"]
          cancellation_link: string | null
          created_at: string | null
          currency: string | null
          id: string
          is_active: boolean | null
          next_billing_date: string
          potential_saving_amount: number | null
          renewal_date: string | null
          service_name: string
          start_date: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount: number
          billing_frequency: Database["public"]["Enums"]["billing_freq_enum"]
          cancellation_link?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string
          is_active?: boolean | null
          next_billing_date: string
          potential_saving_amount?: number | null
          renewal_date?: string | null
          service_name: string
          start_date: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          billing_frequency?: Database["public"]["Enums"]["billing_freq_enum"]
          cancellation_link?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string
          is_active?: boolean | null
          next_billing_date?: string
          potential_saving_amount?: number | null
          renewal_date?: string | null
          service_name?: string
          start_date?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          account_id: string | null
          amount: number
          category_id: string | null
          created_at: string | null
          currency: string | null
          description: string | null
          id: string
          is_recurring: boolean | null
          is_verified: boolean | null
          merchant: string | null
          receipt_url: string | null
          transaction_date: string
          transaction_type: Database["public"]["Enums"]["transaction_type_enum"]
          updated_at: string | null
          user_id: string
        }
        Insert: {
          account_id?: string | null
          amount: number
          category_id?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          id?: string
          is_recurring?: boolean | null
          is_verified?: boolean | null
          merchant?: string | null
          receipt_url?: string | null
          transaction_date: string
          transaction_type: Database["public"]["Enums"]["transaction_type_enum"]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          category_id?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          id?: string
          is_recurring?: boolean | null
          is_verified?: boolean | null
          merchant?: string | null
          receipt_url?: string | null
          transaction_date?: string
          transaction_type?: Database["public"]["Enums"]["transaction_type_enum"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          biometric_enabled: boolean | null
          created_at: string | null
          email: string
          first_name: string | null
          id: string
          last_login: string | null
          last_name: string | null
          parent_user_id: string | null
          permissions: Json | null
          role: Database["public"]["Enums"]["user_role_type"] | null
          two_fa_enabled: boolean | null
          updated_at: string | null
          vault_password_hash: string | null
        }
        Insert: {
          biometric_enabled?: boolean | null
          created_at?: string | null
          email: string
          first_name?: string | null
          id: string
          last_login?: string | null
          last_name?: string | null
          parent_user_id?: string | null
          permissions?: Json | null
          role?: Database["public"]["Enums"]["user_role_type"] | null
          two_fa_enabled?: boolean | null
          updated_at?: string | null
          vault_password_hash?: string | null
        }
        Update: {
          biometric_enabled?: boolean | null
          created_at?: string | null
          email?: string
          first_name?: string | null
          id?: string
          last_login?: string | null
          last_name?: string | null
          parent_user_id?: string | null
          permissions?: Json | null
          role?: Database["public"]["Enums"]["user_role_type"] | null
          two_fa_enabled?: boolean | null
          updated_at?: string | null
          vault_password_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      vault_items: {
        Row: {
          created_at: string | null
          encrypted_data: string
          id: string
          item_type: Database["public"]["Enums"]["vault_item_type_enum"]
          name: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          encrypted_data: string
          id?: string
          item_type: Database["public"]["Enums"]["vault_item_type_enum"]
          name: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          encrypted_data?: string
          id?: string
          item_type?: Database["public"]["Enums"]["vault_item_type_enum"]
          name?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vault_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      sync_user_profile: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      account_type_enum:
        | "checking"
        | "savings"
        | "credit_card"
        | "investment"
        | "wallet"
      ai_msg_type_enum: "user" | "assistant"
      billing_freq_enum: "monthly" | "yearly" | "quarterly"
      budget_period_enum: "weekly" | "monthly" | "yearly"
      category_type_enum: "income" | "expense"
      contribution_freq_enum: "weekly" | "monthly"
      goal_type_enum: "savings" | "sinking_fund" | "debt_payoff"
      investment_type_enum:
        | "stock"
        | "crypto"
        | "etf"
        | "mutual_fund"
        | "bond"
        | "real_estate"
      notif_type_enum:
        | "budget_alert"
        | "bill_reminder"
        | "goal_progress"
        | "unusual_transaction"
        | "ai_insight"
      recurring_frequency_enum: "daily" | "weekly" | "monthly" | "yearly"
      transaction_type_enum: "income" | "expense" | "transfer"
      user_role_type: "primary" | "sub_user"
      vault_item_type_enum: "subscription_login" | "receipt" | "document"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[keyof Omit<Database, "__InternalSupabase">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Omit<Database, "__InternalSupabase"> },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Omit<Database, "__InternalSupabase">
  }
    ? keyof (Omit<Database, "__InternalSupabase">[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Omit<Database, "__InternalSupabase">[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Omit<Database, "__InternalSupabase"> }
  ? (Omit<Database, "__InternalSupabase">[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Omit<Database, "__InternalSupabase">[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Omit<Database, "__InternalSupabase"> },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Omit<Database, "__InternalSupabase">
  }
    ? keyof Omit<Database, "__InternalSupabase">[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Omit<Database, "__InternalSupabase"> }
  ? Omit<Database, "__InternalSupabase">[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Omit<Database, "__InternalSupabase"> },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Omit<Database, "__InternalSupabase">
  }
    ? keyof Omit<Database, "__InternalSupabase">[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Omit<Database, "__InternalSupabase"> }
  ? Omit<Database, "__InternalSupabase">[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Omit<Database, "__InternalSupabase"> },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Omit<Database, "__InternalSupabase">
  }
    ? keyof Omit<Database, "__InternalSupabase">[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Omit<Database, "__InternalSupabase"> }
  ? Omit<Database, "__InternalSupabase">[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Omit<Database, "__InternalSupabase"> },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Omit<Database, "__InternalSupabase">
  }
    ? keyof Omit<Database, "__InternalSupabase">[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof Omit<Database, "__InternalSupabase">
}
  ? Omit<Database, "__InternalSupabase">[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      account_type_enum: [
        "checking",
        "savings",
        "credit_card",
        "investment",
        "wallet",
      ],
      ai_msg_type_enum: ["user", "assistant"],
      billing_freq_enum: ["monthly", "yearly", "quarterly"],
      budget_period_enum: ["weekly", "monthly", "yearly"],
      category_type_enum: ["income", "expense"],
      contribution_freq_enum: ["weekly", "monthly"],
      goal_type_enum: ["savings", "sinking_fund", "debt_payoff"],
      investment_type_enum: [
        "stock",
        "crypto",
        "etf",
        "mutual_fund",
        "bond",
        "real_estate",
      ],
      notif_type_enum: [
        "budget_alert",
        "bill_reminder",
        "goal_progress",
        "unusual_transaction",
        "ai_insight",
      ],
      recurring_frequency_enum: ["daily", "weekly", "monthly", "yearly"],
      transaction_type_enum: ["income", "expense", "transfer"],
      user_role_type: ["primary", "sub_user"],
      vault_item_type_enum: ["subscription_login", "receipt", "document"],
    },
  },
} as const
