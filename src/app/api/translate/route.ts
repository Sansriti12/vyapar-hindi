import { NextResponse } from "next/server";

const cache = new Map<string, string>();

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

async function translateChunkGoogleDict(chunk: string): Promise<string | null> {
  try {
    const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=hi&tl=en&q=${encodeURIComponent(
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

async function translateSingleHiToEn(text: string): Promise<string> {
  const clean = text.trim();
  if (!clean) return "";
  const hit = cache.get(clean);
  if (hit) return hit;

  const chunks = splitIntoChunks(clean, 450);
  const translatedChunks = await Promise.all(
    chunks.map(async (c) => {
      const g = await translateChunkGoogleDict(c);
      if (g) return g;
      const m = await translateChunkMyMemory(c);
      return m || c;
    })
  );
  const result = translatedChunks.join(" ").trim() || clean;
  if (result !== clean && !/[\u0900-\u097F]/.test(result)) {
    cache.set(clean, result);
  }
  return result;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { texts?: string[] };
    const texts = Array.isArray(body.texts) ? body.texts.slice(0, 40) : [];
    const translations: string[] = new Array(texts.length).fill("");
    const batchSize = 5;
    for (let i = 0; i < texts.length; i += batchSize) {
      const slice = texts.slice(i, i + batchSize);
      const res = await Promise.all(
        slice.map((t) => (typeof t === "string" ? translateSingleHiToEn(t) : ""))
      );
      res.forEach((val, idx) => {
        translations[i + idx] = val;
      });
    }
    return NextResponse.json({ translations });
  } catch {
    return NextResponse.json({ translations: [] }, { status: 400 });
  }
}
