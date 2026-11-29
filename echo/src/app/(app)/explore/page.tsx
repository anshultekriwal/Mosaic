import type { Metadata } from "next";
import { ExploreStory } from "./ExploreStory";

export const metadata: Metadata = { title: "India's Consumption Story" };

export default function ExplorePage() {
  return <ExploreStory />;
}
