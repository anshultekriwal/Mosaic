import { describe, expect, it } from "vitest";
import {
  ALGORITHM_VERSION,
  calculateScore,
  emptyInputs,
  milestoneFor,
  nextMilestone,
  overallFromCategories,
  perPersonFoodWaste,
  plasticTotal,
  roundScore,
} from "./engine";
import type { ScoreInputs } from "./types";

function full(overrides: Partial<ScoreInputs> = {}): ScoreInputs {
  return {
    ...emptyInputs(),
    householdSize: 1,
    foodWasteHouseholdG: 0,
    avoidableWastePerWeek: 0,
    leftovers: "eaten",
    planning: "always",
    plastic: { waterBottles: 0, carryBags: 0, cupsPlates: 0, foodPackaging: 0, beverages: 0, cutlery: 0 },
    reusables: { bottle: "always", bag: "always", container: "always", cup: "always", cutlery: "always" },
    disposal: "handover",
    collection: "separate",
    clothesNew90: 0,
    clothesSecondhand90: 0,
    repair: "always",
    endOfUse: "donate",
    ...overrides,
  };
}

describe("overall score", () => {
  it("Food 76, Plastic 62, Clothing 84 gives 74", () => {
    expect(overallFromCategories({ food: 76, plastic: 62, clothing: 84 })).toBe(74);
  });

  it("uses the 35/35/30 weights", () => {
    expect(overallFromCategories({ food: 100, plastic: 0, clothing: 0 })).toBe(35);
    expect(overallFromCategories({ food: 0, plastic: 100, clothing: 0 })).toBe(35);
    expect(overallFromCategories({ food: 0, plastic: 0, clothing: 100 })).toBe(30);
  });

  it("renormalises over available categories and returns null when none", () => {
    expect(overallFromCategories({ food: 80, plastic: 60 })).toBe(70);
    expect(overallFromCategories({})).toBeNull();
  });

  it("rounds half up despite floating point", () => {
    expect(roundScore(73.5)).toBe(74);
    expect(roundScore(73.49999999999999)).toBe(74);
    expect(roundScore(73.4)).toBe(73);
  });
});

describe("perfect and worst cases", () => {
  it("all best answers score 100 everywhere", () => {
    const r = calculateScore(full());
    expect(r.overall).toBe(100);
    expect(r.complete).toBe(true);
    expect(r.categories.food.score).toBe(100);
    expect(r.categories.plastic.score).toBe(100);
    expect(r.categories.clothing.score).toBe(100);
    expect(r.algorithmVersion).toBe(ALGORITHM_VERSION);
  });

  it("all worst answers score 0", () => {
    const r = calculateScore(
      full({
        foodWasteHouseholdG: 5000,
        avoidableWastePerWeek: 14,
        leftovers: "binned",
        planning: "never",
        plastic: { waterBottles: 10, carryBags: 10, cupsPlates: 10, foodPackaging: 0, beverages: 0, cutlery: 0 },
        reusables: { bottle: "never", bag: "never", container: "never", cup: "never", cutlery: "never" },
        disposal: "handover",
        clothesNew90: 20,
        clothesSecondhand90: 0,
        repair: "never",
        endOfUse: "bin",
      }),
    );
    expect(r.categories.food.score).toBe(0);
    expect(r.categories.clothing.score).toBe(0);
    // disposal still earns its 20%
    expect(r.categories.plastic.score).toBe(20);
  });
});

describe("food", () => {
  it("divides household waste by household size", () => {
    expect(perPersonFoodWaste({ foodWasteHouseholdG: 1000, householdSize: 4 })).toBe(250);
    expect(perPersonFoodWaste({ foodWasteHouseholdG: 300, householdSize: null })).toBe(300);
  });

  it("interpolates food waste linearly from 0 g to 1,000 g", () => {
    const r = calculateScore(full({ foodWasteHouseholdG: 500, householdSize: 1 }));
    const ind = r.categories.food.indicators.find((i) => i.id === "foodWaste")!;
    expect(ind.score).toBe(50);
    // 0.45 × 50 + 0.55 × 100 = 77.5 → 78
    expect(r.categories.food.score).toBe(78);
  });

  it("does not penalise a diet category (diet is not an input)", () => {
    expect(Object.keys(emptyInputs())).not.toContain("diet");
  });
});

