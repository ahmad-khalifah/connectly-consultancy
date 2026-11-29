// Every publication the site may cite. A figure can be shown only if its source is here with a
// publisher, a link and a publication date (see src/lib/evidence.ts).

export interface Source {
  id: string;
  /** Short citation shown beside figures, e.g. "NDHS 2024". */
  short: string;
  publisher: string;
  title: string;
  url: string;
  /** Publication date of the document or release (ISO date or YYYY-MM). */
  published: string;
  /** How Connectly obtained the figures. Honest about secondary copies and automated reading. */
  accessNote: string;
  accessed: string;
}

export const SOURCES: Record<string, Source> = {
  "ndhs-2024-summary": {
    id: "ndhs-2024-summary",
    short: "NDHS 2024",
    publisher: "National Population Commission (NPC), Federal Ministry of Health and Social Welfare, and ICF (The DHS Program)",
    title: "Nigeria Demographic and Health Survey 2024: Summary Report (SR294)",
    url: "https://dhsprogram.com/pubs/pdf/SR294/SR294.pdf",
    published: "2025-10",
    accessNote:
      "Survey fieldwork December 2023 to May 2024. National figures and the state indicators table were read from the published PDF by automated text extraction; the state table was read twice with identical results. Awaiting a manual check against the printed table.",
    accessed: "2026-11-29",
  },
  "efina-a2f-2023": {
    id: "efina-a2f-2023",
    short: "EFInA A2F 2023",
    publisher: "Enhancing Financial Innovation & Access (EFInA)",
    title: "Access to Financial Services in Nigeria (A2F) 2023 Survey Report",
    url: "https://a2f.ng/wp-content/uploads/2024/07/A2F-2023-SURVEY-REPORT-1.pdf",
    published: "2023-12",
    accessNote:
      "Results launched December 2023; report PDF published July 2024. Figures read from the PDF by automated extraction and matched against EFInA's own announcement and press coverage of the launch.",
    accessed: "2026-11-29",
  },
  "ncc-industry-2026-09": {
    id: "ncc-industry-2026-09",
    short: "NCC",
    publisher: "Nigerian Communications Commission (NCC)",
    title: "Industry statistics, September 2026 (as reported by Nairametrics and Leadership)",
    url: "https://nairametrics.com/2026/11/12/nigerias-active-mobile-subscriptions-cross-200-million-in-september-highest-in-2-years/",
    published: "2026-11",
    accessNote:
      "NCC's own statistics page was not reachable from our research environment. Figures are taken from two independent news reports of the NCC release that give the same values. Replace with the NCC table when it is loaded.",
    accessed: "2026-11-29",
  },
  "itu-internet-use": {
    id: "itu-internet-use",
    short: "ITU",
    publisher: "International Telecommunication Union (ITU), via World Bank World Development Indicators",
    title: "Individuals using the Internet, Nigeria (FRED series ITNETUSERP2NGA)",
    url: "https://fred.stlouisfed.org/series/ITNETUSERP2NGA",
    published: "2025-10-08",
    accessNote: "ITU estimate republished in the World Bank's World Development Indicators and mirrored by FRED (St. Louis Fed). Series last updated 8 October 2025.",
    accessed: "2026-11-29",
  },
  "findex-2025": {
    id: "findex-2025",
    short: "World Bank Global Findex 2025",
    publisher: "World Bank",
    title: "The Global Findex Database 2025: Connectivity and Financial Inclusion in the Digital Economy (Nigeria, 2024 data)",
    url: "https://data.worldbank.org/indicator/FX.OWN.TOTL.ZS",
    published: "2025-07",
    accessNote: "Values taken from World Bank data pages (World Development Indicators and the World Bank digital finance country table) for Nigeria, survey year 2024.",
    accessed: "2026-11-29",
  },
  "nbs-dsb-2022": {
    id: "nbs-dsb-2022",
    short: "NBS / NPC projection",
    publisher: "National Bureau of Statistics (NBS), using National Population Commission projections",
    title: "Demographic Statistics Bulletin 2022 (Annex 3: projected population by age group)",
    url: "https://nigerianstat.gov.ng/download/1241422",
    published: "2023-12",
    accessNote: "Projected 2022 population by five-year age group, read from the NBS PDF. The age groups sum exactly to the published national total. National only: the bulletin has no state breakdown.",
    accessed: "2026-11-29",
  },
};
