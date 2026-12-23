import type {
  DeveloperExperienceAnalysis,
  MaintenanceAnalysis,
  ReadmeAnalysis,
  RepositoryAnalysisResult,
  SecurityHygieneAnalysis,
  StructureAnalysis,
  TechnicalFinding,
} from "@/types/analysis";
import type { FetchedRepositoryData, RepoTreeEntry } from "@/types/repository";

const SECRET_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  { name: "GitHub Personal Access Token", regex: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/g },
  { name: "AWS Access Key ID", regex: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: "OpenAI-style Secret Key", regex: /\bsk-[A-Za-z0-9]{20,}\b/g },
  { name: "Private Key Block", regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { name: "Slack Token", regex: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/g },
];

export function redactSecretValue(value: string): string {
  if (value.length <= 8) return "[REDACTED]";
  return `${value.slice(0, 4)}••••[REDACTED]`;
}

export function scanTextForSecrets(
  text: string,
  source: string
): Array<{ source: string; patternName: string; redactedPreview: string }> {
  const matches: Array<{
    source: string;
    patternName: string;
    redactedPreview: string;
  }> = [];

  for (const pattern of SECRET_PATTERNS) {
    pattern.regex.lastIndex = 0;
    const found = text.match(pattern.regex);
    if (found && found.length > 0) {
      // Ignore obvious documentation placeholders like sk-xxxxxxxxxxxx
      const nonPlaceholder = found.filter(
        (m) => !/^(?:sk-x+|ghp_x+|AKIAX+)$/i.test(m) && !/(your_|example|placeholder|xxxx)/i.test(m)
      );
      if (nonPlaceholder.length > 0) {
        matches.push({
          source,
          patternName: pattern.name,
          redactedPreview: redactSecretValue(nonPlaceholder[0]),
        });
      }
    }
  }

  return matches;
}

