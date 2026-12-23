import { NextRequest, NextResponse } from "next/server";
import { ipRateLimiter, reportCache } from "@/lib/cache";
import { AppError, toErrorPayload } from "@/lib/errors";
import { fetchRepositoryData } from "@/modules/repository/github-client";
import { buildReportCardPayload } from "@/modules/repository/report-generator";
import { analyseRepository } from "@/modules/repository/repository-analyser";
import { parseRepositoryInput } from "@/modules/repository/repository-parser";
import { calculateScorecard } from "@/modules/repository/repository-scorer";
import { generateRoasts } from "@/modules/repository/roast-engine";
import type {
  RepositoryAnalysisResult,
  RepositoryScorecard,
} from "@/types/analysis";
import type {
  AnalysisProgressEvent,
  AnalysisStageId,
  CompleteRoastReport,
} from "@/types/report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 2048;

interface CachedAnalysis {
  analysis: RepositoryAnalysisResult;
  scorecard: RepositoryScorecard;
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
}

async function runAnalysisPipeline(
  repoUrl: string,
  variantSeed: number,
  onStage?: (stage: AnalysisStageId, message: string, progress: number) => void
): Promise<CompleteRoastReport> {
  const parsed = parseRepositoryInput(repoUrl);
  const cacheKey = `repo:${parsed.fullName.toLowerCase()}`;
  const cachedEntry = reportCache.get(cacheKey) as CachedAnalysis | null;

  if (cachedEntry) {
    onStage?.("connect", "Loaded verified analysis from cache...", 40);
    onStage?.("roast", "Preparing your roast...", 92);
    const roast = await generateRoasts(
      cachedEntry.analysis,
      cachedEntry.scorecard,
      variantSeed,
      variantSeed === 0
    );
    const reportCard = buildReportCardPayload(
      cachedEntry.analysis,
      cachedEntry.scorecard,
      roast
    );
    return {
      analysis: cachedEntry.analysis,
      scorecard: cachedEntry.scorecard,
      roast,
      reportCard,
      cached: true,
    };
  }

  const fetched = await fetchRepositoryData(parsed, (stage, message, progress) => {
    onStage?.(stage as AnalysisStageId, message, progress);
  });

  const analysis = analyseRepository(fetched);
  const scorecard = calculateScorecard(analysis);
  reportCache.set(cacheKey, { analysis, scorecard } satisfies CachedAnalysis);

  onStage?.("roast", "Preparing your roast...", 96);
  const roast = await generateRoasts(
    analysis,
    scorecard,
    variantSeed,
    variantSeed === 0
  );
  const reportCard = buildReportCardPayload(analysis, scorecard, roast);

  return {
    analysis,
    scorecard,
    roast,
    reportCard,
    cached: false,
  };
}

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get("content-length") ?? "0");
    if (contentLength > MAX_BODY_BYTES) {
      throw new AppError("INVALID_INPUT", "Request payload too large.", 413);
    }

    const clientIp = getClientIp(req);
    const rate = ipRateLimiter.check(clientIp);
    if (!rate.allowed) {
      throw new AppError(
        "TOO_MANY_REQUESTS",
        "Too many analysis requests from your network.",
        429,
        `Please wait ${rate.retryAfterSeconds} second(s) before trying again.`
      );
    }

    let body: { repoUrl?: unknown; variantSeed?: unknown; stream?: unknown };
    try {
      const rawText = await req.text();
      if (rawText.length > MAX_BODY_BYTES) {
        throw new AppError("INVALID_INPUT", "Request payload too large.", 413);
      }
      body = JSON.parse(rawText);
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError("INVALID_INPUT", "Invalid JSON request body.", 400);
    }

    const repoUrl = typeof body.repoUrl === "string" ? body.repoUrl : "";
    const variantSeed =
      typeof body.variantSeed === "number" && Number.isFinite(body.variantSeed)
        ? Math.max(0, Math.floor(body.variantSeed))
        : 0;
    const shouldStream = body.stream === true;

    // Validate before starting stream so invalid URLs fail immediately with 400
    parseRepositoryInput(repoUrl);

    if (!shouldStream) {
      const report = await runAnalysisPipeline(repoUrl, variantSeed);
      return NextResponse.json(report, { status: 200 });
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (event: AnalysisProgressEvent) => {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        };

        try {
          const report = await runAnalysisPipeline(
            repoUrl,
            variantSeed,
            (stage, message, progress) => {
              send({ type: "stage", stage, message, progress });
            }
          );
          send({ type: "complete", progress: 100, report });
        } catch (err) {
          const payload = toErrorPayload(err);
          send({
            type: "error",
            error: {
              code: payload.code,
              message: payload.message,
              hint: payload.hint,
            },
          });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-store, no-transform",
      },
    });
  } catch (err) {
    const payload = toErrorPayload(err);
    return NextResponse.json(
      { error: { code: payload.code, message: payload.message, hint: payload.hint } },
      { status: payload.statusCode }
    );
  }
}
