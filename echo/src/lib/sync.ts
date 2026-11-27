"use client";

import { supabase } from "./supabase";
import { actions } from "./state/store";

/**
 * Phase 2 sync: the whole validated state is stored as one private snapshot
 * per user (table echo_snapshots, protected by row level security). Loading
 * runs the same schema validation as a file import.
 */
export async function pushSnapshot(): Promise<{ ok: true } | { ok: false; error: string }> {
  const sb = supabase();
  if (!sb) return { ok: false, error: "Accounts are not configured." };
  if (actions.isDemo()) return { ok: false, error: "Demo data can't be saved to an account." };
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return { ok: false, error: "Please sign in first." };
  const payload = JSON.parse(actions.exportJson());
  const { error } = await sb.from("echo_snapshots").upsert({ user_id: u.user.id, data: payload.data, updated_at: new Date().toISOString() });
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function pullSnapshot(): Promise<{ ok: true } | { ok: false; error: string }> {
  const sb = supabase();
  if (!sb) return { ok: false, error: "Accounts are not configured." };
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return { ok: false, error: "Please sign in first." };
  const { data, error } = await sb.from("echo_snapshots").select("data").eq("user_id", u.user.id).maybeSingle();
  if (error) return { ok: false, error: error.message };
  if (!data) return { ok: false, error: "No saved history yet." };
  const r = actions.importJson(JSON.stringify({ data: data.data }));
  return r.ok ? { ok: true } : { ok: false, error: r.error ?? "Saved data couldn't be read." };
}
