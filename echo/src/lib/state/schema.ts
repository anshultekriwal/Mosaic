import { z } from "zod";

/**
 * Validation for data loaded from storage or imported. Records keep their
 * stored results as-is (passthrough) so history scored by an older algorithm
 * version is preserved exactly.
 */
const num = z.number().finite().nullable();
const plastic = z.object({
  waterBottles: num,
  carryBags: num,
  cupsPlates: num,
  foodPackaging: num,
  beverages: num,
  cutlery: num,
});

const record = z
  .object({
    id: z.string(),
    week: z.string().regex(/^\d{4}-W\d{2}$/),
    createdAt: z.string(),
    source: z.enum(["baseline", "checkin"]),
    weekly: z
      .object({
        foodWasteHouseholdG: num,
        avoidableCount: num,
        plastic,
        clothesNew: num,
        clothesSecondhand: num,
        repairs: num,
      })
      .nullable(),
    habits: z.object({}).passthrough(),
    inputs: z.object({ plastic }).passthrough(),
    result: z.object({ algorithmVersion: z.string(), overall: num, categories: z.object({}).passthrough() }).passthrough(),
  })
  .passthrough();

const event = z.object({
  id: z.string(),
  ts: z.string(),
  week: z.string(),
  kind: z.enum(["food_binned", "takeaway", "plastic_used", "plastic_avoided", "clothing_new", "clothing_secondhand", "clothing_repaired"]),
  item: z.enum(["waterBottles", "carryBags", "cupsPlates", "foodPackaging", "beverages", "cutlery"]).optional(),
  qty: z.number().finite().min(0).max(100000),
});

const goal = z.object({
  id: z.string(),
  createdAt: z.string(),
  startWeek: z.string(),
  title: z.string(),
  metric: z.string(),
  comparator: z.enum(["lte", "gte"]),
  target: z.number().finite(),
  weeks: z.number().int().min(1).max(52),
  source: z.enum(["recommendation", "scenario", "custom"]),
  archived: z.boolean(),
});

export const appStateSchema = z.object({
  schemaVersion: z.literal(1),
  mode: z.enum(["guest", "demo", "account"]),
  createdAt: z.string(),
  profile: z
    .object({
      nickname: z.string().max(60),
      ageGroup: z.string().nullable(),
      city: z.string().max(80),
      locality: z.string().max(80),
      setting: z.string().nullable(),
      householdSize: z.number().int().min(1).max(30),
      decider: z.string().nullable(),
      weeklyReminder: z.boolean(),
    })
    .nullable(),
  consent: z.object({ community: z.boolean() }),
  assessment: z
    .object({
      answers: z.object({}).passthrough(),
      step: z.number().int().min(0),
      startedAt: z.string(),
      updatedAt: z.string(),
      completedAt: z.string().nullable(),
    })
    .nullable(),
  records: z.array(record),
  events: z.array(event),
  goals: z.array(goal),
  learned: z.array(z.string()),
});
