import { Suspense } from "react";
import type { Metadata } from "next";
import { Onboarding } from "./Onboarding";
import { LoadingPage } from "@/components/ui";

export const metadata: Metadata = { title: "Start" };

export default function StartPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <Onboarding />
    </Suspense>
  );
}
