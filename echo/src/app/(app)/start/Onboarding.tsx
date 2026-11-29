"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FlaskConical, Lock, UserRound, Users, Home } from "lucide-react";
import { actions, useEcho } from "@/lib/state/store";
import { Button, Card, Counter, Eyebrow, LinkButton, LoadingPage, OptionCard, Segmented, Toggle } from "@/components/ui";
import { EchoMark } from "@/components/brand/Logo";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { AgeGroup, Decider, Profile, Setting } from "@/lib/state/types";

const CITIES = ["Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Ahmedabad", "Chennai", "Kolkata", "Pune", "Jaipur", "Lucknow", "Kochi", "Chandigarh", "Indore", "Bhopal", "Guwahati", "Bhubaneswar", "Nagpur", "Surat", "Coimbatore", "Dehradun"];

export function Onboarding() {
  const { ready, state } = useEcho();
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState<"choose" | "profile" | "privacy">("choose");
  const wantsDemo = params.get("demo") === "1";

  useEffect(() => {
    if (ready && wantsDemo) {
      actions.startDemo();
      router.replace("/impact");
    }
  }, [ready, wantsDemo, router]);

  const p = state?.mode !== "demo" ? state?.profile : null;
  const [form, setForm] = useState<Profile>({
    nickname: "",
    ageGroup: null,
    city: "",
    locality: "",
    setting: null,
    householdSize: 4,
    decider: null,
    weeklyReminder: false,
  });
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    if (p) {
      const id = requestAnimationFrame(() => {
        setForm(p);
        setConsent(state?.consent.community ?? false);
      });
      return () => cancelAnimationFrame(id);
    }
  }, [p, state?.consent.community]);

  if (!ready || wantsDemo) return <LoadingPage />;

  const hasProgress = state && state.mode !== "demo" && state.profile;
  const completed = hasProgress && state.records.length > 0;

  const upd = <K extends keyof Profile>(k: K, v: Profile[K]) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 md:py-16">
      {step === "choose" && (
        <div className="animate-rise">
          <div className="mb-8 text-center">
            <EchoMark className="mx-auto h-16 w-16" />
            <h1 className="mt-5 font-display text-4xl font-semibold md:text-5xl">Let&apos;s find your ECHO.</h1>
            <p className="mt-3 text-lg text-ink-soft">About five minutes for your first score. You can skip anything you&apos;re not sure about.</p>
          </div>

          {hasProgress && (
            <Card className="mb-5 flex flex-col gap-3 bg-sage-soft p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold">Welcome back{state.profile?.nickname ? `, ${state.profile.nickname}` : ""}.</p>
                <p className="text-sm text-ink-soft">{completed ? "Your data is saved in this browser." : "You have an unfinished assessment."}</p>
              </div>
              <LinkButton href={completed ? "/impact" : "/assess"}>{completed ? "Go to My Impact" : "Continue where I left off"}</LinkButton>
            </Card>
          )}

          <div className="space-y-3">
            <OptionCard
              selected={false}
              role="radio"
              onClick={() => {
                actions.startGuest();
                setStep("profile");
              }}
              icon={<UserRound className="h-5 w-5 text-forest" />}
              title={hasProgress ? "Continue as guest (edit my profile)" : "Continue as guest"}
              description="No account. Everything is saved privately in this browser."
            />
            <OptionCard
              selected={false}
              onClick={() => router.push("/account")}
              icon={<Lock className="h-5 w-5 text-forest" />}
              title="Sign up / Log in"
              description={isSupabaseConfigured() ? "Save your history and use it across devices." : "Accounts aren't switched on in this version yet. You can start as a guest and export your data."}
            />
            <OptionCard
              selected={false}
              onClick={() => {
                actions.startDemo();
                router.push("/impact");
              }}
              icon={<FlaskConical className="h-5 w-5 text-forest" />}
              title="Explore the demo"
              description="See ten weeks of fictional data, scored by the same engine. Your own data isn't touched."
            />
          </div>
        </div>
      )}

      {step === "profile" && (
        <form
          className="animate-rise"
          onSubmit={(e) => {
            e.preventDefault();
            setStep("privacy");
          }}
        >
          <StepHead n={1} title="A little about you" onBack={() => setStep("choose")}>
            Please answer the following questions in order to create your ECHO score and provide personalised suggestions. Only household size is required.
          </StepHead>
          <Card className="space-y-7 p-6">
            <Field label="Name or nickname" hint="Optional. Only shown to you.">
              <input value={form.nickname} onChange={(e) => upd("nickname", e.target.value.slice(0, 40))} aria-label="Name or nickname" className="input w-full" placeholder="e.g. Aarav" autoComplete="nickname" />
            </Field>
            <Field label="Age group">
              <Segmented<AgeGroup>
                label="Age group"
                value={form.ageGroup}
                onChange={(v) => upd("ageGroup", v)}
                options={[
                  { value: "15_17", label: "15–17" },
                  { value: "18_24", label: "18–24" },
                  { value: "25_34", label: "25–34" },
                  { value: "35_44", label: "35–44" },
                  { value: "45_plus", label: "45+" },
                ]}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="City" hint="Used for local resources. Never your exact address.">
                <input value={form.city} onChange={(e) => upd("city", e.target.value.slice(0, 60))} list="cities" aria-label="City" className="input w-full" placeholder="e.g. Pune" autoComplete="address-level2" />
                <datalist id="cities">
                  {CITIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </Field>
              <Field label="Broad locality" hint="Optional, e.g. a neighbourhood or ward.">
                <input value={form.locality} onChange={(e) => upd("locality", e.target.value.slice(0, 60))} aria-label="Broad locality" className="input w-full" placeholder="Optional" />
              </Field>
            </div>
            <Field label="Where do you live?">
              <Segmented<Setting>
                label="Setting"
                value={form.setting}
                onChange={(v) => upd("setting", v)}
                options={[
                  { value: "urban", label: "Urban" },
                  { value: "semi_urban", label: "Semi-urban" },
                  { value: "rural", label: "Rural" },
                ]}
              />
            </Field>
            <Field label="How many people live in your household?" hint="Food waste is usually a household number. We divide it by household size, so a family of five isn't compared with someone living alone.">
              <div className="flex items-center gap-4">
                <Home className="h-6 w-6 text-forest" aria-hidden />
                <Counter label="Household size" value={form.householdSize} onChange={(v) => upd("householdSize", v)} min={1} max={20} unit={form.householdSize === 1 ? "person" : "people"} />
              </div>
            </Field>
            <Field label="Who decides on everyday household purchases?">
              <Segmented<Decider>
                label="Purchase decisions"
                value={form.decider}
                onChange={(v) => upd("decider", v)}
                options={[
                  { value: "me", label: "Mostly me" },
                  { value: "shared", label: "Shared" },
                  { value: "someone_else", label: "Someone else" },
                  { value: "depends", label: "Depends" },
                ]}
              />
            </Field>
          </Card>
          <div className="mt-6 flex justify-end">
            <Button type="submit" size="lg">
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </form>
      )}

      {step === "privacy" && (
        <div className="animate-rise">
          <StepHead n={2} title="Your data, your choice" onBack={() => setStep("profile")}>
            Your answers are stored in this browser. You can export or delete them at any time from Profile.
          </StepHead>
          <Card className="space-y-6 p-6">
            <Toggle
              checked={consent}
              onChange={setConsent}
              label="Include me in anonymous community comparisons"
              description={
                <>
                  Off by default. If on, only aggregated, anonymous statistics would ever be shared, and comparisons appear only when at least 30 people in your area take part. <Link href="/community" className="underline">How this works</Link>
                </>
              }
            />
            <div className="h-px bg-line" />
            <Toggle checked={form.weeklyReminder} onChange={(v) => upd("weeklyReminder", v)} label="Show a weekly check-in reminder" description="A gentle nudge on your dashboard when a week is waiting." />
          </Card>
          <div className="mt-6 flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm text-ink-mute">
              <Users className="h-4 w-4" aria-hidden /> You can change these later.
            </p>
            <Button
              size="lg"
              onClick={() => {
                actions.saveProfile(form, consent);
                router.push(state?.records.length ? "/impact" : "/assess");
              }}
            >
              {state?.records.length ? "Save" : "Start the questionnaire"} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function StepHead({ n, title, children, onBack }: { n: number; title: string; children: React.ReactNode; onBack: () => void }) {
  return (
    <div className="mb-6">
      <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-forest">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>
      <Eyebrow>Step {n} of 2</Eyebrow>
      <h1 className="mt-1 font-display text-3xl font-semibold md:text-4xl">{title}</h1>
      <p className="mt-2 text-ink-soft">{children}</p>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2">
        <div className="font-semibold text-ink">{label}</div>
        {hint && <p className="text-sm text-ink-mute">{hint}</p>}
      </div>
      {children}
    </div>
  );
}
