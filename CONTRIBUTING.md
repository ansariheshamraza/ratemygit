# Contributing to RoastMyRepo

Thanks for your interest in contributing to **RoastMyRepo**!

## Development Setup

1. Fork and clone the repository.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env.local` (add a read-only `GITHUB_TOKEN` if you plan to test many repositories).
4. Start the dev server: `npm run dev`
5. Before opening a PR, verify all checks pass:
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

## Core Principles

- **Evidence-only roasts**: Never invent missing files, commit dates, languages, or vulnerabilities.
- **Constructive humor**: Roast the repo's technical hygiene, never the developer personally.
- **No arbitrary code execution**: Analysis must stay strictly static and read-only via official GitHub APIs.
- **Module separation**: Keep `src/modules/repository/` independent of UI components and keep `src/modules/profile/` isolated for Module 2.

## Beginner-Friendly Contribution Opportunities

- **Language-specific manifest & test detection**: Add support for more ecosystems (Elixir, Swift, Dart/Flutter, C/C++, PHP) in `src/modules/repository/repository-analyser.ts`.
- **Roast commentary variants**: Add witty, evidence-grounded template variants in `src/modules/repository/roast-engine.ts`.
- **Report card themes**: Add optional dark theme palettes in `src/components/report-card/ShareableReportCard.tsx`.
- **Accessibility & keyboard navigation**: Improve screen-reader announcements and keyboard shortcuts on the results dashboard.
- **Unit tests**: Expand test fixtures in `tests/` for edge-case repositories (monorepos, archived repos, truncated trees).

## Pull Request Guidelines

- Keep PRs focused on one feature or fix.
- Update or add Vitest tests for any changes in `src/lib/` or `src/modules/`.
- Fill out the pull request template clearly.
