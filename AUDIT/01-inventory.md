# 01 — Inventory

Baseline: Addim public source `de27d78dcba449139824f5e743cf38f2adc98e99` from PR #2; production `https://addim.vercel.app` was not changed. Existing map-first preview is deliberately the product baseline. Counts are fixtures or measurements, not audited impact.

## Application surfaces and actual maturity

| Surface | Implementation | What works / what is unproven |
|---|---|---|
| Map (default) | `src/App.tsx:1468`; React Leaflet / CARTO tiles / OSM attribution | Search/filter, labeled cards, list-only mode, map and initial EN demo verified on PR preview. Built-in place attributes are preliminary seed data. Direction line starts at a fixed sample origin, not accessible routing. Suggestions go to Firestore only for authenticated users; guest changes are local. |
| Service Guide | `src/App.tsx:2072` | Local guide and videos/external links. Not an official, dynamically updated service register; advice and media need verification. |
| Social Volunteering | `src/App.tsx:2266` | Example missions, badge/XP UI, and account or local progress. No verified coordination, safeguarding, or attendance system. |
| Labor Market | `src/App.tsx:2535` | In-memory illustrative jobs and filters; not a verified employer feed or placement service. |
| Overview + assistant | `src/App.tsx:894`, `src/geminiService.ts`, `api/index.ts` | Prototype Gemini chat and optional TTS/browser voice. Processing availability depends on configuration. No medical, legal, or accessibility verification authority. |
| Account/settings | `src/components/AuthModal.tsx`, `ProfilePanel.tsx`, `AccessibilityModal.tsx` | Email/password and Google popup; Firestore profile, feedback and in-browser access preferences. Firebase handles sessions. No confirmed password-recovery/email-verification flow in the baseline. Legacy PIN is not Firebase MFA. |

React uses client-side panel state, not independently deep-linkable page routes. Vercel rewrites frontend paths to `/index.html` and `/api/*` to the Vercel API; `/api/tts` also has a separate function. Express local production/dev routes duplicate part of that server interface. The canonical production URL remains `https://addim.vercel.app`; preview deployments are not the live version. A future custom domain needs DNS, canonical/SEO updates, Firebase authorized domains, server-origin settings and reCAPTCHA domain registration.

## Data and integrations

| Store | Shape / purpose | Baseline scope to review |
|---|---|---|
| `users/{uid}` | identity label/contact, profile metadata, role, XP, verification count, badges or progress | Firebase Auth UID owner writes; app initializes profile; existing rules do not adequately separate privileges and personal data. |
| `suggested_locations/{id}` | submitter ID, location name/address and proposed accessibility attributes/status | Signed-in proposal path. Do not treat a pending suggestion as a public verified point. |
| `location_reviews/{id}` | location/user IDs, display name, rating, comment, createdAt | Signed-in access and author edits/deletes per baseline rules; app does not need gated profile reads for these labels. |
| `app_feedback/{id}` | author ID/name or contact metadata, feedback text/category and status/time | Authenticated audience in baseline rules is broader than private feedback requires. |
| Local storage | sample locations, verifications, guest XP/badges, access preferences where implemented | Device-local, untrusted; avoid storing privileged or health data. |
| Storage | no first-party uploader or bucket object flow found in frontend | Don't enable write access simply for future features. |

Firebase Web SDK config in the repository is a browser identifier, not a secret or server credential. Security depends on service rules and restrictions. Gemini requests in the UI use a relative proxy; `GEMINI_API_KEY` is intended for the server, while the baseline Vite compile-time define needs removal/verification. TTS uses optional cloud credentials/configuration and browser speech APIs; do not paste raw credentials into examples. No configured product analytics was confirmed in the checked frontend. Map tiles, Google/Firebase, Gemini and optional audio/media contact third parties during corresponding use. No real reach, partner status or pilot outcome has been verified.

## Build/runtime

`npm ci`, `npm run lint` (TypeScript) and `npm run build` are the repository commands; build is Vite plus esbuild for Express. Runtime dependencies group into React/motion/icons, Firebase, Leaflet, Google GenAI/TTS, and Express/Vite tooling. Dependency measurements and production-asset observations are in [05-quality.md](05-quality.md). Data, moderation, deployment and privacy details are expanded in the subsequent audit files.
