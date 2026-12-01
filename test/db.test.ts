import { describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FlashcardStore } from "../src/db.ts";

describe("FlashcardStore (bun:sqlite)", () => {
  test("seeds one bilingual starter deck only on first boot and does not respawn after deletion", () => {
    const dir = mkdtempSync(join(tmpdir(), "fc-db-test-"));
    const dbPath = join(dir, "flashcard-coach.db");
    try {
      const store1 = new FlashcardStore(dbPath);
      const decks1 = store1.listDecks();
      expect(decks1.length).toBe(1);
      expect(decks1[0]!.totalCards).toBe(6);
      expect(decks1[0]!.dueCards).toBe(6);

      // Delete starter deck and reopen DB — should stay empty
      expect(store1.deleteDeck(decks1[0]!.id)).toBe(true);
      expect(store1.listDecks().length).toBe(0);
      store1.close();

      const store2 = new FlashcardStore(dbPath);
      expect(store2.listDecks().length).toBe(0);
      store2.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("deck and card CRUD, search, and filter", () => {
    const store = new FlashcardStore(":memory:");
    const deck = store.createDeck({ name: "Algorithms", description: "Graph & DP", color: "emerald" });
    expect(deck.name).toBe("Algorithms");
    expect(deck.color).toBe("emerald");

    const renamed = store.updateDeck(deck.id, { name: "Algorithms 101" });
    expect(renamed?.name).toBe("Algorithms 101");

    const card = store.createCard(deck.id, {
      front: "Time complexity of Dijkstra with binary heap?",
      back: "O((V + E) log V)",
      hint: "Each edge relax does decrease-key",
      tags: ["graphs", "shortest-path"],
    });
    expect(card.mastery).toBe("new");
    expect(card.tags).toEqual(["graphs", "shortest-path"]);

    const updated = store.updateCard(card.id, { back: "O((V + E) log V) using priority queue" });
    expect(updated?.back).toContain("priority queue");

    expect(store.listCards({ deckId: deck.id, query: "dijkstra" }).length).toBe(1);
    expect(store.listCards({ deckId: deck.id, query: "nonexistent" }).length).toBe(0);
    expect(store.listCards({ deckId: deck.id, filter: "new" }).length).toBe(1);
    expect(store.listCards({ deckId: deck.id, filter: "mastered" }).length).toBe(0);

    expect(store.deleteCard(card.id)).toBe(true);
    expect(store.getCard(card.id)).toBeNull();
    store.close();
  });

  test("review logging updates SM-2 state, daily stats, streak, and widget payload", () => {
    const store = new FlashcardStore(":memory:");
    const deck = store.createDeck({ name: "Physics" });
    const card = store.createCard(deck.id, { front: "F = ?", back: "m * a" });

    // Simulate 3 consecutive review days ending 2026-10-03
    store.recordReview({
      cardId: card.id,
      rating: 3,
      localDate: "2026-10-01",
      now: new Date("2026-10-01T10:00:00.000Z"),
    });
    store.recordReview({
      cardId: card.id,
      rating: 3,
      localDate: "2026-10-02",
      now: new Date("2026-10-02T10:00:00.000Z"),
    });
    const finalRev = store.recordReview({
      cardId: card.id,
      rating: 4,
      mode: "quiz",
      score: 95,
      localDate: "2026-10-03",
      now: new Date("2026-10-03T10:00:00.000Z"),
    });

    expect(finalRev.card.repetitions).toBe(3);
    expect(finalRev.card.mastery).toBe("mastered");
    expect(finalRev.log.mode).toBe("quiz");
    expect(finalRev.log.score).toBe(95);
    expect(finalRev.stats.streakDays).toBe(3);
    expect(finalRev.stats.reviewedToday).toBe(1);
    expect(finalRev.stats.accuracyToday).toBe(100);

    store.setDailyGoal(30);
    expect(store.getDailyGoal()).toBe(30);

    const widget = store.buildWidgetPayload(new Date("2026-10-03T11:00:00.000Z")) as {
      ok: boolean;
      items: { text: string }[];
      blocks: { type: string; label: Record<string, string> }[];
    };
    expect(widget.ok).toBe(true);
    expect(widget.items.length).toBeGreaterThanOrEqual(2);
    expect(widget.blocks.length).toBe(4);
    expect(widget.blocks[0]!.type).toBe("metric");
    expect(widget.blocks[1]!.type).toBe("progress");
    store.close();
  });
});
