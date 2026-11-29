"use client";

import { useEffect, useState } from "react";
import { Cloud, Mail } from "lucide-react";
import { Button, Card, LinkButton, PageHeader } from "@/components/ui";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { pullSnapshot, pushSnapshot } from "@/lib/sync";

export default function AccountPage() {
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [user, setUser] = useState<string | null>(null);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    sb.auth.getUser().then(({ data }) => setUser(data.user?.email ?? null));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setUser(s?.user?.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <PageHeader eyebrow="Account" title={user ? "Your account" : "Sign up or log in"}>
        An account keeps your ECHO history safe and lets you use it on more than one device. Guest mode works fully without one.
      </PageHeader>

      {!configured ? (
        <Card className="p-6">
          <Cloud className="h-6 w-6 text-forest" aria-hidden />
          <h2 className="mt-3 font-display text-xl font-semibold">Accounts aren&apos;t switched on in this version</h2>
          <p className="mt-2 text-sm text-ink-soft">
            This deployment runs without a server, so everything stays in your browser. You can still keep a copy of your data, or move it to another device, with Export and Import in Profile.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <LinkButton href="/start">Continue as guest</LinkButton>
            <LinkButton href="/profile" variant="secondary">
              Export my data
            </LinkButton>
          </div>
        </Card>
      ) : user ? (
        <Card className="space-y-4 p-6">
          <p>
            Signed in as <strong>{user}</strong>.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={async () => {
                setStatus("Saving…");
                const r = await pushSnapshot();
                setStatus(r.ok ? "Saved to your account." : r.error);
              }}
            >
              Save this device&apos;s data to my account
            </Button>
            <Button
              variant="secondary"
              onClick={async () => {
                setStatus("Loading…");
                const r = await pullSnapshot();
                setStatus(r.ok ? "Loaded your saved history onto this device." : r.error);
              }}
            >
              Load my saved history here
            </Button>
            <Button variant="ghost" onClick={() => supabase()?.auth.signOut()}>
              Sign out
            </Button>
          </div>
          {status && (
            <p className="text-sm text-ink-soft" role="status">
              {status}
            </p>
          )}
        </Card>
      ) : (
        <Card className="p-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const sb = supabase();
              if (!sb) return;
              setStatus("Sending…");
              const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/account` } });
              setStatus(error ? `Couldn't send the link: ${error.message}` : "Check your inbox for a sign-in link.");
            }}
          >
            <label htmlFor="email" className="font-semibold">
              Email
            </label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input mt-2 w-full" autoComplete="email" />
            <Button type="submit" className="mt-4">
              <Mail className="h-4 w-4" /> Email me a sign-in link
            </Button>
            {status && (
              <p className="mt-3 text-sm text-ink-soft" role="status">
                {status}
              </p>
            )}
          </form>
        </Card>
      )}
    </div>
  );
}
