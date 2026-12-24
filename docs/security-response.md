# Security response for RienCode maintainers

## Intake and containment

1. Review [private reports and drafts](https://github.com/shiliaiwei/riencode/security/advisories) and acknowledge the reporter privately. Record an owner, affected surfaces, estimated impact, discovery time and next update. Restrict access to the people working on remediation.
2. Treat exposed credentials, unauthorized access to student data and active incidents as urgent. Revoke exposed credentials at the provider, invalidate affected sessions where appropriate, update deployment secrets and check access logs. Never paste a secret into a ticket, a commit or a log.
3. Check the affected versions and assess the impact using an isolated environment with synthetic data. Keep evidence private. Coordinate incident notifications with the project owner if personal information may be affected.
4. Work in a private advisory fork for undisclosed vulnerabilities. Add a regression test, review the change, run the project checks and verify the deployed fix. Coordinate disclosure before making the fix public.
5. Document the resolution in the private report. If a report is a duplicate, link the original privately. Publish an advisory only for a confirmed vulnerability when the response is ready. Obtain permission before naming the reporter.

## Alert review

| Queue | Triage and closure |
| --- | --- |
| [Dependabot](https://github.com/shiliaiwei/riencode/security/dependabot) | Check the dependency path and affected range. Update the manifest and lockfile, run CI and confirm the alert clears on main. |
| [Code scanning](https://github.com/shiliaiwei/riencode/security/code-scanning) | Review the flagged code and data flow, add a regression test and confirm a fresh analysis covers the fix. Check failed scans separately. |
| [Secret scanning](https://github.com/shiliaiwei/riencode/security/secret-scanning) | Revoke first, replace the credential in its approved store, assess use and confirm revocation before resolving the alert. Removing a line from Git does not revoke a key. |

Review alerts on receipt and check the queues weekly. Record the evidence, owner and review date for any justified dismissal. Never dismiss alerts in bulk to obtain a clean dashboard.

## Advisory draft

Use this outline in a **private GitHub advisory**. Do not commit incident details to this repository.

- **Title** — Affected component and user-visible impact
- **Status and identifiers** — Assigned GHSA, optional CVE, publication date and latest revision
- **Scope** — Affected deployments or version ranges, first fixed release or commit
- **Impact** — Who is affected, prerequisites and severity rationale
- **Remedy** — Upgrade or deployment steps, any credential rotation or session reset, and a verified temporary workaround if available
- **Verification** — Regression checks and confirmation that the fix is deployed
- **References and credit** — Public references and consented attribution only

Request a CVE only if appropriate. Remove unverified claims, private links and sensitive data before publication.

## Repository configuration

From an authenticated GitHub CLI session with repository administration and security alert access, run `bash scripts/github-security.sh --check`. To enable the supported protections, run `bash scripts/github-security.sh --apply`. The script targets only `shiliaiwei/riencode`, never dismisses alerts and prints only counts. An unavailable feature or insufficient permission returns a nonzero exit code. Check [security settings](https://github.com/shiliaiwei/riencode/settings/security_analysis) for availability. Do not store an administrator token in Actions.

Use the checked-in CodeQL workflow for advanced scanning. Verify its JavaScript/TypeScript and GitHub Actions analyses on the latest main commit. The separate Security workflow reviews new dependencies on pull requests and scans Git history for secrets. A passing workflow does not establish that the native alert queues are empty.
