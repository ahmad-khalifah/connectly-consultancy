# Data audit (29 November 2026)

Every statistic the previous version of the site displayed, and what happened to it, followed by
every statistic the redesigned site can display. The display rules are enforced in
`src/lib/evidence.ts` and tested in `tests/evidence.test.ts`.

## 1. Previously displayed statistics

| Statistic | Source | Reference year | Coverage | Denominator / definition | Status | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| Population by state, 2006 census | NPC, via a Wikipedia transcription | 2006 | 19 states + FCT | Persons counted | Secondary copy | **Removed.** Twenty years old; was being read as current market size. |
| Regional population totals | Sum of the above | 2006 | 3 zones | Persons | Derived | **Removed** with its inputs. |
| Share of national population in the north | Derived | 2006 | North vs Nigeria | Persons | Derived | **Removed.** |
| Population density 2006 | 2006 census ÷ 2023 GRID3 area | Mixed years | States | Persons per km² | Derived from inputs of different years | **Removed.** Mixed reference years. |
| Land area | Computed from GRID3 boundaries | 2023 | States | km² | Computed | **Removed from display.** Not commercially relevant. |
| Local government areas | Constitution, First Schedule | 2023 | States | Count | Pending review | **Removed.** Administrative data. |
| Shared borders | Computed from GRID3 | 2023 | States | — | Computed | **Kept internally** to suggest neighbouring states in the assessment. Not shown as a statistic. |
| National population by age, 2022 | NBS Demographic Statistics Bulletin 2022 | 2022 projection | Nigeria | Persons | Cross-checked (sums reconcile) | **Kept**, labelled as a 2022 projection and never as customers. |

Removed with them: the state profile pages, the map dashboard, the census-based state ranking in
the old Opportunity Explorer, and the 2006-census insight article.

## 2. Statistics in the redesigned site

All percentages state their population. "Women 15–49" figures come from the NDHS and are not
figures for all adults.

### National

| Indicator | Value | Measures | Denominator | Reference period | Source (published) | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Women who own a mobile phone | 62% | Own a phone of any kind | Women 15–49 | Dec 2023 – May 2024 | NDHS 2024 summary report (Oct 2025) | Cross-checked |
| Women who own a smartphone | 30% | Own a smartphone | Women 15–49 | as above | as above | Cross-checked |
| Women who used the internet (12 months) | 26% | Any internet use in last 12 months | Women 15–49 | as above | as above | Cross-checked |
| Households with a mobile phone | 90% | At least one member owns a phone | Households | as above | as above | Cross-checked |
| Women who are literate | 57% | DHS literacy definition | Women 15–49 | as above | as above | Cross-checked |
| Women who have and use a bank account | 37% | Own, use a bank account | Women 15–49 | as above | as above | Awaiting manual check |
| Women who used a phone for financial transactions | 26% | In last 12 months | Women 15–49 | as above | as above | Awaiting manual check |
| Births in a health facility / skilled provider / children with basic vaccines | 43% / 46% / 39% | See indicator definitions | Live births; children 12–23 months | as above | as above | Awaiting manual check |
| Financially included / formally included / banked / excluded | 74% / 64% / 52% / 26% | EFInA definitions | Adults 18+ | 2023 | EFInA A2F 2023 (Dec 2023) | Cross-checked |
| Account ownership | 63.3% | Bank or mobile money account | Adults 15+ | 2024 | World Bank Global Findex 2025 | Cross-checked |
| Mobile money account | 32.8% | Own a mobile money account | Adults 15+ | 2024 | as above | Awaiting manual check |
| Active mobile subscriptions | 200,102,038 | Active SIM lines | Count, not people | September 2026 | NCC, via two news reports (Nov 2026) | Secondary |
| Active internet subscriptions | ~160.9 million | Data subscriptions | Count, not people | September 2026 | as above | Secondary |
| Broadband penetration | 59.05% | Broadband subscriptions ÷ population | Population (NCC) | September 2026 | as above | Secondary |
| Individuals using the internet | 39.2% | Used the internet in last 3 months | Total population | 2023 | ITU via World Bank WDI / FRED (Oct 2025) | Secondary |

### Zones

| Indicator | North West | North East | North Central | Source | Status |
| --- | --- | --- | --- | --- | --- |
| Adults financially excluded (18+) | 47% | 38% | **Not held** (chart not read reliably) | EFInA A2F 2023 | Cross-checked |

Because North Central is missing, the site shows the two zones side by side without ranking
them and says North Central is not available.

### States (all 19 northern states and the FCT)

From the NDHS 2024 summary report state table, read twice with identical results (status: awaiting
manual check): women with a bank account or using a phone for financial transactions; births in
a health facility; births with a skilled provider; children 12–23 months with basic vaccines.

## 3. Held but not displayed

| Data | Why it is not shown |
| --- | --- |
| Active voice and internet subscriptions by state, Q1 2024 (NBS/NCC) | Superseded. National totals fell by about 18% after the 2024 NIN–SIM verification, so Q1 2024 state figures no longer describe current conditions. The Q4 2025 state table was published (May 2026) but could not be retrieved; load it to show state subscriptions. |
| EFInA state-level exclusion rates | Only some states were legible in the report's chart. A partial state list would invite unsupported comparison. |
| KPMG/Orange smartphone study (75%, 2025) | Survey of 12 cities only; not representative of Northern Nigeria. |

## 4. Gaps the brief asks for, not yet sourced

Shown on the site only as plain-language coverage notes: smartphone and internet use by state,
men's phone ownership, digital payment adoption by state, SME activity by state, urban and rural
distribution, school enrolment and literacy by state, health facility distribution, farming
population, crop production and farm sizes, current population by state.

The most valuable next step is the full NDHS 2024 final report (FR395, October 2025). Its state
tables cover phone, smartphone, internet and bank-account ownership for both women and men. It
could not be reached from the research environment and should be loaded and checked by hand.

## 5. Verification statuses

- **Verified**: checked by a person against the original publication. None yet.
- **Cross-checked**: read from the original and confirmed by a second source or an arithmetic check.
- **Awaiting manual check** (`transcribed`): read from the original by automated extraction.
- **From secondary reports** (`secondary`): credible reports of the original release.
- **Superseded**: never displayed.

Set `NEXT_PUBLIC_DATA_MIN_STATUS=cross-checked` to hide everything not yet cross-checked, or
`verified` once Connectly has checked figures by hand.
