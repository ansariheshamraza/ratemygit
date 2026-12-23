import type {
  RepositoryAnalysisResult,
  RepositoryScorecard,
} from "@/types/analysis";
import type { RoastBundle, RoastItem } from "@/types/report";
import { maybeEnhanceRoastsWithAI } from "./ai-provider";

const TOTAL_VARIANTS = 3;

function pickVariant(variants: [string, string, string], seed: number): string {
  const idx = Math.abs(seed) % variants.length;
  return variants[idx];
}

function buildReadmeRoast(
  analysis: RepositoryAnalysisResult,
  seed: number
): RoastItem {
  const { readme } = analysis;

  if (!readme.exists) {
    return {
      id: "roast-readme",
      category: "README Roast",
      finding: "No README file exists in the repository root.",
      roast: pickVariant(
        [
          "No README at all? Bold strategy — nothing says 'trust my code' like making developers guess what it does.",
          "Your repository skipped the README entirely, turning onboarding into an unpaid escape room.",
          "A public repo without a README is basically a mystery box nobody asked to open.",
        ],
        seed
      ),
      explanation:
        "GitHub's README endpoint returned 404. Visitors have no immediate summary, setup steps, or context for the codebase.",
      improvement:
        "Add a README.md covering project purpose, installation steps, a quick usage example, and license info.",
    };
  }

  if (readme.wordCount < 60) {
    return {
      id: "roast-readme",
      category: "README Roast",
      finding: `${readme.fileName ?? "README"} contains only ~${readme.wordCount} words.`,
      roast: pickVariant(
        [
          `At ${readme.wordCount} words, your README reads less like documentation and more like a sticky note left on a monitor.`,
          "Your README has the length of a tweet and the optimism of a Friday 5 PM deploy.",
          `Only ${readme.wordCount} words in the README? Even your git commit messages might be longer than this.`,
        ],
        seed
      ),
      explanation:
        "A very short README leaves new users and contributors guessing how to install, configure, or run the project.",
      improvement:
        "Expand the README with clear sections: Overview, Installation, Usage, Configuration, and Contributing.",
    };
  }

  if (!readme.hasInstallation) {
    return {
      id: "roast-readme",
      category: "README Roast",
      finding: "README exists, but no installation instructions were detected.",
      roast: pickVariant(
        [
          "Your README tells everyone what the project is, then politely leaves installing it as an exercise for the reader.",
          "Your installation guide is basically a treasure hunt — except you forgot to include the map.",
          "Great README intro, zero install commands. Telepathy is still not a supported package manager.",
        ],
        seed
      ),
      explanation:
        "No recognizable installation heading or package-manager setup commands were found in the README.",
      improvement:
        "Add an Installation section with prerequisites, exact install commands, and how to run locally.",
    };
  }

  if (readme.brokenRelativeLinks.length > 0) {
    return {
      id: "roast-readme",
      category: "README Roast",
      finding: `Detected ${readme.brokenRelativeLinks.length} broken relative link(s) in README (${readme.brokenRelativeLinks[0]}).`,
      roast: pickVariant(
        [
          `Your README links to "${readme.brokenRelativeLinks[0]}" like it still lives here. It moved out.`,
          "Nothing builds confidence quite like clicking a docs link in the README and landing straight on a 404.",
          "Your README is pointing to files that no longer exist in the repo — classic documentation drift.",
        ],
        seed
      ),
      explanation:
        "One or more relative paths referenced in the README could not be found in the current default branch tree.",
      improvement: `Update or remove broken relative link(s) such as ${readme.brokenRelativeLinks.slice(0, 2).join(", ")}.`,
    };
  }

  return {
    id: "roast-readme",
    category: "README Roast",
    finding: `README has ~${readme.wordCount} words, ${readme.headingCount} headings, and installation instructions.`,
    roast: pickVariant(
      [
        "Honestly, your README actually shows up to work. We checked for lazy one-liners and came up empty.",
        `A ${readme.wordCount}-word README with real setup steps? Look at you, treating future contributors like actual humans.`,
        "Your README is surprisingly competent — which makes our job harder, frankly.",
      ],
      seed
    ),
    explanation:
      "The README includes substantial content, section headings, and recognizable installation guidance.",
    improvement: readme.hasVisuals
      ? "Keep the README synced as features evolve and consider adding a quick-start troubleshooting section."
      : "Add a screenshot, terminal capture, or architecture diagram to make the README even faster to scan.",
  };
}

