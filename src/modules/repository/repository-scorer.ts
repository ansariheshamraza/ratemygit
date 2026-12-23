import { SCORE_WEIGHTS } from "@/lib/constants";
import type {
  AnalysisCategoryKey,
  CategoryScore,
  RepositoryAnalysisResult,
  RepositoryScorecard,
  ScoreCriterion,
  ScoreLabel,
} from "@/types/analysis";

export function getScoreLabel(score: number): ScoreLabel {
  if (score >= 90) return "Absolutely Cooking 🔥";
  if (score >= 75) return "Solid Developer Energy";
  if (score >= 60) return "Needs Some Attention";
  if (score >= 40) return "Bro, We Need to Talk";
  return "Repository Emergency Meeting";
}

function buildCategoryScore(
  key: AnalysisCategoryKey,
  label: string,
  weight: number,
  criteria: ScoreCriterion[]
): CategoryScore {
  const available = criteria.filter((c) => c.status !== "unavailable");
  const unavailableCount = criteria.length - available.length;

  if (available.length === 0) {
    // Never award 0 for completely unavailable data — mark neutral/excluded at calculation level
    return {
      key,
      label,
      weight,
      score: Math.round(weight * 0.5),
      percentage: 50,
      criteria,
      unavailableCount,
    };
  }

  const totalEarned = available.reduce((sum, c) => sum + c.earned, 0);
  const totalMax = available.reduce((sum, c) => sum + c.max, 0);
  const ratio = totalMax > 0 ? totalEarned / totalMax : 0;
  const score = Math.round(ratio * weight);
  const percentage = Math.round(ratio * 100);

  return {
    key,
    label,
    weight,
    score,
    percentage,
    criteria,
    unavailableCount,
  };
}

