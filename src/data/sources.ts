// Every dataset the site cites. A statistic can only be shown if its observation points at
// one of these entries. Add a source here first, then its observations.

export interface Source {
  id: string;
  title: string;
  publisher: string;
  url: string;
  /** When the publisher released it (ISO date or year). */
  published: string;
  licence?: string;
  /** How the figures reached this site. Be specific about secondary copies. */
  accessNote: string;
  accessed: string;
}

export const SOURCES: Record<string, Source> = {
  "npc-census-2006": {
    id: "npc-census-2006",
    title: "2006 Population and Housing Census: population by state and sex",
    publisher: "National Population Commission of Nigeria (NPC)",
    url: "https://web.archive.org/web/20110519235026/http://www.population.gov.ng/files/nationafinal.pdf",
    published: "2009",
    accessNote:
      "State totals transcribed from the Wikipedia table 'List of Nigerian states by population', which cites this NPC table. Niger, Yobe and Zamfara were cross-checked against City Population (citypopulation.de), which also cites NPC. The remaining states still need checking against the NPC file itself.",
    accessed: "2026-11-29",
  },
  "nbs-dsb-2022": {
    id: "nbs-dsb-2022",
    title: "Demographic Statistics Bulletin 2022 (Annex 1 and Annex 3)",
    publisher: "National Bureau of Statistics (NBS), using National Population Commission projections",
    url: "https://nigerianstat.gov.ng/download/1241422",
    published: "2023-12",
    accessNote:
      "National projected population by sex (Annex 1) and by five-year age group (Annex 3) read from the NBS PDF. Age groups were checked to sum to the published national total. The bulletin has no state-level projections.",
    accessed: "2026-11-29",
  },
  "constitution-1999-first-schedule": {
    id: "constitution-1999-first-schedule",
    title: "Constitution of the Federal Republic of Nigeria 1999 (as altered to 2023), First Schedule, Part I (local government areas) and Part II (FCT area councils)",
    publisher: "Federal Republic of Nigeria",
    url: "https://constituteproject.org/constitution/Nigeria_2023",
    published: "1999",
    accessNote: "Counts of local government areas per state and of FCT area councils, transcribed by Connectly. Awaiting a second review.",
    accessed: "2026-11-29",
  },
  "grid3-adm1": {
    id: "grid3-adm1",
    title: "Nigeria state boundaries (GRID3), geoBoundaries gbOpen NGA ADM1",
    publisher: "GRID3, distributed by geoBoundaries (William & Mary geoLab)",
    url: "https://www.geoboundaries.org/countryDownloads.html",
    published: "2023-12-12",
    licence: "CC BY 4.0",
    accessNote:
      "Boundary file downloaded from the geoBoundaries GitHub release. Its SHA-256 is recorded in src/data/generated/state-derived.json. Land area and shared borders are computed from it by scripts/build_geo.py.",
    accessed: "2026-11-29",
  },
};

export const BOUNDARY_ATTRIBUTION = "Boundaries © GRID3, CC BY 4.0, via geoBoundaries";
