// What each indicator measures. Indicators that sound alike are kept apart on purpose:
// SIM subscriptions are not phone owners, phone owners are not smartphone owners, and internet
// subscriptions are not people using the internet.

export type Topic = "phones" | "internet" | "finance" | "health" | "education" | "population";

export type MeasureType = "Survey estimate" | "Administrative count" | "Official projection" | "Modelled estimate";

export interface Indicator {
  id: string;
  label: string;
  /** Short label for charts and cards. */
  short: string;
  topic: Topic;
  /** Plain-language definition of what is counted. */
  measures: string;
  /** Who or what the percentage is out of. "Not a percentage" for counts. */
  denominator: string;
  unit: "percent" | "count" | "people";
  measureType: MeasureType;
  /** A caution that must be shown wherever the figure is shown. */
  caution?: string;
}

const I = (i: Indicator) => i;

export const INDICATORS: Indicator[] = [
  I({
    id: "mobile-subscriptions",
    label: "Active mobile subscriptions",
    short: "Active mobile lines",
    topic: "phones",
    measures: "Mobile lines (SIM subscriptions) that operators report as active.",
    denominator: "Not a percentage: a count of lines.",
    unit: "count",
    measureType: "Administrative count",
    caution: "One person can hold several lines, so this is not the number of people with a phone.",
  }),
  I({
    id: "internet-subscriptions",
    label: "Active internet subscriptions",
    short: "Active internet subscriptions",
    topic: "internet",
    measures: "Active data subscriptions across mobile, fixed and VoIP networks.",
    denominator: "Not a percentage: a count of subscriptions.",
    unit: "count",
    measureType: "Administrative count",
    caution: "Subscriptions, not people. One person can hold several, and some people use the internet without their own subscription.",
  }),
  I({
    id: "broadband-penetration",
    label: "Broadband penetration (NCC measure)",
    short: "Broadband penetration",
    topic: "internet",
    measures: "Broadband subscriptions expressed as a percentage of the population, as calculated by NCC.",
    denominator: "Total population (NCC's estimate).",
    unit: "percent",
    measureType: "Administrative count",
    caution: "A ratio of subscriptions to population, not the share of people who use broadband.",
  }),
  I({
    id: "individuals-using-internet",
    label: "Individuals using the internet",
    short: "People using the internet",
    topic: "internet",
    measures: "People who used the internet from any location in the last three months (ITU definition).",
    denominator: "Total population.",
    unit: "percent",
    measureType: "Modelled estimate",
  }),
  I({
    id: "women-own-mobile",
    label: "Women who own a mobile phone",
    short: "Own a mobile phone",
    topic: "phones",
    measures: "Women who own a mobile phone of any kind.",
    denominator: "Women age 15–49.",
    unit: "percent",
    measureType: "Survey estimate",
    caution: "Women age 15–49 only. Men's ownership is usually higher; we have not yet loaded the men's figure.",
  }),
  I({
    id: "women-own-smartphone",
    label: "Women who own a smartphone",
    short: "Own a smartphone",
    topic: "phones",
    measures: "Women who own a mobile phone that is a smartphone.",
    denominator: "Women age 15–49.",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "women-internet-12m",
    label: "Women who used the internet in the last 12 months",
    short: "Used the internet (12 months)",
    topic: "internet",
    measures: "Women who used the internet at least once in the 12 months before the interview.",
    denominator: "Women age 15–49.",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "households-own-mobile",
    label: "Households that own a mobile phone",
    short: "Households with a mobile phone",
    topic: "phones",
    measures: "Households in which at least one member owns a mobile phone.",
    denominator: "Households.",
    unit: "percent",
    measureType: "Survey estimate",
    caution: "A household measure: it does not mean every member has a phone.",
  }),
  I({
    id: "women-literate",
    label: "Women who are literate",
    short: "Literate",
    topic: "education",
    measures: "Women who attended secondary school or higher, or who could read all or part of a sentence (DHS definition).",
    denominator: "Women age 15–49.",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "women-bank-account",
    label: "Women who have and use a bank account",
    short: "Have and use a bank account",
    topic: "finance",
    measures: "Women who have an account in a bank or other financial institution that they use themselves.",
    denominator: "Women age 15–49.",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "women-mobile-financial",
    label: "Women who used a mobile phone for financial transactions",
    short: "Used a phone for financial transactions",
    topic: "finance",
    measures: "Women who used a mobile phone to make financial transactions in the last 12 months.",
    denominator: "Women age 15–49.",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "women-bank-or-mobile-financial",
    label: "Women with a bank account or using a phone for financial transactions",
    short: "Bank account or phone-based transactions",
    topic: "finance",
    measures: "Women who have and use a bank account, or who used a mobile phone for financial transactions in the last 12 months.",
    denominator: "Women age 15–49.",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "adults-financially-included",
    label: "Adults who are financially included",
    short: "Financially included",
    topic: "finance",
    measures: "Adults who use formal or informal financial services or products.",
    denominator: "Adults age 18 and over.",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "adults-formally-included",
    label: "Adults who are formally financially included",
    short: "Formally included",
    topic: "finance",
    measures: "Adults who use formal financial services (bank or regulated non-bank, including agents and mobile money).",
    denominator: "Adults age 18 and over.",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "adults-banked",
    label: "Adults who are banked",
    short: "Banked",
    topic: "finance",
    measures: "Adults who use services from a deposit money bank.",
    denominator: "Adults age 18 and over.",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "adults-financially-excluded",
    label: "Adults who are financially excluded",
    short: "Financially excluded",
    topic: "finance",
    measures: "Adults who use no formal or informal financial services.",
    denominator: "Adults age 18 and over.",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "account-ownership",
    label: "Adults with an account (bank or mobile money)",
    short: "Have an account",
    topic: "finance",
    measures: "Adults with an account at a financial institution or with a mobile money service provider.",
    denominator: "Adults age 15 and over.",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "mobile-money-account",
    label: "Adults with a mobile money account",
    short: "Have a mobile money account",
    topic: "finance",
    measures: "Adults who personally have a mobile money account.",
    denominator: "Adults age 15 and over.",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "births-in-facility",
    label: "Live births delivered in a health facility",
    short: "Births in a health facility",
    topic: "health",
    measures: "Live births that took place in a health facility.",
    denominator: "Live births in the survey's reference period (see the NDHS 2024 report).",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "births-skilled-provider",
    label: "Live births delivered by a skilled provider",
    short: "Births with a skilled provider",
    topic: "health",
    measures: "Live births assisted by a skilled provider (doctor, nurse or midwife, as defined by the survey).",
    denominator: "Live births in the survey's reference period (see the NDHS 2024 report).",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "children-basic-vaccines",
    label: "Children fully vaccinated against basic antigens",
    short: "Children with basic vaccines",
    topic: "health",
    measures: "Children who received all basic vaccinations (BCG, three doses of DPT-containing vaccine, three doses of polio vaccine and measles).",
    denominator: "Children age 12–23 months.",
    unit: "percent",
    measureType: "Survey estimate",
  }),
  I({
    id: "population-projection",
    label: "Projected population",
    short: "Projected population",
    topic: "population",
    measures: "Official projection of the resident population, carried forward from the 2006 census.",
    denominator: "Not a percentage: a number of people.",
    unit: "people",
    measureType: "Official projection",
    caution: "A 2022 projection from the 2006 census base, not a count. Use it for scale only, and never as a number of potential customers.",
  }),
];

export function getIndicator(id: string): Indicator {
  const i = INDICATORS.find((x) => x.id === id);
  if (!i) throw new Error(`unknown indicator ${id}`);
  return i;
}