function analyseReadme(
  data: FetchedRepositoryData,
  treePaths: Set<string>
): ReadmeAnalysis {
  const { readme } = data;
  if (!readme.exists || !readme.content) {
    return {
      exists: readme.exists,
      fileName: readme.fileName,
      wordCount: 0,
      headingCount: 0,
      hasClearIntro: false,
      hasInstallation: false,
      hasUsageExamples: false,
      hasCodeBlocks: false,
      hasFeatures: false,
      hasVisuals: false,
      hasContributingSection: false,
      hasLicenseMention: false,
      hasBadges: false,
      brokenRelativeLinks: [],
      malformedLinksCount: 0,
    };
  }

  const content = readme.content;
  const plainWords = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*_>`[\]()-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const headings = content.match(/^#{1,6}\s+.+$/gm) ?? [];
  const lower = content.toLowerCase();

  const hasCodeBlocks = /```[\s\S]*?```/.test(content);
  const hasInstallation =
    /(?:^|\n)#{1,4}\s*(?:install|installation|getting started|setup|quick start|prerequisites)/i.test(
      content
    ) ||
    /(?:npm install|pnpm add|yarn add|pip install|cargo install|go get|brew install|docker compose|git clone)/i.test(
      content
    );

  const hasUsageExamples =
    /(?:^|\n)#{1,4}\s*(?:usage|examples?|how to use|quick start|api|demo)/i.test(
      content
    ) || hasCodeBlocks;

  const hasFeatures =
    /(?:^|\n)#{1,4}\s*(?:features|highlights|what it does|capabilities|why )/i.test(
      content
    );

  const hasVisuals =
    /!\[[^\]]*\]\([^)]+\)/.test(content) ||
    /<img\s[^>]*src=/i.test(content) ||
    /<video\s/i.test(content) ||
    /\.gif|\.png|\.jpg|\.jpeg|\.webp|\.svg/i.test(content);

  const hasBadges =
    /shields\.io|badgen\.net|github\.com\/[^/]+\/[^/]+\/actions\/workflows\/[^/]+\/badge\.svg/i.test(
      content
    );

  const hasContributingSection =
    /(?:^|\n)#{1,4}\s*(?:contribut|development)/i.test(content) ||
    lower.includes("contributing.md");

  const hasLicenseMention =
    /(?:^|\n)#{1,4}\s*license/i.test(content) ||
    /\bmit license\b|\bapache\b|\bgpl\b|\bbsd\b/i.test(content);

  // Detect relative links in README that do not exist in the fetched repository tree
  const brokenRelativeLinks: string[] = [];
  let malformedLinksCount = 0;

  // Strip fenced code blocks before scanning links
  const withoutCode = content.replace(/```[\s\S]*?```/g, "");
  const linkRegex = /!?\[[^\]]*\]\(([^)]*)\)/g;
  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(withoutCode)) !== null) {
    const rawTarget = match[1].trim().split(/\s+/)[0] ?? "";
    if (!rawTarget || rawTarget === "#" || rawTarget.startsWith("http://localhost")) {
      if (!rawTarget) malformedLinksCount++;
      continue;
    }
    if (
      rawTarget.startsWith("http://") ||
      rawTarget.startsWith("https://") ||
      rawTarget.startsWith("mailto:") ||
      rawTarget.startsWith("#") ||
      rawTarget.startsWith("data:")
    ) {
      continue;
    }
    // Relative path check (only reliable if tree is available and not truncated)
    if (data.tree.available && !data.tree.truncated) {
      const normalized = rawTarget
        .split("#")[0]
        .split("?")[0]
        .replace(/^\.\//, "")
        .replace(/\/$/, "");
      if (normalized && !normalized.startsWith("..") && !treePaths.has(normalized)) {
        if (brokenRelativeLinks.length < 10 && !brokenRelativeLinks.includes(normalized)) {
          brokenRelativeLinks.push(normalized);
        }
      }
    }
  }

  return {
    exists: true,
    fileName: readme.fileName,
    wordCount: plainWords.length,
    headingCount: headings.length,
    hasClearIntro: plainWords.length >= 40,
    hasInstallation,
    hasUsageExamples,
    hasCodeBlocks,
    hasFeatures,
    hasVisuals,
    hasContributingSection,
    hasLicenseMention,
    hasBadges,
    brokenRelativeLinks,
    malformedLinksCount,
  };
}

function analyseStructure(entries: RepoTreeEntry[], available: boolean, truncated: boolean): StructureAnalysis {
  if (!available) {
    return {
      available: false,
      truncated: false,
      totalFiles: 0,
      totalDirectories: 0,
      topLevelDirs: [],
      hasOrganizedSourceDir: false,
      hasGitignore: false,
      hasEditorConfig: false,
      hasLinterConfig: false,
      hasFormatterConfig: false,
      hasTypeConfig: false,
      hasTestDirectory: false,
      testFileCount: 0,
      dependencyManifests: [],
      lockfiles: [],
      buildConfigs: [],
      ciWorkflows: [],
      containerConfigs: [],
      unnecessaryCommittedPaths: [],
      largeFiles: [],
      rootFileCount: 0,
    };
  }

  const blobs = entries.filter((e) => e.type === "blob");
  const trees = entries.filter((e) => e.type === "tree");
  const topLevelDirs = trees
    .filter((t) => !t.path.includes("/"))
    .map((t) => t.path);
  const rootFiles = blobs.filter((b) => !b.path.includes("/"));

  const lowerPaths = blobs.map((b) => b.path.toLowerCase());
  const exactFileNames = new Set(blobs.map((b) => b.path.split("/").pop()?.toLowerCase() ?? ""));

  const hasOrganizedSourceDir = topLevelDirs.some((d) =>
    ["src", "app", "lib", "packages", "pkg", "cmd", "internal", "core", "server", "client"].includes(
      d.toLowerCase()
    )
  );

  const hasGitignore = exactFileNames.has(".gitignore");
  const hasEditorConfig = exactFileNames.has(".editorconfig");

  const hasLinterConfig = lowerPaths.some(
    (p) =>
      /(?:^|\/)(?:\.eslintrc(?:\.[a-z]+)?|eslint\.config\.[a-z]+|biome\.json|ruff\.toml|\.flake8|\.pylintrc|\.rubocop\.yml|\.golangci\.ya?ml)$/.test(
        p
      )
  );

  const hasFormatterConfig = lowerPaths.some((p) =>
    /(?:^|\/)(?:\.prettierrc(?:\.[a-z]+)?|prettier\.config\.[a-z]+|biome\.json|rustfmt\.toml|\.clang-format)$/.test(
      p
    )
  );

  const hasTypeConfig = lowerPaths.some((p) =>
    /(?:^|\/)(?:tsconfig\.json|jsconfig\.json|mypy\.ini|pyrightconfig\.json)$/.test(p)
  );

  const hasTestDirectory = trees.some((t) =>
    /(?:^|\/)(?:tests?|__tests__|spec|specs|e2e|cypress|playwright)$/i.test(t.path)
  );

  const testFileCount = blobs.filter((b) =>
    /(?:^|\/)(?:tests?|__tests__|spec|specs)\/.*\.(?:ts|tsx|js|jsx|py|go|rs|java|rb|php|cs)$|\.(?:test|spec)\.(?:ts|tsx|js|jsx|mjs|cjs)$|_test\.go$|test_[^/]+\.py$/i.test(
      b.path
    )
  ).length;

  const manifestNames = new Set([
    "package.json",
    "requirements.txt",
    "pyproject.toml",
    "pipfile",
    "go.mod",
    "cargo.toml",
    "pom.xml",
    "build.gradle",
    "build.gradle.kts",
    "gemfile",
    "composer.json",
    "pubspec.yaml",
    "mix.exs",
  ]);
  const dependencyManifests = blobs
    .filter((b) => manifestNames.has((b.path.split("/").pop() ?? "").toLowerCase()))
    .map((b) => b.path)
    .slice(0, 12);

  const lockfileNames = new Set([
    "package-lock.json",
    "pnpm-lock.yaml",
    "yarn.lock",
    "bun.lockb",
    "bun.lock",
    "poetry.lock",
    "uv.lock",
    "pipfile.lock",
    "cargo.lock",
    "go.sum",
    "gemfile.lock",
    "composer.lock",
    "pubspec.lock",
  ]);
  const lockfiles = blobs
    .filter((b) => lockfileNames.has((b.path.split("/").pop() ?? "").toLowerCase()))
    .map((b) => b.path)
    .slice(0, 8);

  const buildConfigs = blobs
    .filter((b) =>
      /(?:^|\/)(?:next\.config\.[a-z]+|vite\.config\.[a-z]+|webpack\.config\.[a-z]+|rollup\.config\.[a-z]+|turbo\.json|makefile|cmakeLists\.txt|vercel\.json|netlify\.toml)$/i.test(
        b.path
      )
    )
    .map((b) => b.path)
    .slice(0, 10);

  const ciWorkflows = blobs
    .filter((b) =>
      /^\.github\/workflows\/.+\.ya?ml$|^\.gitlab-ci\.yml$|^\.circleci\/config\.yml$|^jenkinsfile$|^azure-pipelines\.yml$/i.test(
        b.path
      )
    )
    .map((b) => b.path);

  const containerConfigs = blobs
    .filter((b) => /(?:^|\/)(?:dockerfile|docker-compose\.ya?ml|compose\.ya?ml)$/i.test(b.path))
    .map((b) => b.path)
    .slice(0, 6);

  const unnecessaryCommittedPaths = entries
    .filter((e) =>
      /(?:^|\/)(?:node_modules|\.ds_store|thumbs\.db|\.next|__pycache__|venv|\.venv)(?:\/|$)/i.test(
        e.path
      )
    )
    .map((e) => e.path)
    .slice(0, 10);

  const largeFiles = blobs
    .filter((b) => typeof b.size === "number" && b.size > 5 * 1024 * 1024)
    .map((b) => ({ path: b.path, sizeKb: Math.round((b.size ?? 0) / 1024) }))
    .sort((a, b) => b.sizeKb - a.sizeKb)
    .slice(0, 8);

  return {
    available: true,
    truncated,
    totalFiles: blobs.length,
    totalDirectories: trees.length,
    topLevelDirs: topLevelDirs.slice(0, 15),
    hasOrganizedSourceDir,
    hasGitignore,
    hasEditorConfig,
    hasLinterConfig,
    hasFormatterConfig,
    hasTypeConfig,
    hasTestDirectory,
    testFileCount,
    dependencyManifests,
    lockfiles,
    buildConfigs,
    ciWorkflows,
    containerConfigs,
    unnecessaryCommittedPaths,
    largeFiles,
    rootFileCount: rootFiles.length,
  };
}

function analyseMaintenance(
  data: FetchedRepositoryData,
  structure: StructureAnalysis
): MaintenanceAnalysis {
  const now = Date.now();
  const commits = data.commits.items;
  const lastCommitDate =
    commits[0]?.date ?? data.metadata.pushedAt ?? data.metadata.updatedAt ?? null;

  const daysSinceLastCommit = lastCommitDate
    ? Math.max(0, Math.floor((now - new Date(lastCommitDate).getTime()) / (1000 * 60 * 60 * 24)))
    : null;

  const commitsLast30Days = data.commits.available
    ? commits.filter(
        (c) => now - new Date(c.date).getTime() <= 30 * 24 * 60 * 60 * 1000
      ).length
    : null;

  const commitsLast90Days = data.commits.available
    ? commits.filter(
        (c) => now - new Date(c.date).getTime() <= 90 * 24 * 60 * 60 * 1000
      ).length
    : null;

  const latestRelease = data.releases.items[0] ?? null;

  return {
    commitsAvailable: data.commits.available,
    releasesAvailable: data.releases.available,
    pullRequestsAvailable: data.pullRequests.available,
    lastCommitDate,
    daysSinceLastCommit,
    commitsLast30Days,
    commitsLast90Days,
    recentCommitCount: commits.length,
    releaseCount: data.releases.items.length,
    latestReleaseTag: latestRelease?.tagName ?? null,
    latestReleaseDate: latestRelease?.publishedAt ?? null,
    openIssuesCount: data.metadata.openIssues,
    openPrCount: data.pullRequests.openCount,
    closedRecentPrCount: data.pullRequests.closedRecentCount,
    isArchived: data.metadata.isArchived,
    hasAutomatedTests: structure.testFileCount > 0,
    hasCiWorkflows: structure.ciWorkflows.length > 0,
  };
}

function analyseDeveloperExperience(
  data: FetchedRepositoryData,
  readme: ReadmeAnalysis,
  structure: StructureAnalysis
): DeveloperExperienceAnalysis {
  const lowerPaths = new Set(data.tree.entries.map((e) => e.path.toLowerCase()));

  const hasContributingFile =
    lowerPaths.has("contributing.md") || lowerPaths.has(".github/contributing.md");
  const hasCodeOfConduct =
    lowerPaths.has("code_of_conduct.md") || lowerPaths.has(".github/code_of_conduct.md");
  const hasIssueTemplates = data.tree.entries.some((e) =>
    e.path.toLowerCase().startsWith(".github/issue_template")
  );
  const hasPrTemplate = data.tree.entries.some((e) =>
    /^\.github\/pull_request_template/i.test(e.path) ||
    e.path.toLowerCase() === "pull_request_template.md"
  );
  const hasEnvExample = data.tree.entries.some((e) =>
    /(?:^|\/)\.env\.(?:example|sample|template)$/i.test(e.path)
  );
  const hasChangelog =
    lowerPaths.has("changelog.md") || lowerPaths.has("changes.md");

  const scriptsObj =
    data.packageJson && typeof data.packageJson.scripts === "object" && data.packageJson.scripts
      ? (data.packageJson.scripts as Record<string, unknown>)
      : null;
  const packageScripts = scriptsObj ? Object.keys(scriptsObj) : [];

  const onboardingScoreSignals: string[] = [];
  const frictionPoints: string[] = [];

  if (readme.hasInstallation) onboardingScoreSignals.push("Installation steps documented in README");
  else frictionPoints.push("No clear installation steps found in README");

  if (readme.hasUsageExamples) onboardingScoreSignals.push("Usage examples or code blocks included");
  else frictionPoints.push("Missing usage examples or quick-start snippets");

  if (structure.lockfiles.length > 0) onboardingScoreSignals.push("Dependency lockfile present for reproducible installs");
  else if (structure.dependencyManifests.length > 0) frictionPoints.push("Dependency manifest present without a committed lockfile");

  if (hasContributingFile) onboardingScoreSignals.push("Dedicated CONTRIBUTING.md guide");
  if (hasEnvExample) onboardingScoreSignals.push("Environment variable template (.env.example) provided");
  if (packageScripts.includes("dev") || packageScripts.includes("start")) {
    onboardingScoreSignals.push("Standard local run scripts defined in package.json");
  }

  return {
    hasContributingFile,
    hasCodeOfConduct,
    hasIssueTemplates,
    hasPrTemplate,
    hasEnvExample,
    hasChangelog,
    hasScripts: packageScripts.length > 0,
    packageScripts,
    onboardingScoreSignals,
    frictionPoints,
  };
}

function analyseSecurity(
  data: FetchedRepositoryData,
  structure: StructureAnalysis
): SecurityHygieneAnalysis {
  const lowerPaths = new Set(data.tree.entries.map((e) => e.path.toLowerCase()));
  const hasSecurityPolicy =
    lowerPaths.has("security.md") || lowerPaths.has(".github/security.md");
  const hasDependabotOrRenovate =
    lowerPaths.has(".github/dependabot.yml") ||
    lowerPaths.has(".github/dependabot.yaml") ||
    lowerPaths.has("renovate.json") ||
    lowerPaths.has(".github/renovate.json");

  const committedEnvFiles = data.tree.entries
    .filter(
      (e) =>
        e.type === "blob" &&
        /(?:^|\/)\.env(?:\.local|\.production|\.development)?$/i.test(e.path) &&
        !/(?:example|sample|template)$/i.test(e.path)
    )
    .map((e) => e.path);

  const committedPrivateKeyFiles = data.tree.entries
    .filter(
      (e) =>
        e.type === "blob" &&
        /\.(?:pem|key|p12|pfx|jks)$/i.test(e.path) &&
        !e.path.toLowerCase().includes("test") &&
        !e.path.toLowerCase().includes("fixture")
    )
    .map((e) => e.path);

  const potentialSecretMatches = data.readme.content
    ? scanTextForSecrets(data.readme.content, data.readme.fileName ?? "README.md")
    : [];

  const disclosures = [
    "Public GitHub REST API does not expose private Dependabot vulnerability alerts without repository maintainer permissions; absence of alert data does not imply insecurity.",
    "Analysis is strictly static and metadata-based — no repository code is cloned or executed.",
  ];

  return {
    hasSecurityPolicy,
    hasDependabotOrRenovate,
    hasDependencyManifest: structure.dependencyManifests.length > 0,
    hasLockfile: structure.lockfiles.length > 0,
    committedEnvFiles,
    committedPrivateKeyFiles,
    potentialSecretMatches,
    advisoryDataAvailable: false,
    disclosures,
  };
}

export function analyseRepository(
  data: FetchedRepositoryData
): RepositoryAnalysisResult {
  const treePaths = new Set(data.tree.entries.map((e) => e.path));
  const readme = analyseReadme(data, treePaths);
  const structure = analyseStructure(
    data.tree.entries,
    data.tree.available,
    data.tree.truncated
  );
  const maintenance = analyseMaintenance(data, structure);
  const developerExperience = analyseDeveloperExperience(data, readme, structure);
  const security = analyseSecurity(data, structure);

  const findings: TechnicalFinding[] = [];
  const positives: TechnicalFinding[] = [];
  const improvements: RepositoryAnalysisResult["improvements"] = [];

  // Documentation findings
  if (!readme.exists) {
    findings.push({
      id: "readme-missing",
      category: "documentation",
      severity: "critical",
      title: "Missing README file",
      evidence: "GitHub returned 404 for the repository README endpoint.",
      recommendation:
        "Add a README.md with project purpose, installation steps, usage examples, and license details.",
    });
    improvements.push({
      priority: "high",
      category: "documentation",
      title: "Create a comprehensive README.md",
      detail: "Explain what the project solves, how to install it, and include a working usage example.",
    });
  } else {
    if (readme.wordCount < 60) {
      findings.push({
        id: "readme-thin",
        category: "documentation",
        severity: "warning",
        title: "Minimal README content",
        evidence: `${readme.fileName ?? "README"} contains only ~${readme.wordCount} words and ${readme.headingCount} heading(s).`,
        recommendation: "Expand the README with setup steps, architecture overview, and usage examples.",
      });
    } else {
      positives.push({
        id: "readme-present",
        category: "documentation",
        severity: "positive",
        title: "Substantial README documentation",
        evidence: `${readme.fileName ?? "README"} has ~${readme.wordCount} words across ${readme.headingCount} section headings.`,
      });
    }

    if (!readme.hasInstallation) {
      findings.push({
        id: "readme-no-install",
        category: "documentation",
        severity: "warning",
        title: "No installation instructions detected",
        evidence: "README does not contain an installation/setup section or common install commands.",
        recommendation: "Add an Installation section listing prerequisites and exact setup commands.",
      });
      improvements.push({
        priority: "high",
        category: "documentation",
        title: "Add installation instructions",
        detail: "Document prerequisites, dependency installation, and environment setup clearly in README.md.",
      });
    } else {
      positives.push({
        id: "readme-install",
        category: "documentation",
        severity: "positive",
        title: "Installation instructions included",
        evidence: "README includes recognizable installation/setup commands or sections.",
      });
    }

    if (!readme.hasUsageExamples) {
      findings.push({
        id: "readme-no-usage",
        category: "documentation",
        severity: "warning",
        title: "Missing usage examples",
        evidence: "No Usage/Examples heading or fenced code blocks were detected in the README.",
        recommendation: "Add at least one copy-pasteable code snippet or CLI example.",
      });
      improvements.push({
        priority: "medium",
        category: "documentation",
        title: "Add concrete usage examples",
        detail: "Include fenced code blocks or CLI output showing how developers actually use the project.",
      });
    }

    if (!readme.hasVisuals) {
      findings.push({
        id: "readme-no-visuals",
        category: "documentation",
        severity: "info",
        title: "No screenshots or diagrams in README",
        evidence: "No Markdown image tags or HTML media elements were found in the README.",
        recommendation: "Add a screenshot, architecture diagram, or short GIF demo where appropriate.",
      });
    } else {
      positives.push({
        id: "readme-visuals",
        category: "documentation",
        severity: "positive",
        title: "Visual documentation present",
        evidence: "README includes embedded images, diagrams, or media previews.",
      });
    }

    if (readme.brokenRelativeLinks.length > 0) {
      findings.push({
        id: "readme-broken-links",
        category: "documentation",
        severity: "warning",
        title: "Detectable broken relative links in README",
        evidence: `Relative path(s) referenced in README were not found in the repository tree: ${readme.brokenRelativeLinks.slice(0, 3).join(", ")}.`,
        recommendation: "Fix or remove stale relative links in the README.",
      });
    }
  }

  // Structure findings
  if (structure.available) {
    if (!structure.hasGitignore) {
      findings.push({
        id: "structure-no-gitignore",
        category: "structure",
        severity: "warning",
        title: "Missing .gitignore file",
        evidence: "No .gitignore was detected in the repository tree.",
        recommendation: "Add a language-appropriate .gitignore to prevent committing build artifacts or local secrets.",
      });
      improvements.push({
        priority: "medium",
        category: "structure",
        title: "Add a .gitignore file",
        detail: "Prevent accidental commits of dependencies, OS junk files, and local .env files.",
      });
    }

    if (structure.unnecessaryCommittedPaths.length > 0) {
      findings.push({
        id: "structure-unnecessary-files",
        category: "structure",
        severity: "warning",
        title: "Unnecessary or generated artifacts committed",
        evidence: `Detected committed paths such as: ${structure.unnecessaryCommittedPaths.slice(0, 3).join(", ")}.`,
        recommendation: "Remove generated folders/OS files from Git tracking and add them to .gitignore.",
      });
      improvements.push({
        priority: "high",
        category: "structure",
        title: "Clean up committed build/dependency artifacts",
        detail: `Untrack paths like ${structure.unnecessaryCommittedPaths[0]} and ignore them in .gitignore.`,
      });
    }

    if (structure.largeFiles.length > 0) {
      findings.push({
        id: "structure-large-files",
        category: "structure",
        severity: "warning",
        title: "Suspiciously large files in Git history",
        evidence: `Found ${structure.largeFiles.length} file(s) over 5 MB (largest: ${structure.largeFiles[0].path} at ${structure.largeFiles[0].sizeKb} KB).`,
        recommendation: "Move large binaries to Git LFS, Releases, or external object storage.",
      });
    }

    if (structure.hasOrganizedSourceDir) {
      positives.push({
        id: "structure-organized",
        category: "structure",
        severity: "positive",
        title: "Clear source directory organisation",
        evidence: `Top-level directories include ${structure.topLevelDirs.slice(0, 5).join(", ")}.`,
      });
    } else if (structure.rootFileCount > 12) {
      findings.push({
        id: "structure-flat-root",
        category: "structure",
        severity: "info",
        title: "Crowded root directory",
        evidence: `${structure.rootFileCount} files sit directly in the root with no standard source directory (e.g. src/, app/, lib/).`,
        recommendation: "Group source files into a dedicated src/ or lib/ directory.",
      });
    }
  }

  // Testing & CI findings
  if (structure.available) {
    if (structure.hasTestDirectory && structure.testFileCount === 0) {
      findings.push({
        id: "tests-empty-dir",
        category: "testingAndCi",
        severity: "warning",
        title: "Test directory exists without recognizable test files",
        evidence: "A test directory was found, but no standard test files (*.test.*, *.spec.*, test_*.py, *_test.go) were detected inside.",
        recommendation: "Add automated unit or integration tests and wire them into CI.",
      });
      improvements.push({
        priority: "high",
        category: "testingAndCi",
        title: "Add real test files to your test suite",
        detail: "Populate the test directory with automated tests covering core logic.",
      });
    } else if (structure.testFileCount === 0) {
      findings.push({
        id: "tests-missing",
        category: "testingAndCi",
        severity: "warning",
        title: "No automated test files detected",
        evidence: "No standard test directories or test file patterns were found in the repository tree.",
        recommendation: "Add unit tests for critical modules to prevent regressions.",
      });
      improvements.push({
        priority: "high",
        category: "testingAndCi",
        title: "Introduce automated tests",
        detail: "Start with unit tests for core business logic and run them on every pull request.",
      });
    } else {
      positives.push({
        id: "tests-present",
        category: "testingAndCi",
        severity: "positive",
        title: "Automated test suite detected",
        evidence: `Found ${structure.testFileCount} test file(s) in the repository.`,
      });
    }

    if (structure.ciWorkflows.length === 0) {
      findings.push({
        id: "ci-missing",
        category: "testingAndCi",
        severity: "warning",
        title: "No CI/CD workflow configuration detected",
        evidence: "No GitHub Actions (.github/workflows/*.yml) or other standard CI config files were found.",
        recommendation: "Add a GitHub Actions workflow to run linting, typechecking, and tests automatically.",
      });
      improvements.push({
        priority: "medium",
        category: "testingAndCi",
        title: "Add a GitHub Actions CI workflow",
        detail: "Automate lint, build, and test verification on push and pull requests.",
      });
    } else {
      positives.push({
        id: "ci-present",
        category: "testingAndCi",
        severity: "positive",
        title: "CI/CD automation configured",
        evidence: `Detected ${structure.ciWorkflows.length} CI workflow file(s): ${structure.ciWorkflows.slice(0, 3).join(", ")}.`,
      });
    }
  }

  // Maintenance findings
  if (maintenance.isArchived) {
    findings.push({
      id: "maint-archived",
      category: "maintenance",
      severity: "info",
      title: "Repository is archived (read-only)",
      evidence: "GitHub marks this repository as archived.",
    });
  } else if (maintenance.daysSinceLastCommit !== null) {
    if (maintenance.daysSinceLastCommit > 365) {
      findings.push({
        id: "maint-stale-year",
        category: "maintenance",
        severity: "warning",
        title: "No commits in over a year",
        evidence: `Last recorded commit was ${maintenance.daysSinceLastCommit} days ago (${maintenance.lastCommitDate?.slice(0, 10)}).`,
        recommendation: "Audit dependencies, address open issues, or mark the repo archived if no longer maintained.",
      });
      improvements.push({
        priority: "medium",
        category: "maintenance",
        title: "Clarify maintenance status or update dependencies",
        detail: `No commit activity in ${maintenance.daysSinceLastCommit} days; refresh dependencies or note maintenance status in README.`,
      });
    } else if (maintenance.daysSinceLastCommit <= 30) {
      positives.push({
        id: "maint-active",
        category: "maintenance",
        severity: "positive",
        title: "Active recent maintenance",
        evidence: `Most recent commit was ${maintenance.daysSinceLastCommit} day(s) ago (${maintenance.commitsLast30Days ?? 0} recent commit(s) in the last 30 days).`,
      });
    }
  }

  if (maintenance.releasesAvailable && maintenance.releaseCount > 0) {
    positives.push({
      id: "maint-releases",
      category: "maintenance",
      severity: "positive",
      title: "Versioned releases published",
      evidence: `${maintenance.releaseCount} recent release(s) found (latest: ${maintenance.latestReleaseTag}).`,
    });
  }

  // Metadata findings
  if (!data.metadata.description || data.metadata.description.trim().length < 10) {
    findings.push({
      id: "meta-no-description",
      category: "metadata",
      severity: "warning",
      title: "Missing or ultra-short repository description",
      evidence: "GitHub repository description is empty or under 10 characters.",
      recommendation: "Add a clear one-sentence repository description in GitHub repository settings.",
    });
    improvements.push({
      priority: "low",
      category: "metadata",
      title: "Add a repository description and topics",
      detail: "Improve discoverability by filling in GitHub's About description and 3–6 relevant topic tags.",
    });
  }

  if (!data.metadata.license) {
    findings.push({
      id: "meta-no-license",
      category: "metadata",
      severity: "warning",
      title: "No open-source license detected",
      evidence: "GitHub metadata reports no LICENSE file.",
      recommendation: "Add an open-source license (such as MIT or Apache-2.0) so others know how they can use the code.",
    });
    improvements.push({
      priority: "high",
      category: "metadata",
      title: "Add a LICENSE file",
      detail: "Without a license, default copyright applies and developers cannot safely reuse your open-source code.",
    });
  } else {
    positives.push({
      id: "meta-license",
      category: "metadata",
      severity: "positive",
      title: `Open-source license (${data.metadata.license.spdxId ?? data.metadata.license.name})`,
      evidence: `Licensed under ${data.metadata.license.name}.`,
    });
  }

  if (data.metadata.topics.length === 0) {
    findings.push({
      id: "meta-no-topics",
      category: "metadata",
      severity: "info",
      title: "No GitHub topics configured",
      evidence: "Repository has 0 topic tags.",
      recommendation: "Add 3–8 relevant topics to help developers discover the project on GitHub.",
    });
  }

  // Security hygiene findings (strictly evidence-based and redacted)
  if (security.committedEnvFiles.length > 0) {
    findings.push({
      id: "sec-committed-env",
      category: "developerExperience",
      severity: "critical",
      title: "Committed .env file detected",
      evidence: `Found ${security.committedEnvFiles.join(", ")} tracked in the public repository.`,
      recommendation: "Rotate any exposed credentials immediately, remove .env from Git history, and commit .env.example instead.",
    });
    improvements.push({
      priority: "high",
      category: "developerExperience",
      title: "Remove committed .env files and rotate keys",
      detail: `Untrack ${security.committedEnvFiles[0]}, add .env to .gitignore, and provide a sanitized .env.example.`,
    });
  }

  if (security.committedPrivateKeyFiles.length > 0) {
    findings.push({
      id: "sec-private-keys",
      category: "developerExperience",
      severity: "critical",
      title: "Potential private key file committed",
      evidence: `Found key/certificate file(s): ${security.committedPrivateKeyFiles.join(", ")}.`,
      recommendation: "Verify these are not real production keys; if they are, revoke and rotate them immediately.",
    });
  }

  if (security.potentialSecretMatches.length > 0) {
    findings.push({
      id: "sec-secret-pattern",
      category: "developerExperience",
      severity: "critical",
      title: "Potential secret pattern detected in README",
      evidence: security.potentialSecretMatches
        .map((m) => `${m.patternName} in ${m.source} (${m.redactedPreview})`)
        .join("; "),
      recommendation: "Revoke any real tokens immediately and replace them with placeholders.",
    });
  }

  if (!developerExperience.hasContributingFile && !readme.hasContributingSection) {
    improvements.push({
      priority: "low",
      category: "developerExperience",
      title: "Add contribution guidelines",
      detail: "Create CONTRIBUTING.md with local setup, branch naming, and PR expectations.",
    });
  }

  // Sort improvements by priority
  const priorityRank = { high: 0, medium: 1, low: 2 };
  improvements.sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);

  return {
    metadata: data.metadata,
    readme,
    structure,
    maintenance,
    developerExperience,
    security,
    findings,
    positives,
    improvements: improvements.slice(0, 8),
    limitations: data.limitations,
    rateLimit: data.rateLimit,
    analyzedAt: new Date().toISOString(),
  };
}
