# Module 2: Rate My GitHub Profile (Planned — Not Yet Implemented)

This directory is reserved for the future **Rate My GitHub Profile** module.

## Planned Scope

- **Input**: Public GitHub username (`username` or `https://github.com/username`).
- **Evaluation Dimensions**:
  - Profile name, bio, location, and completeness
  - Profile README (`username/username`) availability and structure
  - Social, portfolio, and website links
  - Pinned repositories and repository presentation quality
  - Public contribution consistency (via GitHub GraphQL/REST API where available)
  - GitHub profile discoverability indicators (explicitly scoped to GitHub discoverability — never promising Google SEO rankings)
- **Outputs**:
  - Transparent Profile Completeness & Discoverability Score (0–100)
  - Evidence-based Profile Presentation Roast
  - Prioritized improvement checklist
  - Shareable Report Card (Story, Square, Landscape)

## Architectural Isolation

This module will remain cleanly decoupled from `src/modules/repository/` and will mount under:
- Route: `src/app/profile/page.tsx`
- API: `src/app/api/profile/route.ts`
- Module logic: `src/modules/profile/`
