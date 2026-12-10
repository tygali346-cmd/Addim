# Addım: international readiness audit

Addım is a credible prototype for an institution-led accessibility pilot, not a verified live routing system, job board or deployment with demonstrated outcomes. The audit began from the verified map-first PR. The overhaul is isolated in `audit/full-overhaul`; it does not merge or change production. Use the [owner checklist](OWNER-ACTIONS.md) to decide what is ready for staging and eventual release.

## Top findings and outcomes

| Rank | Finding | Outcome on this branch / remaining condition |
|---:|---|---|
| 1 | Authorization should not depend on editable profiles | Trusted claims and bounded writes; corrected rules passed emulator checks. Actual live rules not changed. |
| 2 | Profiles, feedback and legacy second-factor design needed privacy review | Owner-scoped profiles/submissions, removed client PIN, scoped account flows; historical review and real MFA remain operator-led. |
| 3 | Paid AI/audio needed authentication, limits and safer data handling | Bounded and default-off authenticated services; provider configuration, distributed quotas and external retention review remain. |
| 4 | Browser and application attestation controls were incomplete | CSP/security headers configured; optional App Check; verify hosted policy and metrics before enforcing. |
| 5 | Registry flagged 22 dependency advisories | Repeat scan of refreshed graph showed 0 at time of check; review scoped dependency override and monitor upstream. |
| 6 | Key navigation and dialogs were not consistently usable by keyboard | Improved controls/focus, labels and list alternative. No formal screen-reader certification or complete real-device evidence. |
| 7 | Seed locations, routes, jobs and volunteer missions could be misread as verified | Prototype status is explicit, BDU address sourced, export clearly marked unverified; verify real pilot records and entrance photos. |
| 8 | International audiences had no coherent localized entry | Two HTML entry points, shared locale and bilingual principal surfaces; provider screens/content and parts of legacy assistant may stay localized separately. |
| 9 | Performance/offline support and discovery were incomplete | Dependency/metadata improvements and repeatable measurements; see quality notes. A fully offline app and field Core Web Vitals are not verified. |
| 10 | Partner, privacy and grant materials were missing | Partner information, clearly draft policies, concept note, pilot template, risk register, funder pathways and impact framework. Legal and pilot validation remain. |

## Review decision

- **Ready for prototype review:** open [draft PR #3](https://github.com/tygali346-cmd/Addim/pull/3). [The one-minute AZ/EN demo](../PROPOSAL/demo-60s.md) and [entrance checklist](../PROPOSAL/field-checklist-az.md) show how to present it honestly and then collect verifiable data.
- **Not ready for public rollout:** the hosted preview requires sign-in. Real provider login/reset, served security headers and App Check enforcement are not verified. Use an isolated Firebase staging project with only synthetic accounts before reevaluating. Do not merge or deploy from these lab results alone.

| Verified evidence | Scope |
|---|---|
| 7 app checks and 5 Firebase rule checks; [GitHub quality workflow passed for the demo handoff commit](https://github.com/tygali346-cmd/Addim/actions/runs/48476500767). | Local synthetic identity test also covered registration for two accounts, sign-out, profile separation in the normal UI and password reset; no real emails, providers or staging records. |
| 20 default and 20 high-contrast guest snapshots had zero selected axe violations. | AZ/EN, 390 and 1440 CSS px, local Chromium. These are two sets of views, not 40 distinct routes. Core guest keyboard journeys were checked at 390 px; no independent WCAG conformance or screen-reader claim. |
| Median guest LCP 2.96 → 2.18 seconds; initial compressed JS 379.70 → 241.91 kB. | Matched local mobile simulation, three cold pairs, blocked external services. Not a production speed claim. |
| Existing guest tab kept BDU search and list-only mode after network requests were cut. | A fresh offline reload still failed; do not advertise offline startup. |

## Priorities

- **Now, 1–3 days of operator work:** establish a separate Firebase staging project; review roles and historical private fields; test actual auth and response headers without enabling paid AI or touching production; approve or leave disabled.
- **Next, 2–4 weeks:** co-design with disability-led partners, audit real entrances, agree private contact and data handling, finish keyboard/screen-reader/low-bandwidth journey checks in both languages, and close any remaining defects. No outreach is implied by these documents.
- **Later, 6–12 month pilot:** align data licensing and jurisdiction, validate compatibility on representative devices, set baselines and targets, and measure actual participation/independent journeys before making impact claims.

## Evidence

Read [verification records](FIXES.md), [baseline quality and measurements](05-quality.md), [accessibility](03-accessibility.md), [design](04-design.md), and the [public security summary](02-security.md). The detailed security evidence is kept private while live deployment remains unconfirmed. Automated checks and sample measurements do not certify regulatory or WCAG compliance.
