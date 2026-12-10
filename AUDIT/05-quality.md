# 05 — Performance, discoverability and engineering baseline

Audited branch parent: `de27d78dcba449139824f5e743cf38f2adc98e99` (map-first preview). Evidence collected 9 December 2026 UTC; the production domain is a separate deployment, and only its ordinary read-only response headers were inspected. Analysis commands run against a fresh archive of the pinned commit, using its unchanged package lock.

## Verified baseline

| Signal | Result | How measured |
|---|---|---|
| Clean install | Passed, 354 packages installed | `npm ci --no-audit --no-fund` |
| Type checking | Passed | `npm run lint`; this script runs TypeScript only |
| Production build | Passed | `npm run build`, Vite 6.4.2; 2,144 modules transformed |
| Browser entry JavaScript | 1,662,731 bytes; 370.80 kB gzip | Vite artifact/size output, no extra asynchronous app chunk emitted |
| Browser entry CSS | 110,642 bytes; 21.19 kB gzip | Vite artifact/size output |
| Built HTML | 898 bytes | Generated `dist/index.html` |
| Dependency audit | 22 flagged package entries: 3 critical, 10 high, 7 moderate, 2 low | `npm audit --json`, registry result; `--omit=dev` returned the same tally |
| Production HTML caching | `public, max-age=0, must-revalidate` plus ETag, observed | Normal read-only `curl -I` against the canonical home URL; says nothing about asset TTL or another deployment |
| Lighthouse mobile / SEO / best practices and LCP, CLS | Not measured; Lighthouse CLI installed, but local Chromium wrapper had no browser executable at the expected location | Do not infer a score or mobile timings from byte counts |
| INP and real-user Core Web Vitals | Not measured | Requires representative real interactions/field data; Lighthouse's Total Blocking Time is only a lab proxy |

## Findings

| ID / severity | Location and evidence | Likely impact and recommended remediation |
|---|---|---|
| QUAL-01 / High | `package-lock.json`; `npm audit --json`. The direct advisory entries were Vite (high) and esbuild (low); registry output also flagged transitive entries. Build tooling appears in production dependencies (`package.json:14–41`), including Vite in both groups. | Triage the advisory paths and exposure without equating package counts with live exploitability. Update the smallest compatible lockfile/dependency set; compare full and production-only counts and rerun build/API tests. Do not use a wholesale force upgrade or categorise a host as affected without evidence. |
| QUAL-02 / High | `src/main.tsx:3–9`; `src/App.tsx:65` and panels at lines 1468, 2072, 2266, 2535. One large initial JS asset; Vite reports that it exceeds its 500 kB minified warning threshold. No lazy route boundary or separate panel chunk observed. | Slower start on low-end phones and metered connections. Keep the primary map/list flow usable; lazily load secondary modules and optional voice/media/server SDK code where appropriate, then compare transferred JS and mobile timings. Splitting an asset is not a gain if every chunk is still preloaded on the initial route. |
| QUAL-03 / Medium | `index.html:7–10` requests three font families and seven weights each from Google, and a Leaflet stylesheet from CDN; `src/index.css:2` already imports Leaflet's bundled stylesheet. `src/App.tsx:2179` guide images have no explicit lazy-load/size contract. | Avoid duplicate stylesheet fetching; constrain font families and weights without losing Azerbaijani glyph coverage. Defer below-the-fold images, reserve intrinsic space and audit image-origin failure paths. Retest typography and map tiles after the change. |
| QUAL-04 / Medium | `index.html:2–14` has a title, viewport and empty React root but lacks description, canonical/alternates, Open Graph, social image and structured data. No tracked sitemap or robots file. The original app changes tab state inside a single URL. | Sparse crawler and share previews; the static shell advertises English for AZ default. Add static localized landing metadata, canonical and valid hreflang counterparts only when equivalent shareable routes exist; verify production/preview indexing rules and a rendered share image. Only include genuine entities/claims in structured data. |
| QUAL-05 / Medium | `src/App.tsx:1493–1555,1839` uses local-storage map data and online/offline indication but still fetches external tile images. No manifest, service worker, offline fallback document or registration in the tracked baseline. | Warm-session cached locations are not offline navigation; cold reload can fail completely. Prefer a cheap readable offline copy/list and fallback shell. Do not indiscriminately cache authenticated data, Firestore responses, or third-party tiles; verify provider terms before caching tiles. Have a repeatable cold/warm load test. |
| QUAL-06 / Medium | `src/App.tsx`: 3,254 lines combining route panels, voice lifecycle, map and async state. 46 textual `any` tokens under `src/` (static count, not a strict compiler result). `tsconfig.json` does not enable strict mode. Root render in `src/main.tsx:6–9` has no error boundary. | A feature-specific rendering failure can affect the whole root; difficult review and type drift. Add a recoverable error boundary to key routes and tighten only modified boundaries, then migrate strictness separately against a tracked baseline. Preserve existing UI while extracting genuinely independent modules. |
| QUAL-07 / Medium | `package.json:6–12`; no test script, tracked test specs or CI; “lint” is just `tsc --noEmit`. | Regressions are not caught automatically. Add a minimal CI gate with deterministic install, check/build and focused unit tests for pure authorization/validation logic. Run rule checks in an isolated emulator and browser/a11y checks on fixture data separately; all quality gates should run without production credentials. |
| QUAL-08 / Low | `vercel.json` has rewrites only; application has no documented performance/availability budget or privacy-preserving observability setup. Canonical HTML revalidation is observed but asset and alternate host caching were not measured. | Keep HTML revalidated and verify immutable caching for content-hashed assets; explicitly exclude dynamic/user data. Use aggregate timings and minimal sampled operational telemetry only after reviewing consent, lawful basis and retention. Do not log content, diagnoses or precise location. |

## Follow-up measurements and success criteria

1. Compare CI artifacts at the pinned baseline and candidate commit, listing **all JS required before the first view**, CSS size, type check/build and audit totals. Name runtime vs development exposures explicitly where verified.
2. Run at least three mobile lab evaluations against the same preview host and comparable cache/network settings (slow 4G or consistent Lighthouse simulated profile), retain the median and note tool versions. Report production field CWV separately when available. Performance targets: LCP under 2.5 s, INP under 200 ms, CLS under 0.1; never use TBT as a claimed INP.
3. Run cold load and offline reload; open Map/List, Guide, Jobs and Volunteer in both locales. Record what works offline separately from online. Verify assets and app shell caching separately, no credentials or production writes.
4. Check canonical, title, description, robots, sitemap, sharing cards and any real locale alternates against rendered/static responses. Before publishing, confirm that preview URLs are not discoverable and that mock content is plainly marked.
