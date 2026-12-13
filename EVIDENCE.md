
# Neighborhood Listing Platform — Final Project Evidence

## Project Information

- Developer: Emily Guillen
- Project: Neighborhood Listing Platform
- Branch: feature/lab5-evidence
- Completion Date: December 8, 2026

## 1. Technology Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Supabase
- PostgreSQL
- Docker and Docker Compose
- GitHub Actions
- Playwright
- Axe-core
- Lighthouse
- Twilio

## 2. Four-Week Implementation Summary

### Week 1: Foundations and Architecture

- Application architecture
- Database configuration
- API endpoints
- Database validation
- Row-level security
- Health monitoring

[Week 1 Evidence](docs/week1-implementation-evidence.md)

### Week 2: Accessible Design and Components

- Property listing cards
- Sponsor banners
- Search filters
- Property details page
- Semantic HTML
- Accessible form controls
- Keyboard navigation

[Week 2 Evidence](docs/week2-implementation-evidence.md)

### Week 3: Integration and State Management

- Server-side search
- Bedroom filtering
- Persistent favorites
- URL-based search state
- Loading and error handling
- Integration testing

[Week 3 Evidence](docs/week3-implementation-evidence.md)

### Week 4: Auditing, Security and CI/CD

- Automated accessibility testing
- ChatGPT and Gemini code reviews
- Lighthouse audits
- GitHub Actions validation
- Dependency security remediation
- Docker deployment configuration

[Week 4 Evidence](docs/week4-implementation-evidence.md)

## 3. Automated Testing Results

| Test Category | Passed | Failed |
|---|---:|---:|
| Homepage functionality | 4 | 0 |
| Accessibility | 6 | 0 |
| Integration | 5 | 0 |
| Dynamic accessibility | 6 | 0 |
| Total | 21 | 0 |

- Pass rate: 100%
- Latest confirmed execution time: 21.6 seconds

## 4. Lighthouse Audit Results

| Category | Desktop | Mobile |
|---|---:|---:|
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| Agentic Browsing | 100 | 100 |

Latest audit reports:

- [Desktop Report](docs/audits/lighthouse-docker-desktop.report.html)
- [Mobile Report](docs/audits/lighthouse-docker-mobile.report.html)

These reports were generated against localhost.
Confirmation of the Docker-hosted environment
is recorded separately.

## 5. Dual-AI Code Review

ChatGPT and Gemini were used to review application
functionality, code quality, and accessibility.

Implemented improvements included:

- Semantic property lists
- Accessible search landmarks
- Improved keyboard focus management
- Accessible loading states
- Consolidated status announcements
- Network failure recovery
- Responsive accessibility

### Review Documentation

- [Dual-AI Review](docs/dual-ai-code-review.md)
- [Gemini Accessibility Review](docs/gemini-accessibility-review.md)

## 6. Security Audit

| Severity | Before | After |
|---|---:|---:|
| Critical | 1 | 0 |
| Moderate | 8 | 0 |
| Total | 9 | 0 |

Security remediation was performed using npm audit fix
without the --force option.

The final npm audit reported zero vulnerabilities.

All 21 automated tests passed following remediation.

## 7. Continuous Integration

- Platform: GitHub Actions
- Successful workflow: CI #85
- Job: validate-test-build
- Execution time: 3 minutes and 39 seconds
- Status: Passed

The CI pipeline successfully completed:

- Dependency installation
- Supabase initialization
- Database connectivity checks
- ESLint validation
- TypeScript validation
- Production build
- Database seed verification
- Playwright automated testing
- WCAG 2.1 AA accessibility testing
- Lighthouse accessibility validation

All 12 local accessibility tests passed successfully.

![Successful GitHub Actions Workflow](docs/audits/final-capstone-ci-passed.png)

## 8. Docker Configuration

Docker configuration was prepared for the
existing Next.js and Supabase architecture.

Configuration files:

- Dockerfile
- docker-compose.yml
- .dockerignore

[Docker Deployment Evidence](docs/docker-deployment-evidence.md)

## 9. Verification Status and Limitations

Confirmed:

- 21 passing automated tests
- Successful GitHub Actions workflow
- Zero reported npm vulnerabilities
- Successful Lighthouse audits
- ChatGPT and Gemini reviews

Remaining verification:

- Database persistence after container restart
- Docker application health
- Docker-hosted regression tests
- Manual screen reader testing
- Public production deployment

