import { GITHUB_API_BASE, GITHUB_REQUEST_TIMEOUT_MS } from "@/lib/constants";
import { AppError } from "@/lib/errors";
import type {
  FetchedRepositoryData,
  GitHubRateLimitInfo,
  ParsedRepoInput,
  RepoCommitSummary,
  RepoReleaseSummary,
  RepoTreeEntry,
  RepositoryMetadata,
} from "@/types/repository";

type StageCallback = (stage: string, message: string, progress: number) => void;

interface GitHubFetchResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  rateLimit: GitHubRateLimitInfo | null;
}

function buildHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "RoastMyRepo/1.0 (https://github.com/roastmyrepo)",
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function parseRateLimit(headers: Headers): GitHubRateLimitInfo | null {
  const limit = Number(headers.get("x-ratelimit-limit"));
  const remaining = Number(headers.get("x-ratelimit-remaining"));
  const reset = Number(headers.get("x-ratelimit-reset"));
  if (!Number.isFinite(limit) || !Number.isFinite(remaining)) {
    return null;
  }
  return {
    limit,
    remaining,
    resetAt: Number.isFinite(reset)
      ? new Date(reset * 1000).toISOString()
      : new Date().toISOString(),
    authenticated: Boolean(process.env.GITHUB_TOKEN?.trim()),
  };
}

async function githubGet<T>(path: string): Promise<GitHubFetchResult<T>> {
  // Always anchor to the hardcoded official GitHub API host to prevent SSRF.
  const url = `${GITHUB_API_BASE}${path}`;
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    GITHUB_REQUEST_TIMEOUT_MS
  );

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: buildHeaders(),
      signal: controller.signal,
      cache: "no-store",
    });

    const rateLimit = parseRateLimit(response.headers);

    if (response.status === 403 || response.status === 429) {
      const remaining = response.headers.get("x-ratelimit-remaining");
      if (remaining === "0" || response.status === 429) {
        const resetEpoch = Number(response.headers.get("x-ratelimit-reset"));
        const resetHint = Number.isFinite(resetEpoch)
          ? `Rate limit resets at ${new Date(resetEpoch * 1000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })} UTC.`
          : "Try again in a few minutes or configure GITHUB_TOKEN on the server.";
        throw new AppError(
          "RATE_LIMITED",
          "GitHub API rate limit reached.",
          429,
          resetHint
        );
      }
    }

    if (!response.ok) {
      return { ok: false, status: response.status, data: null, rateLimit };
    }

    const data = (await response.json()) as T;
    return { ok: true, status: response.status, data, rateLimit };
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new AppError(
        "TIMEOUT",
        "GitHub took too long to respond while inspecting this repository.",
        504,
        "Please try again in a moment."
      );
    }
    throw new AppError(
      "GITHUB_ERROR",
      "Could not connect to the GitHub API.",
      502,
      "Check your network connection or try again shortly."
    );
  } finally {
    clearTimeout(timeout);
  }
}

function decodeBase64Utf8(content: string): string {
  const cleaned = content.replace(/\n/g, "");
  return Buffer.from(cleaned, "base64").toString("utf8");
}

interface RawGitHubRepo {
  name: string;
  full_name: string;
  owner: { login: string; avatar_url: string };
  html_url: string;
  description: string | null;
  homepage: string | null;
  created_at: string;
  updated_at: string;
  pushed_at: string | null;
  default_branch: string;
  language: string | null;
  visibility?: string;
  private: boolean;
  archived: boolean;
  fork: boolean;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  subscribers_count?: number;
  size: number;
  license: { key: string; name: string; spdx_id: string | null } | null;
  topics?: string[];
  has_issues: boolean;
  has_wiki: boolean;
  has_discussions?: boolean;
}

interface RawReadmeResponse {
  name: string;
  content?: string;
  encoding?: string;
  size: number;
}

interface RawTreeResponse {
  tree?: Array<{ path: string; type: "blob" | "tree" | "commit"; size?: number }>;
  truncated?: boolean;
}

interface RawCommitResponse {
  sha: string;
  commit: {
    message: string;
    author?: { name?: string; date?: string } | null;
    committer?: { date?: string } | null;
  };
}

