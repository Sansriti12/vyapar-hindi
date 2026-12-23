export interface ExtractedHotspotBlock {
  xPercent: number;
  yPercent: number;
  widthPercent: number;
  heightPercent: number;
  headlineText: string;
  bodyText: string;
}

function isCleanReadableUnicode(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 35) return false;

  if (/[\u0080-\u00FF\u0152\u0153\u0160\u0161\u0178\u201A\u201E\u2020\u2021\u2030\u2039\u203A]/.test(trimmed)) {
    return false;
  }

  if (/&&|`|~|\|/.test(trimmed)) {
    return false;
  }

  const indicChars = (trimmed.match(/[\u0900-\u097F\u0A80-\u0AFF]/g) || []).length;
  if (indicChars >= 15) {
    return true;
  }

  const words = trimmed.split(/\s+/).filter((w) => /^[A-Za-z]{3,}$/.test(w));
  if (words.length < 6) return false;
  const vowelWords = words.filter((w) => /[aeiouyAEIOUY]/.test(w));
  if (vowelWords.length / words.length < 0.75) return false;

  return true;
}

export async function extractPageHotspotsFromPdf(
  pdfBuffer: Buffer
): Promise<Map<number, ExtractedHotspotBlock[]>> {
  const result = new Map<number, ExtractedHotspotBlock[]>();
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pdfjs: any = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const loadingTask = pdfjs.getDocument({
      data: new Uint8Array(pdfBuffer),
      useSystemFonts: true,
      disableFontFace: true,
      verbosity: 0,
    });
    const doc = await loadingTask.promise;

    for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
      try {
        const page = await doc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1 });
        const pageW = viewport.width || 1;
        const pageH = viewport.height || 1;
        const textContent = await page.getTextContent();

        type TextItem = { x: number; y: number; w: number; h: number; str: string };
        const items: TextItem[] = [];

        for (const raw of textContent.items || []) {
          const str = typeof raw.str === "string" ? raw.str.trim() : "";
          if (!str) continue;
          const readableChars = (str.match(/[\u0A80-\u0AFF\u0900-\u097FA-Za-z0-9]/g) || []).length;
          if (readableChars === 0) continue;

          const tx = raw.transform || [1, 0, 0, 1, 0, 0];
          const fontH = Math.max(Math.abs(tx[3] || 10), 8);
          const x = Math.max(0, tx[4] || 0);
          const yFromTop = Math.max(0, pageH - (tx[5] || 0) - fontH);
          const w = Math.max(raw.width || str.length * fontH * 0.5, fontH);

          items.push({ x, y: yFromTop, w, h: fontH, str });
        }

        if (items.length < 6) continue;

        const regions = new Map<string, TextItem[]>();
        for (const it of items) {
          const col = it.x < pageW * 0.5 ? 0 : 1;
          const row = it.y < pageH * 0.36 ? 0 : it.y < pageH * 0.68 ? 1 : 2;
          const key = `${row}-${col}`;
          const list = regions.get(key) || [];
          list.push(it);
          regions.set(key, list);
        }

        const blocks: ExtractedHotspotBlock[] = [];
        for (const [, list] of regions) {
          const joined = list
            .sort((a, b) => (Math.abs(a.y - b.y) > 8 ? a.y - b.y : a.x - b.x))
            .map((i) => i.str)
            .join(" ")
            .replace(/\s+/g, " ")
            .trim();

          if (!isCleanReadableUnicode(joined)) continue;

          const minX = Math.min(...list.map((i) => i.x));
          const minY = Math.min(...list.map((i) => i.y));
          const maxX = Math.max(...list.map((i) => i.x + i.w));
          const maxY = Math.max(...list.map((i) => i.y + i.h));

          const xPct = Math.max(1, Math.min(95, Number(((minX / pageW) * 100).toFixed(2))));
          const yPct = Math.max(1, Math.min(95, Number(((minY / pageH) * 100).toFixed(2))));
          const wPct = Math.max(8, Math.min(98 - xPct, Number((((maxX - minX) / pageW) * 100).toFixed(2))));
          const hPct = Math.max(6, Math.min(98 - yPct, Number((((maxY - minY) / pageH) * 100).toFixed(2))));

          blocks.push({
            xPercent: xPct,
            yPercent: yPct,
            widthPercent: wPct,
            heightPercent: hPct,
            headlineText: joined.slice(0, 140),
            bodyText: joined.slice(0, 1800),
          });
        }

        if (blocks.length > 0) {
          result.set(pageNum, blocks);
        }
      } catch {
        // Skip page if extraction fails
      }
    }
    await doc.destroy().catch(() => {});
  } catch {
    // Non-fatal: scanned/image PDFs still render cleanly without auto-hotspots
  }
  return result;
}
