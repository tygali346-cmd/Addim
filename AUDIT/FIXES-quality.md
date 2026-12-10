# Quality, SEO and dependency remediation

## QUAL-01 — Patch the existing dependency graph

**Criterion:** Remove registry-reported critical/high package advisories without a force update, production credentials or an SDK downgrade; check the build and affected contracts.

- Reviewed the non-force lockfile refresh in a disposable copy. Raised Firebase from 12.12.0 to 12.19.0 and Express from 4.22.1 to 4.22.3 within their existing major releases. Vite is still on major 6 (lock: 6.4.6) and esbuild still on its existing 0.28 line (lock: 0.28.2).
- The registry's automated alternative for the remaining Firebase chain required an SDK downgrade. Instead, added an override scoped to Firestore's use of gRPC to select 1.14.7, also the version selected by the server cloud dependency. It departs from that transitive dependency's declared minor range; keep it until a supported upstream release resolves the advisory and re-run emulator and staging checks before production enablement.
- Clean install and TypeScript passed. The full and runtime-only registry audit each returned zero flagged entries in the candidate. Baseline full/runtime-only: 22 (3 critical, 10 high, 7 moderate, 2 low). This means zero reported by these scans at the recorded time, not an assurance that there are no vulnerabilities. No live attack simulation or writes were performed.

## QUAL-03/04 — Leaner static head and bilingual discovery

**Criterion:** Build generates AZ and EN landing HTML with accurate localized metadata, each with its own canonical link, reciprocal alternates, valid sitemap, and a non-indexable preview. Both routes use the same app entry and no browser API secret is defined at build time.

- Removed the redundant CDN instance of Leaflet CSS (the bundled stylesheet remains). Consolidated the Google font request to variable weight ranges and kept a system-font fallback in the existing app CSS.
- Static pages: `/` (Azerbaijani) and `/en/` (English), with translated document titles, descriptions, a no-JavaScript explanation, OG/Twitter metadata and a lightweight 1200 × 630 social card. Site and publisher project metadata does not assert registration or reach.
- Vite emits `robots.txt` and `sitemap.xml`. Preview documents have a crawled `noindex, nofollow` instruction and their robots file does not advertise the sitemap. This is not access control. Canonical production indexing is only enabled when the host's production project domain equals the HTTPS canonical origin (Vercel system variables; compatible Netlify canonical deployment supported). `VITE_PUBLIC_ORIGIN` is the single build-time SEO hostname override; hosting, auth and CSP/CORS allowlists are separate security controls that must be explicitly reviewed during a domain move.
- Removed the build-time Vite substitution that previously exposed the Gemini credential to client code. Browser AI now depends on the separately implemented server proxy. Vite configuration reads only public-prefixed values.
- Deployment note: Verify both localized URLs, language initialization, canonical URLs, noindex behaviour, OG image and the production robots advertisement after hosting rewrites; the current live site was not changed.

## QUAL-07 — Automated checks

**Criterion:** Run checks from a clean checkout without production credentials. Keep rules tests behind an isolated emulator command.

- `npm test` runs the API/GeoJSON/CSV contracts in addition to `npm run lint` and `npm run build`. `npm run test:rules` uses the pinned Firebase CLI separately and the `demo-addim` project identifier. The tool is fetched only when that command is used; it is not shipped with app runtime dependencies.
- Added GitHub workflow for pull requests and relevant branch pushes with read-only repository permissions, pinned runner actions, Node 24 and Java 21. Advisory output is report-only. Local TypeScript/build and seven unit tests passed. Consult `FIXES-firebase.md` for the independent rules results. GitHub-hosted execution requires the workflow to land on the branch and Actions to be enabled.

## Remaining performance / offline tasks

- A separate initial bundle investigation is still warranted. The combined branch adds capabilities; bytes alone cannot justify claiming a faster product. Record uploaded assets and the mobile lab profile, and distinguish lab results from real-user INP. No blanket rearrangement of libraries was made that would claim gains by splitting files without removing them from the initial load.
- PWA/cold offline support and privacy-reviewed field observability remain backlog work. The current local list fallback does not imply a fully offline app. Rank this after accessible data quality and full journey verification.

### Comparable intermediate lab sample

