# Fixes and verification index

Baseline: `de27d78dcba449139824f5e743cf38f2adc98e99`. These checks describe branches and isolated fixtures, not production protection, performance or compliance.

| Scope | Test target | Evidence |
|---|---|---|
| Firestore, Storage and account | Owner isolation, trusted role and bounded review reads, disabled Storage; scoped Auth UI | [Firebase verification](FIXES-firebase.md); 5 corrected-policy emulator tests passed. Actual provider-hosted recovery, MFA and App Check enforcement are operator tasks. |
| API/CSP | Default-off paid work, verified identities, explicit origins, bounded input/output, private speech POST and no public diagnostics | [API verification](FIXES-api.md); 5 mocked HTTP contract tests passed. Hosted auth/key/quotas and CSP compatibility still need staging. |
| Accessibility and UX | Default map, textual alternatives including sample export, keyboard focus, prototype labels and main module copy | [Accessibility verification](FIXES-accessibility.md); two sample export tests passed, and any browser retest is recorded independently below. Do not assert WCAG conformance. |
| Dependency graph/SEO | Reproducible install, typecheck, bundled app, scoped CI and real localized entry pages | [Quality verification](FIXES-quality.md); audit and lab observations are dated snapshots. |
| International package | Bilingual public information, explicitly draft policies and individually reviewable grant documents | [Concept note](../PROPOSAL/concept-note.md), [pilot proposal](../PROPOSAL/municipal-pilot-template.md), [impact framework](impact-framework.md). No outcomes or partners are claimed. |

`npm ci`, `npm run lint`, `npm test` (7/7) and `npm run build` passed with Node 24. `npm run test:rules` (5/5) passed using Java 21 and isolated Firebase demo project. No production data, paid service call or configuration write was needed. See [blockers](BLOCKERS.md) and [owner steps](OWNER-ACTIONS.md).

Hosted GitHub [quality workflow](https://github.com/tygali346-cmd/Addim/actions/runs/48401726655) succeeded. Vercel reported a successful protected preview build; its login layer prevents evaluating application response headers on that preview without separate authorized test access.
