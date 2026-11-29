import { z } from "zod";

import { INDUSTRIES } from "@/content/industries";
import { REGIONS, STATES } from "@/data/geography";

export const CUSTOMER_TYPES = [
  { value: "consumers", label: "Individual consumers" },
  { value: "smes", label: "Small businesses and traders" },
  { value: "enterprises", label: "Large companies" },
  { value: "government", label: "Government agencies" },
  { value: "institutions", label: "Schools, clinics and other institutions" },
  { value: "farmers", label: "Farmers and cooperatives" },
] as const;

export const AGE_GROUPS = [
  { value: "under-18", label: "Under 18" },
  { value: "18-24", label: "18 to 24" },
  { value: "25-34", label: "25 to 34" },
  { value: "35-44", label: "35 to 44" },
  { value: "45-64", label: "45 to 64" },
  { value: "65-plus", label: "65 and over" },
] as const;

export const SMARTPHONE_OPTIONS = [
  { value: "required", label: "Customers need a smartphone" },
  { value: "helpful", label: "A smartphone helps, but there is another way in (USSD, agent, in person)" },
  { value: "not-needed", label: "No smartphone needed" },
] as const;

export const INTERNET_OPTIONS = [
  { value: "always", label: "Customers must be online to use it" },
  { value: "sometimes", label: "Needs the internet now and then (works offline in between)" },
  { value: "not-needed", label: "Works without the internet (USSD, SMS, in person)" },
] as const;

export const OBJECTIVES = [
  { value: "validate-demand", label: "Test whether there is demand" },
  { value: "acquire-customers", label: "Acquire our first customers" },
  { value: "partnerships", label: "Find local partners" },
  { value: "distribution", label: "Build distribution channels" },
  { value: "operations", label: "Set up local operations" },
  { value: "research", label: "Understand the market before deciding" },
] as const;

export const INDUSTRY_OPTIONS = [...INDUSTRIES.map((i) => ({ value: i.slug, label: i.name })), { value: "other", label: "Other" }];

const v = <T extends readonly { value: string }[]>(a: T) => a.map((x) => x.value) as [T[number]["value"], ...T[number]["value"][]];
const AREA_VALUES = [...REGIONS.map((r) => r.slug), ...STATES.map((s) => s.slug)] as [string, ...string[]];

const optionalUrl = z
  .string()
  .trim()
  .max(200)
  .transform((x) => (x && !/^https?:\/\//i.test(x) ? `https://${x}` : x))
  .refine((x) => !x || /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(x), "Enter a valid website address, or leave it blank.");

export const assessmentSchema = z.object({
  companyName: z.string().trim().min(2, "Enter your company name.").max(120),
  website: optionalUrl.optional().default(""),
  industry: z.enum(v(INDUSTRY_OPTIONS as unknown as readonly { value: string }[]), { message: "Choose an industry." }),
  productName: z.string().trim().min(2, "Enter the product name.").max(120),
  productDescription: z.string().trim().min(30, "Describe the product in a sentence or two (30 characters or more).").max(2000, "Keep the description under 2,000 characters."),
  customerTypes: z.array(z.enum(v(CUSTOMER_TYPES))).min(1, "Choose at least one type of customer.").max(6),
  ageGroups: z.array(z.enum(v(AGE_GROUPS))).max(6).default([]),
  smartphone: z.enum(v(SMARTPHONE_OPTIONS), { message: "Tell us whether customers need a smartphone." }),
  internet: z.enum(v(INTERNET_OPTIONS), { message: "Tell us whether customers need the internet." }),
  currentLocations: z.string().trim().max(300).default(""),
  objectives: z.array(z.enum(v(OBJECTIVES))).min(1, "Choose at least one objective.").max(6),
  preferredAreas: z.array(z.enum(AREA_VALUES)).max(23).default([]),
});

export type AssessmentInput = z.infer<typeof assessmentSchema>;

export function labelOf(list: readonly { value: string; label: string }[], value: string): string {
  return list.find((x) => x.value === value)?.label ?? value;
}
