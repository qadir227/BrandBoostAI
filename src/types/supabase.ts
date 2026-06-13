export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          updated_at?: string;
        };
      };
      brand_profiles: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          website_url: string | null;
          brand_voice: string | null;
          visual_identity: string | null;
          messaging_patterns: string | null;
          raw_analysis: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          website_url?: string | null;
          brand_voice?: string | null;
          visual_identity?: string | null;
          messaging_patterns?: string | null;
          raw_analysis?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          website_url?: string | null;
          brand_voice?: string | null;
          visual_identity?: string | null;
          messaging_patterns?: string | null;
          raw_analysis?: string | null;
          updated_at?: string;
        };
      };
      generated_posts: {
        Row: {
          id: string;
          user_id: string;
          brand_profile_id: string | null;
          post_intent: string;
          platform: string;
          caption: string | null;
          text_overlay: string | null;
          background_image_description: string | null;
          status: 'draft' | 'published';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          brand_profile_id?: string | null;
          post_intent: string;
          platform: string;
          caption?: string | null;
          text_overlay?: string | null;
          background_image_description?: string | null;
          status?: 'draft' | 'published';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          brand_profile_id?: string | null;
          post_intent?: string;
          platform?: string;
          caption?: string | null;
          text_overlay?: string | null;
          background_image_description?: string | null;
          status?: 'draft' | 'published';
          updated_at?: string;
        };
      };
    };
  };
};

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type BrandProfile = Database['public']['Tables']['brand_profiles']['Row'];
export type GeneratedPost = Database['public']['Tables']['generated_posts']['Row'];
