import { describe, expect, test } from "bun:test";
import {
  extractJsonFromText,
  parseGeneratedCards,
  parseGradeAnswer,
  parseMnemonicHint,
  parseQuizQuestion,
  scoreToRating,
} from "../src/ai.ts";

describe("AI structured JSON parsing & fallbacks", () => {
  test("extractJsonFromText handles clean JSON, markdown fences, and prose wrappers", () => {
    expect(extractJsonFromText('{"a": 1}')).toEqual({ a: 1 });
    expect(extractJsonFromText('Here is your result:\n```json\n{"ok": true, "n": 2}\n```\nHope this helps!')).toEqual({
      ok: true,
      n: 2,
    });
    expect(extractJsonFromText('Sure! [{"front":"Q","back":"A"}] done.')).toEqual([{ front: "Q", back: "A" }]);
  });

  test("parseGeneratedCards parses fenced JSON and normalizes fields", () => {
    const raw = [
      "```json",
      JSON.stringify({
        suggestedDeckName: "生物学基础",
        suggestedDescription: "细胞呼吸核心概念",
        cards: [
          {
            front: "线粒体的主要功能是什么？",
            back: "通过有氧呼吸合成 ATP，为细胞供能。",
            hint: "细胞的动力工厂",
            explanation: "内膜上的电子传递链驱动氧化磷酸化。",
            tags: ["生物", "细胞"],
            sourceExcerpt: "线粒体是真核细胞的能量中心。",
          },
          { front: "", back: "invalid empty front should be skipped" },
        ],
      }),
      "```",
    ].join("\n");

    const parsed = parseGeneratedCards(raw);
    expect(parsed.suggestedDeckName).toBe("生物学基础");
    expect(parsed.cards.length).toBe(1);
    expect(parsed.cards[0]!.front).toContain("线粒体");
    expect(parsed.cards[0]!.tags).toEqual(["生物", "细胞"]);
  });

  test("parseGeneratedCards falls back to Q/A plain text blocks", () => {
    const raw = `Q: What is HTTP 429?\nA: Too Many Requests — rate limit exceeded.\n\n问：什么是幂等性？\n答：多次执行同一操作产生的结果与执行一次相同。`;
    const parsed = parseGeneratedCards(raw);
    expect(parsed.cards.length).toBe(2);
    expect(parsed.cards[0]!.front).toBe("What is HTTP 429?");
    expect(parsed.cards[1]!.back).toContain("多次执行");
  });

  test("parseGeneratedCards throws on unparseable garbage", () => {
    expect(() => parseGeneratedCards("Sorry, I cannot help with that.")).toThrow();
  });

  test("parseQuizQuestion parses structured JSON and falls back cleanly", () => {
    const jsonQuiz = parseQuizQuestion(
      JSON.stringify({
        scenario: "You are optimizing a slow study routine.",
        question: "How would you apply interleaving instead of blocked practice?",
        rubricPoints: ["Mix problem types", "Improves discrimination"],
        difficulty: "application",
      }),
    );
    expect(jsonQuiz.scenario).toContain("optimizing");
    expect(jsonQuiz.rubricPoints.length).toBe(2);

    const textQuiz = parseQuizQuestion("Explain how active recall works in your own words.");
    expect(textQuiz.question).toContain("active recall");
  });

  test("parseGradeAnswer clamps score and validates suggestedRating", () => {
    const res = parseGradeAnswer(
      JSON.stringify({
        score: 112,
        verdict: "Masterful",
        feedback: "Spot-on explanation.",
        strengths: ["Clear example"],
        missedPoints: [],
        modelAnswer: "Ideal answer.",
        suggestedRating: 4,
      }),
    );
    expect(res.score).toBe(100);
    expect(res.suggestedRating).toBe(4);
    expect(scoreToRating(30)).toBe(1);
    expect(scoreToRating(60)).toBe(2);
    expect(scoreToRating(82)).toBe(3);
    expect(scoreToRating(95)).toBe(4);
  });

  test("parseMnemonicHint handles JSON and raw text fallback", () => {
    const ok = parseMnemonicHint(
      JSON.stringify({ mnemonic: "OIL RIG", analogy: "Passing coins", deepExplanation: "Oxidation is loss." }),
    );
    expect(ok.mnemonic).toBe("OIL RIG");
    expect(ok.analogy).toBe("Passing coins");

    const raw = parseMnemonicHint("Think of a library index card.");
    expect(raw.mnemonic).toBe("Think of a library index card.");
  });
});
