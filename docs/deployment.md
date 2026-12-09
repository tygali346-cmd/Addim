# Deployment and rollback

1. Use a branch preview with separate Firebase staging data or emulator. Do not import production personal data. Leave paid services and App Check enforcement off until configured and tested.
2. Run `npm ci`, `npm run lint`, `npm run build`, and the repository test/CI commands. Check the map home and list-only flow, locale switch, trust/partner direct links, and auth in staging. Compare actual response headers; configuration in Git is not evidence of a deployed policy.
3. Start with non-production Firebase rules, then verify own-profile, review, feedback and admin moderation boundaries using synthetic test users against the corrected rules. Ensure any legitimate moderator has a trusted assigned custom claim before production rollout; refresh their auth session.
4. For App Check, register real app/billing and reCAPTCHA Enterprise, restrict the site key to explicit staging or canonical domains, configure the build flag/site key, test registered apps and inspect request metrics. If verified, enable enforcement one product at a time using [official steps](https://firebase.google.com/docs/app-check/enable-enforcement?platform=web). Do not turn it on for unused Storage or unsupported clients by assumption.
5. Review legal drafts, data source verification, service status, quotas and consent. Production rollout separately needs owner sign-off; this overhaul does not merge or deploy main.
6. Roll back via the prior known-good deployment and reviewed rule version if available. Avoid reintroducing vulnerable rules; prefer isolating the affected operation and restoring safe rules. Do not roll back data or permissions automatically.

A new domain requires coordinated canonical URL, authorized auth origins, allowed API origins, App Check/reCAPTCHA, deployment redirects, sitemap/metadata and provider allowlists. Never put a private key into a Vite/public environment variable.
