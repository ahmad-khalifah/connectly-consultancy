import { z } from "zod";

import { REGIONS, STATES } from "@/data/geography";
import { CUSTOMER_TYPES, OBJECTIVES } from "@/lib/explorer/schema";

export const PRODUCT_STAGES = [
  { value: "idea", label: "Idea or prototype, not yet sold" },
  { value: "early", label: "Launched, with early paying customers in one market" },
  { value: "growing", label: "Growing, with steady customers in one market" },
  { value: "multi", label: "Operating in several markets already" },
] as const;

export const CUSTOMER_CLARITY = [
  { value: "none", label: "We haven’t defined them for the north yet" },
  { value: "broad", label: "We have a broad idea" },
  { value: "segments", label: "We have specific segments in mind" },
  { value: "validated", label: "We’ve tested them through research or a pilot" },
] as const;

export const NORTHERN_PRESENCE = [
  { value: "none", label: "No customers in Northern Nigeria yet" },
  { value: "some", label: "A few customers or users there" },
  { value: "established", label: "An established customer base there" },
] as const;

export const BUDGET = [
  { value: "unset", label: "Not decided yet" },
  { value: "research", label: "Enough for research only" },
  { value: "pilot", label: "Enough for a pilot in one state" },
  { value: "multi", label: "Enough for a launch across several states" },
] as const;

export const CHANNELS = [
  { value: "sales-team", label: "Our own sales team" },
  { value: "agents", label: "Agents or field network" },
  { value: "partners", label: "Partners or resellers" },
  { value: "digital", label: "Online or app stores only" },
  { value: "none", label: "No channel yet" },
] as const;

export const PARTNERSHIPS = [
  { value: "none", label: "None" },
  { value: "elsewhere", label: "Partners elsewhere in Nigeria only" },
  { value: "informal", label: "Informal contacts in the north" },
  { value: "signed", label: "Signed partners in the north" },
] as const;

export const TIMEFRAMES = [
  { value: "3m", label: "Within 3 months" },
  { value: "6m", label: "Within 6 months" },
  { value: "12m", label: "Within a year" },
  { value: "later", label: "Longer than a year" },
] as const;

const v = <T extends readonly { value: string }[]>(a: T) => a.map((x) => x.value) as [T[number]["value"], ...T[number]["value"][]];
const AREA_VALUES = [...REGIONS.map((r) => r.slug), ...STATES.map((s) => s.slug)] as [string, ...string[]];

export const readinessSchema = z.object({
  companyName: z.string().trim().min(2, "Enter your company name.").max(120),
  product: z.string().trim().min(10, "Describe your product in a sentence (10 characters or more).").max(1000),
  stage: z.enum(v(PRODUCT_STAGES), { message: "Choose your product’s stage." }),
  customerTypes: z.array(z.enum(v(CUSTOMER_TYPES))).min(1, "Choose at least one customer type."),
  customerClarity: z.enum(v(CUSTOMER_CLARITY), { message: "Choose how clearly you’ve defined your customers." }),
  currentMarkets: z.string().trim().max(300).default(""),
  northernPresence: z.enum(v(NORTHERN_PRESENCE), { message: "Tell us whether you have customers in the north." }),
  objectives: z.array(z.enum(v(OBJECTIVES))).min(1, "Choose at least one objective."),
  preferredAreas: z.array(z.enum(AREA_VALUES)).max(23).default([]),
  budget: z.enum(v(BUDGET), { message: "Choose a budget range." }),
  channels: z.array(z.enum(v(CHANNELS))).min(1, "Choose at least one option."),
  partnerships: z.enum(v(PARTNERSHIPS), { message: "Choose an option." }),
  outcomes: z.string().trim().min(10, "Tell us what a good result would be (10 characters or more).").max(1000),
  timeframe: z.enum(v(TIMEFRAMES), { message: "Choose a timeframe." }),
});

export type ReadinessInput = z.infer<typeof readinessSchema>;
