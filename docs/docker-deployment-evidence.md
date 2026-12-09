
# Docker Deployment Evidence

## Project Information

- Project: Neighborhood Listing Platform
- Developer: Emily Guillen
- Branch: feature/lab5-evidence
- Docker Engine: 29.8.2
- Docker Compose: 5.6.0

## 1. Architecture

The application uses an integrated Next.js frontend
and backend with Supabase and PostgreSQL.

The Docker configuration is designed to run the
Next.js application in a separate container while
connecting to the existing Supabase services.

## 2. Docker Configuration

Configuration files:

- Dockerfile
- docker-compose.yml
- .dockerignore

The configuration uses a multi-stage build,
a non-root application user, a health check,
and environment-based database configuration.

Private environment files are excluded from
the Docker build context.

## 3. Lighthouse Audit Results

| Category | Desktop | Mobile |
|---|---:|---:|
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| Agentic Browsing | 100 | 100 |

All five categories achieved perfect scores
in the latest desktop and mobile audits.

## 4. Security

The application previously reported nine npm
dependency vulnerabilities.

Following dependency remediation, npm audit
reported zero vulnerabilities.

All 21 automated regression tests passed
after the security updates.

## 5. Audit Evidence

- audits/lighthouse-docker-desktop.report.html
- audits/lighthouse-docker-desktop.report.json
- audits/lighthouse-docker-mobile.report.html
- audits/lighthouse-docker-mobile.report.json

## 6. Remaining Verification

- Docker container health and connectivity
- Docker-hosted Playwright test results
- Database persistence
- Manual screen reader verification
- Public production deployment

## 7. Architecture Adaptation

The existing Next.js architecture was retained
instead of creating separate React and Express
applications.

This is an adaptation of the original project
architecture and requires instructor acceptance.
