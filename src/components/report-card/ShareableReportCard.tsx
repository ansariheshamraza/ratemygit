"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  Check,
  Copy,
  Download,
  Share2,
  QrCode,
  MessageSquareText,
} from "lucide-react";
import { REPORT_CARD_DIMENSIONS } from "@/lib/constants";
import type { ReportCardFormat, ReportCardPayload } from "@/types/report";

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;!?]*$/, "")}...`;
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function scoreHex(score: number): string {
  if (score >= 90) return "#34d399";
  if (score >= 75) return "#a3e635";
  if (score >= 60) return "#fbbf24";
  if (score >= 40) return "#fb923c";
  return "#ef4444";
}

async function renderCardToCanvas(
  canvas: HTMLCanvasElement,
  card: ReportCardPayload,
  format: ReportCardFormat,
  includeQr: boolean
) {
  const { width, height } = REPORT_CARD_DIMENSIONS[format];
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Base dark background
  ctx.fillStyle = "#09090b";
  ctx.fillRect(0, 0, width, height);

  // Controlled subtle radial accent
  const glow = ctx.createRadialGradient(
    width * 0.5,
    height * 0.12,
    20,
    width * 0.5,
    height * 0.12,
    Math.max(width, height) * 0.65
  );
  glow.addColorStop(0, "rgba(249, 115, 22, 0.18)");
  glow.addColorStop(0.5, "rgba(139, 92, 246, 0.08)");
  glow.addColorStop(1, "rgba(9, 9, 11, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const pad = format === "landscape" ? 56 : 72;
  const innerW = width - pad * 2;
  const accent = scoreHex(card.overallScore);

  // Outer card frame
  drawRoundedRect(ctx, pad - 18, pad - 18, innerW + 36, height - (pad - 18) * 2, 32);
  ctx.fillStyle = "rgba(17, 17, 20, 0.92)";
  ctx.fill();
  ctx.strokeStyle = "#27272a";
  ctx.lineWidth = 2;
  ctx.stroke();

  if (format === "landscape") {
    // Landscape 1200x630 two-column layout
    ctx.fillStyle = "#fb923c";
    ctx.font = "700 24px Inter, system-ui, sans-serif";
    ctx.fillText("ROASTMYREPO 🔥", pad + 16, pad + 34);

    ctx.fillStyle = "#71717a";
    ctx.font = "500 20px Inter, system-ui, sans-serif";
    ctx.fillText(card.brandUrl, width - pad - 16 - ctx.measureText(card.brandUrl).width, pad + 34);

    // Left column: Repo + Roast + Improvement
    const leftW = innerW * 0.62;
    ctx.fillStyle = "#a1a1aa";
    ctx.font = "600 18px Inter, system-ui, sans-serif";
    ctx.fillText("REPOSITORY", pad + 16, pad + 92);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 34px monospace";
    const repoLines = wrapText(ctx, card.repository, leftW, 1);
    ctx.fillText(repoLines[0] || card.repository, pad + 16, pad + 134);

    // Roast box
    drawRoundedRect(ctx, pad + 16, pad + 164, leftW, 185, 20);
    ctx.fillStyle = "#18181c";
    ctx.fill();
    ctx.strokeStyle = "rgba(249, 115, 22, 0.35)";
    ctx.stroke();

    ctx.fillStyle = "#fb923c";
    ctx.font = "700 16px Inter, system-ui, sans-serif";
    ctx.fillText("TOP ROAST", pad + 40, pad + 200);

    ctx.fillStyle = "#f4f4f5";
    ctx.font = "500 24px Inter, system-ui, sans-serif";
    const roastLines = wrapText(ctx, `"${card.topRoast}"`, leftW - 48, 4);
    roastLines.forEach((line, idx) => {
      ctx.fillText(line, pad + 40, pad + 238 + idx * 32);
    });

    // Improvement
    ctx.fillStyle = "#a78bfa";
    ctx.font = "700 16px Inter, system-ui, sans-serif";
    ctx.fillText("TOP IMPROVEMENT", pad + 16, pad + 394);
    ctx.fillStyle = "#d4d4d8";
    ctx.font = "500 22px Inter, system-ui, sans-serif";
    const impLines = wrapText(ctx, card.topImprovement, leftW, 2);
    impLines.forEach((line, idx) => {
      ctx.fillText(line, pad + 16, pad + 428 + idx * 30);
    });

    // Right column: Score + Status + optional QR
    const rightX = pad + leftW + 44;
    const rightW = innerW - leftW - 60;
    drawRoundedRect(ctx, rightX, pad + 78, rightW, 270, 24);
    ctx.fillStyle = "#141418";
    ctx.fill();
    ctx.strokeStyle = "#27272a";
    ctx.stroke();

    ctx.fillStyle = "#a1a1aa";
    ctx.font = "600 16px Inter, system-ui, sans-serif";
    ctx.fillText("REPOSITORY HEALTH", rightX + 28, pad + 118);

    ctx.fillStyle = accent;
    ctx.font = "800 84px Inter, system-ui, sans-serif";
    ctx.fillText(`${card.overallScore}`, rightX + 28, pad + 214);
    const numW = ctx.measureText(`${card.overallScore}`).width;
    ctx.fillStyle = "#71717a";
    ctx.font = "600 30px Inter, system-ui, sans-serif";
    ctx.fillText("/100", rightX + 34 + numW, pad + 214);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 24px Inter, system-ui, sans-serif";
    const statusLines = wrapText(ctx, card.statusLabel, rightW - 56, 2);
    statusLines.forEach((line, idx) => {
      ctx.fillText(line, rightX + 28, pad + 266 + idx * 30);
    });

    if (includeQr) {
      const qrDataUrl = await QRCode.toDataURL(card.shareUrl, {
        width: 112,
        margin: 1,
        color: { dark: "#ffffff", light: "#141418" },
      });
      const img = new Image();
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.src = qrDataUrl;
      });
      ctx.drawImage(img, width - pad - 130, height - pad - 124, 108, 108);
    }
    return;
  }

  // Story (1080x1920) & Square (1080x1080) vertical layouts
  const isStory = format === "story";
  let y = pad + (isStory ? 54 : 36);

  // Header brand
  ctx.fillStyle = "#fb923c";
  ctx.font = isStory
    ? "800 38px Inter, system-ui, sans-serif"
    : "800 32px Inter, system-ui, sans-serif";
  ctx.fillText("ROASTMYREPO 🔥", pad + 20, y);

  ctx.fillStyle = "#71717a";
  ctx.font = "500 22px Inter, system-ui, sans-serif";
  const tagText = card.language || "GitHub Audit";
  ctx.fillText(tagText, width - pad - 20 - ctx.measureText(tagText).width, y);

  y += isStory ? 96 : 64;

  // Repository name
  ctx.fillStyle = "#a1a1aa";
  ctx.font = "600 22px Inter, system-ui, sans-serif";
  ctx.fillText("REPOSITORY", pad + 20, y);
  y += isStory ? 54 : 44;

  ctx.fillStyle = "#ffffff";
  ctx.font = isStory ? "700 46px monospace" : "700 38px monospace";
  const repoLines = wrapText(ctx, card.repository, innerW - 40, 2);
  repoLines.forEach((line) => {
    ctx.fillText(line, pad + 20, y);
    y += isStory ? 56 : 46;
  });

  y += isStory ? 34 : 16;

  // Score hero panel
  const scoreBoxH = isStory ? 290 : 210;
  drawRoundedRect(ctx, pad + 20, y, innerW - 40, scoreBoxH, 28);
  ctx.fillStyle = "#141418";
  ctx.fill();
  ctx.strokeStyle = "#27272a";
  ctx.stroke();

  ctx.fillStyle = "#a1a1aa";
  ctx.font = "600 22px Inter, system-ui, sans-serif";
  ctx.fillText("REPOSITORY HEALTH", pad + 56, y + 54);

  ctx.fillStyle = accent;
  ctx.font = isStory
    ? "800 124px Inter, system-ui, sans-serif"
    : "800 96px Inter, system-ui, sans-serif";
  const scoreStr = `${card.overallScore}`;
  ctx.fillText(scoreStr, pad + 56, y + (isStory ? 182 : 148));
  const sw = ctx.measureText(scoreStr).width;
  ctx.fillStyle = "#71717a";
  ctx.font = "600 42px Inter, system-ui, sans-serif";
  ctx.fillText("/100", pad + 68 + sw, y + (isStory ? 182 : 148));

  ctx.fillStyle = "#ffffff";
  ctx.font = isStory
    ? "700 36px Inter, system-ui, sans-serif"
    : "700 30px Inter, system-ui, sans-serif";
  ctx.fillText(card.statusLabel, pad + 56, y + (isStory ? 246 : 192));

  y += scoreBoxH + (isStory ? 44 : 28);

  // Top Roast box
  const roastBoxH = isStory ? 360 : 230;
  drawRoundedRect(ctx, pad + 20, y, innerW - 40, roastBoxH, 28);
  ctx.fillStyle = "#18181c";
  ctx.fill();
  ctx.strokeStyle = "rgba(249, 115, 22, 0.35)";
  ctx.stroke();

  ctx.fillStyle = "#fb923c";
  ctx.font = "700 22px Inter, system-ui, sans-serif";
  ctx.fillText("TOP ROAST", pad + 56, y + 54);

  ctx.fillStyle = "#f4f4f5";
  ctx.font = isStory
    ? "500 38px Inter, system-ui, sans-serif"
    : "500 30px Inter, system-ui, sans-serif";
  const roastLines = wrapText(
    ctx,
    `"${card.topRoast}"`,
    innerW - 112,
    isStory ? 5 : 3
  );
  roastLines.forEach((line, idx) => {
    ctx.fillText(line, pad + 56, y + 114 + idx * (isStory ? 50 : 40));
  });

  y += roastBoxH + (isStory ? 44 : 28);

  // Story-only category mini bars
  if (isStory) {
    ctx.fillStyle = "#a1a1aa";
    ctx.font = "600 22px Inter, system-ui, sans-serif";
    ctx.fillText("CATEGORY BREAKDOWN", pad + 20, y);
    y += 32;

    const colW = (innerW - 76) / 2;
    card.categoryScores.forEach((cat, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = pad + 20 + col * (colW + 36);
      const by = y + row * 82;
      const pct = Math.round((cat.score / cat.weight) * 100);

      ctx.fillStyle = "#d4d4d8";
      ctx.font = "500 22px Inter, system-ui, sans-serif";
      ctx.fillText(cat.label.replace("Repository ", ""), bx, by + 24);
      const valText = `${cat.score}/${cat.weight}`;
      ctx.fillStyle = "#a1a1aa";
      ctx.fillText(valText, bx + colW - ctx.measureText(valText).width, by + 24);

      drawRoundedRect(ctx, bx, by + 40, colW, 14, 7);
      ctx.fillStyle = "#27272a";
      ctx.fill();

      drawRoundedRect(ctx, bx, by + 40, Math.max(14, (colW * pct) / 100), 14, 7);
      ctx.fillStyle = scoreHex(pct);
      ctx.fill();
    });

    y += 286;
  }

  // Top Improvement
  ctx.fillStyle = "#a78bfa";
  ctx.font = "700 22px Inter, system-ui, sans-serif";
  ctx.fillText("TOP IMPROVEMENT", pad + 20, y);

  ctx.fillStyle = "#e4e4e7";
  ctx.font = isStory
    ? "500 32px Inter, system-ui, sans-serif"
    : "500 26px Inter, system-ui, sans-serif";
  const impLines = wrapText(
    ctx,
    card.topImprovement,
    includeQr ? innerW - 220 : innerW - 40,
    2
  );
  impLines.forEach((line, idx) => {
    ctx.fillText(line, pad + 20, y + 46 + idx * 38);
  });

  // Footer URL + optional QR
  const footerY = height - pad - 28;
  ctx.fillStyle = "#71717a";
  ctx.font = "500 24px monospace";
  ctx.fillText(card.brandUrl, pad + 20, footerY);

  if (includeQr) {
    const qrSize = isStory ? 150 : 124;
    const qrDataUrl = await QRCode.toDataURL(card.shareUrl, {
      width: qrSize,
      margin: 1,
      color: { dark: "#ffffff", light: "#111114" },
    });
    const img = new Image();
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.src = qrDataUrl;
    });
    ctx.drawImage(
      img,
      width - pad - qrSize - 16,
      height - pad - qrSize - 16,
      qrSize,
      qrSize
    );
  }
}

export function ShareableReportCard({ card }: { card: ReportCardPayload }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [format, setFormat] = useState<ReportCardFormat>("story");
  const [includeQr, setIncludeQr] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    void renderCardToCanvas(canvasRef.current, card, format, includeQr);
  }, [card, format, includeQr]);

  function handleDownloadPng() {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `roastmyrepo-${card.owner}-${card.repoName}-${format}.png`;
    link.href = dataUrl;
    link.click();
  }

  async function handleNativeShare() {
    setShareFeedback(null);
    if (typeof navigator === "undefined" || !navigator.share) {
      await handleCopyLink();
      setShareFeedback("Web Share isn't supported in this browser — link copied instead.");
      return;
    }

    try {
      if (canvasRef.current && navigator.canShare) {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvasRef.current?.toBlob(resolve, "image/png")
        );
        if (blob) {
          const file = new File(
            [blob],
            `roastmyrepo-${card.repoName}-${format}.png`,
            { type: "image/png" }
          );
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: `RoastMyRepo: ${card.repository} (${card.overallScore}/100)`,
              text: card.socialCaption,
              files: [file],
            });
            return;
          }
        }
      }

      await navigator.share({
        title: `RoastMyRepo: ${card.repository} (${card.overallScore}/100)`,
        text: card.socialCaption,
        url: card.shareUrl,
      });
    } catch {
      // User dismissed share sheet
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(card.shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setShareFeedback("Could not copy automatically — copy the URL from your browser bar.");
    }
  }

  async function handleCopyCaption() {
    try {
      await navigator.clipboard.writeText(card.socialCaption);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2000);
    } catch {
      setShareFeedback("Could not copy caption automatically.");
    }
  }

  return (
    <section className="rounded-2xl border border-zinc-800/90 bg-surface-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Shareable Report Card
          </h2>
          <p className="text-xs text-zinc-400">
            Export crisp PNG cards formatted for Instagram Stories, square
            posts, or landscape feeds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["story", "square", "landscape"] as ReportCardFormat[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFormat(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                format === f
                  ? "bg-ember-500 text-white"
                  : "border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {REPORT_CARD_DIMENSIONS[f].label}{" "}
              <span className="opacity-70">
                ({REPORT_CARD_DIMENSIONS[f].width}×{REPORT_CARD_DIMENSIONS[f].height})
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5 items-start">
        <div className="flex justify-center rounded-xl border border-zinc-800/80 bg-zinc-950 p-4 lg:col-span-3">
          <canvas
            ref={canvasRef}
            className={`max-w-full rounded-xl shadow-2xl shadow-black/70 ${
              format === "story"
                ? "max-h-[460px] w-auto"
                : format === "square"
                ? "max-h-[380px] w-auto"
                : "w-full h-auto"
            }`}
          />
        </div>

        <div className="space-y-4 lg:col-span-2">
          <label className="flex items-center justify-between rounded-xl border border-zinc-800 bg-surface-elevated/60 px-4 py-3 text-xs text-zinc-300 cursor-pointer">
            <span className="flex items-center gap-2">
              <QrCode className="h-4 w-4 text-zinc-400" />
              <span>Include QR code to report</span>
            </span>
            <input
              type="checkbox"
              checked={includeQr}
              onChange={(e) => setIncludeQr(e.target.checked)}
              className="h-4 w-4 accent-ember-500"
            />
          </label>

          <div className="grid gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-ember-500 to-crimson-600 px-4 py-3 text-sm font-semibold text-white transition-all hover:brightness-110"
            >
              <Download className="h-4 w-4" />
              <span>Download PNG</span>
            </button>

            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-100 transition-colors hover:bg-zinc-800"
            >
              <Share2 className="h-4 w-4" />
              <span>Share Card</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-800 bg-surface-elevated px-3 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700"
              >
                {copiedLink ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedLink ? "Copied!" : "Copy Link"}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyCaption}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-800 bg-surface-elevated px-3 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700"
              >
                {copiedCaption ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <MessageSquareText className="h-3.5 w-3.5" />
                )}
                <span>{copiedCaption ? "Copied!" : "Copy Caption"}</span>
              </button>
            </div>
          </div>

          {shareFeedback && (
            <p className="text-xs text-amber-300">{shareFeedback}</p>
          )}

          <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Social Caption Preview
            </p>
            <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-zinc-300">
              {card.socialCaption}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