Lighthouse 12.8.2 / headless Chromium 158, default simulated mobile throttling, served as two local static builds on loopback. Three cold, alternating runs each; blocked all HTTPS requests equally to avoid contacting Firebase or other production providers. Candidate was an integration snapshot before the later locale/UX work, so this is a comparable **intermediate** sample, not a deployment score. Full provider/load behaviour still needs staging verification.

| Median | Baseline (map-first preview commit) | Intermediate candidate |
|---|---:|---:|
| Performance | 51 | 53 |
| Accessibility automated score | 95 | 95 |
| Best practices | 96 | 100 |
| SEO (preview) | 90 | 66 |
| LCP | 10,857 ms | 11,882 ms |
| CLS | 0 | 0 |
| Total Blocking Time | 238 ms | 185 ms |

Both LCP medians miss the target. The candidate preview is intentionally non-indexable; the lower preview SEO number is not evidence of an indexable deployment regression. This single-route automated accessibility score is not a WCAG conformance result, and TBT is not INP. Verify the final branch and connected-resource behaviour separately.

An intermediate build profile grouped prerendered Rollup module size (before final minification): Firestore ~806 kB, the legacy Leaflet routing side-effect package ~789 kB, React DOM ~561 kB and Leaflet ~474 kB. The runtime route preview uses a straight Polyline and does not require the old routing library; eliminating that initial import is a focused follow-up. Profile numbers are attribution, not network byte sizes.

### Re-test after removing the unused routing side effect

The latest integrated local snapshot removes the legacy routing and cluster imports. Its plain Leaflet Polyline preview is retained. A build and three cold mobile Lighthouse runs passed with the same Lighthouse/Chromium versions, synthetic network/CPU settings and external HTTPS blocking used above. All metrics come from the map-first default AZ view; this is not field data or deployment verification.

| Result (median) | Pinned baseline | Latest candidate snapshot |
|---|---:|---:|
| Initial JavaScript, Vite minified / gzip | 1,662.73 / 370.80 kB | 1,374.42 / 380.01 kB |
| Initial CSS, Vite minified / gzip | 110.64 / 21.19 kB | 109.71 / 21.60 kB |
| Mobile performance score | 51 | 53 |
| Mobile automated accessibility score | 95 | 95 |
| Best practices score | 96 | 100 |
| Preview SEO score | 90 | 66 (intentional noindex) |
| LCP | 10,857 ms | 9,182 ms |
| CLS | 0 | 0 |
| Total Blocking Time | 238 ms | 211 ms |

The initial uncompressed JS fell 17.3%, while gzip grew 2.5%. The local LCP median improved but remains far above the 2.5 s target. Report neither as a production result. The test blocked real services and does not validate search ranking, live accessibility, or network reliability on a real phone.

### Guest map startup: defer the database SDK

The public prototype map now loads without the Firebase **Firestore** library. Authentication still starts normally, and signed-in map reviews, profile reads, and manual contributions load the database chunk on demand. Re-ran seven application contracts, the bilingual keyboard/guest smoke tests, and the two-account loopback registration, profile, and password-recovery fixture. These are not hosted Firebase or OAuth tests.

Compared builds immediately before (`1a65133`) and after this change. In isolated Chromium, three paired cold runs used a 390 × 844 mobile viewport, 4× CPU slowdown, 150 ms latency, 1.6 Mbit/s downlink, gzip and blocked external services. The guest launch did not request the deferred chunk in any candidate run. The all-local test measures the prototype under controlled conditions, not real tiles, field Core Web Vitals or the earlier Lighthouse profile.

| Metric | Before | After |
|---|---:|---:|
| Initial minified JS (Vite) | 1,372.87 kB | 852.85 kB |
| Initial gzipped JS (Vite) | 379.70 kB | 241.91 kB |
| Median local largest contentful paint | 2,964 ms | 2,176 ms |
| Median local time to displayed map search | 2,960 ms | 2,179 ms |

Repeat with `ADDIM_AUDIT_GZIP=1 node scripts/audit-mobile-startup.cjs /path/to/before/dist /path/to/after/dist` and the same browser environment variables as the accessibility audit. This does not confirm the live 2.5 s target or full offline support. The first sign-in still downloads the database chunk and may take longer over slower links.
