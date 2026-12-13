# Neighborhood Listing Platform
## Final Production Security Hardening Report

**Prepared by:** Emily Guillen
**Team:** D - Delta
**University:** California State University, Los Angeles
**Date:** December 10, 2026

## 1. Executive Summary

The Neighborhood Listing Platform was enhanced with
additional security protections to reduce common
application and deployment vulnerabilities.

The security requirements were adapted from an
Express and Vite architecture to the existing
Next.js and Supabase architecture.

The implementation focuses on credential protection,
HTTP security headers, origin restrictions, input
validation, request size limits, rate limiting,
and non-root Docker execution.

## 2. Secrets and Git History Audit

The following environment files were inspected:

- .env
- .env.local
- .env.docker.local

Audit findings:

- No tracked environment files among those inspected.
- All three environment files are ignored by Git.
- No commit history found for these environment files.
- No commit history found for postgres_secure_pass.
- Environment files are excluded from Docker builds.
- Private key files are excluded from Docker builds.

Git history rewriting was not necessary.

Existing local Supabase credentials were preserved.
Production credentials must be securely provisioned
before a public deployment.

The targeted audit does not guarantee the absence
of all possible secrets.

## 3. HTTP Security Headers

Security headers were configured in next.config.ts.

| Security Header | Configuration |
|---|---|
| X-Powered-By | Disabled |
| X-Content-Type-Options | nosniff |
| X-Frame-Options | SAMEORIGIN |
| Referrer-Policy | strict-origin-when-cross-origin |
| Permissions-Policy | Restricted browser permissions |

Next.js configuration provides the security header
functionality required by the assignment instead
of Express Helmet.

## 4. Cross-Origin Request Protection

A Next.js proxy was implemented in src/proxy.ts.

The proxy restricts browser requests to configured
allowed origins and rejects unapproved origins.

Local development origins include:

- http://localhost:3000
- http://127.0.0.1:3000

Server-to-server requests without an Origin header
remain supported.

A production frontend origin must be configured
before public deployment.

Origin restrictions do not replace authentication
or authorization.

## 5. Request Body Size Restrictions

A request body security helper was implemented
with a maximum payload size of 10 KB.

The helper checks both the declared content length
and the actual number of bytes received.

Oversized JSON requests return HTTP 413.

Protected JSON endpoints include:

- POST /api/listings
- POST /api/inquiries
- POST /api/marketing/events

Form-data protection for the Twilio webhook
was also planned as an additional safeguard.

## 6. Input Validation and Sanitization

The application uses Zod schemas and explicit
query parameter validation.

Security protections include:

- Minimum price validation.
- Rejection of negative price filters.
- Bedroom filter validation.
- Search character and length restrictions.
- UUID validation.
- Inquiry email validation.
- Sponsor event type validation.
- Authentication for property creation.
- Maximum of 50 returned property listings.

Invalid input is rejected with HTTP 400 responses.

## 7. API Rate Limiting

A hardened Node.js production server was
implemented in server.mjs.

| Request Category | Limit |
|---|---|
| Public API | 100 requests per 15 minutes |
| Sensitive actions | 5 requests per hour |
| Voice webhook | Separate request allowance |

Sensitive routes include property creation
and inquiry submission.

Requests exceeding applicable limits receive
HTTP 429 Too Many Requests.

The health endpoint is excluded from rate limiting.

The implementation uses bounded in-memory counters
and periodic expiration cleanup.

A shared rate limiting service would be required
for a multi-instance public deployment.

## 8. Database and Endpoint Security

Existing database protections include:

- Supabase row-level security.
- Restricted access to private inquiry records.
- Authentication for property creation.
- Public access limited to approved listings.
- Input validation before database operations.
- Twilio webhook signature verification.
- Duplicate voice webhook protection.
- Redaction of sensitive webhook log information.

Additional least-privilege and webhook improvements
require confirmation in the final repository review.

## 9. Production Docker Security

The application uses a multi-stage Dockerfile
with separate builder and runtime stages.

The runtime configuration includes:

- Node.js 24.
- NODE_ENV=production.
- Non-root node user.
- Hardened production server.
- Local-only application port binding.
- Docker health checks.
- Environment file exclusions.

The existing Next.js and Supabase architecture
was retained rather than introducing separate
Express and NGINX containers.

## 10. Security Verification Evidence

| Verification | Evidence |
|---|---|
| Non-root container user | [Screenshot](evidence/non-root-container.png) |
| Security headers and origin restrictions | [Screenshot](evidence/security-headers-cors.png) |
| Invalid price validation | [Screenshot](evidence/invalid-price-validation.png) |
| Request body limit | [Screenshot](evidence/request-body-limit.png) |
| Public API rate limiting | [Screenshot](evidence/public-rate-limiting.png) |
| Sensitive action rate limiting | [Screenshot](evidence/sensitive-rate-limiting.png) |
| Regression testing | [Screenshot](evidence/security-regression-tests.png) |

Expected security verification results:

- Non-root container identity: node.
- Unapproved browser origin: HTTP 403.
- Invalid minimum price: HTTP 400.
- Oversized request body: HTTP 413.
- Excessive public requests: HTTP 429.
- Excessive sensitive requests: HTTP 429.

The individual Docker test results should be
confirmed against their captured terminal evidence.

## 11. Regression Testing

The existing Playwright regression suite was
executed after the security implementation.

| Metric | Result |
|---|---|
| Total automated tests | 25 |
| Passed tests | 25 |
| Failed tests | 0 |
| Success rate | 100% |
| Execution time | 17.3 seconds |

Initial connection and database configuration
issues were resolved by restarting the application
and configuring its local Supabase connection.

The successful regression test suite verifies
application functionality in development mode.

Docker-specific rate limiting is evaluated
through separate production container tests.

## 12. Implementation Limitations

The application remains an educational demonstration.

Additional requirements before commercial deployment:

- Secure production credential provisioning.
- Distributed rate limiting.
- Trusted reverse proxy configuration.
- HTTPS enforcement.
- Comprehensive secrets scanning.
- Production database network isolation.
- Independent application security assessment.
- Additional authentication and abuse prevention tests.
- Verification of all privileged endpoint configurations.

## 13. Conclusion

The Neighborhood Listing Platform was enhanced
with multiple layers of application security
while preserving its existing real estate,
marketing, sponsorship, and accessibility features.

All 25 existing automated regression tests passed
following the security changes.

The implementation provides a stronger foundation
for future production development, with remaining
deployment and security requirements documented.
