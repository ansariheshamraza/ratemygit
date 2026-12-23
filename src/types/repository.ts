export interface ParsedRepoInput {
  owner: string;
  repo: string;
  fullName: string;
  normalizedUrl: string;
}

export interface RepositoryLicense {
  key: string;
  name: string;
  spdxId: string | null;
}

export interface RepositoryMetadata {
  name: string;
  fullName: string;
  owner: string;
  ownerAvatarUrl: string;
  htmlUrl: string;
  description: string | null;
  homepage: string | null;
  createdAt: string;
  updatedAt: string;
  pushedAt: string | null;
  defaultBranch: string;
  language: string | null;
  languages: Record<string, number>;
  visibility: string;
  isPrivate: boolean;
  isArchived: boolean;
  isFork: boolean;
  stars: number;
  forks: number;
  openIssues: number;
  watchers: number | null;
  sizeKb: number;
  license: RepositoryLicense | null;
  topics: string[];
  hasIssues: boolean;
  hasWiki: boolean;
  hasDiscussions: boolean;
}

export interface RepoTreeEntry {
  path: string;
  type: "blob" | "tree" | "commit";
  size?: number;
}

export interface RepoCommitSummary {
  sha: string;
  message: string;
  date: string;
  authorName: string | null;
}

export interface RepoReleaseSummary {
  tagName: string;
  name: string | null;
  publishedAt: string | null;
  prerelease: boolean;
}

export interface GitHubRateLimitInfo {
  limit: number;
  remaining: number;
  resetAt: string;
  authenticated: boolean;
}

export interface FetchedRepositoryData {
  metadata: RepositoryMetadata;
  readme: {
    exists: boolean;
    fileName: string | null;
    content: string | null;
    sizeBytes: number;
  };
  tree: {
    entries: RepoTreeEntry[];
    truncated: boolean;
    available: boolean;
  };
  commits: {
    items: RepoCommitSummary[];
    available: boolean;
  };
  releases: {
    items: RepoReleaseSummary[];
    available: boolean;
  };
  pullRequests: {
    openCount: number | null;
    closedRecentCount: number | null;
    available: boolean;
  };
  packageJson: Record<string, unknown> | null;
  rateLimit: GitHubRateLimitInfo | null;
  limitations: string[];
}
