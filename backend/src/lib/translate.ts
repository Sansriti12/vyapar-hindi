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

async function translateChunkMyMemory(chunk: string): Promise<string | null> {
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      chunk
    )}&langpair=hi|en`;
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

async function translateChunkGoogle(chunk: string): Promise<string | null> {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=hi&tl=en&dt=t&q=${encodeURIComponent(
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
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
    const translated = (data[0] as unknown[])
      .map((part) => (Array.isArray(part) && typeof part[0] === "string" ? part[0] : ""))
      .join("")
      .trim();
    return translated || null;
  } catch {
    return null;
  }
}

export async function translateHiToEn(text: string): Promise<string> {
  const clean = text.trim();
  if (!clean) return "";

  const chunks = splitIntoChunks(clean, 450);
  const translatedChunks = await Promise.all(
    chunks.map(async (c) => {
      const mm = await translateChunkMyMemory(c);
      if (mm) return mm;
      const gg = await translateChunkGoogle(c);
      return gg || c;
    })
  );

  return translatedChunks.join(" ").trim() || clean;
}

export async function translateArticleToEn(input: {
  headline: string;
  summary: string;
  paragraphs: string[];
}): Promise<{ headline: string; summary: string; paragraphs: string[] }> {
  const [headlineEn, summaryEn, ...paragraphsEn] = await Promise.all([
    translateHiToEn(input.headline),
    translateHiToEn(input.summary),
    ...input.paragraphs.map((p) => translateHiToEn(p)),
  ]);

  return {
    headline: headlineEn || input.headline,
    summary: summaryEn || input.summary,
    paragraphs: paragraphsEn.map((p, idx) => p || input.paragraphs[idx] || ""),
  };
}
