"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import { AnalysisProgress } from "@/components/analysis/AnalysisProgress";
import { FindingsAndImprovements } from "@/components/dashboard/FindingsAndImprovements";
import { RepoOverviewCard } from "@/components/dashboard/RepoOverviewCard";
import { ScoreBreakdownSection } from "@/components/dashboard/ScoreBreakdownSection";
import { RepoInputForm } from "@/components/landing/RepoInputForm";
import { ShareableReportCard } from "@/components/report-card/ShareableReportCard";
import { RoastSection } from "@/components/roast/RoastSection";
import type {
  AnalysisProgressEvent,
  AnalysisStageId,
  CompleteRoastReport,
} from "@/types/report";

function RoastPageContent() {
  const searchParams = useSearchParams();
  const repoParam = searchParams.get("repo") ?? "";

  const [report, setReport] = useState<CompleteRoastReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [reRoasting, setReRoasting] = useState(false);
  const [stage, setStage] = useState<AnalysisStageId>("connect");
  const [progress, setProgress] = useState(10);
  const [statusMessage, setStatusMessage] = useState("Connecting to GitHub...");
  const [error, setError] = useState<{
    code?: string;
    message: string;
    hint?: string;
  } | null>(null);

  const runAnalysis = useCallback(
    async (repoUrl: string, variantSeed = 0, isReRoast = false) => {
      if (!repoUrl.trim()) return;

      if (isReRoast) {
        setReRoasting(true);
      } else {
        setLoading(true);
        setReport(null);
        setError(null);
        setStage("connect");
        setProgress(12);
        setStatusMessage("Connecting to GitHub...");
      }

      try {
        const res = await fetch("/api/analyse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            repoUrl,
            variantSeed,
            stream: !isReRoast,
          }),
        });

        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as {
            error?: { code?: string; message?: string; hint?: string };
          } | null;
          setError({
            code: data?.error?.code,
            message:
              data?.error?.message ||
              "Could not analyse this repository. Please check the URL.",
            hint: data?.error?.hint,
          });
          return;
        }

        if (isReRoast || !res.body) {
          const data = (await res.json()) as CompleteRoastReport;
          setReport(data);
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            const evt = JSON.parse(trimmed) as AnalysisProgressEvent;
            if (evt.type === "stage") {
              if (evt.stage) setStage(evt.stage);
              if (typeof evt.progress === "number") setProgress(evt.progress);
              if (evt.message) setStatusMessage(evt.message);
            } else if (evt.type === "complete" && evt.report) {
              setProgress(100);
              setReport(evt.report);
            } else if (evt.type === "error" && evt.error) {
              setError(evt.error);
            }
          }
        }
      } catch {
        setError({
          message: "Network error while contacting the RoastMyRepo server.",
          hint: "Check your connection and try again.",
        });
      } finally {
        setLoading(false);
        setReRoasting(false);
      }
    },
    []
  );

  useEffect(() => {
    if (repoParam) {
      void runAnalysis(repoParam, 0, false);
    }
  }, [repoParam, runAnalysis]);

  function handleRoastAgain() {
    if (!report) return;
    const nextSeed = (report.roast.variantSeed + 1) % report.roast.totalVariants;
    void runAnalysis(report.analysis.metadata.fullName, nextSeed, true);
  }

  if (!repoParam) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Enter a public GitHub repository to roast
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Paste a full github.com URL or shorthand like{" "}
          <code className="font-mono text-zinc-200">vercel/next.js</code>.
        </p>
        <div className="mt-8">
          <RepoInputForm />
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <AnalysisProgress
        repoLabel={repoParam}
        currentStage={stage}
        progress={progress}
        statusMessage={statusMessage}
      />
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-crimson-500/30 bg-surface-card p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-crimson-500" />
            <div>
              <h1 className="text-lg font-semibold text-white">
                {error.message}
              </h1>
              {error.hint && (
                <p className="mt-2 text-sm text-zinc-400">{error.hint}</p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void runAnalysis(repoParam, 0, false)}
              className="inline-flex items-center gap-2 rounded-xl bg-ember-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-ember-600"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Try another repository</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Roast another repository</span>
        </Link>

        <div className="flex items-center gap-2 text-xs text-zinc-500">
          {report.cached && (
            <span className="rounded bg-zinc-900 border border-zinc-800 px-2 py-0.5 text-[11px] text-zinc-400">
              Cached snapshot
            </span>
          )}
          <span>
            Analysed {new Date(report.analysis.analyzedAt).toLocaleTimeString()}
          </span>
        </div>
      </div>

      <RepoOverviewCard
        analysis={report.analysis}
        scorecard={report.scorecard}
      />

      <RoastSection
        roast={report.roast}
        onRoastAgain={handleRoastAgain}
        reRoasting={reRoasting}
      />

      <ScoreBreakdownSection scorecard={report.scorecard} />

      <FindingsAndImprovements analysis={report.analysis} />

      <ShareableReportCard card={report.reportCard} />
    </div>
  );
}

export default function RoastPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl py-20 text-center text-sm text-zinc-400">
          Loading RoastMyRepo...
        </div>
      }
    >
      <RoastPageContent />
    </Suspense>
  );
}
