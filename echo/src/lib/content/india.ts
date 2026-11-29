/**
 * National statistics shown in ECHO. These are reported annual figures from
 * published sources, not live measurements. Each one has its own unit and
 * scope, so they are never combined in a single chart.
 *
 * Per-person and per-day figures are simple arithmetic on the reported total,
 * labelled as such in the UI.
 */
export const INDIA_POPULATION_ASSUMPTION = 1.43e9; // approx. 2023, used only for per-person arithmetic

export interface Source {
  name: string;
  publisher: string;
  url: string;
}

export interface NationalStat {
  id: "food" | "plastic" | "clothing";
  /** Card fields (home page). */
  amount: string;
  cardLabel: string;
  meta: string;
  takeaway: string;
  note?: string;
  about: { includes: string; period: string; level: string };
  category: string;
  headline: string;
  value: number;
  display: string;
  unit: string;
  year: string;
  scope: string;
  interpretation: string;
  analogy: string;
  source: Source;
  individual: string[];
  systems: string[];
}

export const SOURCES = {
  unep: {
    name: "Food Waste Index Report 2024",
    publisher: "United Nations Environment Programme (UNEP)",
    url: "https://wedocs.unep.org/handle/20.500.11822/45230",
  },
  plastic: {
    name: "Plastic waste generation, reported by the Central Pollution Control Board",
    publisher: "Press Information Bureau, Government of India",
    url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2083801",
  },
  textile: {
    name: "Textile waste mapping study",
    publisher: "Ministry of Textiles, via Press Information Bureau, Government of India",
    url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2237779",
  },
} satisfies Record<string, Source>;

export const NATIONAL_STATS: NationalStat[] = [
  {
    id: "food",
    amount: "55 kg",
    cardLabel: "Of household food waste per person, every year",
    meta: "India · 2022 estimate, published 2024",
    takeaway: "Around 150 grams of household food waste per person, every day.",
    about: {
      includes: "Food and inedible parts (peels, bones, shells) thrown away by households. Retail and food-service waste are counted separately.",
      period: "An estimate for 2022, published in UNEP's Food Waste Index Report 2024.",
      level: "A national household estimate, expressed per person. It is not a measurement of any individual household.",
    },
    category: "Food waste",
    headline: "The food we save matters as much as the food we eat.",
    value: 55,
    display: "55",
    unit: "kg of household food waste per person, per year",
    year: "Estimate published 2024",
    scope: "Household food waste only. Retail and food-service waste are counted separately in the report.",
    interpretation:
      "Spread across a year, that is a little over a kilogram per person every week, thrown away at home. Some of it is inedible (peels, bones), but much of it is food that could have been eaten.",
    analogy: "About 150 g a day per person: roughly a katori of cooked rice, every single day.",
    source: SOURCES.unep,
    individual: [
      "Check the fridge before shopping and cooking",
      "Keep a 'use first' shelf for food that needs eating soon",
      "Plan one leftover meal a week",
      "Compost peels where you can",
    ],
    systems: [
      "Cold storage and supply chains that keep produce fresh",
      "Ward-level wet-waste collection and composting",
      "Food redistribution networks that are easy to reach",
    ],
  },
  {
    id: "plastic",
    amount: "4.14 million tonnes",
    cardLabel: "Of plastic waste generated in India, every year",
    meta: "India · 2022–23 reported data",
    takeaway: "That's approximately 11,300 tonnes of plastic waste generated across India every day.",
    about: {
      includes: "All plastic waste reported by states and union territories, from households, shops, institutions and other sources. It is not only household single-use plastic.",
      period: "Reported data for 2022–23.",
      level: "A national total. The daily figure is the annual total divided by 365.",
    },
    category: "Plastic waste",
    headline: "Used for minutes. Here for much longer.",
    value: 4.14,
    display: "4.14",
    unit: "million tonnes of plastic waste generated, per year",
    year: "2022–23 reported data",
    scope:
      "All plastic waste reported by states and union territories, from households, shops, institutions and other sources. It is not only household single-use plastic.",
    interpretation:
      "That is about 11,300 tonnes every day across the country. How much of it is recycled depends on segregation at source and on local collection and processing capacity.",
    analogy: "11,300 tonnes a day is roughly 1,130 fully loaded 10-tonne trucks, every day of the year.",
    source: SOURCES.plastic,
    individual: [
      "Carry and refill a bottle you already own",
      "Keep a cloth bag where you'll actually have it",
      "Switch off cutlery in delivery apps",
      "Keep dry plastic clean and separate from wet waste",
    ],
    systems: [
      "Separate wet and dry waste collection in every ward",
      "Producer responsibility for packaging",
      "Affordable refill and reuse options in shops",
    ],
  },
  {
    id: "clothing",
    amount: "7.07 million tonnes",
    cardLabel: "Of textile waste generated in India, every year",
    meta: "India · Ministry of Textiles mapping study",
    takeaway: "Nearly 19,400 tonnes of textile waste are generated every day, across production and consumption.",
    note: "Includes manufacturing waste. Not all of this comes from people throwing away clothes.",
    about: {
      includes: "Pre-consumer waste (factory offcuts and production rejects) and post-consumer waste (clothes and textiles people stop using).",
      period: "From the Ministry of Textiles' textile waste mapping study (2026).",
      level: "A national total across production and consumption. The daily figure is the annual total divided by 365.",
    },
    category: "Textile waste",
    headline: "Wear the change, not just the trend.",
    value: 7.07,
    display: "7.07",
    unit: "million tonnes of textile waste, per year",
    year: "Ministry of Textiles mapping study, 2026",
    scope:
      "Includes pre-consumer waste (factory offcuts and production rejects) and post-consumer waste (clothes and textiles people stop using). It is not all discarded clothing.",
    interpretation:
      "That is about 19,400 tonnes a day. The post-consumer part grows when garments are bought often and worn briefly; repair, rewearing and passing clothes on keep them in use for longer.",
    analogy: "19,400 tonnes a day is close to 1,940 fully loaded 10-tonne trucks, every day.",
    source: SOURCES.textile,
    individual: [
      "Wait 48 hours before a discretionary purchase",
      "Repair a loose seam or button instead of replacing",
      "Pass on, donate or resell what you no longer wear",
      "Try second-hand first for occasion wear",
    ],
    systems: [
      "Collection and sorting systems for used textiles",
      "Recycling capacity for blended fabrics",
      "Durability and repairability standards in fashion",
    ],
  },
];

/** UNEP Food Waste Index 2024, household food waste, kg per capita per year. Same source, same unit. */
export const FOOD_WASTE_COMPARISON = [
  { label: "India (household)", value: 55 },
  { label: "Global average (household)", value: 79 },
];

export function perDayTonnes(millionTonnesPerYear: number) {
  return Math.round((millionTonnesPerYear * 1e6) / 365 / 100) * 100;
}
