# Data model and interoperability

| Entity | Purpose | Boundary |
|---|---|---|
| `users/{uid}` | Private profile and non-authoritative participation progress | Owner only; trusted privileges are assigned outside self-editable profile data. |
| `suggested_locations` | Unmoderated proposals | Not published automatically. Document a human decision and avoid adding contact details to public listings. |
| `location_reviews` | Account-provided rating and review | Ratings are not technical verification; apply moderation/retention and do not post sensitive personal details. |
| `app_feedback` | Feedback | Owner/scoped moderation only; not a public feed. |

## Public pilot schema

Use ISO 3166-1 alpha-2 `countryCode`; nullable `region`; locale-aware `city`, display name and address. Store longitude/latitude in WGS84; geometry points describe the actual audited entrance if known, otherwise explicitly mark a site centroid. Keep an extensible feature vocabulary (`rampa`, `lift`, `wc`, `parking` are prototype keys) with optional dimensions, evidence, source licence, provenance, verification date, and `verified / reported / unknown` state. Unknown is not “no.” Publish a revision and expiry date separately from a community submission.

Likewise a service record needs country/region, original authority source and last review date; a job record needs employer identity, jurisdiction, accessibility contact, validity dates and working patterns. These are proposed fields; no legacy Firestore migration or jurisdiction-specific policy rule is silently applied.

The prototype exporter emits WGS84 GeoJSON (`[longitude, latitude]`) and escaped CSV. It is restricted to repository fixtures and marks them unverified; local suggestions, reviews and people are not exported. Assign a public-data licence only after reviewing source rights. Use [RFC 7946](https://www.rfc-editor.org/rfc/rfc7946) for interchange, and review [Schema.org accessibilityFeature](https://schema.org/accessibilityFeature) for applicable content metadata. Physical-access findings are not proof of WCAG conformance. Policy mapping: CRPD Arts. 9, 21, 27; SDGs 3, 8, 10, 11; see the impact framework.