export function calculateScorecard(
  analysis: RepositoryAnalysisResult
): RepositoryScorecard {
  const { metadata, readme, structure, maintenance, developerExperience, security } =
    analysis;

  // 1. Documentation (Weight: 20)
  const docCriteria: ScoreCriterion[] = [
    {
      id: "doc-exists",
      label: "README exists",
      earned: readme.exists ? 4 : 0,
      max: 4,
      status: readme.exists ? "pass" : "fail",
      reason: readme.exists
        ? `${readme.fileName ?? "README"} found (${readme.wordCount} words).`
        : "No README file found.",
    },
    {
      id: "doc-intro",
      label: "Clear project overview & structure",
      earned: readme.hasClearIntro
        ? readme.headingCount >= 3
          ? 4
          : 2
        : 0,
      max: 4,
      status:
        readme.hasClearIntro && readme.headingCount >= 3
          ? "pass"
          : readme.hasClearIntro
          ? "warn"
          : "fail",
      reason: readme.hasClearIntro
        ? `${readme.wordCount} words organized under ${readme.headingCount} heading(s).`
        : "README introduction is missing or under 40 words.",
    },
    {
      id: "doc-install",
      label: "Installation instructions",
      earned: readme.hasInstallation ? 4 : 0,
      max: 4,
      status: readme.hasInstallation ? "pass" : "fail",
      reason: readme.hasInstallation
        ? "Installation/setup instructions detected."
        : "No installation commands or setup section detected.",
    },
    {
      id: "doc-usage",
      label: "Usage examples or code snippets",
      earned: readme.hasUsageExamples ? 4 : 0,
      max: 4,
      status: readme.hasUsageExamples ? "pass" : "fail",
      reason: readme.hasUsageExamples
        ? "Usage examples or fenced code blocks present."
        : "No usage examples or fenced code blocks detected.",
    },
    {
      id: "doc-visuals-features",
      label: "Features, visuals, & link hygiene",
      earned:
        (readme.hasFeatures ? 1.5 : 0) +
        (readme.hasVisuals ? 1.5 : 0) +
        (readme.brokenRelativeLinks.length === 0 ? 1 : 0),
      max: 4,
      status:
        readme.brokenRelativeLinks.length > 0
          ? "warn"
          : readme.hasFeatures && readme.hasVisuals
          ? "pass"
          : readme.hasFeatures || readme.hasVisuals
          ? "warn"
          : "fail",
      reason:
        readme.brokenRelativeLinks.length > 0
          ? `${readme.brokenRelativeLinks.length} broken relative link(s) detected.`
          : readme.hasFeatures || readme.hasVisuals
          ? "Includes feature highlights and/or visual assets."
          : "No feature breakdown or visuals detected in README.",
    },
  ];

  // 2. Repository structure (Weight: 15)
  const structureCriteria: ScoreCriterion[] = !structure.available
    ? [
        {
          id: "struct-unavailable",
          label: "Repository tree inspection",
          earned: 0,
          max: 15,
          status: "unavailable",
          reason: "Git tree data was unavailable from GitHub; excluded from penalty.",
        },
      ]
    : [
        {
          id: "struct-org",
          label: "Organized source directories",
          earned: structure.hasOrganizedSourceDir
            ? 4
            : structure.totalDirectories > 0
            ? 2
            : 0,
          max: 4,
          status: structure.hasOrganizedSourceDir
            ? "pass"
            : structure.totalDirectories > 0
            ? "warn"
            : "fail",
          reason: structure.hasOrganizedSourceDir
            ? `Organized with standard top-level directories (${structure.topLevelDirs.slice(0, 4).join(", ")}).`
            : "No standard source directory (src/, app/, lib/, pkg/) detected.",
        },
        {
          id: "struct-gitignore",
          label: ".gitignore & clean Git tracking",
          earned:
            (structure.hasGitignore ? 2 : 0) +
            (structure.unnecessaryCommittedPaths.length === 0 ? 2 : 0),
          max: 4,
          status:
            structure.hasGitignore && structure.unnecessaryCommittedPaths.length === 0
              ? "pass"
              : structure.hasGitignore
              ? "warn"
              : "fail",
          reason:
            structure.unnecessaryCommittedPaths.length > 0
              ? `Unnecessary artifacts committed (${structure.unnecessaryCommittedPaths[0]}).`
              : structure.hasGitignore
              ? ".gitignore present with no obvious committed build/cache junk."
              : "Missing .gitignore file.",
        },
        {
          id: "struct-configs",
          label: "Code quality & build configuration",
          earned:
            (structure.hasLinterConfig || structure.hasFormatterConfig ? 2 : 0) +
            (structure.hasTypeConfig || structure.buildConfigs.length > 0 || structure.hasEditorConfig
              ? 2
              : 0),
          max: 4,
          status:
            (structure.hasLinterConfig || structure.hasFormatterConfig) &&
            (structure.hasTypeConfig || structure.buildConfigs.length > 0)
              ? "pass"
              : structure.hasLinterConfig ||
                structure.hasFormatterConfig ||
                structure.buildConfigs.length > 0
              ? "warn"
              : "fail",
          reason:
            structure.hasLinterConfig || structure.hasFormatterConfig
              ? "Linting, formatting, or build configs detected."
              : "No linter, formatter, or build configuration files detected.",
        },
        {
          id: "struct-manifests",
          label: "Dependency manifest & binary hygiene",
          earned:
            (structure.dependencyManifests.length > 0 ? 2 : 0) +
            (structure.largeFiles.length === 0 ? 1 : 0),
          max: 3,
          status:
            structure.dependencyManifests.length > 0 && structure.largeFiles.length === 0
              ? "pass"
              : structure.largeFiles.length > 0
              ? "warn"
              : "fail",
          reason:
            structure.dependencyManifests.length > 0
              ? `Manifest(s): ${structure.dependencyManifests.slice(0, 3).join(", ")}.`
              : "No standard dependency manifest detected.",
        },
      ];

  // 3. Maintenance (Weight: 20)
  const maintenanceCriteria: ScoreCriterion[] = [
    {
      id: "maint-recency",
      label: "Recent commit recency",
      earned:
        maintenance.daysSinceLastCommit === null
          ? 0
          : maintenance.isArchived
          ? 4
          : maintenance.daysSinceLastCommit <= 30
          ? 8
          : maintenance.daysSinceLastCommit <= 90
          ? 6
          : maintenance.daysSinceLastCommit <= 365
          ? 3
          : 1,
      max: 8,
      status:
        maintenance.daysSinceLastCommit === null
          ? "unavailable"
          : maintenance.daysSinceLastCommit <= 90
          ? "pass"
          : maintenance.daysSinceLastCommit <= 365
          ? "warn"
          : "fail",
      reason:
        maintenance.daysSinceLastCommit === null
          ? "Commit timestamp data was unavailable."
          : `Last commit was ${maintenance.daysSinceLastCommit} day(s) ago.`,
    },
    {
      id: "maint-cadence",
      label: "Commit cadence (last 90 days)",
      earned:
        !maintenance.commitsAvailable || maintenance.commitsLast90Days === null
          ? 0
          : maintenance.commitsLast90Days >= 10
          ? 6
          : maintenance.commitsLast90Days >= 3
          ? 4
          : maintenance.commitsLast90Days >= 1
          ? 2
          : 0,
      max: 6,
      status: !maintenance.commitsAvailable
        ? "unavailable"
        : (maintenance.commitsLast90Days ?? 0) >= 3
        ? "pass"
        : (maintenance.commitsLast90Days ?? 0) >= 1
        ? "warn"
        : "fail",
      reason: !maintenance.commitsAvailable
        ? "Commit history endpoint unavailable."
        : `${maintenance.commitsLast90Days ?? 0} commit(s) recorded in the last 90 days (sampled from latest 30).`,
    },
    {
      id: "maint-releases",
      label: "Release & versioning discipline",
      earned: !maintenance.releasesAvailable
        ? 0
        : maintenance.releaseCount >= 3
        ? 6
        : maintenance.releaseCount >= 1
        ? 4
        : 1,
      max: 6,
      status: !maintenance.releasesAvailable
        ? "unavailable"
        : maintenance.releaseCount >= 1
        ? "pass"
        : "warn",
      reason: !maintenance.releasesAvailable
        ? "Release history unavailable."
        : maintenance.releaseCount > 0
        ? `${maintenance.releaseCount} recent release(s) published (latest ${maintenance.latestReleaseTag}).`
        : "No GitHub releases published yet.",
    },
  ];

  // 4. Developer experience (Weight: 15)
  const dxCriteria: ScoreCriterion[] = [
    {
      id: "dx-onboarding",
      label: "Onboarding & setup clarity",
      earned:
        (readme.hasInstallation ? 2.5 : 0) +
        (readme.hasUsageExamples ? 2.5 : 0),
      max: 5,
      status:
        readme.hasInstallation && readme.hasUsageExamples
          ? "pass"
          : readme.hasInstallation || readme.hasUsageExamples
          ? "warn"
          : "fail",
      reason:
        readme.hasInstallation && readme.hasUsageExamples
          ? "Install and usage paths are documented."
          : "Missing clear install or usage steps for new contributors.",
    },
    {
      id: "dx-reproducible",
      label: "Reproducible installs & environment templates",
      earned:
        (structure.lockfiles.length > 0 ? 2.5 : 0) +
        (developerExperience.hasEnvExample || developerExperience.hasScripts ? 2.5 : 0),
      max: 5,
      status:
        !structure.available
          ? "unavailable"
          : structure.lockfiles.length > 0 &&
            (developerExperience.hasEnvExample || developerExperience.hasScripts)
          ? "pass"
          : structure.lockfiles.length > 0 || developerExperience.hasScripts
          ? "warn"
          : "fail",
      reason:
        structure.lockfiles.length > 0
          ? `Lockfile present (${structure.lockfiles[0]}).`
          : "No dependency lockfile or standard setup scripts detected.",
    },
    {
      id: "dx-community-security",
      label: "Contribution guides & secret hygiene",
      earned: Math.max(
        0,
        (developerExperience.hasContributingFile || readme.hasContributingSection ? 2 : 0) +
          (developerExperience.hasIssueTemplates || developerExperience.hasPrTemplate ? 1.5 : 0) +
          (security.hasSecurityPolicy || security.hasDependabotOrRenovate ? 1.5 : 0) -
          (security.committedEnvFiles.length > 0 || security.potentialSecretMatches.length > 0
            ? 3
            : 0)
      ),
      max: 5,
      status:
        !structure.available
          ? "unavailable"
          : security.committedEnvFiles.length > 0 || security.potentialSecretMatches.length > 0
          ? "fail"
          : developerExperience.hasContributingFile &&
            (developerExperience.hasIssueTemplates || developerExperience.hasPrTemplate)
          ? "pass"
          : "warn",
      reason:
        security.committedEnvFiles.length > 0
          ? `Committed secret/env file detected (${security.committedEnvFiles[0]}).`
          : developerExperience.hasContributingFile
          ? "Contribution guidelines present."
          : "Missing CONTRIBUTING.md or GitHub issue/PR templates.",
    },
  ];

  // 5. Testing and CI (Weight: 15)
  const testingCriteria: ScoreCriterion[] = !structure.available
    ? [
        {
          id: "test-unavailable",
          label: "Testing & CI inspection",
          earned: 0,
          max: 15,
          status: "unavailable",
          reason: "Git tree unavailable; testing and CI criteria excluded from penalty.",
        },
      ]
    : [
        {
          id: "test-suite",
          label: "Automated test files",
          earned:
            structure.testFileCount >= 5
              ? 8
              : structure.testFileCount >= 1
              ? 5
              : structure.hasTestDirectory
              ? 1
              : 0,
          max: 8,
          status:
            structure.testFileCount >= 5
              ? "pass"
              : structure.testFileCount >= 1
              ? "warn"
              : "fail",
          reason:
            structure.testFileCount > 0
              ? `${structure.testFileCount} automated test file(s) detected.`
              : structure.hasTestDirectory
              ? "Test directory exists, but no recognizable test files were found."
              : "No test directory or automated test files detected.",
        },
        {
          id: "test-ci",
          label: "CI/CD pipeline workflows",
          earned:
            structure.ciWorkflows.length >= 2
              ? 7
              : structure.ciWorkflows.length === 1
              ? 5
              : 0,
          max: 7,
          status: structure.ciWorkflows.length > 0 ? "pass" : "fail",
          reason:
            structure.ciWorkflows.length > 0
              ? `${structure.ciWorkflows.length} CI workflow(s) configured.`
              : "No CI/CD workflows (.github/workflows, GitLab CI, CircleCI) detected.",
        },
      ];

  // 6. Metadata and presentation (Weight: 15) — intentionally excludes stars/forks as code quality!
  const metadataCriteria: ScoreCriterion[] = [
    {
      id: "meta-description",
      label: "Clear repository description",
      earned:
        metadata.description && metadata.description.trim().length >= 20
          ? 5
          : metadata.description && metadata.description.trim().length >= 5
          ? 2.5
          : 0,
      max: 5,
      status:
        metadata.description && metadata.description.trim().length >= 20
          ? "pass"
          : metadata.description
          ? "warn"
          : "fail",
      reason: metadata.description
        ? `Description provided (${metadata.description.trim().length} chars).`
        : "No GitHub repository description set.",
    },
    {
      id: "meta-license",
      label: "Open-source LICENSE",
      earned: metadata.license ? 5 : 0,
      max: 5,
      status: metadata.license ? "pass" : "fail",
      reason: metadata.license
        ? `Licensed under ${metadata.license.name}.`
        : "No LICENSE detected by GitHub.",
    },
    {
      id: "meta-topics-homepage",
      label: "Topics & project homepage",
      earned:
        (metadata.topics.length >= 3 ? 3 : metadata.topics.length >= 1 ? 1.5 : 0) +
        (metadata.homepage ? 2 : 0),
      max: 5,
      status:
        metadata.topics.length >= 3 && metadata.homepage
          ? "pass"
          : metadata.topics.length > 0 || metadata.homepage
          ? "warn"
          : "fail",
      reason: `${metadata.topics.length} topic(s) configured${metadata.homepage ? " and homepage URL set" : ", no homepage URL set"}.`,
    },
  ];

  const categories: CategoryScore[] = [
    buildCategoryScore(
      "documentation",
      "Documentation",
      SCORE_WEIGHTS.documentation,
      docCriteria
    ),
    buildCategoryScore(
      "structure",
      "Repository Structure",
      SCORE_WEIGHTS.structure,
      structureCriteria
    ),
    buildCategoryScore(
      "maintenance",
      "Maintenance",
      SCORE_WEIGHTS.maintenance,
      maintenanceCriteria
    ),
    buildCategoryScore(
      "developerExperience",
      "Developer Experience",
      SCORE_WEIGHTS.developerExperience,
      dxCriteria
    ),
    buildCategoryScore(
      "testingAndCi",
      "Testing & CI",
      SCORE_WEIGHTS.testingAndCi,
      testingCriteria
    ),
    buildCategoryScore(
      "metadata",
      "Metadata & Presentation",
      SCORE_WEIGHTS.metadata,
      metadataCriteria
    ),
  ];

  // Exclude categories where ALL criteria were unavailable from denominator
  const scorableCategories = categories.filter((c) =>
    c.criteria.some((cr) => cr.status !== "unavailable")
  );
  const totalScorableWeight = scorableCategories.reduce((sum, c) => sum + c.weight, 0);
  const totalEarnedScore = scorableCategories.reduce((sum, c) => sum + c.score, 0);

  const overallScore =
    totalScorableWeight > 0
      ? Math.min(100, Math.max(0, Math.round((totalEarnedScore / totalScorableWeight) * 100)))
      : 0;

  const excludedCriteriaCount = categories.reduce(
    (sum, c) => sum + c.unavailableCount,
    0
  );

  const methodologyNote =
    excludedCriteriaCount > 0
      ? `Weighted across 6 deterministic categories (100 points total). Popularity metrics (stars/forks) are excluded. ${excludedCriteriaCount} unavailable check(s) were excluded rather than penalized.`
      : "Weighted across 6 deterministic categories (100 points total). Popularity metrics such as stars and forks are never treated as code quality.";

  return {
    overallScore,
    label: getScoreLabel(overallScore),
    categories,
    methodologyNote,
    excludedCriteriaCount,
  };
}