interface RawReleaseResponse {
  tag_name: string;
  name: string | null;
  published_at: string | null;
  prerelease: boolean;
}

interface RawPullResponse {
  state: string;
}

export async function fetchRepositoryData(
  parsed: ParsedRepoInput,
  onStage?: StageCallback
): Promise<FetchedRepositoryData> {
  const ownerEnc = encodeURIComponent(parsed.owner);
  const repoEnc = encodeURIComponent(parsed.repo);
  const basePath = `/repos/${ownerEnc}/${repoEnc}`;
  const limitations: string[] = [];

  onStage?.("connect", "Connecting to GitHub...", 12);
  onStage?.("metadata", "Inspecting repository metadata...", 26);

  const repoRes = await githubGet<RawGitHubRepo>(basePath);
  if (!repoRes.ok || !repoRes.data) {
    if (repoRes.status === 404) {
      throw new AppError(
        "REPO_NOT_FOUND",
        `Repository "${parsed.fullName}" was not found or is private.`,
        404,
        "Verify the spelling and make sure the repository is public. Private repositories are not accessible without explicit authentication."
      );
    }
    throw new AppError(
      "GITHUB_ERROR",
      `GitHub returned status ${repoRes.status} for "${parsed.fullName}".`,
      502
    );
  }

  const raw = repoRes.data;
  if (raw.private) {
    throw new AppError(
      "REPO_NOT_FOUND",
      `Repository "${parsed.fullName}" is private.`,
      403,
      "RoastMyRepo only analyses public GitHub repositories."
    );
  }

  let latestRateLimit = repoRes.rateLimit;

  // Fetch languages alongside README
  onStage?.("readme", "Reading README...", 42);
  const [languagesRes, readmeRes] = await Promise.all([
    githubGet<Record<string, number>>(`${basePath}/languages`),
    githubGet<RawReadmeResponse>(`${basePath}/readme`),
  ]);

  if (readmeRes.rateLimit) latestRateLimit = readmeRes.rateLimit;

  const metadata: RepositoryMetadata = {
    name: raw.name,
    fullName: raw.full_name,
    owner: raw.owner.login,
    ownerAvatarUrl: raw.owner.avatar_url,
    htmlUrl: raw.html_url,
    description: raw.description,
    homepage: raw.homepage,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
    pushedAt: raw.pushed_at,
    defaultBranch: raw.default_branch,
    language: raw.language,
    languages: languagesRes.ok && languagesRes.data ? languagesRes.data : {},
    visibility: raw.visibility ?? "public",
    isPrivate: raw.private,
    isArchived: raw.archived,
    isFork: raw.fork,
    stars: raw.stargazers_count,
    forks: raw.forks_count,
    openIssues: raw.open_issues_count,
    watchers:
      typeof raw.subscribers_count === "number" ? raw.subscribers_count : null,
    sizeKb: raw.size,
    license: raw.license
      ? {
          key: raw.license.key,
          name: raw.license.name,
          spdxId: raw.license.spdx_id,
        }
      : null,
    topics: Array.isArray(raw.topics) ? raw.topics : [],
    hasIssues: raw.has_issues,
    hasWiki: raw.has_wiki,
    hasDiscussions: Boolean(raw.has_discussions),
  };

  let readmeContent: string | null = null;
  let readmeName: string | null = null;
  let readmeSize = 0;
  let readmeExists = false;

  if (readmeRes.ok && readmeRes.data) {
    readmeExists = true;
    readmeName = readmeRes.data.name;
    readmeSize = readmeRes.data.size;
    if (readmeRes.data.content && readmeRes.data.encoding === "base64") {
      readmeContent = decodeBase64Utf8(readmeRes.data.content);
    }
  } else if (readmeRes.status !== 404) {
    limitations.push("README could not be retrieved due to a GitHub API error.");
  }

  // Inspect repository tree
  onStage?.("structure", "Analysing project structure...", 58);
  const branchEnc = encodeURIComponent(metadata.defaultBranch);
  const treeRes = await githubGet<RawTreeResponse>(
    `${basePath}/git/trees/${branchEnc}?recursive=1`
  );
  if (treeRes.rateLimit) latestRateLimit = treeRes.rateLimit;

  let treeEntries: RepoTreeEntry[] = [];
  let treeTruncated = false;
  let treeAvailable = false;

  if (treeRes.ok && treeRes.data && Array.isArray(treeRes.data.tree)) {
    treeAvailable = true;
    treeEntries = treeRes.data.tree;
    treeTruncated = Boolean(treeRes.data.truncated);
    if (treeTruncated) {
      limitations.push(
        "Repository file tree exceeded GitHub's recursive tree response limit and was partially truncated."
      );
    }
  } else if (treeRes.status === 409) {
    limitations.push("Repository appears to be empty (no Git commits yet).");
  } else {
    limitations.push(
      "Repository directory tree could not be retrieved from the GitHub API."
    );
  }

  // Maintenance & DX data in parallel
  onStage?.("maintenance", "Checking maintenance activity...", 74);
  const hasRootPackageJson = treeEntries.some(
    (e) => e.type === "blob" && e.path === "package.json"
  );

  const [commitsRes, releasesRes, openPrsRes, closedPrsRes, pkgRes] =
    await Promise.all([
      githubGet<RawCommitResponse[]>(`${basePath}/commits?per_page=30`),
      githubGet<RawReleaseResponse[]>(`${basePath}/releases?per_page=10`),
      githubGet<RawPullResponse[]>(`${basePath}/pulls?state=open&per_page=20`),
      githubGet<RawPullResponse[]>(
        `${basePath}/pulls?state=closed&per_page=20`
      ),
      hasRootPackageJson
        ? githubGet<{ content?: string; encoding?: string }>(
            `${basePath}/contents/package.json`
          )
        : Promise.resolve({
            ok: false,
            status: 404,
            data: null,
            rateLimit: null,
          }),
    ]);

  if (commitsRes.rateLimit) latestRateLimit = commitsRes.rateLimit;

  const commitsAvailable = commitsRes.ok && Array.isArray(commitsRes.data);
  const commits: RepoCommitSummary[] = commitsAvailable
    ? commitsRes.data!.map((c) => ({
        sha: c.sha,
        message: c.commit.message,
        date:
          c.commit.author?.date ??
          c.commit.committer?.date ??
          metadata.updatedAt,
        authorName: c.commit.author?.name ?? null,
      }))
    : [];

  if (!commitsAvailable && commitsRes.status !== 409) {
    limitations.push("Recent commit history was unavailable from GitHub.");
  }

  const releasesAvailable = releasesRes.ok && Array.isArray(releasesRes.data);
  const releases: RepoReleaseSummary[] = releasesAvailable
    ? releasesRes.data!.map((r) => ({
        tagName: r.tag_name,
        name: r.name,
        publishedAt: r.published_at,
        prerelease: r.prerelease,
      }))
    : [];

  const pullRequestsAvailable =
    openPrsRes.ok &&
    closedPrsRes.ok &&
    Array.isArray(openPrsRes.data) &&
    Array.isArray(closedPrsRes.data);

  let packageJson: Record<string, unknown> | null = null;
  if (pkgRes.ok && pkgRes.data?.content && pkgRes.data.encoding === "base64") {
    try {
      packageJson = JSON.parse(decodeBase64Utf8(pkgRes.data.content)) as Record<
        string,
        unknown
      >;
    } catch {
      limitations.push("Root package.json exists but could not be parsed as valid JSON.");
    }
  }

  onStage?.("dx", "Evaluating developer experience...", 88);

  return {
    metadata,
    readme: {
      exists: readmeExists,
      fileName: readmeName,
      content: readmeContent,
      sizeBytes: readmeSize,
    },
    tree: {
      entries: treeEntries,
      truncated: treeTruncated,
      available: treeAvailable,
    },
    commits: {
      items: commits,
      available: commitsAvailable,
    },
    releases: {
      items: releases,
      available: releasesAvailable,
    },
    pullRequests: {
      openCount: pullRequestsAvailable ? openPrsRes.data!.length : null,
      closedRecentCount: pullRequestsAvailable
        ? closedPrsRes.data!.length
        : null,
      available: pullRequestsAvailable,
    },
    packageJson,
    rateLimit: latestRateLimit,
    limitations,
  };
}