function buildDocumentationRoast(
  analysis: RepositoryAnalysisResult,
  seed: number
): RoastItem {
  const { readme, metadata, developerExperience } = analysis;

  if (!readme.hasUsageExamples && !readme.hasVisuals) {
    return {
      id: "roast-docs",
      category: "Documentation Roast",
      finding: "No usage examples, fenced code blocks, or visual previews were detected in the README.",
      roast: pickVariant(
        [
          "Zero usage examples and zero visuals — you're asking developers to adopt your project purely on vibes.",
          "Your docs say 'trust me, it works' without showing a single line of usage code.",
          "No code snippets, no screenshots, no demo. Imagination is carrying your entire documentation strategy.",
        ],
        seed
      ),
      explanation:
        "Developers evaluate repositories in seconds; concrete usage snippets and visual previews dramatically lower adoption friction.",
      improvement:
        "Add a minimal copy-pasteable usage example in a fenced code block and a screenshot or diagram.",
    };
  }

  if (!metadata.license) {
    return {
      id: "roast-docs",
      category: "Documentation Roast",
      finding: "Repository has no LICENSE file detected by GitHub.",
      roast: pickVariant(
        [
          "Public repo, no LICENSE file — legally speaking, everyone can look at your code and nobody is allowed to touch it.",
          "You open-sourced the code but forgot the license, which is like hosting a potluck and locking the kitchen.",
          "No LICENSE detected. Corporate legal teams just closed your tab in record time.",
        ],
        seed
      ),
      explanation:
        "Without an explicit open-source license, default copyright laws apply and other developers cannot safely reuse or contribute to the code.",
      improvement:
        "Add a standard LICENSE file (e.g., MIT or Apache-2.0) to the repository root.",
    };
  }

  if (!developerExperience.hasChangelog && !developerExperience.hasContributingFile) {
    return {
      id: "roast-docs",
      category: "Documentation Roast",
      finding: "No CONTRIBUTING.md or CHANGELOG.md file found in the repository.",
      roast: pickVariant(
        [
          "No CONTRIBUTING.md and no CHANGELOG.md — contributors are expected to absorb your workflow via osmosis.",
          "Your core docs exist, though anyone trying to figure out what changed between versions is doing git-log archaeology.",
          "Good start on docs, minus the part where you tell contributors how to actually open a pull request.",
        ],
        seed
      ),
      explanation:
        "Adding contribution rules and a changelog makes community collaboration predictable and transparent.",
      improvement:
        "Add a concise CONTRIBUTING.md and maintain a CHANGELOG.md alongside tagged releases.",
    };
  }

  return {
    id: "roast-docs",
    category: "Documentation Roast",
    finding: `Documentation includes ${metadata.license ? metadata.license.name : "metadata"}${developerExperience.hasContributingFile ? " and CONTRIBUTING.md" : ""}.`,
    roast: pickVariant(
      [
        "Usage examples, license, and structured docs? Someone here has clearly survived a painful onboarding before.",
        "Your documentation game is clean enough that we almost forgot we're supposed to roast you.",
        "Actual documentation hygiene in an open-source repo — rare sight, genuinely respected.",
      ],
      seed
    ),
    explanation:
      "Key documentation signals (usage examples, licensing, and supporting guides) are in place.",
    improvement:
      "Keep API references and screenshots up to date with each major release.",
  };
}

