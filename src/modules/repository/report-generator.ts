import { DEFAULT_APP_URL } from "@/lib/constants";
import type {
  RepositoryAnalysisResult,
  RepositoryScorecard,
} from "@/types/analysis";
import type { ReportCardPayload, RoastBundle } from "@/types/report";

export function buildReportCardPayload(
  analysis: RepositoryAnalysisResult,
  scorecard: RepositoryScorecard,
  roast: RoastBundle
): ReportCardPayload {
  const baseUrl = DEFAULT_APP_URL.replace(/\/$/, "");
  const shareUrl = `${baseUrl}/roast?repo=${encodeURIComponent(analysis.metadata.fullName)}`;
  const topRoast = roast.items[0]?.roast || roast.headline;
  const topImprovement =
    analysis.improvements[0]?.title ||
    "Keep documentation, tests, and releases up to date.";

  const socialCaption = [
    `I just roasted ${analysis.metadata.fullName} on RoastMyRepo 🔥`,
    `Score: ${scorecard.overallScore}/100 — ${scorecard.label}`,
    `"${topRoast}"`,
    `Next fix: ${topImprovement}`,
    `Roast yours: ${shareUrl}`,
  ].join("\n\n");

  return {
    repository: analysis.metadata.fullName,
    owner: analysis.metadata.owner,
    repoName: analysis.metadata.name,
    overallScore: scorecard.overallScore,
    statusLabel: scorecard.label,
    topRoast,
    topImprovement,
    language: analysis.metadata.language,
    categoryScores: scorecard.categories.map((c) => ({
      label: c.label,
      score: c.score,
      weight: c.weight,
    })),
    shareUrl,
    brandUrl: baseUrl.replace(/^https?:\/\//, ""),
    socialCaption,
  };
}
