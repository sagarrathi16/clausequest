export interface ExtractedPdfResult {
  text: string;
  pageCount: number;
  charCount: number;
  truncatedPages: boolean;
}

export const MAX_PDF_BYTES = 8 * 1024 * 1024; // 8 MB hard cap
export const MAX_PDF_PAGES = 40;
export const MIN_SELECTABLE_CHARS = 80;

interface PdfTextItemLike {
  str?: string;
  transform?: number[];
  hasEOL?: boolean;
}

function reconstructPageLines(items: PdfTextItemLike[]): string[] {
  const buckets: Array<{ y: number; parts: Array<{ x: number; text: string }> }> = [];

  for (const item of items) {
    const str = typeof item.str === "string" ? item.str : "";
    if (!str.trim()) continue;
    const x = Array.isArray(item.transform) && typeof item.transform[4] === "number"
      ? item.transform[4]
      : 0;
    const y = Array.isArray(item.transform) && typeof item.transform[5] === "number"
      ? item.transform[5]
      : 0;

    // Group items sitting on roughly the same visual baseline (within 3.2 pt).
    let bucket = buckets.find((b) => Math.abs(b.y - y) <= 3.2);
    if (!bucket) {
      bucket = { y, parts: [] };
      buckets.push(bucket);
    }
    bucket.parts.push({ x, text: str });
  }

  // PDF y-axis increases upward, so sort top-to-bottom (descending y).
  buckets.sort((a, b) => b.y - a.y);

  // Estimate normal line spacing so larger vertical gaps become paragraph breaks ("\n\n").
  const positiveDeltas: number[] = [];
  for (let i = 1; i < buckets.length; i += 1) {
    const dy = buckets[i - 1]!.y - buckets[i]!.y;
    if (dy > 4 && dy <= 40) positiveDeltas.push(dy);
  }
  positiveDeltas.sort((a, b) => a - b);
  // Use 25th-percentile baseline spacing (so short 1-2 line clauses separated by big gaps
  // still yield the true intra-paragraph line height rather than the gap height!).
  const baseDelta =
    positiveDeltas.length > 0
      ? positiveDeltas[Math.floor((positiveDeltas.length - 1) * 0.25)]!
      : 14;
  const paragraphGapThreshold = Math.max(baseDelta * 1.45, baseDelta + 5);

  const lines: string[] = [];
  let prevY: number | null = null;
  for (const bucket of buckets) {
    bucket.parts.sort((a, b) => a.x - b.x);
    let line = "";
    for (const part of bucket.parts) {
      const clean = part.text.replace(/\s+/g, " ");
      if (!line) {
        line = clean.trimStart();
      } else if (
        line.endsWith(" ") ||
        clean.startsWith(" ") ||
        /^[,.;:!?%)\]]/.test(clean)
      ) {
        line += clean;
      } else {
        line += ` ${clean}`;
      }
    }
    const trimmed = line.replace(/\s+/g, " ").trim();
    if (!trimmed) continue;
    // Strip standalone page footer noise ("Page 1 of 4", "- 2 -").
    if (/^(?:page\s+\d+(?:\s+of\s+\d+)?|-\s*\d+\s*-|\d{1,2}\s*\/\s*\d{1,2})$/i.test(trimmed)) {
      continue;
    }
    if (prevY !== null && prevY - bucket.y > paragraphGapThreshold && lines.length > 0) {
      lines.push("");
    }
    lines.push(trimmed);
    prevY = bucket.y;
  }
  return lines;
}

/**
 * Pure-JS PDF text extraction using pdfjs-dist (zero native addons, zero temp files).
 * Fails closed on invalid headers, oversized PDFs, or scanned image-only PDFs.
 */
export async function extractTextFromPdfBytes(
  bytes: Uint8Array,
): Promise<ExtractedPdfResult> {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0) {
    throw new Error("Uploaded PDF file is empty.");
  }
  if (bytes.byteLength > MAX_PDF_BYTES) {
    throw new Error(
      `PDF exceeds maximum allowed size (${Math.round(MAX_PDF_BYTES / (1024 * 1024))} MB).`,
    );
  }
  // Check %PDF- magic header bytes.
  const header = String.fromCharCode(
    bytes[0] ?? 0,
    bytes[1] ?? 0,
    bytes[2] ?? 0,
    bytes[3] ?? 0,
    bytes[4] ?? 0,
  );
  if (header !== "%PDF-") {
    throw new Error("File is not a valid PDF document (missing %PDF- header).");
  }

  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(bytes),
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0,
  });

  const doc = await loadingTask.promise;
  try {
    const totalPages = doc.numPages;
    const pagesToRead = Math.min(totalPages, MAX_PDF_PAGES);
    const allPages: string[] = [];

    for (let pageNum = 1; pageNum <= pagesToRead; pageNum += 1) {
      const page = await doc.getPage(pageNum);
      const textContent = await page.getTextContent();
      const lines = reconstructPageLines(textContent.items as PdfTextItemLike[]);
      if (lines.length > 0) {
        allPages.push(lines.join("\n"));
      }
      page.cleanup?.();
    }

    // Rejoin hyphenated end-of-line word wraps ("indemni-\nfication" -> "indemnification").
    const rawJoined = allPages
      .join("\n\n")
      .replace(/([a-z])-\n([a-z])/gi, "$1$2")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    if (rawJoined.length < MIN_SELECTABLE_CHARS) {
      throw new Error(
        `No selectable text found in this PDF (${rawJoined.length} chars extracted). It appears to be scanned or image-only — paste the text directly instead.`,
      );
    }

    return {
      text: rawJoined,
      pageCount: totalPages,
      charCount: rawJoined.length,
      truncatedPages: totalPages > MAX_PDF_PAGES,
    };
  } finally {
    await loadingTask.destroy();
  }
}