function buildMaintenanceRoast(
  analysis: RepositoryAnalysisResult,
  seed: number
): RoastItem {
  const { maintenance } = analysis;

  if (maintenance.isArchived) {
    return {
      id: "roast-maintenance",
      category: "Maintenance Roast",
      finding: "Repository is officially archived (read-only) on GitHub.",
      roast: pickVariant(
        [
          "This repo is archived — officially retired to the GitHub hall of memories.",
          "Archived status detected. At least you had the decency to put up a 'Closed' sign instead of ghosting issues.",
          "Read-only museum piece. We respect an honest archive over an abandoned repo pretending to be alive.",
        ],
        seed
      ),
      explanation:
        "Archived repositories are intentionally read-only and do not accept new commits, issues, or pull requests.",
      improvement:
        "If a successor project exists, link to it clearly at the top of the README.",
    };
  }

  if (maintenance.daysSinceLastCommit !== null && maintenance.daysSinceLastCommit > 365) {
    return {
      id: "roast-maintenance",
      category: "Maintenance Roast",
      finding: `Last commit was ${maintenance.daysSinceLastCommit} days ago (${maintenance.lastCommitDate?.slice(0, 10)}).`,
      roast: pickVariant(
        [
          `Last commit was ${maintenance.daysSinceLastCommit} days ago — GitHub is one update away from classifying this as archaeological research.`,
          `${maintenance.daysSinceLastCommit} days since the last commit. Dependencies from that era have already graduated college.`,
          "Your commit history has been on an extended sabbatical for over a year.",
        ],
        seed
      ),
      explanation:
        "Extended inactivity often leads to outdated dependencies and unresolved compatibility issues.",
      improvement:
        "Run a dependency audit, refresh the lockfile, or archive the repo if it is no longer maintained.",
    };
  }

  if (maintenance.daysSinceLastCommit !== null && maintenance.daysSinceLastCommit > 120) {
    return {
      id: "roast-maintenance",
      category: "Maintenance Roast",
      finding: `Last commit was ${maintenance.daysSinceLastCommit} days ago with ${maintenance.releaseCount} recent release(s).`,
      roast: pickVariant(
        [
          `${maintenance.daysSinceLastCommit} days since the last commit — not abandoned, just 'taking a very long coffee break'.`,
          "Commit activity is moving at a relaxed glacial pace lately.",
          `It's been ${maintenance.daysSinceLastCommit} days since anyone pushed a commit. Just checking if the repo still has a pulse.`,
        ],
        seed
      ),
      explanation:
        "Maintenance activity has slowed down over the last several months.",
      improvement:
        "Publish a maintenance update, triage open issues, or enable Dependabot to keep dependencies fresh.",
    };
  }

  if (maintenance.releasesAvailable && maintenance.releaseCount === 0) {
    return {
      id: "roast-maintenance",
      category: "Maintenance Roast",
      finding: `Active commits (${maintenance.daysSinceLastCommit ?? 0} days ago), but 0 GitHub releases published.`,
      roast: pickVariant(
        [
          "Active commits on main, zero GitHub releases — living purely on the edge of `HEAD`.",
          "Who needs semantic versioning when everyone can just clone `main` and hope for the best?",
          "You're shipping code regularly, just without ever tagging a single release.",
        ],
        seed
      ),
      explanation:
        "Tagging releases helps users track breaking changes, pin stable versions, and review release notes.",
      improvement:
        "Start tagging semantic releases (e.g., v1.0.0) with concise release notes on GitHub.",
    };
  }

  return {
    id: "roast-maintenance",
    category: "Maintenance Roast",
    finding: `Last commit was ${maintenance.daysSinceLastCommit ?? 0} day(s) ago with ${maintenance.releaseCount} recent release(s).`,
    roast: pickVariant(
      [
        "Recent commits AND tagged releases? Somebody actually maintains their software instead of abandoning it after hackathon weekend.",
        "Your maintenance pulse is strong — no archaeological dust to roast here.",
        "Actively maintained with real releases. Developers who depend on this can actually sleep at night.",
      ],
      seed
    ),
    explanation:
      "Commit recency and release history indicate healthy ongoing maintenance.",
    improvement:
      "Keep release notes concise and automate changelog generation where helpful.",
  };
}

