# Deployment and rollback

1. Use a branch preview with separate Firebase staging data or emulator. Do not import production personal data. Leave paid services and App Check enforcement off until configured and tested.
2. Run `npm ci`, `npm run lint`, `npm run build`, and the repository test/CI commands. Check the map home and list-only flow, locale switch, trust/partner direct links, and auth in staging. Compare actual response headers; configuration in Git is not evidence of a deployed policy.
3. Start with non-production Firebase rules, then verify own-profile, review, feedback and admin moderation boundaries using synthetic test users against the corrected rules. Ensure any legitimate moderator has a trusted assigned custom claim before production rollout; refresh their auth session.
4. For App Check, register real app/billing and reCAPTCHA Enterprise, restrict the site key to explicit staging or canonical domains, configure the build flag/site key, test registered apps and inspect request metrics. If verified, enable enforcement one product at a time using [official steps](https://firebase.google.com/docs/app-check/enable-enforcement?platform=web). Do not turn it on for unused Storage or unsupported clients by assumption.
5. Review legal drafts, data source verification, service status, quotas and consent. Production rollout separately needs owner sign-off; this overhaul does not merge or deploy main.
6. Roll back via the prior known-good deployment and reviewed rule version if available. Avoid reintroducing vulnerable rules; prefer isolating the affected operation and restoring safe rules. Do not roll back data or permissions automatically.

A new domain requires coordinated canonical URL, authorized auth origins, allowed API origins, App Check/reCAPTCHA, deployment redirects, sitemap/metadata and provider allowlists. Never put a private key into a Vite/public environment variable.

## Staging isolation before any test sign-in

A Vercel branch preview is not automatically isolated from Firebase. Create a new Firebase project (do not import or reuse the live project), register a web app, use the default Firestore database, and enable email/password authentication in the staging project only. For the separate static build, provide the expected staging project ID as `ADDIM_STAGING_PROJECT_ID` and its public web app configuration as JSON in `ADDIM_STAGING_FIREBASE_JSON`, then run `npm run build:staging`. This produces `dist-staging/` and refuses missing, mixed, or production project settings. Do not paste an admin key; it is neither required nor accepted by this build process. The standard build is unchanged.

Host the staging output separately with access protection. Adjust the Firebase auth host in the response policy for that deployment only, and add only its actual domain in the staging Firebase Authentication authorized-domain list. Keep AI/TTS routes out of this static build and initially leave App Check enforcement off. An unconfigured/default Vercel preview must not be used for account tests.

Use synthetic accounts to verify email sign-in and password reset on that isolated build. If Google sign-in is enabled for the project, verify it there as a separate case. Check the headers from the actual app response after the preview sign-in gate, and record the deployment and commit. Verify App Check metrics before enforcing any product; never use a debug token in the hosted build. The local smoke check below does not replace any of these gates.

For an isolated browser smoke of the configured response headers, build the app, then run `ADDIM_CHECK_RESPONSE_HEADERS=1 ADDIM_AUDIT_TOOLS=/path/to/tools CHROME_PATH=/path/to/chromium node scripts/audit-guest-handoff.cjs dist`. This serves the headers locally, blocks external requests and checks AZ/EN guest navigation, auth dialogs without submission, and sample exports.
