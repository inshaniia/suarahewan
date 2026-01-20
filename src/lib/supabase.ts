import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Question {
  id: string;
  name: string;
  sound_url: string;
  image_1_url: string;
  image_1_correct: boolean;
  image_2_url: string;
  image_2_correct: boolean;
  order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FeedbackSounds {
  id: string;
  correct_sound_url: string | null;
  incorrect_sound_url: string | null;
  created_at: string;
  updated_at: string;
}
