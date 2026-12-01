import {
  generateFlashcards,
  generateMnemonicHint,
  generateSituationalQuiz,
  gradeQuizAnswer,
  type AskFn,
  type Difficulty,
} from "./ai.ts";
import type { CardInput, FlashcardStore } from "./db.ts";
import type { Rating } from "./sm2.ts";
import { exportDeckAsJson, exportDeckAsTsv, parseImportedDeck } from "./transfer.ts";

function json(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

function badRequest(error: string): Response {
  return json({ ok: false, error }, 400);
}

function notFound(error = "Not found"): Response {
  return json({ ok: false, error }, 404);
}

async function readBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new Error("Expected JSON object");
    }
    return body as Record<string, unknown>;
  } catch {
    throw new Error("Invalid JSON request body");
  }
}

function handleAiError(err: unknown): Response {
  const message = err instanceof Error ? err.message : String(err);
  const missingSpaceEnv = /SPACE_API_URL|SPACE_APP_TOKEN/i.test(message);
  return json(
    {
      ok: false,
      code: missingSpaceEnv ? "AI_UNCONFIGURED" : "AI_ERROR",
      error: message,
    },
    missingSpaceEnv ? 503 : 502,
  );
}

function safeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9\u4e00-\u9fff._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "deck";
}

export function createApiHandler(store: FlashcardStore, askFn: AskFn): (req: Request) => Promise<Response> {
  return async (req: Request): Promise<Response> => {
    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method.toUpperCase();

    try {
      if (method === "GET" && path === "/healthz") {
        return new Response("ok", { status: 200, headers: { "content-type": "text/plain; charset=utf-8" } });
      }

      if (method === "GET" && path === "/api/widget") {
        return json(store.buildWidgetPayload());
      }

      if (method === "GET" && path === "/api/stats") {
        const localDate = url.searchParams.get("date") ?? undefined;
        return json({ ok: true, stats: store.getStats({ localDate }) });
      }

      if (method === "PATCH" && path === "/api/settings") {
        const body = await readBody(req);
        const goal = Number(body.dailyGoal);
        if (!Number.isFinite(goal) || goal < 1 || goal > 500) {
          return badRequest("dailyGoal must be a number between 1 and 500");
        }
        const dailyGoal = store.setDailyGoal(goal);
        const localDate = typeof body.localDate === "string" ? body.localDate : undefined;
        return json({ ok: true, dailyGoal, stats: store.getStats({ localDate }) });
      }

      // ---- DECKS ----
      if (method === "GET" && path === "/api/decks") {
        const localDate = url.searchParams.get("date") ?? undefined;
        return json({ ok: true, decks: store.listDecks(), stats: store.getStats({ localDate }) });
      }

      if (method === "POST" && path === "/api/decks") {
        const body = await readBody(req);
        const name = typeof body.name === "string" ? body.name : "";
        if (!name.trim()) return badRequest("Deck name is required");
        const deck = store.createDeck({
          name,
          description: typeof body.description === "string" ? body.description : "",
          color: typeof body.color === "string" ? body.color : "indigo",
        });
        return json({ ok: true, deck }, 201);
      }

      const deckExportMatch = path.match(/^\/api\/decks\/([^/]+)\/export$/);
      if (method === "GET" && deckExportMatch) {
        const deckId = decodeURIComponent(deckExportMatch[1]!);
        const deck = store.getDeck(deckId);
        if (!deck) return notFound("Deck not found");
        const cards = store.listCards({ deckId });
        const fmt = (url.searchParams.get("format") ?? "json").toLowerCase();
        const slug = safeFilename(deck.name);
        if (fmt === "tsv") {
          return new Response(exportDeckAsTsv(cards), {
            status: 200,
            headers: {
              "content-type": "text/tab-separated-values; charset=utf-8",
              "content-disposition": `attachment; filename="${slug}.tsv"`,
            },
          });
        }
        return new Response(exportDeckAsJson(deck, cards), {
          status: 200,
          headers: {
            "content-type": "application/json; charset=utf-8",
            "content-disposition": `attachment; filename="${slug}.json"`,
          },
        });
      }

      const deckImportMatch = path.match(/^\/api\/decks\/([^/]+)\/import$/);
      if (method === "POST" && deckImportMatch) {
        const deckId = decodeURIComponent(deckImportMatch[1]!);
        const deck = store.getDeck(deckId);
        if (!deck) return notFound("Deck not found");
        const body = await readBody(req);
        const content = typeof body.content === "string" ? body.content : "";
        const format = body.format === "json" || body.format === "tsv" ? body.format : "auto";
        const parsed = parseImportedDeck(content, format);
        if (parsed.cards.length === 0) return badRequest("No valid cards found to import");
        const created = store.createCardsBulk(deckId, parsed.cards);
        return json({ ok: true, deck, importedCount: created.length, cards: created }, 201);
      }

      if (method === "POST" && path === "/api/import") {
        const body = await readBody(req);
        const content = typeof body.content === "string" ? body.content : "";
        const format = body.format === "json" || body.format === "tsv" ? body.format : "auto";
        const parsed = parseImportedDeck(content, format);
        if (parsed.cards.length === 0) return badRequest("No valid cards found to import");
        const targetDeckId = typeof body.deckId === "string" && body.deckId.trim() ? body.deckId.trim() : null;
        let deck = targetDeckId ? store.getDeck(targetDeckId) : null;
        if (targetDeckId && !deck) return notFound("Target deck not found");
        if (!deck) {
          const fallbackName =
            (typeof body.deckName === "string" && body.deckName.trim()) ||
            parsed.deckName ||
            `Imported Deck (${new Date().toISOString().slice(0, 10)})`;
          deck = store.createDeck({
            name: fallbackName,
            description:
              (typeof body.deckDescription === "string" && body.deckDescription.trim()) ||
              parsed.deckDescription ||
              "",
          });
        }
        const created = store.createCardsBulk(deck.id, parsed.cards);
        return json({ ok: true, deck, importedCount: created.length, cards: created }, 201);
      }

      const deckMatch = path.match(/^\/api\/decks\/([^/]+)$/);
      if (deckMatch) {
        const deckId = decodeURIComponent(deckMatch[1]!);
        if (method === "GET") {
          const deck = store.getDeck(deckId);
          if (!deck) return notFound("Deck not found");
          return json({ ok: true, deck, cards: store.listCards({ deckId }) });
        }
        if (method === "PATCH") {
          const body = await readBody(req);
          const updated = store.updateDeck(deckId, {
            name: typeof body.name === "string" ? body.name : undefined,
            description: typeof body.description === "string" ? body.description : undefined,
            color: typeof body.color === "string" ? body.color : undefined,
          });
          if (!updated) return notFound("Deck not found");
          return json({ ok: true, deck: updated });
        }
        if (method === "DELETE") {
          const ok = store.deleteDeck(deckId);
          if (!ok) return notFound("Deck not found");
          return json({ ok: true });
        }
      }

      // ---- CARDS ----
      if (method === "GET" && path === "/api/cards") {
        const deckId = url.searchParams.get("deckId") || undefined;
        const query = url.searchParams.get("q") || undefined;
        const rawFilter = url.searchParams.get("filter") || "all";
        const filter = (["all", "due", "new", "learning", "mastered"].includes(rawFilter) ? rawFilter : "all") as
          | "all"
          | "due"
          | "new"
          | "learning"
          | "mastered";
        return json({ ok: true, cards: store.listCards({ deckId, query, filter }) });
      }

      if (method === "POST" && path === "/api/cards") {
        const body = await readBody(req);
        const deckId = typeof body.deckId === "string" ? body.deckId.trim() : "";
        if (!deckId) return badRequest("deckId is required");
        if (!store.getDeck(deckId)) return notFound("Deck not found");

        if (Array.isArray(body.cards)) {
          const inputs: CardInput[] = body.cards
            .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
            .map((item) => ({
              front: typeof item.front === "string" ? item.front : "",
              back: typeof item.back === "string" ? item.back : "",
              hint: typeof item.hint === "string" ? item.hint : "",
              explanation: typeof item.explanation === "string" ? item.explanation : "",
              tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
              sourceExcerpt: typeof item.sourceExcerpt === "string" ? item.sourceExcerpt : "",
            }));
          const created = store.createCardsBulk(deckId, inputs);
          if (created.length === 0) return badRequest("No valid cards provided");
          return json({ ok: true, cards: created, count: created.length }, 201);
        }

        const front = typeof body.front === "string" ? body.front : "";
        const back = typeof body.back === "string" ? body.back : "";
        if (!front.trim() || !back.trim()) return badRequest("Card front and back are required");
        const card = store.createCard(deckId, {
          front,
          back,
          hint: typeof body.hint === "string" ? body.hint : "",
          explanation: typeof body.explanation === "string" ? body.explanation : "",
          tags: Array.isArray(body.tags) ? body.tags.map(String) : [],
          sourceExcerpt: typeof body.sourceExcerpt === "string" ? body.sourceExcerpt : "",
        });
        return json({ ok: true, card }, 201);
      }

      const cardMatch = path.match(/^\/api\/cards\/([^/]+)$/);
      if (cardMatch) {
        const cardId = decodeURIComponent(cardMatch[1]!);
        if (method === "GET") {
          const card = store.getCard(cardId);
          if (!card) return notFound("Card not found");
          return json({ ok: true, card });
        }
        if (method === "PATCH") {
          const body = await readBody(req);
          const updated = store.updateCard(cardId, {
            deckId: typeof body.deckId === "string" ? body.deckId : undefined,
            front: typeof body.front === "string" ? body.front : undefined,
            back: typeof body.back === "string" ? body.back : undefined,
            hint: typeof body.hint === "string" ? body.hint : undefined,
            explanation: typeof body.explanation === "string" ? body.explanation : undefined,
            tags: Array.isArray(body.tags) ? body.tags.map(String) : undefined,
            sourceExcerpt: typeof body.sourceExcerpt === "string" ? body.sourceExcerpt : undefined,
          });
          if (!updated) return notFound("Card not found");
          return json({ ok: true, card: updated });
        }
        if (method === "DELETE") {
          const ok = store.deleteCard(cardId);
          if (!ok) return notFound("Card not found");
          return json({ ok: true });
        }
      }

      // ---- STUDY & REVIEW ----
      if (method === "GET" && path === "/api/study/queue") {
        const deckId = url.searchParams.get("deckId") || undefined;
        const cram = url.searchParams.get("cram") === "1" || url.searchParams.get("cram") === "true";
        const limit = Number(url.searchParams.get("limit")) || 50;
        const cards = store.getStudyQueue({ deckId, cram, limit });
        return json({ ok: true, cards });
      }

      if (method === "POST" && path === "/api/review") {
        const body = await readBody(req);
        const cardId = typeof body.cardId === "string" ? body.cardId.trim() : "";
        const rating = Number(body.rating);
        if (!cardId) return badRequest("cardId is required");
        if (![1, 2, 3, 4].includes(rating)) return badRequest("rating must be 1, 2, 3, or 4");
        if (!store.getCard(cardId)) return notFound("Card not found");
        const result = store.recordReview({
          cardId,
          rating: rating as Rating,
          durationMs: typeof body.durationMs === "number" ? body.durationMs : 0,
          mode: body.mode === "quiz" ? "quiz" : "flip",
          score: typeof body.score === "number" ? body.score : null,
          localDate: typeof body.localDate === "string" ? body.localDate : undefined,
        });
        return json({ ok: true, ...result });
      }

      // ---- AI ENDPOINTS ----
      if (method === "POST" && path === "/api/ai/generate") {
        const body = await readBody(req);
        const rawText = typeof body.text === "string" ? body.text.trim() : "";
        const files = Array.isArray(body.files) ? body.files : [];
        const sections: string[] = [];
        if (rawText) sections.push(rawText);
        for (const f of files.slice(0, 10)) {
          if (!f || typeof f !== "object") continue;
          const fileObj = f as Record<string, unknown>;
          const name = typeof fileObj.name === "string" ? fileObj.name.trim() : "attachment";
          const content = typeof fileObj.content === "string" ? fileObj.content.trim() : "";
          if (content) {
            sections.push(`--- File: ${name} ---\n${content}`);
          }
        }
        const combined = sections.join("\n\n").trim();
        if (!combined) return badRequest("Please paste notes or attach a text file first.");

        const count = Number(body.count) || 8;
        const diffRaw = typeof body.difficulty === "string" ? body.difficulty : "standard";
        const difficulty: Difficulty = (["foundational", "standard", "advanced"].includes(diffRaw)
          ? diffRaw
          : "standard") as Difficulty;

        try {
          const result = await generateFlashcards(askFn, { sourceText: combined, count, difficulty });
          return json({ ok: true, ...result });
        } catch (err) {
          return handleAiError(err);
        }
      }

      if (method === "POST" && path === "/api/ai/quiz") {
        const body = await readBody(req);
        const cardId = typeof body.cardId === "string" ? body.cardId.trim() : "";
        const deckId = typeof body.deckId === "string" ? body.deckId.trim() : "";

        let card = cardId ? store.getCard(cardId) : null;
        if (!card) {
          const candidates = store.getStudyQueue({ deckId: deckId || undefined, cram: false, limit: 20 });
          const pool = candidates.length > 0 ? candidates : store.listCards({ deckId: deckId || undefined });
          if (pool.length === 0) return badRequest("No cards available to quiz in this deck.");
          card = pool[Math.floor(Math.random() * pool.length)]!;
        }
        const deck = store.getDeck(card.deckId);
        try {
          const quiz = await generateSituationalQuiz(askFn, {
            deckName: deck?.name ?? "Study Deck",
            card,
          });
          return json({ ok: true, card, quiz });
        } catch (err) {
          return handleAiError(err);
        }
      }

      if (method === "POST" && path === "/api/ai/grade") {
        const body = await readBody(req);
        const cardId = typeof body.cardId === "string" ? body.cardId.trim() : "";
        const question = typeof body.question === "string" ? body.question.trim() : "";
        const userAnswer = typeof body.userAnswer === "string" ? body.userAnswer.trim() : "";
        if (!cardId || !question || !userAnswer) {
          return badRequest("cardId, question, and userAnswer are required");
        }
        const card = store.getCard(cardId);
        if (!card) return notFound("Card not found");
        try {
          const result = await gradeQuizAnswer(askFn, {
            card,
            scenario: typeof body.scenario === "string" ? body.scenario : "",
            question,
            rubricPoints: Array.isArray(body.rubricPoints) ? body.rubricPoints.map(String) : [],
            userAnswer,
          });
          return json({ ok: true, result });
        } catch (err) {
          return handleAiError(err);
        }
      }

      if (method === "POST" && path === "/api/ai/hint") {
        const body = await readBody(req);
        const cardId = typeof body.cardId === "string" ? body.cardId.trim() : "";
        if (!cardId) return badRequest("cardId is required");
        const card = store.getCard(cardId);
        if (!card) return notFound("Card not found");
        try {
          const result = await generateMnemonicHint(askFn, { card });
          return json({ ok: true, result });
        } catch (err) {
          return handleAiError(err);
        }
      }

      return notFound("Route not found");
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/required|invalid|cannot be empty|not found|unsupported|no valid/i.test(msg)) {
        return badRequest(msg);
      }
      return json({ ok: false, error: msg }, 500);
    }
  };
}
