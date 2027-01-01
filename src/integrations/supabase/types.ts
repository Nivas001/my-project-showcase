export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15";
  };
  public: {
    Tables: {
      certificates: {
        Row: {
          created_at: string;
          credential_url: string | null;
          id: string;
          images: string[];
          issued_on: string;
          issuer: string;
          sort_order: number;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          credential_url?: string | null;
          id?: string;
          images?: string[];
          issued_on?: string;
          issuer?: string;
          sort_order?: number;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          credential_url?: string | null;
          id?: string;
          images?: string[];
          issued_on?: string;
          issuer?: string;
          sort_order?: number;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      experiences: {
        Row: {
          company: string;
          company_url: string | null;
          created_at: string;
          employment_type: string;
          end_date: string;
          highlights: string[];
          id: string;
          is_current: boolean;
          location: string;
          role: string;
          sort_order: number;
          start_date: string;
          summary: string;
          tech: string[];
          updated_at: string;
        };
        Insert: {
          company?: string;
          company_url?: string | null;
          created_at?: string;
          employment_type?: string;
          end_date?: string;
          highlights?: string[];
          id?: string;
          is_current?: boolean;
          location?: string;
          role: string;
          sort_order?: number;
          start_date?: string;
          summary?: string;
          tech?: string[];
          updated_at?: string;
        };
        Update: {
          company?: string;
          company_url?: string | null;
          created_at?: string;
          employment_type?: string;
          end_date?: string;
          highlights?: string[];
          id?: string;
          is_current?: boolean;
          location?: string;
          role?: string;
          sort_order?: number;
          start_date?: string;
          summary?: string;
          tech?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
      game_scores: {
        Row: {
          created_at: string;
          game: string;
          id: string;
          nickname: string;
          score: number;
        };
        Insert: {
          created_at?: string;
          game: string;
          id?: string;
          nickname: string;
          score: number;
        };
        Update: {
          created_at?: string;
          game?: string;
          id?: string;
          nickname?: string;
          score?: number;
        };
        Relationships: [];
      };
      horror_runs: {
        Row: {
          choices: string[];
          created_at: string;
          duration_seconds: number;
          ending: string;
          id: string;
          nickname: string;
          outcome: string;
          story: string;
        };
        Insert: {
          choices?: string[];
          created_at?: string;
          duration_seconds?: number;
          ending: string;
          id?: string;
          nickname?: string;
          outcome?: string;
          story: string;
        };
        Update: {
          choices?: string[];
          created_at?: string;
          duration_seconds?: number;
          ending?: string;
          id?: string;
          nickname?: string;
          outcome?: string;
          story?: string;
        };
        Relationships: [];
      };
      notes: {
        Row: {
          author_email: string;
          author_name: string;
          body: string;
          created_at: string;
          hidden: boolean;
          id: string;
          pinned: boolean;
          tint: string;
          title: string;
        };
        Insert: {
          author_email: string;
          author_name: string;
          body?: string;
          created_at?: string;
          hidden?: boolean;
          id?: string;
          pinned?: boolean;
          tint?: string;
          title?: string;
        };
        Update: {
          author_email?: string;
          author_name?: string;
          body?: string;
          created_at?: string;
          hidden?: boolean;
          id?: string;
          pinned?: boolean;
          tint?: string;
          title?: string;
        };
        Relationships: [];
      };
      paintings: {
        Row: {
          artist_email: string;
          artist_name: string;
          created_at: string;
          featured: boolean;
          height: number;
          hidden: boolean;
          id: string;
          image: string;
          rating: number | null;
          rating_note: string | null;
          seconds: number;
          strokes: number;
          title: string;
          width: number;
        };
        Insert: {
          artist_email: string;
          artist_name: string;
          created_at?: string;
          featured?: boolean;
          height?: number;
          hidden?: boolean;
          id?: string;
          image: string;
          rating?: number | null;
          rating_note?: string | null;
          seconds?: number;
          strokes?: number;
          title?: string;
          width?: number;
        };
        Update: {
          artist_email?: string;
          artist_name?: string;
          created_at?: string;
          featured?: boolean;
          height?: number;
          hidden?: boolean;
          id?: string;
          image?: string;
          rating?: number | null;
          rating_note?: string | null;
          seconds?: number;
          strokes?: number;
          title?: string;
          width?: number;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          category: string;
          created_at: string;
          description: string;
          designs: string[];
          doc_path: string | null;
          doc_url: string | null;
          decisions: Json;
          downloads: Json;
          featured: boolean;
          github_url: string | null;
          github_visibility: string;
          highlights: string[];
          id: string;
          live_url: string | null;
          period: string;
          role: string;
          screenshots: string[];
          slides_path: string | null;
          slides_url: string | null;
          slug: string;
          sort_order: number;
          summary: string;
          tech: string[];
          title: string;
          updated_at: string;
          video_url: string | null;
        };
        Insert: {
          category?: string;
          created_at?: string;
          description?: string;
          designs?: string[];
          doc_path?: string | null;
          doc_url?: string | null;
          decisions?: Json;
          downloads?: Json;
          featured?: boolean;
          github_url?: string | null;
          github_visibility?: string;
          highlights?: string[];
          id?: string;
          live_url?: string | null;
          period?: string;
          role?: string;
          screenshots?: string[];
          slides_path?: string | null;
          slides_url?: string | null;
          slug: string;
          sort_order?: number;
          summary?: string;
          tech?: string[];
          title: string;
          updated_at?: string;
          video_url?: string | null;
        };
        Update: {
          category?: string;
          created_at?: string;
          description?: string;
          designs?: string[];
          doc_path?: string | null;
          doc_url?: string | null;
          decisions?: Json;
          downloads?: Json;
          featured?: boolean;
          github_url?: string | null;
          github_visibility?: string;
          highlights?: string[];
          id?: string;
          live_url?: string | null;
          period?: string;
          role?: string;
          screenshots?: string[];
          slides_path?: string | null;
          slides_url?: string | null;
          slug?: string;
          sort_order?: number;
          summary?: string;
          tech?: string[];
          title?: string;
          updated_at?: string;
          video_url?: string | null;
        };
        Relationships: [];
      };
      skill_groups: {
        Row: {
          created_at: string;
          id: string;
          items: string[];
          name: string;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          items?: string[];
          name: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          items?: string[];
          name?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      admin_list_notes: {
        Args: Record<PropertyKey, never>;
        Returns: Database["public"]["Tables"]["notes"]["Row"][];
      };
      admin_list_paintings: {
        Args: Record<PropertyKey, never>;
        Returns: Database["public"]["Tables"]["paintings"]["Row"][];
      };
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: "admin" | "user";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const;
