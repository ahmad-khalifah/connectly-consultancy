// Shared shape for assessment reports. Every item says what kind of statement it is, so the page
// can show sourced facts, assumptions, recommendations, data gaps and AI text differently.

export type ItemKind = "fact" | "assumption" | "recommendation" | "gap" | "ai";

export interface ItemSource {
  label: string;
  url: string;
  period: string;
  coverage: string;
  measures: string;
  denominator: string;
  measurement: string;
  verification: string;
  /** For derived figures: how the number was calculated. */
  method?: string;
}

export interface ReportItem {
  kind: ItemKind;
  text: string;
  source?: ItemSource;
}

export interface ReportSection {
  id: string;
  title: string;
  intro?: string;
  items: ReportItem[];
}

export const KIND_LABELS: Record<ItemKind, string> = {
  fact: "Sourced fact",
  assumption: "Assumption",
  recommendation: "Recommendation",
  gap: "Data gap",
  ai: "AI-generated",
};
