# 04 — UX, UI and trust baseline

Baseline: `de27d78dcba449139824f5e743cf38f2adc98e99`; public addim.vercel.app is not the same release as the map-first PR preview. Evidence from checked-in source and verified guest preview interaction with map only. Stage of each feature is not inferred from menu visibility. No device-specific viewport test is represented as complete.

| ID / severity | Location and observed evidence | User impact | Recommended acceptance condition |
|---|---|---|---|
| UX-01 / High | `src/App.tsx:1697–1705` starts the preview on a calm, focused map; it does not explain the other modules or foreground pilot/prototype status. | A funder can recognize a map but not the complete platform or what is available for partnership. | Retain map first and place a short bilingual purpose statement, clear pilot status and a partner entry in the shell. |
| UX-02 / High | `src/App.tsx:78–127,902–916,1733–1809,2542–2665` combines hard-coded locations/jobs and roadmap percentages with real Firebase data reads. Verification text on map cards is a good first guard; other demo data lacks comparable framing. | Example entries, plans and real activity can look equivalent; users may make travel or employment decisions using sample information. | Distinguish verified source/date, community reports and demo records in each module. Never present invented uptake, partners or accessibility guarantees. |
| UX-03 / High | `src/App.tsx:2075–2104,2150–2178,2247–2253`: guide details read affordance is a styled non-action; named tutorial cards link to generic placeholder footage. | A person seeking a service or instruction can reach a dead end or misleading content. | Replace simulated detail affordances with vetted links or a clearly labeled preview state; no unrelated videos. Show source and last checked date when known. |
| UX-04 / Medium | `src/App.tsx:827–833,1697–1728,2270–2340,2690–2825`; navigation labels and preview switch are scoped differently, with compact uppercase badges and mixed English/Azerbaijani in non-map panels. | Task boundaries are less obvious; international audience receives partly untranslated and uneven UI. | Persist AZ/EN globally with proper document language; keep labels plain, sentence case and action-oriented. Align empty/loading/error states around one shared pattern. |
| UX-05 / Medium | `src/index.css:4–19,36–63,124–142`; modern pale explorer uses separate green tokens while adjacent screens use dense dark cards, 9–11px labels, decorative uppercase, badges and animation. | Visual and usability rules change between sections. Some text low contrast; cues rely on color and visual density. | Keep explorer palette and existing dark shell; align role-based text, border, focus and spacing tokens. Reserve badges for meaningful status, not decoration. Don't rewrite every component. |
| UX-06 / Medium | `src/App.tsx:1482–1557,1683–1695,1731–1826`: map has helpful empty/offline text and no fabricated route guarantee, but review fetch failure reaches console only, map source state is not prominent, filter semantics are implicit. | People cannot tell whether the app has no records or couldn't fetch them; multi-filter behavior is a guess. | Inform users of degraded features without replacing known data, explain all-selected filter behavior and provide a reset; keep address verification distinct from accessibility verification. |
| UX-07 / Medium | `src/App.tsx:2831–2844,2924–3013`: job card requires pointer in the baseline and example detail has an actionable-looking apply action. | Applicants might believe a prototype action reaches an employer; keyboard users can't inspect some entries. | Add explicit demo state and accessible detail trigger; disable submissions without a verified external listing or real delivery path. |
| UX-08 / Medium | `src/App.tsx:827,885,1730–1734`, `src/index.css:232–288`: stack below 768px; horizontal scroll nav and tall map can hide further choices/results, and desktop list uses nested scroll. | Small phone and magnified view may look incomplete or demand extra scrolling. | Provide navigation targets and result/list switch within reach; verify fixed overlays don't occlude content at 360/390 and 200–400% magnification. |
| UX-09 / Low | `src/App.tsx:877–880,2266–2444`: personalization is present, but transient, while volunteer gamification, effects and profiled sample people dominate instead of an explicit privacy/status path. | Returning visitors repeat setup and may confuse prototype participation with a verified commitment. | Persist non-sensitive preferences locally; give each volunteer path a plain-language statement about local/real status and consent. |

## Viewport matrix and acceptance

| CSS width | Source-expected layout | Must verify in browser, not measured in this baseline |
|---|---|---|
| 360 | Stacked map and list; wrapping filters/buttons; scrollable nav | All tabs reachable; no horizontal overflow at page level, close targets reachable, no truncated action labels in EN. |
| 390 | Same, with more room for two CTA buttons | A user can open list-only view without reaching below map; cards and direction notice legible. |
| 768 | Map/list split starts; shell transitions to desktop arrangement | Header preferences/locale and account controls visible without collision; list pane can reflow. |
| 1024 | Split layout and scrolling results | Keyboard moves naturally from search to map and list; modal is scrollable within viewport. |
| 1440 | Content centered with max width, list plus map | Reading measure remains comfortable, map markers and helper controls are clear. |

## Journeys to use in design QA

- **Citizen planning a visit**: search BDU → choose Lift + Accessible restroom → list-only → read address source and distinction between listed vs verified → query venue directly if unverified. Existing guest preview confirmed the first four controls and text; a safe real route was not asserted.
- **Service seeker**: choose area → open / read official guidance → see last checked date and a continuation path; baseline fake detail affordance blocks completion.
- **Volunteer**: find programme → understand contribution/data use → preview quiz → completion feedback; verify on synthetic local data, not real enrolment.
- **Job seeker/employer**: filter for a known sample role → open with keyboard → see what is demo, what is open, and where to continue; the baseline does not establish a verified matching pipeline.
- **Partner/funder**: discover purpose and four modules → compare pilot/live status → consult measurable framework and safe contact info; no dedicated journey at baseline.
- **Admin**: no supported admin journey confirmed in the visible navigation. Do not invent authorization or publish an administrative control to satisfy a mockup.

## Incremental design direction

Use Explorer green and readable default sizes for map and new public content, keep existing navigation identity, and extract only repeated semantic controls (primary, secondary, filter, status, empty state, dialog) where the audit requires it. Establish named focus and disabled states. Make facts and source/date more prominent than ratings. Label demo mode and use dignified neutral illustrations or real consented venue photos rather than pity imagery. Review the above journeys with people with disabilities before treating preview decisions as validated research.