describe("plastic", () => {
  it("normalises single-use count on 0–20", () => {
    const r = calculateScore(full({ plastic: { waterBottles: 5, carryBags: 5, cupsPlates: 0, foodPackaging: 0, beverages: 0, cutlery: 0 } }));
    const ind = r.categories.plastic.indicators.find((i) => i.id === "singleUse")!;
    expect(ind.score).toBe(50);
  });

  it("counts each item type once", () => {
    expect(plasticTotal({ waterBottles: 1, carryBags: 2, cupsPlates: 3, foodPackaging: 4, beverages: 5, cutlery: 6 }).total).toBe(21);
  });

  it("needs four known item types and flags partial answers", () => {
    expect(plasticTotal({ waterBottles: 1, carryBags: 2, cupsPlates: null, foodPackaging: null, beverages: null, cutlery: 1 }).total).toBeNull();
    const r = calculateScore(full({ plastic: { waterBottles: 2, carryBags: 2, cupsPlates: 0, foodPackaging: 0, beverages: null, cutlery: null } }));
    const ind = r.categories.plastic.indicators.find((i) => i.id === "singleUse")!;
    expect(ind.status).toBe("partial");
    expect(ind.score).toBe(80);
  });

  it("averages reusables over applicable situations only", () => {
    const r = calculateScore(full({ reusables: { bottle: "always", bag: "never", container: "na", cup: "na", cutlery: "na" } }));
    expect(r.categories.plastic.indicators.find((i) => i.id === "reusables")!.score).toBe(50);
  });

  it("scores personal effort, not local collection", () => {
    const a = calculateScore(full({ disposal: "segregate", collection: "separate" }));
    const b = calculateScore(full({ disposal: "segregate", collection: "mixed" }));
    expect(a.categories.plastic.score).toBe(b.categories.plastic.score);
    expect(b.categories.plastic.indicators.find((i) => i.id === "disposal")!.note).toMatch(/effort/);
  });
});

describe("clothing", () => {
  it("normalises new garments on 0–12 per 90 days", () => {
    const r = calculateScore(full({ clothesNew90: 6, clothesSecondhand90: 0, repair: "always", endOfUse: "donate" }));
    expect(r.categories.clothing.indicators.find((i) => i.id === "newItems")!.score).toBe(50);
  });

  it("does not penalise someone who bought nothing for not buying second-hand", () => {
    const r = calculateScore(full({ clothesNew90: 0, clothesSecondhand90: 0 }));
    const sh = r.categories.clothing.indicators.find((i) => i.id === "secondhand")!;
    expect(sh.status).toBe("not_applicable");
    expect(r.categories.clothing.score).toBe(100);
    expect(r.categories.clothing.coverage).toBe(1);
  });

  it("gives full second-hand marks at a 50% share", () => {
    const r = calculateScore(full({ clothesNew90: 2, clothesSecondhand90: 2 }));
    expect(r.categories.clothing.indicators.find((i) => i.id === "secondhand")!.score).toBe(100);
  });
});

describe("missing answers", () => {
  it("never treats missing answers as zero", () => {
    const r = calculateScore(full({ planning: null }));
    expect(r.categories.food.score).toBe(100);
    expect(r.categories.food.complete).toBe(false);
    expect(r.complete).toBe(false);
  });

  it("leaves a category unscored below 50% coverage", () => {
    const r = calculateScore(full({ foodWasteHouseholdG: null, avoidableWastePerWeek: null, leftovers: null }));
    expect(r.categories.food.score).toBeNull();
    expect(r.missingCategories).toEqual(["food"]);
    // overall falls back to plastic and clothing only, flagged incomplete
    expect(r.overall).toBe(100);
    expect(r.complete).toBe(false);
  });

  it("an empty questionnaire produces no score at all", () => {
    const r = calculateScore(emptyInputs());
    expect(r.overall).toBeNull();
    expect(r.missingCategories).toHaveLength(3);
  });

  it("indicator points add up to the category score", () => {
    const r = calculateScore(full({ foodWasteHouseholdG: 300, avoidableWastePerWeek: 2, leftovers: "mixed", planning: "sometimes" }));
    const sum = r.categories.food.indicators.reduce((s, i) => s + (i.points ?? 0), 0);
    expect(roundScore(sum)).toBe(r.categories.food.score);
  });
});

describe("milestones", () => {
  it("maps bands", () => {
    expect(milestoneFor(0).label).toBe("Starting Point");
    expect(milestoneFor(39).label).toBe("Starting Point");
    expect(milestoneFor(40).label).toBe("Building Awareness");
    expect(milestoneFor(65).label).toBe("Making Progress");
    expect(milestoneFor(70).label).toBe("Conscious Choices");
    expect(milestoneFor(85).label).toBe("Strong Habits");
    expect(nextMilestone(72)?.min).toBe(85);
    expect(nextMilestone(90)).toBeNull();
  });
});