function buildStructureRoast(
  analysis: RepositoryAnalysisResult,
  seed: number
): RoastItem {
  const { structure } = analysis;

  if (!structure.available) {
    return {
      id: "roast-structure",
      category: "Code Structure Roast",
      finding: "Repository file tree could not be retrieved from the GitHub API.",
      roast: pickVariant(
        [
          "Your file tree wasn't accessible via the GitHub API — either this repo is empty or it's playing hide-and-seek.",
          "No readable file tree found, so we're legally prohibited from roasting folders we can't see.",
          "Empty or inaccessible Git tree — can't critique the architecture if the building hasn't been constructed yet.",
        ],
        seed
      ),
      explanation:
        "RoastMyRepo refuses to fabricate code structure feedback when the Git tree is unavailable.",
      improvement:
        "Push an initial commit with a clean directory layout and standard configuration files.",
    };
  }

  if (structure.unnecessaryCommittedPaths.length > 0) {
    return {
      id: "roast-structure",
      category: "Code Structure Roast",
      finding: `Detected committed generated/OS artifacts: ${structure.unnecessaryCommittedPaths.slice(0, 2).join(", ")}.`,
      roast: pickVariant(
        [
          `You committed "${structure.unnecessaryCommittedPaths[0]}" to Git. Somewhere, a .gitignore file is quietly weeping.`,
          "Tracking generated cache or dependency artifacts in Git is a bold way to test everyone's bandwidth.",
          `Spotted "${structure.unnecessaryCommittedPaths[0]}" living rent-free in your repository tree.`,
        ],
        seed
      ),
      explanation:
        "Committing generated folders, dependencies, or OS metadata bloats repository size and causes noisy diffs.",
      improvement:
        "Remove tracked artifacts with `git rm -r --cached` and add them to `.gitignore`.",
    };
  }

  if (structure.hasTestDirectory && structure.testFileCount === 0) {
    return {
      id: "roast-structure",
      category: "Code Structure Roast",
      finding: "A test directory exists, but no recognizable test files were detected.",
      roast: pickVariant(
        [
          "Your repository has a test folder. That's a great start. Now you just need to put tests in it.",
          "An empty test directory is the software equivalent of buying a gym membership and never going.",
          "You built the house for your tests, then forgot to invite any tests to move in.",
        ],
        seed
      ),
      explanation:
        "Having a test directory without actual test files gives a false sense of test coverage.",
      improvement:
        "Add unit tests for your core modules and wire the test command into CI.",
    };
  }

  if (structure.testFileCount === 0 && structure.ciWorkflows.length === 0) {
    return {
      id: "roast-structure",
      category: "Code Structure Roast",
      finding: "No automated test files and no CI/CD workflow files were detected.",
      roast: pickVariant(
        [
          "No tests, no CI — you're deploying purely on muscle memory and optimism.",
          "Zero automated tests and zero CI workflows. Production is your QA environment, isn't it?",
          "No test suite and no GitHub Actions. Bold of you to trust every single commit on the first try.",
        ],
        seed
      ),
      explanation:
        "Without automated tests and CI checks, regressions slip in easily as the codebase grows.",
      improvement:
        "Add a minimal test suite and a `.github/workflows/ci.yml` pipeline to run lint, build, and tests on every PR.",
    };
  }

  if (!structure.hasGitignore) {
    return {
      id: "roast-structure",
      category: "Code Structure Roast",
      finding: "No .gitignore file found in the repository.",
      roast: pickVariant(
        [
          "No .gitignore file? You're one hurried `git add .` away from uploading your entire local life.",
          "Skipping .gitignore is basically coding without a seatbelt.",
          "Living dangerously without a .gitignore — every local scratch file is one commit away from immortality.",
        ],
        seed
      ),
      explanation:
        "A .gitignore protects the repository from accidental commits of dependencies, build outputs, and local secrets.",
      improvement:
        "Add a standard `.gitignore` template for your language and framework.",
    };
  }

  return {
    id: "roast-structure",
    category: "Code Structure Roast",
    finding: `${structure.totalFiles} files across ${structure.totalDirectories} directories, ${structure.testFileCount} test file(s), and ${structure.ciWorkflows.length} CI workflow(s).`,
    roast: pickVariant(
      [
        "Clean folders, .gitignore, tests, and CI? Either a senior engineer touched this or you actually read the docs.",
        `With ${structure.testFileCount} test file(s) and organized directories, your repo structure actually passes the vibe check.`,
        "No committed node_modules, real folder hygiene, and actual CI — disappointingly well-organized.",
      ],
      seed
    ),
    explanation:
      "The repository uses organized directories, ignore rules, and verification tooling.",
    improvement: structure.hasLinterConfig
      ? "Keep enforcing structure and lint rules automatically in CI."
      : "Consider adding a linter/formatter config to keep style consistent across contributors.",
  };
}

