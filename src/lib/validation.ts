import { MAX_INPUT_LENGTH } from "./constants";
import { AppError } from "./errors";
import type { ParsedRepoInput } from "@/types/repository";

const OWNER_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const REPO_REGEX = /^[a-zA-Z0-9._-]{1,100}$/;

const RESERVED_OWNER_SEGMENTS = new Set([
  "settings",
  "notifications",
  "explore",
  "marketplace",
  "pulls",
  "issues",
  "sponsors",
  "login",
  "signup",
  "pricing",
  "features",
  "enterprise",
  "orgs",
  "topics",
  "trending",
  "collections",
  "events",
  "about",
  "search",
]);

function stripTrailingGit(name: string): string {
  return name.endsWith(".git") ? name.slice(0, -4) : name;
}

function validateOwnerAndRepo(owner: string, rawRepo: string): ParsedRepoInput {
  const repo = stripTrailingGit(rawRepo);

  if (
    !owner ||
    !repo ||
    !OWNER_REGEX.test(owner) ||
    !REPO_REGEX.test(repo) ||
    repo === "." ||
    repo === ".." ||
    RESERVED_OWNER_SEGMENTS.has(owner.toLowerCase())
  ) {
    throw new AppError(
      "INVALID_INPUT",
      "That doesn't look like a valid GitHub repository.",
      400,
      "Enter a public GitHub URL like https://github.com/vercel/next.js or shorthand like vercel/next.js."
    );
  }

  return {
    owner,
    repo,
    fullName: `${owner}/${repo}`,
    normalizedUrl: `https://github.com/${owner}/${repo}`,
  };
}

/**
 * Validates and normalizes either:
 * 1. Full github.com URL (https://github.com/owner/repo)
 * 2. Shorthand owner/repo
 *
 * Strictly rejects non-github.com hosts, credentials in URLs, private IPs,
 * non-HTTP(S) schemes, and malformed paths to prevent SSRF and injection.
 */
export function parseGitHubRepositoryInput(rawInput: string): ParsedRepoInput {
  if (typeof rawInput !== "string") {
    throw new AppError(
      "INVALID_INPUT",
      "Please enter a GitHub repository URL or username/repository.",
      400
    );
  }

  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new AppError(
      "INVALID_INPUT",
      "Repository URL cannot be empty.",
      400,
      "Try something like vercel/next.js or https://github.com/facebook/react."
    );
  }

  if (trimmed.length > MAX_INPUT_LENGTH) {
    throw new AppError(
      "INVALID_INPUT",
      "Input is too long to be a valid GitHub repository reference.",
      400
    );
  }

  // Reject whitespace or control characters inside input
  if (/[\s\u0000-\u001F\u007F]/.test(trimmed)) {
    throw new AppError(
      "INVALID_INPUT",
      "Repository URL cannot contain spaces or control characters.",
      400
    );
  }

  // Case 1: Shorthand owner/repo (no protocol, no domain prefix)
  if (
    !trimmed.includes("://") &&
    !trimmed.toLowerCase().startsWith("github.com/") &&
    !trimmed.toLowerCase().startsWith("www.github.com/")
  ) {
    if (trimmed.includes(":") || trimmed.includes("@")) {
      throw new AppError(
        "UNSUPPORTED_HOST",
        "Only public https://github.com repository URLs or owner/repo shorthand are supported.",
        400,
        "SSH URLs and third-party Git hosts are not supported."
      );
    }

    const parts = trimmed.replace(/^\/+|\/+$/g, "").split("/");
    if (parts.length !== 2) {
      throw new AppError(
        "INVALID_INPUT",
        "Expected format: username/repository or https://github.com/username/repository.",
        400
      );
    }

    return validateOwnerAndRepo(parts[0], parts[1]);
  }

  // Case 2: Full URL (add https:// if user typed github.com/owner/repo)
  const urlString = trimmed.includes("://") ? trimmed : `https://${trimmed}`;

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(urlString);
  } catch {
    throw new AppError(
      "INVALID_INPUT",
      "Could not parse that URL. Please check the format.",
      400,
      "Example: https://github.com/vercel/next.js"
    );
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new AppError(
      "UNSUPPORTED_HOST",
      "Only HTTP/HTTPS GitHub URLs are supported.",
      400
    );
  }

  if (parsedUrl.username || parsedUrl.password || parsedUrl.port) {
    throw new AppError(
      "UNSUPPORTED_HOST",
      "URLs with embedded credentials or custom ports are not allowed.",
      400
    );
  }

  const host = parsedUrl.hostname.toLowerCase();
  if (host !== "github.com" && host !== "www.github.com") {
    throw new AppError(
      "UNSUPPORTED_HOST",
      `Unsupported host "${parsedUrl.hostname}". RoastMyRepo only analyses public github.com repositories.`,
      400,
      "Paste a github.com repository URL such as https://github.com/owner/repo."
    );
  }

  const segments = parsedUrl.pathname
    .split("/")
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length < 2) {
    throw new AppError(
      "INVALID_INPUT",
      "That looks like a GitHub profile or root page, not a repository.",
      400,
      "Include both the owner and repository name, e.g. https://github.com/owner/repo."
    );
  }

  // Allow root repo URLs (2 segments) and common repo sub-views like /tree/branch
  if (
    segments.length > 2 &&
    !["tree", "blob"].includes(segments[2].toLowerCase())
  ) {
    throw new AppError(
      "INVALID_INPUT",
      "Please paste the main repository URL rather than an issue, pull request, or sub-page.",
      400,
      `Try https://github.com/${segments[0]}/${stripTrailingGit(segments[1])}`
    );
  }

  return validateOwnerAndRepo(segments[0], segments[1]);
}
