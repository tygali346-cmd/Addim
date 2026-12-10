# Firebase and identity remediation

All changes are branch-only; Firebase console, production data, and deployed rules were not touched. This file separates corrected source paths from tests and from rollout work.

| Finding | Plan and implementation | Verification / residual |
|---|---|---|
| SEC-01 | Replace profile-document authority with a verified `admin: true` Firebase Auth token claim. Profile creation requires the exact safe fields; update only permits safe display and self-reported progress fields. Suggestion moderators can only transition status or delete. | Corrected-policy tests cover standard profile creation, owner/non-owner reads, authorization-field immutability, and claim-based moderation. Existing moderators must receive verified custom claims before rules rollout. |
| SEC-02 | Limit profile reads to owner; eliminate client PIN login/edit/badge and project profile fields to a minimized shape. | Legacy PIN values are not copied into UI or written by the new client. Existing Firestore documents were not modified; investigate prior access, remove legacy fields with an approved migration, retire/test any reused PINs and adopt real identity-provider MFA before claiming it. |
| SEC-03 | Feedback and suggestions default to their authors and trusted moderators, queries have explicit caps, and review/feedback updates preserve author and creation metadata. Use signed-in review collection reads and a bounded, owner-filtered feedback query. The profile displays only its own feedback. | Test local synthetic accepted/denied rules. Real deployments may contain legacy review text; audit privacy before treating signed-in visibility as acceptable. Existing feedback query uses no composite index; it sorts the bounded returned set client-side and makes no claim to list every past submission. Self-reported profile progress remains deliberately non-authoritative. |
| SEC-07 | Initialize web App Check with public reCAPTCHA Enterprise site key only when explicitly enabled, before Auth/Firestore. | Default off. No token/enforcement validation is possible without owner-configured app registration, a permitted test origin, and a verified console project. Follow checklist below. |
| SEC-10 | Preserve Google and email/password login, create owner profile with server time, add provider reset/verification without exposing account existence in reset copy, and remove raw provider errors from authentication screens. | Typecheck/build and preview UI must be checked separately from provider delivery. Session policy, verification delivery, and real MFA require owner’s staging project; no production sign-in traffic was sent by this work. |
| SEC-13 | Add explicit deny-all Storage rules while no first-party uploads are offered. | Local test asserts a synthetic authenticated upload is rejected. Do not activate a product/bucket solely for this audit. |

## Local policy test commands

Verified on the corrected rules: **5 passing tests, 0 failures**, Firebase SDK 12.19.0, Firebase CLI 15.38.1, Java 21, synthetic loopback project. Running the CLI with a writable `XDG_CONFIG_HOME` resolved the sandbox-only configstore path error; clean rerun exited with code 0. Integrated `npm run lint` also exited with code 0.

Use the npm script `npm run test:rules` with Java 21+ and Firebase's local emulators. The suite is guarded to loopback and synthetic project `demo-addim`. Never point this configuration at live data. `firebase.json` here is an emulator configuration; the default-database shape does **not** select the named production database in Firebase's web SDK configuration. Do not deploy this file blindly.


On a constrained runner, use writable CLI configuration and cache roots (the emulator and Node test stay local):

```sh
state="$(mktemp -d)"
mkdir -p "$state/config" "$state/cache" "$state/firebase-cache"
XDG_CONFIG_HOME="$state/config" npm_config_cache="$state/cache" \
  FIREBASE_EMULATORS_PATH="$state/firebase-cache" npm run test:rules
```

## Account localization

The shared AZ/EN setting localizes sign-in, sign-up, account errors, password reset, profile editing, private feedback, demo tasks/notifications and email verification controls. Feedback dates and progress numbers use the locale provider. Firebase Auth's language code is supplied for provider email and Google sign-in; actual mail contents, provider-language availability, authentication sessions and full keyboard/screen-reader flows still need staging verification. User-entered names, feedback and previously stored text remain as written.

## Owner rollout sequence

1. Create or select an isolated staging Firebase project and deploy the reviewed rules to its intended database. Audit existing project rules and named database configuration independently. Provision only known reviewers with `admin: true` through trusted Firebase Admin tooling; verify moderation and deliberate non-moderator exclusion in staging.
2. Review whether any legacy profile PIN or over-shared data ever existed. Minimize and migrate existing documents/storage only with approval. Consult privacy counsel on affected data and any notification obligations before pilot; this report is not a legal determination.
3. In Google Cloud Console create a reCAPTCHA Enterprise **website checkbox-free/score-based** key for staging and authorized production domains (canonical `addim.vercel.app`, and any genuine custom domain when approved). In Firebase Console → App Check → Apps, register the exact web app using that Enterprise key. Do not add wildcard origins; use an explicitly authorized staging host.
4. Set `VITE_APP_CHECK_ENABLED=true` and `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY` in the staging build. Verify CSP against official reCAPTCHA host rules and test Google/email sign-in, map reads and writes, profile operations and retries. In Firebase Console → App Check → APIs, review verified/unverified traffic before enabling enforcement for Firestore, then other supported products used by the application (including Authentication only where compatible and enabled). Do not scope enforcement based on this document alone. Treat failure after enabling as a staging rollback criterion.
5. In Firebase Console → Authentication, verify authorized test and canonical domains, approved email templates, password policy and email-enumeration protection; configure actual provider-managed MFA for staff before production. Do not describe email confirmation as MFA. Confirm that owners, reviewers and guests have the intended affordances on mobile and desktop.

Primary documentation: [Firebase App Check for web with reCAPTCHA Enterprise](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider).

## Local account journey (10 December)

A disposable checkout was configured to use only Firebase Auth and Firestore emulators on loopback under `demo-addim`. A 390 px Chromium smoke verified email/password registration, creation and display of each of two synthetic profiles in consecutive sessions, generation of an email-verification action, and a password reset followed by successful sign-in with the replacement password. The browser was blocked from reaching outside services. Emulator action codes were not persisted in the repository; no real email was sent. The separate corrected-policy test suite covers owner/non-owner reads.

To repeat, use a throwaway checkout with the checked-in rules, add a loopback Auth emulator on port 9099 to its Firebase config, and make the throwaway SDK initializer use `projectId: 'demo-addim'`, a dummy API key, `connectAuthEmulator` at `127.0.0.1:9099` and `connectFirestoreEmulator` on port 8080 immediately after initialization. Keep App Check off and use the default emulator database. Build that copy, then run `node scripts/audit-local-accounts.cjs /path/to/fixture/dist` inside the Firebase CLI’s `emulators:exec --only auth,firestore --project demo-addim` process. Use the same Chrome and Puppeteer settings as the other browser checks. Never publish this fixture build.

Real email delivery, Google OAuth, App Check, hosted headers and real staging rules still require a separate Firebase staging project and approved reviewer access. See the [owner sequence](OWNER-ACTIONS.md).
