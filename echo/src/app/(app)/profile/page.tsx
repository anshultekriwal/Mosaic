"use client";

import { UserRound } from "lucide-react";
import { Card, EmptyState, LinkButton, LoadingPage, PageHeader } from "@/components/ui";
import { useEchoData } from "@/lib/useEchoData";

const AGE: Record<string, string> = { "15_17": "15–17", "18_24": "18–24", "25_34": "25–34", "35_44": "35–44", "45_plus": "45+" };
const SETTING: Record<string, string> = { urban: "Urban", semi_urban: "Semi-urban", rural: "Rural" };

export default function ProfilePage() {
  const { ready, state, d } = useEchoData();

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
      <PageHeader eyebrow="Profile" title={p.nickname || "Your profile"}>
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

        <Card className="p-6">
          <h2 className="font-display text-xl font-semibold">Your journey</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <Item k="ECHO Score" v={d?.latest?.result.overall != null ? `${d.latest.result.overall} / 100` : "Not yet"} />
            <Item k="Weekly check-ins" v={String(state.records.filter((r) => r.source === "checkin").length)} />
            <Item k="Ripple Points" v={String(d?.points ?? 0)} />
            <Item k="Badges" v={`${d?.badges.filter((b) => b.earned).length ?? 0} of ${d?.badges.length ?? 6}`} />
          </dl>
        </Card>
        <Card className="flex flex-wrap items-center justify-between gap-3 p-6">
          <div>
            <h2 className="font-display text-xl font-semibold">Settings</h2>
            <p className="text-sm text-ink-soft">Reminders, comparisons, export, import and deleting your data.</p>
          </div>
          <LinkButton href="/settings" variant="secondary">
            Open settings
          </LinkButton>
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
