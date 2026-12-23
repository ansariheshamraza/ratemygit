export const APP_NAME = "RoastMyRepo";
export const APP_TAGLINE = "Your code deserves honesty, not compliments.";
export const DEFAULT_APP_URL =
  process.env.NEXT_PUBLIC_APP_URL || "https://roastmyrepo.vercel.app";

export const GITHUB_API_BASE = "https://api.github.com";
export const GITHUB_REQUEST_TIMEOUT_MS = 10_000;
export const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
export const RATE_LIMIT_MAX_REQUESTS = 15; // per IP per minute
export const MAX_INPUT_LENGTH = 200;

export const SCORE_WEIGHTS = {
  documentation: 20,
  structure: 15,
  maintenance: 20,
  developerExperience: 15,
  testingAndCi: 15,
  metadata: 15,
} as const;

export const ANALYSIS_STAGES = [
  { id: "connect", label: "Connecting to GitHub...", progress: 12 },
  { id: "metadata", label: "Inspecting repository metadata...", progress: 26 },
  { id: "readme", label: "Reading README...", progress: 42 },
  { id: "structure", label: "Analysing project structure...", progress: 58 },
  { id: "maintenance", label: "Checking maintenance activity...", progress: 74 },
  { id: "dx", label: "Evaluating developer experience...", progress: 88 },
  { id: "roast", label: "Preparing your roast...", progress: 96 },
] as const;

export const REPORT_CARD_DIMENSIONS = {
  story: { width: 1080, height: 1920, label: "Instagram Story", ratio: "9:16" },
  square: { width: 1080, height: 1080, label: "Instagram Square", ratio: "1:1" },
  landscape: { width: 1200, height: 630, label: "Landscape Share", ratio: "1.91:1" },
} as const;
