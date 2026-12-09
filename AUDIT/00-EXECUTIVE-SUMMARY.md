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

## Priorities

- **Now, 1–3 days of operator work:** establish a separate Firebase staging project; review roles and historical private fields; test actual auth and response headers without enabling paid AI or touching production; approve or leave disabled.
- **Next, 2–4 weeks:** co-design with disability-led partners, audit real entrances, agree private contact and data handling, finish keyboard/screen-reader/low-bandwidth journey checks in both languages, and close any remaining defects. No outreach is implied by these documents.
- **Later, 6–12 month pilot:** align data licensing and jurisdiction, validate compatibility on representative devices, set baselines and targets, and measure actual participation/independent journeys before making impact claims.

## Evidence

Read [verification records](FIXES.md), [baseline quality and measurements](05-quality.md), [accessibility](03-accessibility.md), [design](04-design.md), and the [public security summary](02-security.md). The detailed security evidence is kept private while live deployment remains unconfirmed. Automated checks and sample measurements do not certify regulatory or WCAG compliance.
