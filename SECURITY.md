# Security Policy

## Security Architecture

RoastMyRepo is designed with strict read-only boundaries:

- **No arbitrary code execution**: Repositories are never cloned or executed on the server.
- **SSRF protection**: Outbound repository requests are strictly anchored to `https://api.github.com` after strict owner/repo validation.
- **Secret redaction**: Any secret-like pattern detected during static README scanning is redacted before inclusion in reports.
- **Server-side secrets**: Optional `GITHUB_TOKEN` and `AI_API_KEY` values remain strictly server-side and are never exposed to client bundles.

## Reporting a Vulnerability

If you discover a security vulnerability, **do not open a public GitHub issue**. Instead, report it privately via GitHub Security Advisories or contact the project maintainers directly with:

1. A description of the issue and potential impact.
2. Steps to reproduce.
3. Suggested mitigation, if known.

We will acknowledge reports within 72 hours and coordinate a fix before public disclosure.
