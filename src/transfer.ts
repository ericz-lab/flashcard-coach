/**
 * Import/export helpers for JSON and Anki-compatible TSV decks.
 */

export interface TransferCard {
  front: string;
  back: string;
  hint?: string;
  explanation?: string;
  tags?: string[];
  sourceExcerpt?: string;
}

export interface DeckExportJson {
  format: "flashcard-coach/v1";
  exportedAt: string;
  deck: {
    name: string;
    description: string;
  };
  cards: TransferCard[];
}

function cleanTsvField(value: string): string {
  return value.replace(/\r?\n/g, "<br>").replace(/\t/g, "  ").trim();
}

function restoreTsvField(value: string): string {
  return value.replace(/<br\s*\/?>/gi, "\n").trim();
}

export function exportDeckAsJson(deck: { name: string; description: string }, cards: TransferCard[]): string {
  const payload: DeckExportJson = {
    format: "flashcard-coach/v1",
    exportedAt: new Date().toISOString(),
    deck: {
      name: deck.name,
      description: deck.description,
    },
    cards: cards.map((c) => ({
      front: c.front,
      back: c.back,
      hint: c.hint ?? "",
      explanation: c.explanation ?? "",
      tags: c.tags ?? [],
      sourceExcerpt: c.sourceExcerpt ?? "",
    })),
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Export as Anki-compatible TSV (tab-separated, `#separator:tab` header comments so Anki 23+ imports cleanly).
 * Columns: Front, Back, Hint, Explanation, Tags
 */
export function exportDeckAsTsv(cards: TransferCard[]): string {
  const lines: string[] = [
    "#separator:tab",
    "#html:true",
    "#columns:Front\tBack\tHint\tExplanation\tTags",
  ];
  for (const card of cards) {
    const tags = (card.tags ?? [])
      .map((t) => t.trim().replace(/\s+/g, "_"))
      .filter(Boolean)
      .join(" ");
    lines.push([
      cleanTsvField(card.front),
      cleanTsvField(card.back),
      cleanTsvField(card.hint ?? ""),
      cleanTsvField(card.explanation ?? ""),
      cleanTsvField(tags),
    ].join("\t"));
  }
  return lines.join("\n") + "\n";
}

function normalizeTags(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((v) => String(v ?? "").trim()).filter(Boolean).slice(0, 12);
  }
  if (typeof raw === "string") {
    return raw
      .split(/[,;\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);
  }
  return [];
}

/** Parse either JSON or Anki TSV content into normalized cards (and optional deck name/description). */
export function parseImportedDeck(
  content: string,
  formatHint?: "json" | "tsv" | "auto",
): { deckName?: string; deckDescription?: string; cards: TransferCard[] } {
  const trimmed = content.trim();
  if (!trimmed) {
    return { cards: [] };
  }

  const looksJson = formatHint === "json" || (formatHint !== "tsv" && (trimmed.startsWith("{") || trimmed.startsWith("[")));
  if (looksJson) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      if (formatHint === "json") {
        throw new Error("Invalid JSON format");
      }
      return parseTsv(trimmed);
    }

    if (Array.isArray(parsed)) {
      return { cards: normalizeCardArray(parsed) };
    }
    if (parsed && typeof parsed === "object") {
      const obj = parsed as Record<string, unknown>;
      const deckObj = obj.deck && typeof obj.deck === "object" ? (obj.deck as Record<string, unknown>) : undefined;
      const cardsRaw = Array.isArray(obj.cards) ? obj.cards : [];
      return {
        deckName: typeof deckObj?.name === "string" ? deckObj.name.trim() : typeof obj.name === "string" ? obj.name.trim() : undefined,
        deckDescription: typeof deckObj?.description === "string" ? deckObj.description.trim() : typeof obj.description === "string" ? obj.description.trim() : undefined,
        cards: normalizeCardArray(cardsRaw),
      };
    }
    throw new Error("Unsupported JSON structure");
  }

  return parseTsv(trimmed);
}

function normalizeCardArray(raw: unknown[]): TransferCard[] {
  const cards: TransferCard[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const r = item as Record<string, unknown>;
    const front = String(r.front ?? r.question ?? r.q ?? "").trim();
    const back = String(r.back ?? r.answer ?? r.a ?? "").trim();
    if (!front || !back) continue;
    cards.push({
      front,
      back,
      hint: typeof r.hint === "string" ? r.hint.trim() : "",
      explanation: typeof r.explanation === "string" ? r.explanation.trim() : "",
      tags: normalizeTags(r.tags),
      sourceExcerpt: typeof r.sourceExcerpt === "string" ? r.sourceExcerpt.trim() : typeof r.source_excerpt === "string" ? r.source_excerpt.trim() : "",
    });
  }
  return cards;
}

function parseTsv(content: string): { cards: TransferCard[] } {
  const lines = content.split(/\r?\n/);
  const cards: TransferCard[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    let parts = line.split("\t");
    if (parts.length < 2) {
      // Fallback: allow semicolon or pipe separation if no tab found
      if (line.includes(";")) parts = line.split(";");
      else continue;
    }
    const front = restoreTsvField(parts[0] ?? "");
    const back = restoreTsvField(parts[1] ?? "");
    if (!front || !back) continue;

    // Skip obvious header row
    if (i === 0 && /^front|question$/i.test(front) && /^back|answer$/i.test(back)) {
      continue;
    }

    cards.push({
      front,
      back,
      hint: restoreTsvField(parts[2] ?? ""),
      explanation: restoreTsvField(parts[3] ?? ""),
      tags: normalizeTags(parts[4] ?? ""),
      sourceExcerpt: "",
    });
  }
  return { cards };
}
