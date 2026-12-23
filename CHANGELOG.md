# Changelog

All notable changes to RoastMyRepo will be documented in this file.

## [1.0.0] - 2026-12-23

### Added
- **Module 1: Roast My Repo** complete production MVP.
- Strict GitHub URL & `owner/repo` input validation with SSRF protection.
- Official GitHub REST API client with timeouts, rate-limit handling, and TTL caching.
- 6-category Repository Analysis Engine (Metadata, README, Structure, Maintenance, Developer Experience, Security Hygiene with redacted secret scanning).
- Transparent 100-point deterministic Scorecard with unavailable-data exclusion.
- Evidence-based 6-category Roast Engine with 3 curated variants per finding ("Roast Again") and optional AI provider abstraction.
- Real-time 7-stage NDJSON streaming analysis progress experience.
- Full Results Dashboard with Recharts score breakdown, findings, improvements, and positives.
- Shareable HTML5 Canvas Report Card generator (Instagram Story 1080×1920, Square 1080×1080, Landscape 1200×630) with optional QR code, Web Share API, and caption copy.
- Reserved modular architecture (`src/modules/profile/`) and Coming Soon UI placeholder for **Module 2: Rate My GitHub Profile**.
- Full open-source documentation, CI workflow, and Vitest test suite.