function buildDxRoast(
  analysis: RepositoryAnalysisResult,
  seed: number
): RoastItem {
  const { security, developerExperience, structure } = analysis;

  if (security.committedEnvFiles.length > 0 || security.potentialSecretMatches.length > 0) {
    return {
      id: "roast-dx",
      category: "Developer Experience Roast",
      finding:
        security.committedEnvFiles.length > 0
          ? `Committed environment file(s) detected: ${security.committedEnvFiles.join(", ")}.`
          : `Potential secret pattern detected in ${security.potentialSecretMatches[0].source} (${security.potentialSecretMatches[0].redactedPreview}).`,
      roast: pickVariant(
        [
          "Committing a `.env` or secret token to a public repo is certainly one way to make onboarding fast — mostly for bots.",
          "Your repo is so welcoming it practically hands out credentials at the front door. Rotate those immediately.",
          "Sharing is caring, except when it's your `.env` file on public GitHub.",
        ],
        seed
      ),
      explanation:
        "Publicly committed environment files or token-like strings create immediate security risk. Values are redacted here for safety.",
      improvement:
        "Revoke and rotate any exposed credentials, untrack `.env`, add it to `.gitignore`, and commit a sanitized `.env.example` instead.",
    };
  }

  if (structure.dependencyManifests.length > 0 && structure.lockfiles.length === 0) {
    return {
      id: "roast-dx",
      category: "Developer Experience Roast",
      finding: `Dependency manifest (${structure.dependencyManifests[0]}) exists without a committed lockfile.`,
      roast: pickVariant(
        [
          "Manifest with no lockfile — guaranteeing that 'works on my machine' remains an active lifestyle.",
          "No lockfile committed, so every `npm install` or dependency install is a surprise box of transitive updates.",
          "You declared your dependencies and let fate decide the exact versions.",
        ],
        seed
      ),
      explanation:
        "Committing a lockfile ensures every contributor and CI runner installs identical dependency versions.",
      improvement:
        "Commit your package manager lockfile (e.g., package-lock.json, pnpm-lock.yaml, yarn.lock, poetry.lock, or Cargo.lock).",
    };
  }

  if (developerExperience.frictionPoints.length >= 2) {
    return {
      id: "roast-dx",
      category: "Developer Experience Roast",
      finding: developerExperience.frictionPoints.slice(0, 2).join("; ") + ".",
      roast: pickVariant(
        [
          "Onboarding onto this repo requires patience, guesswork, and at least two cups of strong coffee.",
          "Your developer experience assumes every contributor already knows how your laptop is configured.",
          "Great project idea — now make it possible for someone who isn't you to run it on the first try.",
        ],
        seed
      ),
      explanation:
        "Multiple onboarding signals (setup commands, usage examples, or environment templates) are currently missing.",
      improvement:
        "Add a `.env.example` (if applicable), clear setup scripts, and step-by-step local run instructions.",
    };
  }

  return {
    id: "roast-dx",
    category: "Developer Experience Roast",
    finding:
      developerExperience.onboardingScoreSignals.slice(0, 2).join("; ") ||
      "Standard developer onboarding files detected.",
    roast: pickVariant(
      [
        "A developer could actually clone this and get it running before their coffee goes cold. Impressive.",
        "Smooth onboarding signals across the board — future contributors won't even need to DM you for setup help.",
        "Solid developer experience. Zero secret leaks, clear setup path — you've clearly done this before.",
      ],
      seed
    ),
    explanation:
      "The repository includes practical onboarding signals that reduce setup friction.",
    improvement: developerExperience.hasIssueTemplates
      ? "Keep onboarding docs tested periodically on a fresh clone."
      : "Add GitHub issue and pull request templates to streamline community contributions.",
  };
}

