export interface Guide {
  id: string;
  category: "food" | "plastic" | "clothing" | "general";
  title: string;
  summary: string;
  steps: string[];
  cost: "Free" | "Low-cost";
}

/** Practical, location-independent guides written for ECHO. No external services are claimed. */
export const GUIDES: Guide[] = [
  {
    id: "guide-two-pot-compost",
    category: "food",
    title: "A two-pot home compost",
    summary: "Turn peels and scraps into compost on a balcony, without special equipment.",
    steps: ["Drill a few holes in two old buckets or pots", "Layer wet scraps with dry leaves, shredded paper or cocopeat", "Keep it damp, not wet; stir every few days", "When the first pot is full, start the second; the first is ready in about 6–8 weeks"],
    cost: "Low-cost",
  },
  {
    id: "guide-best-before",
    category: "food",
    title: "'Best before' is not 'use by'",
    summary: "Many packaged foods are still fine after the best-before date. Use-by dates are about safety.",
    steps: ["Use by: don't eat after this date", "Best before: quality may drop, but it's often still safe; look, smell and taste", "Put the nearest dates at the front of the shelf"],
    cost: "Free",
  },
  {
    id: "guide-produce",
    category: "food",
    title: "Keep produce fresh for longer",
    summary: "Simple storage that stops vegetables and herbs going limp before you use them.",
    steps: ["Wrap coriander and mint in a damp cloth, or stand them in water", "Keep onions and potatoes apart, in a cool dark place", "Store cut vegetables in a closed container", "Freeze ripe bananas, grated coconut and leftover gravies"],
    cost: "Free",
  },
  {
    id: "guide-segregation",
    category: "plastic",
    title: "Segregating wet and dry waste at home",
    summary: "Two bins, one habit. It makes recycling far more likely.",
    steps: ["Wet: food scraps, peels, tea leaves, flowers", "Dry: plastic, paper, glass, metal, cartons (rinsed and dry)", "Keep sanitary and hazardous waste (batteries, bulbs) separate", "Hand dry waste to the dry collection, a scrap dealer or a recycler"],
    cost: "Free",
  },
  {
    id: "guide-delivery",
    category: "plastic",
    title: "Fewer extras on every order",
    summary: "Small settings that cut cutlery, sachets and bags from deliveries.",
    steps: ["Turn off cutlery in each food app's settings or at checkout", "Add a note: 'no sachets or extra bags please'", "Combine orders to reduce containers", "Reuse sturdy containers for storage before recycling them"],
    cost: "Free",
  },
  {
    id: "guide-rwa",
    category: "general",
    title: "Asking for separate collection",
    summary: "If your area collects all waste together, a short message to the right people can help.",
    steps: ["Find out who manages collection: residents' association, building society or ward office", "Ask whether wet and dry waste can be collected separately, and on which days", "Offer to share a simple segregation guide with neighbours", "Check your municipal corporation's website or helpline for official schedules"],
    cost: "Free",
  },
  {
    id: "guide-mending",
    category: "clothing",
    title: "A five-item mending kit",
    summary: "Most repairs need only a few things you may already have.",
    steps: ["Needles and neutral thread (black, white, beige)", "A few spare buttons", "Safety pins for quick fixes", "Small scissors", "For anything bigger, a local tailor or darzi"],
    cost: "Low-cost",
  },
  {
    id: "guide-swap",
    category: "clothing",
    title: "Host a clothes swap",
    summary: "Refresh a wardrobe with friends, at no cost.",
    steps: ["Invite 5–10 friends; ask each to bring 3–5 clean items", "Group by type; let everyone browse", "Agree that unclaimed items go to donation", "Repeat each season"],
    cost: "Free",
  },
  {
    id: "guide-30-wears",
    category: "clothing",
    title: "The 30-wears question",
    summary: "Before buying, ask: will I wear this at least 30 times?",
    steps: ["Think of three outfits it works with from what you own", "Check the fabric and seams for durability", "If you're unsure, wait 48 hours"],
    cost: "Free",
  },
];
