"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function isSupabaseConfigured() {
  return Boolean(url && key);
}

let client: SupabaseClient | null = null;

/** Returns null when accounts are not configured; the app then runs in guest mode only. */
export function supabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  client ??= createClient(url!, key!, { auth: { persistSession: true, autoRefreshToken: true } });
  return client;
}
