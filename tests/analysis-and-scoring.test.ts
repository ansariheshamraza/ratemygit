import { describe, expect, it } from "vitest";
import {
  analyseRepository,
  redactSecretValue,
  scanTextForSecrets,
} from "@/modules/repository/repository-analyser";
import {
  calculateScorecard,
  getScoreLabel,
} from "@/modules/repository/repository-scorer";
import { generateRoasts } from "@/modules/repository/roast-engine";
import { buildReportCardPayload } from "@/modules/repository/report-generator";
import type { FetchedRepositoryData } from "@/types/repository";

function makeFixture(overrides: Partial<FetchedRepositoryData> = {}): FetchedRepositoryData {
  const now = new Date().toISOString();
  return {
    metadata: {
      name: "demo-app",
      fullName: "devuser/demo-app",
      owner: "devuser",
      ownerAvatarUrl: "https://avatars.githubusercontent.com/u/1",
      htmlUrl: "https://github.com/devuser/demo-app",
      description: "A well-structured TypeScript developer utility for testing.",
      homepage: "https://demo-app.dev",
      createdAt: "2024-01-10T00:00:00Z",
      updatedAt: now,
      pushedAt: now,
      defaultBranch: "main",
      language: "TypeScript",
      languages: { TypeScript: 42000 },
      visibility: "public",
      isPrivate: false,
      isArchived: false,
      isFork: false,
      stars: 2,
      forks: 0,
      openIssues: 1,
      watchers: 1,
      sizeKb: 320,
      license: { key: "mit", name: "MIT License", spdxId: "MIT" },
      topics: ["typescript", "cli", "devtools"],
      hasIssues: true,
      hasWiki: false,
      hasDiscussions: false,
    },
    readme: {
      exists: true,
      fileName: "README.md",
      sizeBytes: 1800,
      content: `# Demo App

Demo App is a lightweight TypeScript developer utility designed to keep projects clean and fast.

## Features
- Fast static checks
- Zero config defaults

## Installation
\`\`\`bash
npm install demo-app
\`\`\`

## Usage
\`\`\`ts
import { run } from "demo-app";
run();
\`\`\`

![Screenshot](https://example.com/demo.png)

## Contributing
See CONTRIBUTING.md for guidelines.
`,
    },
    tree: {
      available: true,
      truncated: false,
      entries: [
        { path: "src", type: "tree" },
        { path: "src/index.ts", type: "blob", size: 1200 },
        { path: "tests", type: "tree" },
        { path: "tests/index.test.ts", type: "blob", size: 800 },
        { path: "tests/parser.test.ts", type: "blob", size: 800 },
        { path: "tests/scorer.test.ts", type: "blob", size: 800 },
        { path: "tests/roast.test.ts", type: "blob", size: 800 },
        { path: "tests/api.test.ts", type: "blob", size: 800 },
        { path: ".github/workflows/ci.yml", type: "blob", size: 500 },
        { path: ".github/workflows/release.yml", type: "blob", size: 500 },
        { path: ".github/ISSUE_TEMPLATE/bug.md", type: "blob", size: 200 },
        { path: ".gitignore", type: "blob", size: 100 },
        { path: ".eslintrc.json", type: "blob", size: 80 },
        { path: "tsconfig.json", type: "blob", size: 300 },
        { path: "package.json", type: "blob", size: 600 },
        { path: "package-lock.json", type: "blob", size: 25000 },
        { path: ".env.example", type: "blob", size: 100 },
        { path: "CONTRIBUTING.md", type: "blob", size: 400 },
        { path: "SECURITY.md", type: "blob", size: 300 },
      ],
    },
    commits: {
      available: true,
      items: Array.from({ length: 12 }, (_, i) => ({
        sha: `abc${i}`,
        message: `feat: commit ${i}`,
        date: now,
        authorName: "Dev User",
      })),
    },
    releases: {
      available: true,
      items: [
        { tagName: "v1.2.0", name: "v1.2.0", publishedAt: now, prerelease: false },
        { tagName: "v1.1.0", name: "v1.1.0", publishedAt: now, prerelease: false },
        { tagName: "v1.0.0", name: "v1.0.0", publishedAt: now, prerelease: false },
      ],
    },
    pullRequests: {
      available: true,
      openCount: 1,
      closedRecentCount: 5,
    },
    packageJson: {
      scripts: { dev: "next dev", test: "vitest run", build: "next build" },
    },
    rateLimit: null,
    limitations: [],
    ...overrides,
  };
}

describe("Analysis, Scoring, Roast Engine, and Secret Redaction", () => {
  it("scores a healthy low-star repo high (stars are not code quality)", () => {
    const analysis = analyseRepository(makeFixture());
    const scorecard = calculateScorecard(analysis);
    expect(scorecard.overallScore).toBeGreaterThanOrEqual(90);
    expect(scorecard.label).toBe("Absolutely Cooking 🔥");
    expect(scorecard.categories).toHaveLength(6);
    const totalWeight = scorecard.categories.reduce((s, c) => s + c.weight, 0);
    expect(totalWeight).toBe(100);
  });

  it("excludes unavailable tree criteria instead of awarding zero", () => {
    const analysis = analyseRepository(
      makeFixture({
        tree: { available: false, truncated: false, entries: [] },
      })
    );
    const scorecard = calculateScorecard(analysis);
    expect(scorecard.excludedCriteriaCount).toBeGreaterThan(0);
    // Should still score high based on available documentation, maintenance, metadata
    expect(scorecard.overallScore).toBeGreaterThanOrEqual(80);
  });

  it("redacts detected secret values and never leaks raw tokens", () => {
    const fakeToken = "ghp_1234567890abcdefghijklmnop";
    const redacted = redactSecretValue(fakeToken);
    expect(redacted).not.toContain("1234567890");
    expect(redacted).toContain("[REDACTED]");

    const matches = scanTextForSecrets(`token=${fakeToken}`, "README.md");
    expect(matches).toHaveLength(1);
    expect(matches[0].redactedPreview).not.toContain("1234567890");
  });

  it("generates 6 evidence-based roasts and cycles variants deterministically", async () => {
    const fixture = makeFixture({
      readme: { exists: false, fileName: null, content: null, sizeBytes: 0 },
    });
    const analysis = analyseRepository(fixture);
    const scorecard = calculateScorecard(analysis);

    const r0 = await generateRoasts(analysis, scorecard, 0, false);
    const r1 = await generateRoasts(analysis, scorecard, 1, false);

    expect(r0.items).toHaveLength(6);
    expect(r0.source).toBe("deterministic");
    expect(r0.items[0].roast).not.toBe(r1.items[0].roast);
    expect(r0.items[0].finding).toBe(r1.items[0].finding);

    const card = buildReportCardPayload(analysis, scorecard, r0);
    expect(card.repository).toBe("devuser/demo-app");
    expect(card.overallScore).toBe(scorecard.overallScore);
  });

  it("maps score thresholds to exact required entertainment labels", () => {
    expect(getScoreLabel(95)).toBe("Absolutely Cooking 🔥");
    expect(getScoreLabel(80)).toBe("Solid Developer Energy");
    expect(getScoreLabel(65)).toBe("Needs Some Attention");
    expect(getScoreLabel(45)).toBe("Bro, We Need to Talk");
    expect(getScoreLabel(20)).toBe("Repository Emergency Meeting");
  });
});
