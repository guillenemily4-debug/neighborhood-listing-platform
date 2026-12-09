# Gemini Accessibility Review and Follow-up

Project: Neighborhood Listing Platform  
Review date: December 8, 2026  
Source: Gemini review supplied by the developer.

## Baseline evidence (before follow-up changes)

- Playwright: 15/15 tests passed in 16.7 seconds.
- Homepage axe-core audit: zero violations under the selected WCAG rules.
- Desktop and mobile Lighthouse: 100 in all five reported categories.

## Independent review findings

Gemini identified strengths in the heading hierarchy, semantic landmarks,
explicit input labels, independent card links and favorite controls, live
result announcements, and keyboard focus indicators.

The review recommended addressing focus loss during retry, redundant empty
result text, singular/plural result announcements, list semantics, decorative
symbols, illustrative image descriptions, and a search landmark. It also
recommended manual testing of screen readers, zoom and reflow, forced colors,
embedded sponsor-image contrast, and document language/title metadata.

These are review findings and recommendations, not proof of WCAG conformance.

## Proposed follow-up changes

| Finding | Proposed change |
|---|---|
| Retry removes focused button | Move focus to the persistent status paragraph before retry. |
| Repeated empty-state message | Use a single live status message and correct pluralization. |
| Generic property grid | Render a named list with list items. |
| Loading feedback | Mark the results container busy without suppressing the separate live status. |
| Missing search landmark | Use a named search form with explicit labels. |
| Decorative heart and separator | Hide heart glyph from assistive technology; use a comma separator. |
| Illustrative sample image | Use empty alt text and an explicit illustrative-image caption; reassess if photo is informative. |
| Card focus feedback | Add a visible focus-within ring; keep the required stretched link and independent button. |
| Detail page metadata | Add a descriptive page title and description; preserve approved-property restriction. |

## Property details page review

The previously shared code has a main landmark, an H1 for the property title,
an H2 for its description, a return link, and an approved-property query.
The proposed changes add a page-specific document title and remove the pipe
separator. The actual rendered route and inherited language attribute still
need verification.

## Proposed regression tests

File: tests/dynamic-accessibility.spec.ts

- Named search and property list semantics.
- Empty result live status and axe-core audit.
- Loading and busy state.
- Simulated API failure, error-state axe audit, retry and keyboard focus.
- Property detail navigation, metadata and axe audit.
- 320px viewport horizontal reflow check.

Expected suite size after adding the tests: 21 (15 existing plus 6 new).
Actual results: pending execution. Repeat production Lighthouse audits after
applying the changes; previous scores are baseline evidence only.

## Remaining manual checks

- Screen reader reading order and live-region announcements.
- 200% zoom and forced-colors mode.
- Sponsor image embedded-text contrast and potential misleading CTA appearance.
- Whether real property images need descriptive alternative text.
- Initial live-region announcement timing and stretched-link text selection.
- Whether inherited dark-mode styles affect other pages.

The sponsor banner remains informational. The Clear Filters button remains
focusable to avoid changing the established keyboard order. The stretched
link remains to preserve the implementation-plan requirement.

## Status

Gemini review received. Follow-up implementation and verification pending
until the developer applies these files and records actual results.
