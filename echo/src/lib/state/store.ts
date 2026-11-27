"use client";

import { useSyncExternalStore } from "react";
import { appStateSchema } from "./schema";
import { answersToInputs, checkinInputs, habitsFromAnswers, makeRecord, newId } from "../history";
import { weekKey, type WeekKey } from "../periods";
import { buildDemoState } from "../demo";
import type { GoalTemplate } from "../recommendations";
import type { PlasticItem } from "../scoring/types";
import type { Answers, AppState, EventKind, Goal, Habits, LogEvent, Profile, WeeklyQuantities } from "./types";

const KEYS = { guest: "echo:guest:v1", demo: "echo:demo:v1", active: "echo:active" } as const;
type Slot = "guest" | "demo";

export function freshState(mode: AppState["mode"] = "guest"): AppState {
  return {
    schemaVersion: 1,
    mode,
    createdAt: new Date().toISOString(),
    profile: null,
    consent: { community: false },
    assessment: null,
    records: [],
    events: [],
    goals: [],
    learned: [],
  };
}

let state: AppState | null = null;
let slot: Slot = "guest";
let loaded = false;
const listeners = new Set<() => void>();

function read(key: string): AppState | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = appStateSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data as unknown as AppState;
    // Keep unreadable data instead of silently discarding it.
    localStorage.setItem(`${key}:corrupt:${Date.now()}`, raw);
    return null;
  } catch {
    return null;
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    slot = localStorage.getItem(KEYS.active) === "demo" ? "demo" : "guest";
  } catch {
    slot = "guest"; // storage blocked: run in memory
  }
  state = read(KEYS[slot]);
  if (slot === "demo" && !state) {
    state = buildDemoState();
    persist();
  }
  window.addEventListener("storage", (e) => {
    if (e.key === KEYS[slot] || e.key === KEYS.active) {
      loaded = false;
      load();
      emit();
    }
  });
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    if (state) localStorage.setItem(KEYS[slot], JSON.stringify(state));
    else localStorage.removeItem(KEYS[slot]);
    localStorage.setItem(KEYS.active, slot);
  } catch {
    // Storage full or blocked (private mode). The app keeps working in memory.
  }
}

function emit() {
  for (const l of listeners) l();
}

