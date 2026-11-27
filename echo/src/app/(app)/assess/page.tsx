import type { Metadata } from "next";
import { Questionnaire } from "./Questionnaire";

export const metadata: Metadata = { title: "Your ECHO assessment" };

export default function AssessPage() {
  return <Questionnaire />;
}
