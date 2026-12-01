import { describe, expect, test } from "bun:test";
import type { AskFn } from "../src/ai.ts";
import { createApiHandler } from "../src/api.ts";
import { FlashcardStore } from "../src/db.ts";

function makeReq(path: string, method = "GET", body?: unknown): Request {
  return new Request(`http://127.0.0.1:8710${path}`, {
    method,
    headers: body !== undefined ? { "content-type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

describe("HTTP API routes", () => {
  test("healthz, widget, decks, cards, queue, review, and export/import flow", async () => {
    const store = new FlashcardStore(":memory:");
    const stubAsk: AskFn = async () => "{}";
    const handler = createApiHandler(store, stubAsk);

    // 1. Healthz
    const healthRes = await handler(makeReq("/healthz"));
    expect(healthRes.status).toBe(200);
    expect(await healthRes.text()).toBe("ok");

    // 2. Widget contract
    const widgetRes = await handler(makeReq("/api/widget"));
    expect(widgetRes.status).toBe(200);
    const widget = (await widgetRes.json()) as { ok: boolean; items: unknown[]; blocks: { type: string }[] };
    expect(widget.ok).toBe(true);
    expect(widget.items.length).toBeGreaterThan(0);
    expect(widget.blocks.some((b) => b.type === "progress")).toBe(true);

    // 3. Create deck & card
    const createDeckRes = await handler(makeReq("/api/decks", "POST", { name: "Rust Ownership", color: "amber" }));
    expect(createDeckRes.status).toBe(201);
    const createdDeck = ((await createDeckRes.json()) as { deck: { id: string; name: string } }).deck;

    const createCardRes = await handler(
      makeReq("/api/cards", "POST", {
        deckId: createdDeck.id,
        front: "What are the three rules of Rust ownership?",
        back: "1) One owner per value; 2) Value has one owner at a time; 3) Dropped when owner leaves scope.",
        tags: ["rust", "memory"],
      }),
    );
    expect(createCardRes.status).toBe(201);
    const createdCard = ((await createCardRes.json()) as { card: { id: string } }).card;

    // 4. Study queue & review
    const queueRes = await handler(makeReq(`/api/study/queue?deckId=${createdDeck.id}`));
    const queueData = (await queueRes.json()) as { cards: { id: string }[] };
    expect(queueData.cards.length).toBe(1);

    const reviewRes = await handler(
      makeReq("/api/review", "POST", {
        cardId: createdCard.id,
        rating: 3,
        durationMs: 4200,
        localDate: "2026-10-05",
      }),
    );
    expect(reviewRes.status).toBe(200);
    const reviewData = (await reviewRes.json()) as { card: { repetitions: number; intervalDays: number }; stats: { reviewedToday: number } };
    expect(reviewData.card.repetitions).toBe(1);
    expect(reviewData.card.intervalDays).toBe(1);
    expect(reviewData.stats.reviewedToday).toBe(1);

    // 5. Export TSV & re-import into new deck
    const tsvRes = await handler(makeReq(`/api/decks/${createdDeck.id}/export?format=tsv`));
    expect(tsvRes.status).toBe(200);
    const tsvText = await tsvRes.text();
    expect(tsvText).toContain("Rust ownership");

    const importRes = await handler(
      makeReq("/api/import", "POST", { content: tsvText, format: "tsv", deckName: "Imported Rust" }),
    );
    expect(importRes.status).toBe(201);
    const importData = (await importRes.json()) as { importedCount: number; deck: { name: string } };
    expect(importData.importedCount).toBe(1);
    expect(importData.deck.name).toBe("Imported Rust");

    store.close();
  });

  test("AI routes send proper tags and degrade gracefully when Space env is missing", async () => {
    const store = new FlashcardStore(":memory:");
    const starterCard = store.listCards()[0]!;
    const observedTags: string[] = [];

    const mockAsk: AskFn = async (_prompt, opts) => {
      if (opts?.tag) observedTags.push(opts.tag);
      if (opts?.tag === "generate") {
        return JSON.stringify({
          suggestedDeckName: "Networking",
          suggestedDescription: "TCP/IP fundamentals",
          cards: [{ front: "What is TCP 3-way handshake?", back: "SYN, SYN-ACK, ACK", hint: "Three steps", tags: ["tcp"] }],
        });
      }
      if (opts?.tag === "quiz") {
        return JSON.stringify({
          scenario: "A student re-reads chapters 4 times before finals.",
          question: "Why is this less effective than self-quizzing?",
          rubricPoints: ["Retrieval practice strengthens traces", "Illusion of competence"],
        });
      }
      if (opts?.tag === "grade") {
        return JSON.stringify({
          score: 88,
          verdict: "Strong grasp",
          feedback: "You clearly explained retrieval practice.",
          strengths: ["Mentioned memory trace reinforcement"],
          missedPoints: ["Could note illusion of fluency"],
          modelAnswer: "Active retrieval forces reconstruction of memory traces.",
          suggestedRating: 3,
        });
      }
      return JSON.stringify({
        mnemonic: "Pull to Keep",
        analogy: "Like lifting weights vs watching someone lift.",
        deepExplanation: "Effortful recall signals importance to long-term consolidation.",
      });
    };

    const handler = createApiHandler(store, mockAsk);

    const genRes = await handler(
      makeReq("/api/ai/generate", "POST", {
        text: "TCP uses a three-way handshake: SYN, SYN-ACK, ACK.",
        files: [{ name: "notes.md", content: "UDP is connectionless." }],
        count: 5,
        difficulty: "standard",
      }),
    );
    expect(genRes.status).toBe(200);
    const genData = (await genRes.json()) as { ok: boolean; cards: { front: string }[] };
    expect(genData.ok).toBe(true);
    expect(genData.cards.length).toBe(1);

    const quizRes = await handler(makeReq("/api/ai/quiz", "POST", { cardId: starterCard.id }));
    expect(quizRes.status).toBe(200);
    const quizData = (await quizRes.json()) as { quiz: { question: string } };
    expect(quizData.quiz.question).toContain("self-quizzing");

    const gradeRes = await handler(
      makeReq("/api/ai/grade", "POST", {
        cardId: starterCard.id,
        question: quizData.quiz.question,
        userAnswer: "Testing forces active retrieval which strengthens memory.",
      }),
    );
    expect(gradeRes.status).toBe(200);
    const gradeData = (await gradeRes.json()) as { result: { score: number; suggestedRating: number } };
    expect(gradeData.result.score).toBe(88);
    expect(gradeData.result.suggestedRating).toBe(3);

    const hintRes = await handler(makeReq("/api/ai/hint", "POST", { cardId: starterCard.id }));
    expect(hintRes.status).toBe(200);
    const hintData = (await hintRes.json()) as { result: { mnemonic: string } };
    expect(hintData.result.mnemonic).toBe("Pull to Keep");

    expect(observedTags).toEqual(["generate", "quiz", "grade", "hint"]);

    // Missing SPACE_API_URL / SPACE_APP_TOKEN returns graceful 503 AI_UNCONFIGURED
    const failingHandler = createApiHandler(store, async () => {
      throw new Error("SPACE_API_URL and SPACE_APP_TOKEN are missing: run the app inside ai-space");
    });
    const unconfRes = await failingHandler(makeReq("/api/ai/hint", "POST", { cardId: starterCard.id }));
    expect(unconfRes.status).toBe(503);
    const unconfData = (await unconfRes.json()) as { ok: boolean; code: string };
    expect(unconfData.ok).toBe(false);
    expect(unconfData.code).toBe("AI_UNCONFIGURED");

    store.close();
  });
});
