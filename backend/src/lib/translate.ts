function splitIntoChunks(text: string, maxLen = 450): string[] {
  if (text.length <= maxLen) return [text];
  const sentences = text.split(/(?<=[।.!?])\s+/);
  const chunks: string[] = [];
  let current = "";
  for (const s of sentences) {
    if ((current ? `${current} ${s}` : s).length > maxLen) {
      if (current) chunks.push(current);
      if (s.length > maxLen) {
        for (let i = 0; i < s.length; i += maxLen) {
          chunks.push(s.slice(i, i + maxLen));
        }
        current = "";
      } else {
        current = s;
      }
    } else {
      current = current ? `${current} ${s}` : s;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function translateChunkGoogleDict(
  chunk: string,
  sourceLang: "hi" | "gu" = "hi"
): Promise<string | null> {
  try {
    const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${sourceLang}&tl=en&q=${encodeURIComponent(
      chunk
    )}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    if (Array.isArray(data) && typeof data[0] === "string") {
      return data[0].trim() || null;
    }
    if (Array.isArray(data) && Array.isArray(data[0]) && typeof data[0][0] === "string") {
      return data[0][0].trim() || null;
    }
    return null;
  } catch {
    return null;
  }
}

async function translateChunkMyMemory(
  chunk: string,
  sourceLang: "hi" | "gu" = "hi"
): Promise<string | null> {
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      chunk
    )}&langpair=${sourceLang}|en`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    const translated = data?.responseData?.translatedText?.trim();
    if (!translated || data?.responseStatus === 429) return null;
    return translated;
  } catch {
    return null;
  }
}

export async function translateToEn(
  text: string,
  sourceLang: "hi" | "gu" = "hi"
): Promise<string> {
  const clean = text.trim();
  if (!clean) return "";

  const chunks = splitIntoChunks(clean, 450);
  const translatedChunks = await Promise.all(
    chunks.map(async (c) => {
      const gg = await translateChunkGoogleDict(c, sourceLang);
      if (gg) return gg;
      const mm = await translateChunkMyMemory(c, sourceLang);
      return mm || c;
    })
  );

  return translatedChunks.join(" ").trim() || clean;
}

export async function translateHiToEn(text: string): Promise<string> {
  return translateToEn(text, "hi");
}

export async function translateArticleToEn(input: {
  headline: string;
  summary: string;
  paragraphs: string[];
  sourceLang?: "hi" | "gu";
}): Promise<{ headline: string; summary: string; paragraphs: string[] }> {
  const src = input.sourceLang || "hi";
  const [headlineEn, summaryEn, ...paragraphsEn] = await Promise.all([
    translateToEn(input.headline, src),
    translateToEn(input.summary, src),
    ...input.paragraphs.map((p) => translateToEn(p, src)),
  ]);

  return {
    headline: headlineEn || input.headline,
    summary: summaryEn || input.summary,
    paragraphs: paragraphsEn.map((p, idx) => p || input.paragraphs[idx] || ""),
  };
}
