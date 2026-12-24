# RienCode security policy

## Report a vulnerability privately

Use [Report a vulnerability](https://github.com/shiliaiwei/riencode/security/advisories/new) to contact the maintainers privately. Sign in to GitHub first. If the form is unavailable, ask for a private contact channel in a [new issue](https://github.com/shiliaiwei/riencode/issues/new) with the title **Private security contact requested**. Leave out all technical details until a maintainer establishes a private channel.

Never post vulnerability details in a public issue, pull request, commit, discussion or build log. If a credential was exposed, revoke or rotate it immediately. Report only the provider, location and approximate exposure time.

## Supported versions

We maintain the current production release of RienCode and the latest code on `main`. Earlier commits, preview deployments and forks do not receive separate patches. If you first observed a problem on an older version, include the version or commit in your report.

## What to include

Copy the following into the private report. Omit anything you do not know.

- **Summary** — What happened and who could be affected?
- **Location** — Which component, route or commit is involved? Remove query strings and private identifiers.
- **Conditions** — Did you need to sign in? Which account role and browser did you use?
- **Observed and expected behavior** — Include minimal steps using your own test data and the approximate time with time zone.
- **Impact** — Describe any risk to accounts, private profiles, learning records or service availability.
- **Evidence** — Attach only redacted screenshots or logs. Never include passwords, tokens, cookies, private keys, database URLs or student information.

## Safety and disclosure

Use a local copy or accounts you control. Do not access another person's data, disrupt service, send automated traffic to production or test third-party providers. Stop immediately if you encounter private information. Tell us privately where it appeared without copying it.

Maintainers review reports privately, prioritize by impact and coordinate a fix with the reporter. We aim to acknowledge reports within three business days. If a public advisory is warranted, we will describe affected versions, the fix and any action users need to take after a remedy is available. Please coordinate disclosure with us. We credit reporters only with their permission.
