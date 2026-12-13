# Neighborhood Listing Platform — Final Project Evidence

## Project Information

- Developer: Emily Guillen
- Project: Neighborhood Listing Platform
- Branch: feature/lab5-evidence
- Team: D — Delta
- Final evidence updated: December 12, 2026 (Pacific time)
- Latest pushed implementation commit: `4ce3beb`
- Pull request: [#20](https://github.com/guillenemily4-debug/neighborhood-listing-platform/pull/20)

## 1. Technology Stack

- Next.js 16.5.1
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
- Vercel Preview (hosted staging)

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

| Test execution | Passed | Failed | Notes |
|---|---:|---:|---|
| Earlier regression suite | 21 | 0 | 21.6 seconds; historical baseline |
| Local accessibility suite | 12 | 0 | Reported December 12 |
| Post-merge regression suite | 26 | 0 | 10.6 seconds |
| Sponsor selector / URL checks | 30 | 0 | Successful cases in post-merge test output |

The post-merge suite passed before the later origin, layout and migration commits. TypeScript, ESLint and production builds subsequently passed for the origin and layout changes. The isolated database migration test passed for all 20 versions. Final regression and CI results for commit `4ce3beb` still need confirmation. Automated accessibility testing is not proof of full WCAG 2.1 A/AA conformance.

## 4. Lighthouse Audit Results

| Category | Desktop | Mobile |
|---|---:|---:|
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| Agentic Browsing | 100 | 100 |

Previously recorded local Docker audit reports (not a new audit of the latest Vercel build):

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

All 21 automated tests passed following that remediation. The zero-vulnerability result is historical; no new audit is claimed for the latest commit.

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
- Automated accessibility checks targeting WCAG 2.1 A/AA
- Lighthouse accessibility validation

All 12 local accessibility tests passed successfully.

![Successful GitHub Actions Workflow #85](docs/audits/github-actions-ci-85-success.png)

Subsequent PR evidence for commit `1f5ee5e` showed all four checks passing, including required `CI / validate-test-build` for push and pull request, Vercel deployment, and Vercel Preview Comments. Branch protection blocked merging until one approving review from a reviewer with write access. No bypass is required or recommended.

![PR checks and review gate](docs/audits/final-capstone-pr-checks.png)

The final migration commit `4ce3beb` was pushed; its CI result has not yet been supplied. Re-capture the PR screenshot after the final checks pass.

## 8. Docker Configuration

Docker configuration was prepared for the
existing Next.js and Supabase architecture.

Configuration files:

- Dockerfile
- docker-compose.yml
- .dockerignore

[Docker Deployment Evidence](docs/docker-deployment-evidence.md)

### Final Docker Security Verification

Date: December 12, 2026

| Security Check | Result | Status |
|---|---|---|
| Production Docker build | Successful | PASS |
| Container health | Healthy | PASS |
| Runtime user | node | PASS |
| User ID | 1000 (non-root) | PASS |
| Database connectivity | Connected | PASS |
| Health endpoint | HTTP 200 | PASS |
| Property listings API | Operational | PASS |

The application runs inside a Docker container using
a non-root user, reducing the security risks associated
with elevated container privileges.

![Docker Security Verification](docs/audits/final-capstone-docker-security.png)

## 9. Verification Status and Limitations

| Requirement | Status as of December 12, 2026 |
|---|---|
| Automated accessibility and regression | 26/26 post-merge tests; 12 accessibility tests reported; final rerun pending |
| Branch protection | Required CI and one approval enforced |
| Local Docker deployment | Healthy, non-root `node` (UID 1000), API operational |
| Cloud database | 20/20 migration versions matched |
| Fresh isolated database | 20/20 migration versions applied |
| Hosted staging | Vercel Preview exercised successfully |
| Sponsor tracking | HTTP 201 after origin, secret configuration and permission fixes |
| Responsive property grid | Computed 1, 2 and 3 columns at 375, 768 and 1440 px |
| Browser console | No red errors visible during verified preview session; one Chrome issue indicator remains to be reviewed |
| Backup/recovery | Local property-only restore passed; cloud logical backups created, full restore unverified |
| Manual screen reader | Evidence file exists; spoken outcomes pending confirmation |
| Rollback | Evidence file exists; actual drill output pending review |
| Docker-hosted final regression and restart persistence | Pending confirmation |
| Final CI and teammate approval | Pending |

The project retains Next.js and Supabase rather than separate React and Express applications. The local Docker deployment is distinct from the Vercel Preview deployment; the requested public cloud container runtime has not been demonstrated. Instructor acceptance of the alternative hosting architecture is unconfirmed. Public access without preview authentication has not been independently established.

## 10. GitHub Repository

https://github.com/guillenemily4-debug/neighborhood-listing-platform

Branch: feature/lab5-evidence

## Conclusion

The project demonstrates automated accessibility checks, API integration, application state, database security, CI, local container operation and hosted preview functionality. The post-merge 26-test suite passed, all 20 migration versions matched in the cloud and isolated test database, and the live sponsor tracking and responsive grid checks succeeded. The remaining sign-off requirements are listed above; this evidence does not claim that the entire deployment or accessibility checklist is complete.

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

- [Screen reader session evidence](docs/audits/final-capstone-screen-reader.png)

The file was listed in Git status; its contents and spoken announcements have not been reviewed. Record actual pass/fail results for each task after manual confirmation.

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

Post-merge result: 26/26 passed in 10.6 seconds.

Final rerun after the later origin, grid and recovered-migration changes: pending CI confirmation.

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

Actual MLS ingestion was not part of this demonstration. Vercel Preview was subsequently exercised; a public cloud Docker deployment has not been demonstrated.

### 9. Conclusion

The resilience drills demonstrate that the
Neighborhood Listing Platform can display
graceful error states, recover database
connectivity, handle broken property images,
and retry simulated upstream API failures
without altering existing public listings.

## Database Backup and Recovery Drill

Date: December 12, 2026

A PostgreSQL backup was created and successfully
validated using pg_restore.

Property records were restored into a separate
temporary recovery database.

- Original property records: 2
- Restored property records: 2
- Property recovery rate: 100%
- Application health: Healthy
- Database connectivity: Connected
- Property data recovery result: PASS

Full Supabase restoration was limited by managed
schema permissions. The original database remained
operational throughout the recovery drill.

![Database Backup](docs/audits/final-capstone-database-backup.png)

![Database Recovery](docs/audits/final-capstone-database-restore.png)

## 11. Hosted Staging and Final Deployment Verification

Date: December 12, 2026 (Pacific time)

- Hosting: Vercel Preview, connected to hosted Supabase project `neighborhood-listing-db`.
- Observed working preview after sponsor fix: https://neighborhood-listing-platform-9meelvve7.vercel.app (deployment-specific URL; check PR #20 for the latest preview).
- Earlier cloud listings endpoint returned HTTP 500 because required featured-property columns were absent. Eight pending migrations were applied after logical backups and migration-history reconciliation.
- Six remote-only midterm migration files were recovered and committed alongside a narrow sponsor permission migration.
- Origin rejection (403) was addressed by sharing an explicit allowlist between the API proxy and sponsor events route. Commit: `1f5ee5e`.
- Missing server-side tracking configuration (503) was addressed using a secret stored in Vercel Preview. No secret is included in evidence.
- A subsequent sponsor lookup failure (503) was traced to missing `service_role` SELECT privileges on `sponsors.id` and `sponsors.is_active`. Migration `20261213040055` grants only the two required columns.
- The responsive property and feature grids were changed to `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`. Commit: `b06d2ad`.
- All seven recovered/new migration files were committed in `4ce3beb`.

| Live check | Observed result |
|---|---|
| `/api/health` | Healthy; database connected |
| `/api/listings` | HTTP 200; Sample Family Home, $350,000 |
| `/api/marketing/sponsors` | HTTP 200 |
| `/api/marketing/property-sponsors` | HTTP 200 |
| `/api/marketing/events` | HTTP 201 Created |
| Browser console | No red errors visible in captured session |
| Allowed origin with invalid payload (local) | HTTP 400; invalid sponsor event |
| Unauthorized origin (local) | HTTP 403; request origin not allowed |

![Live homepage](docs/audits/final-capstone-live-deployment.png)
![Live health](docs/audits/final-capstone-live-health.png)
![Live listings](docs/audits/final-capstone-live-listings.png)
![Origin security](docs/audits/final-capstone-origin-security.png)
![Sponsor event tracking](docs/audits/final-capstone-live-sponsor-tracking.png)
![Console evidence](docs/audits/final-capstone-zero-console-errors.png)

### Responsive verification

| Viewport | Expected columns | Computed columns | Result |
|---|---:|---:|---|
| 375 px | 1 | 1 | PASS |
| 768 px | 2 | 2 | PASS |
| 1440 px | 3 | 3 | PASS |

The computed CSS grid track count was checked in Chrome DevTools on the actual list with `aria-label="Matching properties"`. The cloud API returned one visible property; the check verifies grid tracks rather than three populated cards side by side.

![Responsive grid results](docs/audits/final-capstone-responsive-grid.png)

Earlier viewport captures: [mobile](docs/audits/final-capstone-live-mobile.png), [tablet](docs/audits/final-capstone-live-tablet.png), [desktop](docs/audits/final-capstone-live-desktop.png). Replace earlier captures with clean updated screenshots when available.

### Migration and backup verification

| Target | Result |
|---|---|
| Hosted Supabase | 20/20 migration versions matched |
| Isolated local test (`127.0.0.1:55322`) | 20/20 migration versions applied |
| Original local database | 13/20 at last check; not reset |
| Cloud logical schema backup | 23,407 bytes |
| Cloud logical data backup | 8,855 bytes |
| Cloud restore | Not tested |

![Cloud migration history](docs/audits/final-capstone-cloud-migrations.png)
![Fresh isolated migration test](docs/audits/final-capstone-fresh-migration-test.png)

### Emergency rollback evidence

[Local rollback drill evidence](docs/audits/final-capstone-rollback-drill.png). An isolated known-good image drill was planned; verify the captured exit status and restored health/listings before marking it passed. A real hosted rollback is not confirmed.

### Final sign-off checklist

- [x] Cloud migration history matched and fresh isolated migrations applied.
- [x] Live preview listings and sponsor tracking observed working.
- [x] Responsive property grid track counts verified.
- [x] Non-root local Docker runtime and property-only recovery verified.
- [ ] Latest CI and final regression results recorded for final submission commit.
- [ ] Review rollback screenshot and manual screen reader announcements; record pass/fail.
- [ ] Confirm Docker-hosted regression, restart persistence and clean console across required flows.
- [ ] Confirm instructor acceptance of Vercel Preview or provide required cloud container deployment.
- [ ] Confirm all linked evidence paths exist and teammate approval is obtained.
