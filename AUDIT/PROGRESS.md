# Audit progress

Plan: preserve the existing map-first preview as the baseline, inventory the application and record read-only security, accessibility, design and quality findings before editing product code, then make scoped changes on this branch, run local/emulator and preview verification when available, and finish with bilingual trust content, grant documentation and an owner checklist. Production data, the main branch and live configuration remain untouched. Unverified claims and dashboard-dependent steps will be listed explicitly.

- 2026-12-09 UTC — Started a separate overhaul checkout from the verified Addım design preview. Next: record baseline and test availability.

- 2026-12-09 UTC — Phase 1 inventory saved; product baseline unchanged. Next: record defensive and UX baseline findings before code edits.

- 2026-12-09 UTC — Baselines 01–05 saved before any product changes. Next: apply priority fixes in parallel tracks, preserve production.

- 2026-12-09 UTC — International trust pages and shared locale scaffolding drafted; sanitized sample export test passed 2/2. Next: app wiring and integrated verification.

- 2026-12-09 UTC — Scoped Firebase and API hardening completed on the audit branch; synthetic rules tests 5/5 and application contract tests 7/7 passed. Next: comparable browser verification and publication to isolated branch only.
- 2026-12-09 UTC — Tested 20 isolated AZ/EN guest-state browser snapshots after fixing reported label, contrast and marker target issues: zero selected axe violations. Map reflow passed five viewport widths. No production data touched. Next: owner/staging checks and final integration.

- 2026-12-09 UTC — Keyboard settings smoke passed in both languages (skip link, focus inside the dialog, Escape and restored focus).

- 2026-12-09 UTC — Hosted GitHub quality workflow run 48401726655 succeeded and Vercel reported its preview built. Vercel protected preview redirects to sign-in, so deployed application headers and identity flows remain unverified. Additional guest trust-page axe matrix 32/32 passed.

- 2026-12-09 UTC — Recorded bilingual keyboard-only smoke checks for the four core guest modules, using an isolated 390 px viewport.

- 2026-12-09 UTC — Hosted quality workflow 48405171172 passed for the bilingual keyboard checkpoint (0539844). In isolated Chromium at 390 px, after explicitly cutting all network requests, the already-loaded map showed the offline notice and kept BDU search and list-only mode available in both languages. Reload did not restore the app, and no web manifest or registered service worker was present. This is a warm-session fallback, not cold-offline support.

- 2026-12-09 UTC — Replaced the overview's illustrative progress percentages, volunteer count and named employer examples with descriptive pilot stages and clearly labeled module links. Localized the inactive assistant interface without testing or enabling provider calls. Fixed contrast and keyboard access to the response region; all four isolated AZ/EN 390/1440 px overview snapshots passed the selected axe checks with no page overflow.

- 2026-12-10 UTC — At 320 CSS px with the built-in 150% text setting, the header, settings, overview, guide and volunteering had clipped controls or text. Adjusted wrapping, dialog columns and volunteer labels. Retested all five guest panels and settings in AZ/EN at the same width, and verified the preference persisted on reload. This is not full browser zoom/AT verification; the scrollable navigation and interactive map are considered separately.

- 2026-12-10 UTC — Deferred the Firestore SDK until an account or feature needs it. Verified the guest requests, 7 application checks, local synthetic registration and reset, and repeatable three-pair mobile performance measurements. Added a [field checklist](../PROPOSAL/field-checklist-az.md) for a five-entrance pilot; no sites were field-verified.

- 2026-12-10 04:00 UTC — GitHub Actions run 48461141784 passed for the volunteering focus fix. Tested the user-facing high-contrast switch and its persistence after route reloads, with 20 isolated AZ/EN guest snapshots and zero selected axe violations. OS forced colours and real assistive technology remain unverified.

- 2026-12-10 05:00 UTC — Rebuilt the branch and reran the AZ/EN keyboard journeys and guest handoff checks, including 50 unverified export rows per format. Added a [one-minute AZ/EN demo script](../PROPOSAL/demo-60s.md) tied to the verified guest UI and the entrance pilot, without claims about physical access.

- 2026-12-10 06:00 UTC — Confirmed the demo handoff commit passed hosted quality checks (48476500767). Added a review decision with verified evidence, separate staging/test gates and the production hold to the executive summary.

- 2026-12-10 UTC — Vercel reports a successful build, but the protected preview returned a redirect rather than the app. Added repeatable loopback verification of the configured response headers and AZ/EN guest journeys; the headers arrived and no browser CSP violation events were observed in those flows. Recorded the dedicated Firebase build/configuration prerequisite before hosted account tests; no sign-in was submitted.

- 2026-12-10 UTC — Added an explicit staging-only static build that fails without a separate Firebase project and rejects a mismatched auth domain. During verification the first build approach retained the live config in a dead bundle branch; replaced it with a staging-only module. Verified the rebuilt JS excludes the live project ID and key, the regular build keeps the existing config, and staging refuses Vercel production. Nine application/config checks passed; guest smoke on the disposable staged bundle passed in AZ and EN. This is not a cloud project or provider test.
