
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
- Successful workflow: CI #44
- Execution time: 3 minutes and 45 seconds

The workflow successfully completed:

- Dependency installation
- Supabase initialization
- Database connectivity checks
- ESLint validation
- TypeScript validation
- Production build
- Database seed verification
- Playwright testing
- Lighthouse accessibility validation

![Successful GitHub Actions Workflow](docs/audits/github-actions-final-success.png)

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
