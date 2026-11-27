/**
 * Findings from the ECHO research survey (72 responses, November 2026).
 * The sample is mostly urban students aged 18–24, so these are not national
 * or community averages. They are shown as research context only.
 */
export const SURVEY = {
  responses: 72,
  period: "November 2026",
  caveat: "A small, self-selected sample: 88% urban, 76% students, 69% aged 18–24. Not representative of India.",
  findings: [
    { label: "Willing to change with personalised suggestions", n: 66, of: 70 },
    { label: "Would be motivated by a personalised score", n: 54, of: 70 },
    { label: "Interested in using a tracker like this", n: 45, of: 70 },
    { label: "Asked for personalised suggestions", n: 46, of: 67 },
    { label: "Asked for a food, plastic and clothing breakdown", n: 42, of: 67 },
    { label: "Asked for a score", n: 39, of: 67 },
    { label: "Asked for progress tracking", n: 34, of: 67 },
    { label: "Asked for rewards or badges", n: 28, of: 67 },
    { label: "Asked for comparisons with other users", n: 19, of: 67 },
  ],
  barriers: [
    { label: "Convenience and time", n: 44 },
    { label: "Sustainable options cost more", n: 32 },
    { label: "Lack of recycling or waste infrastructure", n: 32 },
    { label: "Alternatives are hard to find", n: 30 },
    { label: "Household or social habits", n: 22 },
    { label: "Lack of awareness or information", n: 13 },
  ],
  awareness: [
    { label: "Very aware", n: 24 },
    { label: "Moderately aware", n: 27 },
    { label: "Slightly aware", n: 17 },
    { label: "Not particularly aware", n: 3 },
  ],
  habits: [
    { label: "Food thrown away 'almost never'", n: 42, of: 72 },
    { label: "Use 0–2 single-use plastic items a week", n: 41, of: 70 },
    { label: "Carry a reusable water bottle", n: 61, of: 72 },
    { label: "Bought 7 or more garments in 3 months", n: 14, of: 65 },
    { label: "Donate clothes they no longer use", n: 46, of: 70 },
  ],
} as const;