The project retains its existing Next.js architecture
instead of separate React and Express applications.
Instructor acceptance of this adaptation is unconfirmed.

## 10. GitHub Repository

https://github.com/guillenemily4-debug/neighborhood-listing-platform

Branch: feature/lab5-evidence

## Conclusion

The Neighborhood Listing Platform demonstrates
accessible web development, database integration,
API functionality, persistent application state,
automated testing, security remediation, and
continuous integration.

The latest confirmed automated test suite achieved
a 100% pass rate, and the latest Lighthouse audits
achieved scores of 100 across all five categories
on both desktop and mobile.

## Chaos & Resilience Drill Log

**Student:** Emily Guillen
**Team:** D - Delta
**Date:** December 10, 2026

### 1. Resilience Safety Nets

The Neighborhood Listing Platform includes:

- Accessible API error alerts.
- Retry functionality.
- Keyboard focus preservation.
- Loading state announcements.
- Automatic property image fallback.
- Consistent 16:9 property image dimensions.
- Exponential backoff using BullMQ and Redis.

### 2. Database Disconnect Drill

The local Supabase PostgreSQL container was
temporarily stopped to simulate a database outage.

Observed results:

- The website remained visible.
- Search controls remained available.
- An error message appeared.
- Sponsor information displayed a graceful fallback.
- No blank application screen appeared.

The database container was restarted and the
health endpoint returned HTTP 200 with the database
connection restored.

Evidence:

- docs/resilience/evidence/database-outage.png
- docs/resilience/evidence/database-recovery.png

### 3. Broken Property Image Drill

A Playwright test intentionally blocked the original
property image request.

Observed results:

- The fallback SVG appeared.
- Property Photo Unavailable was displayed.
- The image maintained its 16:9 aspect ratio.
- Accessible image semantics were preserved.
- The property card remained visible.

Result: PASS

Automated test: 1 passed in 3.0 seconds.

Evidence:

- docs/resilience/evidence/broken-image-fallback.png

### 4. Upstream API Failure Drill

A simulated MLS endpoint returned HTTP 500.

BullMQ and Redis were used to demonstrate
automatic retries with exponential backoff.

| Attempt | HTTP Status | Retry Delay |
|---|---|---|
| 1 | 500 | 2034 milliseconds |
| 2 | 500 | 4059 milliseconds |
| 3 | 500 | Job marked failed |

Verification results:

- Three total attempts completed.
- Exponential backoff verified.
- Failed job retained in Redis.
- Existing public property listings unchanged.
- Application remained available.

Result: PASS

The drill uses a simulated MLS endpoint rather
than a live RESO ingestion service.

Evidence:

- docs/resilience/evidence/upstream-api-retry.png

### 5. Manual Screen Reader Defense

Windows Narrator was selected for keyboard and
screen reader accessibility testing.

| Task | Result |
|---|---|
| Landmark navigation | Pending manual confirmation |
| Search filter announcements | Pending manual confirmation |
| Sponsor identification | Pending manual confirmation |
| Property card facts | Pending manual confirmation |
| Favorite toggle announcement | Pending manual confirmation |

Evidence:

- docs/resilience/evidence/screen-reader-testing.png

The screenshot documents the testing session.
Spoken announcements must be confirmed separately.

### 6. Automated Accessibility Testing

Six dynamic accessibility tests passed in
15.7 seconds.

Verified functionality:

- Accessible search and property list semantics.
- Accessible empty search results.
- Loading state announcements.
- Network failure and retry recovery.
- Accessible property details.
- Responsive layout at 320 pixels.

Evidence:

- docs/resilience/evidence/dynamic-accessibility-tests.png

### 7. Final Regression Testing

The complete regression suite includes the
existing 25 tests and the new image resilience test.

Expected total: 26 tests.

Final results: Pending confirmation against
the captured terminal evidence.

Evidence:

- docs/resilience/evidence/final-regression-tests.png

### 8. Implementation Notes

The assignment was adapted to the existing
Next.js and Supabase architecture.

Image failures were simulated through Playwright
request interception instead of permanently
modifying database records.

The upstream failure drill used BullMQ, Redis,
and a controlled HTTP 500 endpoint.

Actual MLS ingestion and public production
deployment were not part of this demonstration.

### 9. Conclusion

The resilience drills demonstrate that the
Neighborhood Listing Platform can display
graceful error states, recover database
connectivity, handle broken property images,
and retry simulated upstream API failures
without altering existing public listings.

