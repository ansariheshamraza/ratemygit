import type { RepositoryMetadata, GitHubRateLimitInfo } from "./repository";

export type FindingSeverity = "positive" | "info" | "warning" | "critical";

export type AnalysisCategoryKey =
  | "documentation"
  | "structure"
  | "maintenance"
  | "developerExperience"
  | "testingAndCi"
  | "metadata";

export interface TechnicalFinding {
  id: string;
  category: AnalysisCategoryKey;
  severity: FindingSeverity;
  title: string;
  evidence: string;
  recommendation?: string;
}

export interface ReadmeAnalysis {
  exists: boolean;
  fileName: string | null;
  wordCount: number;
  headingCount: number;
  hasClearIntro: boolean;
  hasInstallation: boolean;
  hasUsageExamples: boolean;
  hasCodeBlocks: boolean;
  hasFeatures: boolean;
  hasVisuals: boolean;
  hasContributingSection: boolean;
  hasLicenseMention: boolean;
  hasBadges: boolean;
  brokenRelativeLinks: string[];
  malformedLinksCount: number;
}

export interface StructureAnalysis {
  available: boolean;
  truncated: boolean;
  totalFiles: number;
  totalDirectories: number;
  topLevelDirs: string[];
  hasOrganizedSourceDir: boolean;
  hasGitignore: boolean;
  hasEditorConfig: boolean;
  hasLinterConfig: boolean;
  hasFormatterConfig: boolean;
  hasTypeConfig: boolean;
  hasTestDirectory: boolean;
  testFileCount: number;
  dependencyManifests: string[];
  lockfiles: string[];
  buildConfigs: string[];
  ciWorkflows: string[];
  containerConfigs: string[];
  unnecessaryCommittedPaths: string[];
  largeFiles: Array<{ path: string; sizeKb: number }>;
  rootFileCount: number;
}

export interface MaintenanceAnalysis {
  commitsAvailable: boolean;
  releasesAvailable: boolean;
  pullRequestsAvailable: boolean;
  lastCommitDate: string | null;
  daysSinceLastCommit: number | null;
  commitsLast30Days: number | null;
  commitsLast90Days: number | null;
  recentCommitCount: number;
  releaseCount: number;
  latestReleaseTag: string | null;
  latestReleaseDate: string | null;
  openIssuesCount: number;
  openPrCount: number | null;
  closedRecentPrCount: number | null;
  isArchived: boolean;
  hasAutomatedTests: boolean;
  hasCiWorkflows: boolean;
}

export interface DeveloperExperienceAnalysis {
  hasContributingFile: boolean;
  hasCodeOfConduct: boolean;
  hasIssueTemplates: boolean;
  hasPrTemplate: boolean;
  hasEnvExample: boolean;
  hasChangelog: boolean;
  hasScripts: boolean;
  packageScripts: string[];
  onboardingScoreSignals: string[];
  frictionPoints: string[];
}

export interface SecurityHygieneAnalysis {
  hasSecurityPolicy: boolean;
  hasDependabotOrRenovate: boolean;
  hasDependencyManifest: boolean;
  hasLockfile: boolean;
  committedEnvFiles: string[];
  committedPrivateKeyFiles: string[];
  potentialSecretMatches: Array<{
    source: string;
    patternName: string;
    redactedPreview: string;
  }>;
  advisoryDataAvailable: boolean;
  disclosures: string[];
}

export interface RepositoryAnalysisResult {
  metadata: RepositoryMetadata;
  readme: ReadmeAnalysis;
  structure: StructureAnalysis;
  maintenance: MaintenanceAnalysis;
  developerExperience: DeveloperExperienceAnalysis;
  security: SecurityHygieneAnalysis;
  findings: TechnicalFinding[];
  positives: TechnicalFinding[];
  improvements: Array<{
    priority: "high" | "medium" | "low";
    category: AnalysisCategoryKey;
    title: string;
    detail: string;
  }>;
  limitations: string[];
  rateLimit: GitHubRateLimitInfo | null;
  analyzedAt: string;
}

export interface ScoreCriterion {
  id: string;
  label: string;
  earned: number;
  max: number;
  status: "pass" | "warn" | "fail" | "unavailable";
  reason: string;
}

export interface CategoryScore {
  key: AnalysisCategoryKey;
  label: string;
  weight: number;
  score: number;
  percentage: number;
  criteria: ScoreCriterion[];
  unavailableCount: number;
}

export type ScoreLabel =
  | "Absolutely Cooking 🔥"
  | "Solid Developer Energy"
  | "Needs Some Attention"
  | "Bro, We Need to Talk"
  | "Repository Emergency Meeting";

export interface RepositoryScorecard {
  overallScore: number;
  label: ScoreLabel;
  categories: CategoryScore[];
  methodologyNote: string;
  excludedCriteriaCount: number;
}
