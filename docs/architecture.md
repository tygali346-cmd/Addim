# Architecture

Addım is a React/TypeScript prototype. Vite bundles the browser application; the Vercel entry point serves its API and the Express adapter is used for local development. Firebase Auth manages identity; Firestore stores scoped profiles, suggestions, feedback and reviews. Browser storage holds optional preferences and guest prototype state. Map tiles are sourced separately and the textual list is available without map interaction.

The browser does not need a Gemini runtime credential. Paid server endpoints should be enabled only after server identity checks, budgets and distributed abuse protections have been tested. Production domain: https://addim.vercel.app. Branch deployments are previews, not the approved public release.

Current default journeys: map search and list, guide examples, volunteer examples and illustrative jobs. Do not mechanically translate Azerbaijan’s service eligibility or social protection rules to another country. A new country deployment requires local partners, content verification, accessibility co-design and a privacy assessment.
