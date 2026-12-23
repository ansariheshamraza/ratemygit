import type { RoastItem } from "@/types/report";

/**
 * Optional AI provider abstraction.
 * RoastMyRepo works 100% deterministically without any AI API key.
 * If AI_PROVIDER and AI_API_KEY are set on the server, this helper can
 * optionally polish the humorous commentary while keeping verified findings intact.
 */
export async function maybeEnhanceRoastsWithAI(
  repoFullName: string,
  items: RoastItem[]
): Promise<RoastItem[] | null> {
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase();
  const apiKey = process.env.AI_API_KEY?.trim();

  if (!provider || !apiKey) {
    return null;
  }

  try {
    const prompt = [
      `You are writing witty, constructive developer roasts for the GitHub repository "${repoFullName}".`,
      "Rules:",
      "- Only reference the exact verified findings provided below. Never invent files, dates, vulnerabilities, or metrics.",
      "- Keep it playful, sarcastic, and developer-friendly without insulting the author personally.",
      "- Return valid JSON array matching [{ id, roast }] where each roast is 1-2 punchy sentences.",
      JSON.stringify(
        items.map((item) => ({
          id: item.id,
          category: item.category,
          finding: item.finding,
        }))
      ),
    ].join("\n");

    if (provider === "openai") {
      const model = process.env.AI_MODEL?.trim() || "gpt-4o-mini";
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          messages: [
            { role: "system", content: "Return strictly a JSON array of {id, roast} objects." },
            { role: "user", content: prompt },
          ],
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (!res.ok) return null;
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const rawText = json.choices?.[0]?.message?.content;
      if (!rawText) return null;
      const parsed = JSON.parse(rawText) as Array<{ id: string; roast: string }>;
      const map = new Map(parsed.map((p) => [p.id, p.roast]));
      return items.map((item) => ({
        ...item,
        roast: map.get(item.id) || item.roast,
      }));
    }

    if (provider === "gemini") {
      const model = process.env.AI_MODEL?.trim() || "gemini-2.0-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
          signal: AbortSignal.timeout(8000),
        }
      );

      if (!res.ok) return null;
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) return null;
      const parsed = JSON.parse(rawText) as Array<{ id: string; roast: string }>;
      const map = new Map(parsed.map((p) => [p.id, p.roast]));
      return items.map((item) => ({
        ...item,
        roast: map.get(item.id) || item.roast,
      }));
    }

    return null;
  } catch {
    // Always fail open to deterministic roasts so AI issues never break analysis
    return null;
  }
}
