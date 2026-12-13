
# Week 2: Design System and Accessibility

## Project Information

- Project: Neighborhood Listing Platform
- Developer: Emily Guillen
- Date: December 8, 2026
- Branch: feature/lab5-evidence

## 1. Design System

The project uses Tailwind CSS to provide consistent
styling and responsive layouts.

Accessibility improvements include:

- Responsive grid layouts
- Consistent typography and spacing
- Semantic HTML elements
- Visible keyboard focus indicators
- Descriptive image alternative text
- Accessible heading hierarchy

## 2. Reusable Components

The following components were developed during Week 2.

### PropertyCard

File: src/components/PropertyCard.tsx

Features:

- Semantic article element
- Clickable property heading
- Property information and pricing
- Independent favorite button
- Accessible aria-pressed attribute

### SponsorBanner

File: src/components/SponsorBanner.tsx

Features:

- Semantic aside landmark
- Accessible heading
- Descriptive image alternative text
- Responsive advertisement image

### SearchFilters

File: src/components/SearchFilters.tsx

Features:

- Property name and location search
- Minimum bedroom filter
- Explicitly associated form labels
- Clear Filters button
- Keyboard-accessible controls

## 3. Property Details Page

File: src/app/properties/[id]/page.tsx

The property details page retrieves individual approved
property listings from Supabase.

Users can navigate from the homepage to a property
details page and return to the available listings.

## 4. Accessibility Improvements

The following accessibility techniques were incorporated:

- Semantic HTML landmarks
- Visible focus indicators
- Accessible form labels
- ARIA pressed states
- Live announcements for search results
- Accessible loading and error messages
- Independent interactive controls

These improvements support WCAG 2.1 AA accessibility
objectives.

## 5. Automated Testing

Testing tools:

- Playwright
- axe-core

Test coverage:

- Homepage functionality
- Property listing display
- Image loading
- API connectivity
- Accessibility violations
- Search filtering
- Favorite button interaction
- Property details navigation
- Keyboard navigation
- Sponsor landmark accessibility

## 6. Verification Results

| Test | Result |
|---|---|
| Original homepage tests | 4 passed |
| TypeScript before search integration | PASS |
| Additional accessibility tests | Pending verification |
| Complete test suite | Pending verification |
| Manual screen reader testing | Pending |

## 7. Remaining Improvements

Future improvements include:

- Persistent favorites using local storage
- Server-side search filtering
- URL query parameter synchronization
- Debounced search inputs
- Additional error handling
- Production accessibility audits

## Conclusion

Week 2 focused on reusable components, responsive design,
and accessibility improvements. The existing project
architecture and database integration were preserved.

Final accessibility compliance requires additional
automated and manual verification.
