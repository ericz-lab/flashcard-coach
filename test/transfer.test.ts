import { describe, expect, test } from "bun:test";
import { exportDeckAsJson, exportDeckAsTsv, parseImportedDeck } from "../src/transfer.ts";

describe("Deck JSON & Anki TSV import/export", () => {
  const sampleCards = [
    {
      front: "Line 1\nLine 2",
      back: "Answer with\ttab",
      hint: "Small hint",
      explanation: "Why it matters",
      tags: ["spaced rep", "learning"],
      sourceExcerpt: "Chapter 1",
    },
    {
      front: "什么是主动回忆？",
      back: "不看答案直接从记忆中提取。",
      hint: "",
      explanation: "",
      tags: ["学习法"],
      sourceExcerpt: "",
    },
  ];

  test("JSON export and import round-trip preserves metadata and cards", () => {
    const raw = exportDeckAsJson({ name: "My Study Deck", description: "Core notes" }, sampleCards);
    const parsed = parseImportedDeck(raw, "json");
    expect(parsed.deckName).toBe("My Study Deck");
    expect(parsed.deckDescription).toBe("Core notes");
    expect(parsed.cards.length).toBe(2);
    expect(parsed.cards[0]!.front).toBe("Line 1\nLine 2");
    expect(parsed.cards[1]!.tags).toEqual(["学习法"]);
  });

  test("Anki TSV export and import round-trip preserves newlines and tags", () => {
    const tsv = exportDeckAsTsv(sampleCards);
    expect(tsv).toContain("#separator:tab");
    expect(tsv).toContain("Line 1<br>Line 2");

    const parsed = parseImportedDeck(tsv, "tsv");
    expect(parsed.cards.length).toBe(2);
    expect(parsed.cards[0]!.front).toBe("Line 1\nLine 2");
    expect(parsed.cards[0]!.hint).toBe("Small hint");
    expect(parsed.cards[0]!.tags).toEqual(["spaced_rep", "learning"]);
    expect(parsed.cards[1]!.front).toBe("什么是主动回忆？");
  });
});
