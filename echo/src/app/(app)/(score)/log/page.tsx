import { Suspense } from "react";
import type { Metadata } from "next";
import { LogPage } from "./LogPage";
import { LoadingPage } from "@/components/ui";

export const metadata: Metadata = { title: "Log" };

export default function Page() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <LogPage />
    </Suspense>
  );
}
