"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Download, FileUp, RefreshCw, Trash2, UserRound, Cloud } from "lucide-react";
import { Button, Card, EmptyState, LinkButton, LoadingPage, PageHeader, Toggle } from "@/components/ui";
import { actions, useEcho } from "@/lib/state/store";
import { isSupabaseConfigured } from "@/lib/supabase";

const AGE: Record<string, string> = { "15_17": "15–17", "18_24": "18–24", "25_34": "25–34", "35_44": "35–44", "45_plus": "45+" };
const SETTING: Record<string, string> = { urban: "Urban", semi_urban: "Semi-urban", rural: "Rural" };

export default function ProfilePage() {
  const { ready, state } = useEcho();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  if (!ready) return <LoadingPage />;
  if (!state?.profile) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState icon={<UserRound className="h-5 w-5" />} title="No profile yet" action={<LinkButton href="/start">Get started</LinkButton>}>
          Your profile is created when you start ECHO as a guest.
        </EmptyState>
      </div>
    );
  }
  const p = state.profile;
  const demo = state.mode === "demo";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-12">
      <PageHeader eyebrow="Profile & settings" title={p.nickname || "Your profile"}>
        {demo ? "This is the fictional demo profile." : "Stored only in this browser."}
      </PageHeader>

      <div className="space-y-5">
        <Card className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-display text-xl font-semibold">About you</h2>
            {!demo && (
              <LinkButton href="/start" size="sm" variant="secondary">
                Edit
              </LinkButton>
            )}
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <Item k="Age group" v={p.ageGroup ? AGE[p.ageGroup] : "Not given"} />
            <Item k="City" v={p.city || "Not given"} />
            <Item k="Locality" v={p.locality || "Not given"} />
            <Item k="Setting" v={p.setting ? SETTING[p.setting] : "Not given"} />
            <Item k="Household" v={`${p.householdSize} ${p.householdSize === 1 ? "person" : "people"}`} />
            <Item k="Mode" v={demo ? "Demo (fictional)" : "Guest"} />
          </dl>
        </Card>

        <Card className="space-y-6 p-6">
          <h2 className="font-display text-xl font-semibold">Notifications and privacy</h2>
          <Toggle checked={p.weeklyReminder} onChange={(v) => actions.setReminder(v)} label="Weekly check-in reminder" description="Shown on your dashboard when this week's check-in is due. ECHO doesn't send emails or push notifications in this version." />
          <div className="h-px bg-line" />
          <Toggle checked={state.consent.community} onChange={(v) => actions.setConsent(v)} label="Anonymous community comparisons" description="Off by default. Only aggregated statistics, only for groups of 30 or more." />
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-xl font-semibold">Your data</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                const blob = new Blob([actions.exportJson()], { type: "application/json" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = `echo-data-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(a.href);
                setMsg("Export started. If no file appears (some embedded viewers block downloads), use Copy my data.");
              }}
            >
              <Download className="h-4 w-4" /> Export my data
            </Button>
            <Button
              variant="secondary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(actions.exportJson());
                  setMsg("Copied. Paste it into a .json file to keep a backup.");
                } catch {
                  setMsg("Couldn't copy here. Try Export instead.");
                }
              }}
            >
              <Copy className="h-4 w-4" /> Copy my data
            </Button>
            {!demo && (
              <>
                <Button variant="secondary" onClick={() => file.current?.click()}>
                  <FileUp className="h-4 w-4" /> Import a backup
                </Button>
                <input
                  ref={file}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const r = actions.importJson(await f.text());
                    setMsg(r.ok ? "Imported. Your history has been restored." : r.error ?? "Import failed.");
                    e.target.value = "";
                  }}
                />
                <Button
                  variant="secondary"
                  onClick={() => {
                    actions.restartAssessment();
                    router.push("/assess");
                  }}
                >
                  <RefreshCw className="h-4 w-4" /> Retake assessment
                </Button>
              </>
            )}
          </div>
          {msg && (
            <p className="mt-3 text-sm text-ink-soft" role="status">
              {msg}
            </p>
          )}
          <p className="mt-4 text-sm text-ink-mute">Retaking the assessment adds a new starting point. Your past scores stay exactly as they were.</p>
        </Card>

        <Card className="flex items-start gap-4 p-6">
          <Cloud className="mt-1 h-5 w-5 shrink-0 text-forest" aria-hidden />
          <div>
            <h2 className="font-display text-xl font-semibold">Account and sync</h2>
            <p className="mt-1 text-sm text-ink-soft">{isSupabaseConfigured() ? "Create an account to keep your history across devices." : "Accounts aren't switched on in this version. Use Export to keep a copy or move to another device."}</p>
            <LinkButton href="/account" size="sm" variant="ghost" className="mt-2 px-0">
              Account options →
            </LinkButton>
          </div>
        </Card>

        <Card className="border border-[#E8C4B3] p-6">
          <h2 className="font-display text-xl font-semibold text-[#8A3F20]">{demo ? "Leave the demo" : "Delete everything"}</h2>
          <p className="mt-1 text-sm text-ink-soft">
            {demo ? "Removes the fictional demo data and returns to your own." : "Permanently removes your profile, answers, scores, logs, goals and points from this browser. This can't be undone; export first if you want a copy."}
          </p>
          {demo ? (
            <Button
              className="mt-4"
              variant="secondary"
              onClick={() => {
                actions.exitDemo();
                router.push("/start");
              }}
            >
              Exit demo
            </Button>
          ) : confirm ? (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-terracotta-soft p-3" role="alert">
              <span className="text-sm font-semibold">Delete all ECHO data in this browser?</span>
              <Button
                className="bg-[#8A3F20] hover:bg-[#6d3118]"
                onClick={() => {
                  actions.deleteAll();
                  router.push("/");
                }}
              >
                <Trash2 className="h-4 w-4" /> Yes, delete everything
              </Button>
              <Button variant="ghost" onClick={() => setConfirm(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button className="mt-4" variant="secondary" onClick={() => setConfirm(true)}>
              <Trash2 className="h-4 w-4" /> Delete my data
            </Button>
          )}
        </Card>
      </div>
    </div>
  );
}

function Item({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-ink-mute">{k}</dt>
      <dd className="font-semibold">{v}</dd>
    </div>
  );
}
