import { StrictMode, Suspense, useEffect, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/oswald";
import "../src/app/globals.css";
import { useRouteName } from "./shims/router";
import { LoadingPage } from "@/components/ui";
import AppLayout from "../src/app/(app)/layout";
import Landing from "../src/app/page";
import Start from "../src/app/(app)/start/page";
import Assess from "../src/app/(app)/assess/page";
import Results from "../src/app/(app)/results/page";
import Impact from "../src/app/(app)/(score)/impact/page";
import Log from "../src/app/(app)/(score)/log/page";
import Insights from "../src/app/(app)/(score)/insights/page";
import Actions from "../src/app/(app)/(score)/actions/page";
import Goals from "../src/app/(app)/(score)/goals/page";
import Rewards from "../src/app/(app)/(score)/rewards/page";
import Community from "../src/app/(app)/community/page";
import Explore from "../src/app/(app)/explore/page";
import About from "../src/app/(app)/about/page";
import Methodology from "../src/app/(app)/methodology/page";
import Profile from "../src/app/(app)/profile/page";
import Account from "../src/app/(app)/account/page";
import Settings from "../src/app/(app)/settings/page";
import { ScoreShell } from "@/components/shell/Nav";

const PAGES: Record<string, ComponentType> = {
  demo: Start,
  start: Start,
  assess: Assess,
  results: Results,
  impact: Impact,
  log: Log,
  "log-checkin": Log,
  insights: Insights,
  actions: Actions,
  goals: Goals,
  rewards: Rewards,
  community: Community,
  explore: Explore,
  about: About,
  methodology: Methodology,
  profile: Profile,
  account: Account,
  settings: Settings,
};

const IN_SCORE = new Set(["impact", "log", "log-checkin", "insights", "actions", "goals", "rewards"]);

const TITLES: Record<string, string> = { "": "ECHO. Every Choice Has an Impact." };

function App() {
  const name = useRouteName();
  useEffect(() => {
    document.title = TITLES[name] ?? `${name.charAt(0).toUpperCase()}${name.slice(1).replace("-", " ")} · ECHO`;
  }, [name]);
  const Page = PAGES[name];
  if (!Page) return <Landing />;
  return (
    <AppLayout>
      <Suspense fallback={<LoadingPage />}>
        {IN_SCORE.has(name) ? (
          <ScoreShell>
            <Page key={name} />
          </ScoreShell>
        ) : (
          <Page key={name} />
        )}
      </Suspense>
    </AppLayout>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