function set(updater: (s: AppState) => AppState) {
  load();
  const base = state ?? freshState();
  state = updater(base);
  persist();
  emit();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

type Snap = { ready: boolean; state: AppState | null };
const SERVER: Snap = { ready: false, state: null };
let snapshot: Snap | null = null;
function getSnapshot() {
  load();
  if (!snapshot || snapshot.state !== state) snapshot = { ready: true, state };
  return snapshot;
}

/** `ready` is false during server render and the first client render, so pages can show a skeleton instead of a wrong empty state. */
export function useEcho(): Snap {
  return useSyncExternalStore<Snap>(subscribe, getSnapshot, () => SERVER);
}

const now = () => new Date().toISOString();

export const actions = {
  startGuest() {
    load();
    slot = "guest";
    state = read(KEYS.guest) ?? freshState("guest");
    persist();
    emit();
  },
  startDemo() {
    load();
    slot = "demo";
    state = buildDemoState();
    persist();
    emit();
  },
  exitDemo() {
    load();
    slot = "guest";
    state = read(KEYS.guest);
    persist();
    emit();
  },
  isDemo() {
    load();
    return slot === "demo";
  },

  saveProfile(profile: Profile, community: boolean) {
    set((s) => ({ ...s, profile, consent: { community } }));
  },
  setConsent(community: boolean) {
    set((s) => ({ ...s, consent: { community } }));
  },

  updateAnswers(patch: Partial<Answers>, step?: number) {
    set((s) => {
      const a = s.assessment ?? { answers: {}, step: 0, startedAt: now(), updatedAt: now(), completedAt: null };
      return { ...s, assessment: { ...a, answers: { ...a.answers, ...patch }, step: step ?? a.step, updatedAt: now() } };
    });
  },
  setStep(step: number) {
    set((s) => {
      const a = s.assessment ?? { answers: {}, step: 0, startedAt: now(), updatedAt: now(), completedAt: null };
      return { ...s, assessment: { ...a, step, updatedAt: now() } };
    });
  },
  restartAssessment() {
    set((s) => ({ ...s, assessment: { answers: s.assessment?.answers ?? {}, step: 0, startedAt: now(), updatedAt: now(), completedAt: null } }));
  },

  /**
   * Completing the questionnaire creates (or, on a retake, adds) a baseline
   * record for this week. Earlier records are never rescored.
   */
  completeAssessment() {
    set((s) => {
      const answers = s.assessment?.answers ?? {};
      const inputs = answersToInputs(answers, s.profile?.householdSize ?? null);
      const week = weekKey(new Date());
      const rec = makeRecord(s, { week, source: "baseline", weekly: null, habits: habitsFromAnswers(answers), inputs });
      return {
        ...s,
        assessment: { ...(s.assessment ?? { answers, step: 0, startedAt: now(), updatedAt: now() }), completedAt: now() },
        records: [...s.records, rec],
      };
    });
  },

  /** Returns the new event's id, or null when an identical event was logged moments ago (double tap). */
  logEvent(kind: EventKind, qty: number, item?: PlasticItem): string | null {
    let added: string | null = null;
    set((s) => {
      const t = Date.now();
      const dup = s.events.some((e) => e.kind === kind && e.item === item && t - new Date(e.ts).getTime() < 1200);
      if (dup || !(qty > 0)) return s;
      const ev: LogEvent = { id: newId("ev"), ts: new Date(t).toISOString(), week: weekKey(t), kind, item, qty };
      added = ev.id;
      return { ...s, events: [...s.events, ev] };
    });
    return added;
  },
  removeEvent(id: string) {
    set((s) => ({ ...s, events: s.events.filter((e) => e.id !== id) }));
  },

  /** One check-in per week. Submitting again for the same week replaces it, so totals never double. */
  submitCheckin(week: WeekKey, weekly: WeeklyQuantities, habits: Habits) {
    set((s) => {
      const existing = s.records.find((r) => r.week === week && r.source === "checkin");
      const others = s.records.filter((r) => r !== existing);
      const ctx = { ...s, records: others };
      const rec = makeRecord(ctx, { week, source: "checkin", weekly, habits, id: existing?.id, inputs: checkinInputs(ctx, week, weekly, habits) });
      return { ...s, records: [...others, rec] };
    });
  },

  addGoal(t: GoalTemplate, source: Goal["source"]) {
    let id = "";
    set((s) => {
      const dup = s.goals.find((g) => !g.archived && g.metric === t.metric && g.target === t.target && g.comparator === t.comparator);
      if (dup) {
        id = dup.id;
        return s;
      }
      id = newId("goal");
      const g: Goal = { id, createdAt: now(), startWeek: weekKey(new Date()), source, archived: false, ...t };
      return { ...s, goals: [...s.goals, g] };
    });
    return id;
  },
  archiveGoal(id: string, archived = true) {
    set((s) => ({ ...s, goals: s.goals.map((g) => (g.id === id ? { ...g, archived } : g)) }));
  },

  markLearned(id: string) {
    set((s) => (s.learned.includes(id) ? s : { ...s, learned: [...s.learned, id] }));
  },

  setReminder(on: boolean) {
    set((s) => (s.profile ? { ...s, profile: { ...s.profile, weeklyReminder: on } } : s));
  },

  exportJson(): string {
    load();
    return JSON.stringify({ exportedAt: now(), app: "ECHO", data: state }, null, 2);
  },

  importJson(text: string): { ok: boolean; error?: string } {
    try {
      const parsed = JSON.parse(text);
      const res = appStateSchema.safeParse(parsed?.data ?? parsed);
      if (!res.success) return { ok: false, error: "This file isn't an ECHO export, or it is damaged." };
      if (slot === "demo") return { ok: false, error: "Leave the demo before importing your own data." };
      set(() => ({ ...(res.data as unknown as AppState), mode: "guest" }));
      return { ok: true };
    } catch {
      return { ok: false, error: "Couldn't read that file." };
    }
  },

  /** Deletes everything stored by ECHO in this browser. */
  deleteAll() {
    load();
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith("echo:")) localStorage.removeItem(k);
    } catch {
      /* storage blocked */
    }
    state = null;
    slot = "guest";
    emit();
  },
};
