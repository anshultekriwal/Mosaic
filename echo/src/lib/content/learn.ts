import { SOURCES } from "./india";

export interface LearnCard {
  id: string;
  category: "food" | "plastic" | "clothing" | "general";
  title: string;
  body: string;
  source?: { label: string; url?: string };
}

/** Short explainers. Opening one for the first time earns 5 Ripple Points, once per card. */
export const LEARN_CARDS: LearnCard[] = [
  {
    id: "food-55kg",
    category: "food",
    title: "A kilogram a week",
    body: "UNEP's Food Waste Index 2024 estimates household food waste in India at about 55 kg per person per year. That is a little over 1 kg per person each week, thrown away at home.",
    source: { label: SOURCES.unep.name, url: SOURCES.unep.url },
  },
  {
    id: "food-use-first",
    category: "food",
    title: "The 'use first' shelf",
    body: "Food is often wasted because it is forgotten, not because it is disliked. A single shelf or box for things that need eating soon makes them the first thing you see when you open the fridge.",
  },
  {
    id: "food-compost",
    category: "food",
    title: "Wet waste is a resource",
    body: "Peels and scraps kept separate from dry waste can be composted at home, in a society composter, or by ward-level wet-waste collection. Mixed with plastic, they make both harder to process.",
  },
  {
    id: "plastic-411",
    category: "plastic",
    title: "4.14 million tonnes",
    body: "India reported about 4.14 million tonnes of plastic waste in 2022–23. This covers all reported sources, not just households, and it is a reported total rather than a live measurement.",
    source: { label: SOURCES.plastic.name, url: SOURCES.plastic.url },
  },
  {
    id: "plastic-segregation",
    category: "plastic",
    title: "Why clean, dry plastic matters",
    body: "Plastic that reaches collection clean and separate from food waste is far easier to sort and recycle. If your area collects everything together, that is a system gap, not a personal failure.",
  },
  {
    id: "plastic-cutlery",
    category: "plastic",
    title: "The cutlery switch",
    body: "Most food delivery apps let you opt out of cutlery and extra sachets. It takes one tap, costs nothing, and removes items that are often used for seconds.",
  },
  {
    id: "clothing-707",
    category: "clothing",
    title: "7.07 million tonnes of textiles",
    body: "A Ministry of Textiles mapping study puts India's textile waste at about 7.07 million tonnes a year. That includes factory offcuts as well as clothes people stop wearing.",
    source: { label: SOURCES.textile.name, url: SOURCES.textile.url },
  },
  {
    id: "clothing-48h",
    category: "clothing",
    title: "The 48-hour pause",
    body: "Trend and sale purchases are often decided in seconds. Waiting two days before buying something you don't need right away lets the impulse pass, or confirms that you really want it.",
  },
  {
    id: "clothing-repair",
    category: "clothing",
    title: "The most sustainable garment",
    body: "…is usually the one you already own. A button, a seam or a hem fixed at home or by a local tailor keeps a garment in use and costs very little.",
  },
  {
    id: "general-gap",
    category: "general",
    title: "The awareness–action gap",
    body: "In ECHO's survey, 51 of 71 people said they were moderately or very aware of their environmental impact, yet convenience, cost and missing infrastructure still got in the way. Knowing is the start; making change easy is the next step.",
    source: { label: "ECHO research survey, 72 responses, November 2026" },
  },
];
