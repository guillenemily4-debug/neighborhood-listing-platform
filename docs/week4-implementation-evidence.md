
# Week 4: Final Auditing, CI/CD and Deployment

## Project Information

- Project: Neighborhood Listing Platform
- Developer: Emily Guillen
- Date: December 8, 2026
- Branch: feature/lab5-evidence

## 1. Automated Testing

The automated test suite was expanded following
the independent Gemini accessibility review.

| Test Category | Passed | Failed |
|---|---:|---:|
| Homepage functionality | 4 | 0 |
| Accessibility | 6 | 0 |
| Integration | 5 | 0 |
| Dynamic accessibility | 6 | 0 |
| Total | 21 | 0 |

Overall pass rate: 100%
Execution time: 15.8 seconds

## 2. Dual-AI Code Review

ChatGPT and Gemini were used to evaluate the
application's implementation and accessibility.

ChatGPT reviewed:

- Code structure
- Semantic HTML
- API security
- Search functionality
- State management
- Error handling
- Automated testing

Gemini reviewed:

- Screen reader compatibility
- Keyboard navigation
- Accessible form controls
- Semantic property lists
- Dynamic announcements
- Error recovery and focus management
- Responsive accessibility

## 3. Accessibility Improvements

Following the Gemini review, the application was
updated to include:

- Semantic property listing structures
- Accessible search landmarks
- Improved keyboard focus management
- Consolidated empty-result announcements
- Improved loading-state accessibility
- Accessible favorite controls
- Descriptive property page metadata
- Improved network failure recovery

Six additional automated accessibility tests
were implemented and passed.

## 4. Original Lighthouse Audit

| Category | Desktop | Mobile |
|---|---:|---:|
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| Agentic Browsing | 100 | 100 |

## 5. Final Lighthouse Audit

The Lighthouse audits were repeated after
implementing the accessibility improvements.

| Category | Desktop | Mobile |
|---|---:|---:|
| Performance | 100 | 95 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| Agentic Browsing | 100 | 100 |

All final Lighthouse scores fall within the
good performance range.

## 6. Troubleshooting

The first final Lighthouse audit produced
unavailable scores because the local production
server was not running.

The application server was restarted and the
audits were repeated successfully.

## 7. Continuous Integration

The GitHub Actions workflow was updated to support:

- Dependency installation
- Local Supabase initialization
- ESLint validation
- TypeScript validation
- Production builds
- Playwright automated testing
- Desktop and mobile Lighthouse audits
- Accessibility score thresholds
- Automated evidence collection

Workflow execution on GitHub and database seed
configuration require final verification.

## 8. Evidence Files

- docs/week1-implementation-evidence.md
- docs/week2-implementation-evidence.md
- docs/week3-implementation-evidence.md
- docs/week4-implementation-evidence.md
- docs/dual-ai-code-review.md
- docs/gemini-accessibility-review.md
- docs/audits/lighthouse-desktop.report.html
- docs/audits/lighthouse-mobile.report.html
- docs/audits/lighthouse-final-desktop.report.html
- docs/audits/lighthouse-final-mobile.report.html

## 9. Remaining Verification

- Manual screen reader testing
- Sponsor image contrast verification
- Database persistence across container restarts
- Final production test execution
- GitHub Actions execution
- Separate application Docker container validation

The Lighthouse audits were performed on Windows
rather than inside Docker.

## Conclusion

The Neighborhood Listing Platform successfully
passed all 21 automated tests and achieved final
Lighthouse accessibility scores of 100 on both
desktop and mobile.

The implementation demonstrates accessible design,
database integration, server-side search, persistent
favorites, error recovery, and automated testing.

Final deployment and remaining manual verification
must be completed before production sign-off.

## 10. Successful GitHub Actions Verification

- Workflow: CI #41
- Branch: feature/lab5-evidence
- Job: validate-test-build
- Status: Successful
- Execution time: 4 minutes and 44 seconds

### CI Troubleshooting and Resolution

The following issues were identified and resolved:

1. Supabase CLI installation and compatibility.
2. Missing cross-platform npm dependencies.
3. Incorrect Supabase environment variable names.
4. PostgreSQL port conflict on the GitHub runner.

The PostgreSQL port was changed from 54322 to
55432 exclusively within the CI environment.

The final GitHub Actions workflow successfully
completed dependency installation, database
initialization, production compilation, automated
testing, and Lighthouse accessibility validation.

Evidence:
docs/audits/github-actions-success.png

## 11. Dependency Security Audit

### Initial Results

- Total vulnerabilities: 9
- Critical vulnerabilities: 1
- Moderate vulnerabilities: 8

### Remediation

Security updates were applied using npm audit fix
without the --force option.

### Final Results

- Reported vulnerabilities: 0
- Automated tests passed: 21/21
- Failed tests: 0
- Execution time: 21.6 seconds
- Security commit: 1ae500e

The updated dependencies successfully passed
all local automated tests without introducing
functional or accessibility regressions detected
by the test suite.
