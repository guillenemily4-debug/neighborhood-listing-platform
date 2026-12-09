
# Week 3: Integration, Search and State

## Project Information

- Project: Neighborhood Listing Platform
- Developer: Emily Guillen
- Date: December 8, 2026
- Branch: feature/lab5-evidence

## 1. Server-Side Search Integration

File: src/app/api/listings/route.ts

The listings API was updated to support server-side
search and filtering through Supabase.

Implemented features:

- Search by property title, city, and state
- Minimum bedroom filtering
- Search parameter validation
- Retrieval of approved properties only
- HTTP 400 responses for invalid filters
- Existing POST authentication and validation preserved

## 2. Frontend Integration

File: src/app/page.tsx

The homepage was updated to connect search controls
directly to the listings API.

Implemented features:

- 300-millisecond search debounce
- Cancellation of outdated API requests
- Dynamic property results
- Loading indicators
- Empty search results
- Network error messages
- Retry button
- Accessible live result announcements

## 3. URL Synchronization

Search filters are synchronized with the browser URL
using the Next.js App Router.

Example:

http://localhost:3000/?search=Sample&bedrooms=3

The original integration test failed because the search
parameters were not reflected in the browser URL.

The issue was addressed by updating the homepage to use
router.replace().

The updated integration test successfully verified that
search filters remain selected after refreshing the page.

## 4. Persistent Favorites

File: src/components/PropertyCard.tsx

Persistent favorites were implemented using localStorage
and React's useSyncExternalStore.

Implemented features:

- Save and remove favorite properties
- Preserve favorites after page refresh
- Preserve favorites when search filters change
- Accessible aria-pressed button states
- Temporary in-memory fallback if localStorage fails

Favorites are stored locally in the user's browser.

## 5. Automated Integration Testing

File: tests/integration.spec.ts

Five integration tests were implemented.

| Test | Result |
|---|---|
| Favorites persist after page refresh | PASS |
| Search filters persist after page refresh | PASS |
| Server-side search returns matching properties | PASS |
| Invalid bedroom filter is rejected | PASS |
| Favorites persist when search filters change | PASS |

## 6. Complete Test Suite

Command:

npx playwright test

Results:

| Test Category | Passed | Failed |
|---|---:|---:|
| Homepage functionality | 4 | 0 |
| Accessibility | 6 | 0 |
| Integration | 5 | 0 |
| Total | 15 | 0 |

Execution time: 16.7 seconds

Overall pass rate: 100%

The automated homepage accessibility audit detected
no violations under the selected axe-core rules.

## 7. Remaining Verification

The following items require additional verification
during the final auditing stage:

- Manual screen reader testing
- Production Lighthouse audit
- Network failure and retry testing
- Production build validation
- Continuous integration configuration
- Database persistence across restarts

## Conclusion

Week 3 implemented server-side search, URL synchronization,
persistent favorites, dynamic results, and error handling.

All 15 automated tests passed successfully. The project
is ready to proceed to final auditing, code review,
continuous integration, and production validation.