function buildOverallRoast(
  analysis: RepositoryAnalysisResult,
  scorecard: RepositoryScorecard,
  seed: number
): RoastItem {
  const score = scorecard.overallScore;
  const weakest = [...scorecard.categories].sort(
    (a, b) => a.percentage - b.percentage
  )[0];
  const strongest = [...scorecard.categories].sort(
    (a, b) => b.percentage - a.percentage
  )[0];

  if (score >= 90) {
    return {
      id: "roast-overall",
      category: "Overall Repository Roast",
      finding: `Overall health score is ${score}/100 (${scorecard.label}); strongest area: ${strongest.label} (${strongest.percentage}%).`,
      roast: pickVariant(
        [
          `${score}/100. Honestly, you came here expecting a roast and accidentally flex-tested our scoring engine.`,
          `Scoring ${score}/100 means your biggest flaw is making the rest of GitHub look underprepared.`,
          `${score}/100 — clean docs, real structure, and actual maintenance. Fine, take your crown and go ship v2.`,
        ],
        seed
      ),
      explanation: `Strong execution across categories, led by ${strongest.label}. Even top repos can still tighten ${weakest.label} (${weakest.percentage}%).`,
      improvement:
        analysis.improvements[0]?.title ??
        `Polish ${weakest.label} to push even closer to 100/100.`,
    };
  }

  if (score >= 75) {
    return {
      id: "roast-overall",
      category: "Overall Repository Roast",
      finding: `Overall health score is ${score}/100; weakest area is ${weakest.label} (${weakest.percentage}%).`,
      roast: pickVariant(
        [
          `${score}/100 — genuinely solid engineering energy, held back slightly by ${weakest.label.toLowerCase()}.`,
          `A respectable ${score}/100. Not quite 'frame it on the wall', but definitely 'put it on your resume'.`,
          `${score}/100: clearly built by someone who cares, with just enough rough edges in ${weakest.label.toLowerCase()} to keep it authentic.`,
        ],
        seed
      ),
      explanation: `${strongest.label} (${strongest.percentage}%) carries the project well, while ${weakest.label} (${weakest.percentage}%) offers the fastest score gain.`,
      improvement:
        analysis.improvements[0]?.title ??
        `Focus next on improving ${weakest.label}.`,
    };
  }

  if (score >= 60) {
    return {
      id: "roast-overall",
      category: "Overall Repository Roast",
      finding: `Overall health score is ${score}/100; weakest area is ${weakest.label} (${weakest.percentage}%).`,
      roast: pickVariant(
        [
          `${score}/100 — it works, it ships, and it desperately needs one focused weekend of cleanup.`,
          `At ${score}/100, this repo has 'built fast, documented later — and later hasn't arrived yet' energy.`,
          `${score}/100. Good bones, questionable polish. Give ${weakest.label.toLowerCase()} some love before sharing it with recruiters.`,
        ],
        seed
      ),
      explanation: `Solid foundation in ${strongest.label}, but gaps in ${weakest.label} (${weakest.percentage}%) drag down overall repository health.`,
      improvement:
        analysis.improvements[0]?.title ??
        `Address the top issues in ${weakest.label} first.`,
    };
  }

  if (score >= 40) {
    return {
      id: "roast-overall",
      category: "Overall Repository Roast",
      finding: `Overall health score is ${score}/100; weakest area is ${weakest.label} (${weakest.percentage}%).`,
      roast: pickVariant(
        [
          `${score}/100 — bro, we need to talk. Your code might be brilliant, but your repo presentation is actively hiding the evidence.`,
          `At ${score}/100, this repository has strong 'I only meant to push a quick test' energy.`,
          `${score}/100. Nothing a good README, a test file, and an afternoon of refactoring can't rescue.`,
        ],
        seed
      ),
      explanation: `Multiple foundational signals are missing, especially in ${weakest.label} (${weakest.percentage}%).`,
      improvement:
        analysis.improvements[0]?.title ??
        "Start with README setup instructions, a LICENSE, and basic automated tests.",
    };
  }

  return {
    id: "roast-overall",
    category: "Overall Repository Roast",
    finding: `Overall health score is ${score}/100; critical gaps detected across documentation, structure, or testing.`,
    roast: pickVariant(
      [
        `${score}/100 — call a repository emergency meeting. Right now this repo is surviving purely on hope.`,
        `${score}/100. We've seen hackathon repos at 3:58 AM with more documentation than this.`,
        `At ${score}/100, the best news is that almost every single improvement you make will look like a massive upgrade.`,
      ],
      seed
    ),
    explanation: `Core repository hygiene signals (documentation, structure, testing/CI, or metadata) are largely absent.`,
    improvement:
      analysis.improvements[0]?.title ??
      "Add a README.md, .gitignore, LICENSE, and at least one automated test.",
  };
}

export async function generateRoasts(
  analysis: RepositoryAnalysisResult,
  scorecard: RepositoryScorecard,
  variantSeed = 0,
  allowAI = true
): Promise<RoastBundle> {
  const deterministicItems: RoastItem[] = [
    buildReadmeRoast(analysis, variantSeed),
    buildDocumentationRoast(analysis, variantSeed),
    buildMaintenanceRoast(analysis, variantSeed),
    buildStructureRoast(analysis, variantSeed),
    buildDxRoast(analysis, variantSeed),
    buildOverallRoast(analysis, scorecard, variantSeed),
  ];

  let finalItems = deterministicItems;
  let source: "deterministic" | "ai-enhanced" = "deterministic";

  if (allowAI && variantSeed === 0) {
    const enhanced = await maybeEnhanceRoastsWithAI(
      analysis.metadata.fullName,
      deterministicItems
    );
    if (enhanced) {
      finalItems = enhanced;
      source = "ai-enhanced";
    }
  }

  // Pick the punchiest headline: prefer the weakest-category roast or overall roast
  const headline =
    finalItems[5]?.roast ??
    finalItems[0]?.roast ??
    "Your code deserves honesty, not compliments.";

  return {
    headline,
    items: finalItems,
    variantSeed: Math.abs(variantSeed) % TOTAL_VARIANTS,
    totalVariants: TOTAL_VARIANTS,
    source,
  };
}
