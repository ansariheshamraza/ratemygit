import type {
  RepositoryAnalysisResult,
  RepositoryScorecard,
  ScoreLabel,
} from "./analysis";

export type RoastCategoryName =
  | "README Roast"
  | "Documentation Roast"
  | "Maintenance Roast"
  | "Code Structure Roast"
  | "Developer Experience Roast"
  | "Overall Repository Roast";

export interface RoastItem {
  id: string;
  category: RoastCategoryName;
  finding: string;
  roast: string;
  explanation: string;
  improvement: string;
}

export interface RoastBundle {
  headline: string;
  items: RoastItem[];
  variantSeed: number;
  totalVariants: number;
  source: "deterministic" | "ai-enhanced";
}

export type ReportCardFormat = "story" | "square" | "landscape";

export interface ReportCardPayload {
  repository: string;
  owner: string;
  repoName: string;
  overallScore: number;
  statusLabel: ScoreLabel;
  topRoast: string;
  topImprovement: string;
  language: string | null;
  categoryScores: Array<{
    label: string;
    score: number;
    weight: number;
  }>;
  shareUrl: string;
  brandUrl: string;
  socialCaption: string;
}

export interface CompleteRoastReport {
  analysis: RepositoryAnalysisResult;
  scorecard: RepositoryScorecard;
  roast: RoastBundle;
  reportCard: ReportCardPayload;
  cached: boolean;
}

export type AnalysisStageId =
  | "connect"
  | "metadata"
  | "readme"
  | "structure"
  | "maintenance"
  | "dx"
  | "roast";

export interface AnalysisProgressEvent {
  type: "stage" | "complete" | "error";
  stage?: AnalysisStageId;
  message?: string;
  progress?: number;
  report?: CompleteRoastReport;
  error?: {
    code: string;
    message: string;
    hint?: string;
  };
}
