# 02 — Security baseline (public summary)

Baseline: map-first commit `de27d78dcba449139824f5e743cf38f2adc98e99`, reviewed 2026-12-09 by static repository inspection. The detailed owner-only report records exact source evidence. This public summary intentionally omits operational details while production adoption is unconfirmed. Findings describe repository code, not proof of what is deployed or what has been exploited.

| ID / severity | Control reviewed | Priority and acceptance check |
|---|---|---|
| SEC-01 Critical | Firestore privilege integrity | Use trusted identity claims, immutable privileges, accepted-fields validation and corrected-rule tests with synthetic users. |
| SEC-02 High | Private profiles and second-factor assurance | Limit profile access; use identity-provider MFA only; assess legacy records privately. |
| SEC-03 High | Submission/review authorization and query bounds | Scope private collections and verify permitted writes, bounded reads and record ownership. |
| SEC-04 High | Paid endpoint identity and quotas | Check authenticated identity and request budget before upstream calls; require provider and distributed controls before rollout. |
| SEC-05 High | CORS and sensitive response retention | Explicit allowed origins and no-store POST for speech; shared caches must not retain it. |
| SEC-06 High | Sensitive logs and operational metadata | Use generic external errors; no user content, provider payloads or credential details in logs. |
| SEC-07 High | Firebase app attestation | Opt-in App Check initialization, metrics, and tested product-by-product console rollout. |
| SEC-08 High | Browser defense in depth | Restrictive script/object/base/frame policies plus staged compatibility testing and verified response headers. |
| SEC-09 Medium | Credential separation | Keep model credentials server-only and scan a production bundle produced with a harmless sentinel. |
| SEC-10 Medium | Account recovery and verified identity | Add supported recovery and verification flows; review provider protection settings before pilot. |
| SEC-11 High | Sensitive data and speech disclosure | Minimize collected content, state provider and feature limits, and verify privacy/retention before a pilot. |
| SEC-12 Medium | Model output integrity | Bound inputs, validate structured output, render as text and do not promise professional advice. |
| SEC-13 Info | Unused upload and device-local scope | Keep Storage default deny and do not treat local points as trusted institutional records. |

Only defensive checks against corrected policy/isolated fixtures are in scope. This audit does not authorize live probing, access to users' records, production writes or deployment. Consult [executive summary](00-EXECUTIVE-SUMMARY.md), [verification notes](FIXES.md) and [owner steps](OWNER-ACTIONS.md) before any rollout.
