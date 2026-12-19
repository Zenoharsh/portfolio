import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The Vercel ↔ Supabase integration sets these. Newer projects expose a
// "publishable" key, older ones an "anon" key; either works for the browser.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const SCREENSHOT_BUCKET = "project-images";

let browserClient: SupabaseClient | null = null;

/** Browser client (session kept in localStorage). Null when env is missing. */
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  if (!browserClient) {
    browserClient = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  }
  return browserClient;
}

export type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  filter_ids: string[];
  href: string | null;
  github_url: string | null;
  live_url: string | null;
  images: string[];
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type MessageRow = {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  created_at: string;
};
