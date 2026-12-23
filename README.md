# RoastMyRepo 🔥

> **Your code deserves honesty, not compliments.**

RoastMyRepo is an open-source Next.js web application that inspects public GitHub repositories using the official GitHub REST API, computes a transparent 100-point repository health scorecard, generates evidence-based humorous roasts alongside actionable technical improvements, and exports Instagram-ready PNG report cards.

## Features

- **Real GitHub API Analysis**: Inspects metadata, README quality, directory structure, commit recency, release history, pull requests, automated tests, CI workflows, and basic security hygiene.
- **Evidence-Only Roast Engine**: Generates witty, constructive roasts across 6 categories (README, Documentation, Maintenance, Code Structure, Developer Experience, Overall) backed strictly by verified findings — works deterministically with zero external AI keys, with optional OpenAI/Gemini enhancement.
- **Transparent 100-Point Scorecard**:
  - Documentation (20)
  - Repository Structure (15)
  - Maintenance (20)
  - Developer Experience (15)
  - Testing & CI (15)
  - Metadata & Presentation (15)
  - Stars and forks are never scored as code quality, and unavailable API data is excluded rather than penalized.
- **Shareable Report Cards**: Crisp HTML5 Canvas PNG exports for Instagram Stories (`1080×1920`), Instagram Square (`1080×1080`), and Landscape (`1200×630`) with optional QR code, Web Share API support, and one-tap social captions.
- **Modular Roadmap**: Architected to cleanly add **Rate My GitHub Profile** under `src/modules/profile/` in a future release without refactoring the core repository engine.

## Quick Start (Local Development)

### Prerequisites

- Node.js `>= 18.17.0`
- npm `>= 9`

### Installation

```bash
git clone https://github.com/your-username/roastmyrepo.git
cd roastmyrepo
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables

All environment variables are **optional** for local development:

| Variable | Required | Description |
| --- | --- | --- |
| `GITHUB_TOKEN` | Optional (recommended for production) | Read-only GitHub Personal Access Token. Raises GitHub API quota from 60 req/hr to 5,000 req/hr. |
| `NEXT_PUBLIC_APP_URL` | Optional | Public URL printed on shareable report cards and QR codes. |
| `AI_PROVIDER` | Optional | `openai` or `gemini` to optionally enhance roast phrasing. Leave blank for deterministic roasts. |
| `AI_API_KEY` | Optional | API key for the selected `AI_PROVIDER`. |
| `AI_MODEL` | Optional | Override default model for the selected `AI_PROVIDER`. |

Never commit `.env.local` or real API keys.

## Scripts

```bash
npm run dev        # Start local Next.js dev server
npm run typecheck  # Run strict TypeScript checks
npm run lint       # Run ESLint
npm test           # Run Vitest unit & security tests
npm run build      # Create production build
```

## Architecture

```text
src/
├── app/
│   ├── page.tsx                  # Responsive landing page + example preview
│   ├── roast/page.tsx            # Streaming progress + full results dashboard
│   └── api/analyse/route.ts      # Server-side GitHub analysis + NDJSON streaming
├── components/
│   ├── landing/                  # Input form, illustrative preview
│   ├── analysis/                 # 7-stage real-time progress component
│   ├── dashboard/                # Overview, score gauge, Recharts breakdown, findings
│   ├── roast/                    # 6-category roast cards + Roast Again cycling
│   ├── report-card/              # Canvas PNG renderer (Story/Square/Landscape) + QR
│   └── shared/                   # Navbar (Active + Coming Soon) & Footer
├── modules/
│   ├── repository/               # Decoupled GitHub client, parser, analyser, scorer, roast engine
│   └── profile/                  # Reserved for future Rate My GitHub Profile module
├── lib/                          # Input validation (SSRF-safe), errors, cache/rate limit, constants
└── types/                        # Strict TypeScript interfaces
```

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new).
3. Add `GITHUB_TOKEN` (recommended) and `NEXT_PUBLIC_APP_URL` in Vercel Project Settings → Environment Variables.
4. Click **Deploy**. `vercel.json` is pre-configured with a 30-second timeout for `/api/analyse`.

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for local workflow instructions and beginner-friendly issues.

## License

[MIT](LICENSE)
