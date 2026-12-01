import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { classifyMastery, isCardDue, previewRatings, scheduleReview, type MasteryStatus, type Rating } from "./sm2.ts";

export interface DeckRow {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeckSummary extends DeckRow {
  totalCards: number;
  dueCards: number;
  newCards: number;
  learningCards: number;
  masteredCards: number;
}

export interface CardRecord {
  id: string;
  deckId: string;
  front: string;
  back: string;
  hint: string;
  explanation: string;
  tags: string[];
  sourceExcerpt: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  dueAt: string;
  lastReviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  mastery: MasteryStatus;
  isDue: boolean;
  previews: ReturnType<typeof previewRatings>;
}

export interface ReviewLogRecord {
  id: string;
  cardId: string;
  deckId: string;
  rating: Rating;
  prevIntervalDays: number;
  newIntervalDays: number;
  prevEaseFactor: number;
  newEaseFactor: number;
  durationMs: number;
  mode: "flip" | "quiz";
  score: number | null;
  reviewedAt: string;
  reviewedDate: string;
}

export interface StudyStats {
  dueToday: number;
  reviewedToday: number;
  dailyGoal: number;
  streakDays: number;
  totalDecks: number;
  totalCards: number;
  accuracyToday: number | null;
  mastery: {
    new: number;
    learning: number;
    mastered: number;
  };
  last7Days: { date: string; count: number }[];
}

export interface CardInput {
  front: string;
  back: string;
  hint?: string;
  explanation?: string;
  tags?: string[];
  sourceExcerpt?: string;
}

export function resolveDbPath(): string {
  const dataDir = process.env.SPACE_APP_DATA_DIR?.trim();
  if (dataDir) {
    return join(dataDir, "flashcard-coach.db");
  }
  return join(import.meta.dir, "..", ".data", "flashcard-coach.db");
}

function makeId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

function isoDateUTC(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function sanitizeDateString(raw?: string, fallback: Date = new Date()): string {
  if (raw && /^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  return isoDateUTC(fallback);
}

function shiftDateString(ymd: string, deltaDays: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y!, m! - 1, d! + deltaDays));
  return isoDateUTC(dt);
}

function parseTags(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map((v) => String(v).trim()).filter(Boolean);
  } catch {
    // ignore malformed json
  }
  return [];
}

function normalizeTags(tags?: string[]): string[] {
  if (!Array.isArray(tags)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const tag of tags) {
    const clean = String(tag ?? "").trim().slice(0, 32);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= 12) break;
  }
  return out;
}

const DECK_COLORS = new Set(["indigo", "emerald", "amber", "rose", "sky", "violet"]);

function normalizeColor(color?: string): string {
  return color && DECK_COLORS.has(color) ? color : "indigo";
}

interface RawCardRow {
  id: string;
  deck_id: string;
  front: string;
  back: string;
  hint: string;
  explanation: string;
  tags: string;
  source_excerpt: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  lapses: number;
  due_at: string;
  last_reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

interface RawDeckRow {
  id: string;
  name: string;
  description: string;
  color: string;
  created_at: string;
  updated_at: string;
}

const STARTER_DECK = {
  name: "Effective Learning · 高效学习法",
  description: "Bilingual starter deck covering spaced repetition, active recall, and cognitive science essentials. 涵盖间隔重复与主动回忆核心原理的双语入门牌组。",
  color: "indigo",
  cards: [
    {
      front: "What is the Testing Effect (Retrieval Practice)?\n什么是「测试效应」（提取练习）？",
      back: "Actively recalling information from memory strengthens long-term retention far more than passively re-reading or highlighting.\n主动从记忆中提取知识，比被动重读或划重点更能显著强化长期记忆。",
      hint: "Think about what happens to neural pathways when you pull an answer out vs. reading it again. 想想「主动提取」和「再次浏览」的区别。",
      explanation: "Each successful retrieval reconstructs and reinforces memory traces (Roediger & Karpicke, 2006). Even struggling briefly before seeing the answer boosts later encoding.",
      tags: ["memory", "active-recall", "学习科学"],
      sourceExcerpt: "Roediger & Karpicke (2006): Testing improves long-term retention over repeated study.",
    },
    {
      front: "Why does the Spacing Effect beat cramming?\n为什么「间隔效应」优于考前突击？",
      back: "Reviewing right before you forget forces deeper memory consolidation and flattens the Ebbinghaus forgetting curve.\n在即将遗忘的临界点进行复习，能促使大脑更深层地巩固记忆，从而拉平艾宾浩斯遗忘曲线。",
      hint: "Ebbinghaus forgetting curve + optimal review timing. 艾宾浩斯遗忘曲线与最佳复习时机。",
      explanation: "SM-2 schedules intervals (1d → 6d → 15d → ...) that expand as your recall stability grows, minimizing total review time while keeping retention high.",
      tags: ["sm-2", "spacing", "间隔重复"],
      sourceExcerpt: "Spaced practice yields durable retention with less total study time than massed practice.",
    },
    {
      front: "How does the SM-2 Ease Factor (EF) adapt to your ratings?\nSM-2 算法中的难度系数（Ease Factor）如何随评分变化？",
      back: "Starts at 2.5 (floor 1.3). Rating Again/Hard lowers EF so intervals grow slower; Easy raises EF so well-known cards spread out faster.\n默认初始值为 2.5（最低 1.3）。选「重来/困难」会降低 EF 缩短间隔；选「简单」会提高 EF，让熟练卡片拉长间隔。",
      hint: "EF is the multiplier applied to your previous interval on subsequent Good reviews. 它是后续复习间隔的乘数。",
      explanation: "Because difficult concepts earn a lower EF, you naturally spend more energy on weak spots while mastered concepts quietly fade to months-long intervals.",
      tags: ["sm-2", "algorithm", "算法"],
      sourceExcerpt: "SuperMemo-2 scales intervals by EF, clamped at a minimum of 1.3.",
    },
    {
      front: "What is Desirable Difficulty in learning?\n学习中的「必要难度」（Desirable Difficulty）指什么？",
      back: "Conditions that feel harder during practice (like self-quizzing, spacing, or interleaving) yet produce stronger transfer and long-term mastery.\n在练习时感觉更费力（如自测、间隔、穿插练习），却能带来更牢固记忆和更强迁移能力的学习条件。",
      hint: "Coined by Robert Bjork — fluency during reading is often an illusion of competence. 流畅阅读常带来「掌握错觉」。",
      explanation: "If studying feels effortless, you are usually testing recognition rather than recall. Adding slight retrieval friction signals the brain that the knowledge is worth keeping.",
      tags: ["cognition", "bjork", "认知科学"],
      sourceExcerpt: "Bjork (1994): Conditions that slow apparent acquisition often enhance long-term retention.",
    },
    {
      front: "How does the Feynman Technique reveal knowledge gaps?\n「费曼学习法」如何暴露知识盲区？",
      back: "By explaining a concept aloud or in writing using plain, jargon-free language as if teaching a beginner—wherever your explanation stalls is a real gap.\n用通俗无术语的语言把概念讲给初学者听；凡是卡壳或含糊的地方，就是真正的理解盲区。",
      hint: "Try explaining the idea without hiding behind buzzwords. 试着抛开专业术语解释它。",
      explanation: "Combining flashcards with situational AI quizzes puts the Feynman Technique into daily practice: you must apply the concept in a fresh scenario, not recite a memorized phrase.",
      tags: ["feynman", "understanding", "费曼技巧"],
      sourceExcerpt: "If you cannot explain it simply, you do not yet understand it deeply.",
    },
    {
      front: "What is Interleaving vs. Blocked Practice?\n「穿插练习」与「集中块状练习」有何区别？",
      back: "Blocked practice repeats one problem type (AAA BBB CCC), while interleaving mixes related topics (ABC BCA CAB), improving discrimination and real-world problem selection.\n块状练习连续刷同一题型（AAA BBB），穿插练习混合相关主题（ABC BCA），能显著提升辨别问题类型与实战选题能力。",
      hint: "In real exams and work, nobody labels which chapter a problem belongs to. 现实问题从不标明属于哪一章。",
      explanation: "Interleaving forces your brain to choose *which* strategy applies before executing it—the exact skill needed in exams, interviews, and engineering decisions.",
      tags: ["interleaving", "transfer", "迁移能力"],
      sourceExcerpt: "Interleaved practice strengthens discriminative contrast between related concepts.",
    },
  ],
};

export class FlashcardStore {
  readonly db: Database;

  constructor(dbPath: string = resolveDbPath()) {
    if (dbPath !== ":memory:") {
      mkdirSync(dirname(dbPath), { recursive: true });
    }
    this.db = new Database(dbPath, { create: true });
    this.init();
  }

  private init(): void {
    this.db.exec("PRAGMA journal_mode = WAL;");
    this.db.exec("PRAGMA foreign_keys = ON;");

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS decks (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        color TEXT NOT NULL DEFAULT 'indigo',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS cards (
        id TEXT PRIMARY KEY,
        deck_id TEXT NOT NULL REFERENCES decks(id) ON DELETE CASCADE,
        front TEXT NOT NULL,
        back TEXT NOT NULL,
        hint TEXT NOT NULL DEFAULT '',
        explanation TEXT NOT NULL DEFAULT '',
        tags TEXT NOT NULL DEFAULT '[]',
        source_excerpt TEXT NOT NULL DEFAULT '',
        ease_factor REAL NOT NULL DEFAULT 2.5,
        interval_days REAL NOT NULL DEFAULT 0,
        repetitions INTEGER NOT NULL DEFAULT 0,
        lapses INTEGER NOT NULL DEFAULT 0,
        due_at TEXT NOT NULL,
        last_reviewed_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_cards_deck_id ON cards(deck_id);
      CREATE INDEX IF NOT EXISTS idx_cards_due_at ON cards(due_at);

      CREATE TABLE IF NOT EXISTS review_logs (
        id TEXT PRIMARY KEY,
        card_id TEXT NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
        deck_id TEXT NOT NULL REFERENCES decks(id) ON DELETE CASCADE,
        rating INTEGER NOT NULL,
        prev_interval_days REAL NOT NULL,
        new_interval_days REAL NOT NULL,
        prev_ease_factor REAL NOT NULL,
        new_ease_factor REAL NOT NULL,
        duration_ms INTEGER NOT NULL DEFAULT 0,
        mode TEXT NOT NULL DEFAULT 'flip',
        score INTEGER,
        reviewed_at TEXT NOT NULL,
        reviewed_date TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_review_logs_date ON review_logs(reviewed_date);
      CREATE INDEX IF NOT EXISTS idx_review_logs_card ON review_logs(card_id);

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    this.seedIfEmpty();
  }

  private seedIfEmpty(): void {
    const seeded = this.db.query("SELECT value FROM settings WHERE key = 'seeded'").get() as { value: string } | null;
    if (seeded) return;

    const countRow = this.db.query("SELECT COUNT(*) as c FROM decks").get() as { c: number };
    if (countRow.c === 0) {
      const deck = this.createDeck({
        name: STARTER_DECK.name,
        description: STARTER_DECK.description,
        color: STARTER_DECK.color,
      });
      this.createCardsBulk(deck.id, STARTER_DECK.cards);
    }
    this.db.query("INSERT OR REPLACE INTO settings (key, value) VALUES ('seeded', '1')").run();
    const goalRow = this.db.query("SELECT value FROM settings WHERE key = 'daily_goal'").get();
    if (!goalRow) {
      this.db.query("INSERT OR REPLACE INTO settings (key, value) VALUES ('daily_goal', '20')").run();
    }
  }

  close(): void {
    this.db.close();
  }

  private mapDeck(row: RawDeckRow): DeckRow {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      color: row.color,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private mapCard(row: RawCardRow, now: Date = new Date()): CardRecord {
    const state = {
      easeFactor: row.ease_factor,
      intervalDays: row.interval_days,
      repetitions: row.repetitions,
      lapses: row.lapses,
      dueAt: row.due_at,
      lastReviewedAt: row.last_reviewed_at,
    };
    return {
      id: row.id,
      deckId: row.deck_id,
      front: row.front,
      back: row.back,
      hint: row.hint,
      explanation: row.explanation,
      tags: parseTags(row.tags),
      sourceExcerpt: row.source_excerpt,
      ...state,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      mastery: classifyMastery(state),
      isDue: isCardDue(state, now),
      previews: previewRatings(state, now),
    };
  }

  listDecks(now: Date = new Date()): DeckSummary[] {
    const deckRows = this.db.query("SELECT * FROM decks ORDER BY updated_at DESC, created_at DESC").all() as RawDeckRow[];
    const cardRows = this.db
      .query("SELECT deck_id, repetitions, interval_days, due_at, last_reviewed_at FROM cards")
      .all() as Pick<RawCardRow, "deck_id" | "repetitions" | "interval_days" | "due_at" | "last_reviewed_at">[];

    const counts = new Map<string, { total: number; due: number; newC: number; learning: number; mastered: number }>();
    for (const c of cardRows) {
      let bucket = counts.get(c.deck_id);
      if (!bucket) {
        bucket = { total: 0, due: 0, newC: 0, learning: 0, mastered: 0 };
        counts.set(c.deck_id, bucket);
      }
      bucket.total++;
      const state = {
        repetitions: c.repetitions,
        intervalDays: c.interval_days,
        dueAt: c.due_at,
        lastReviewedAt: c.last_reviewed_at,
      };
      if (isCardDue(state, now)) bucket.due++;
      const mastery = classifyMastery(state);
      if (mastery === "new") bucket.newC++;
      else if (mastery === "mastered") bucket.mastered++;
      else bucket.learning++;
    }

    return deckRows.map((row) => {
      const b = counts.get(row.id) ?? { total: 0, due: 0, newC: 0, learning: 0, mastered: 0 };
      return {
        ...this.mapDeck(row),
        totalCards: b.total,
        dueCards: b.due,
        newCards: b.newC,
        learningCards: b.learning,
        masteredCards: b.mastered,
      };
    });
  }

  getDeck(id: string): DeckRow | null {
    const row = this.db.query("SELECT * FROM decks WHERE id = ?").get(id) as RawDeckRow | null;
    return row ? this.mapDeck(row) : null;
  }

  createDeck(input: { name: string; description?: string; color?: string }, now: Date = new Date()): DeckRow {
    const name = input.name.trim();
    if (!name) throw new Error("Deck name is required");
    const id = makeId("deck");
    const ts = now.toISOString();
    const description = (input.description ?? "").trim().slice(0, 500);
    const color = normalizeColor(input.color);
    this.db
      .query("INSERT INTO decks (id, name, description, color, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)")
      .run(id, name.slice(0, 120), description, color, ts, ts);
    return { id, name: name.slice(0, 120), description, color, createdAt: ts, updatedAt: ts };
  }

  updateDeck(id: string, patch: { name?: string; description?: string; color?: string }, now: Date = new Date()): DeckRow | null {
    const existing = this.getDeck(id);
    if (!existing) return null;
    const name = patch.name !== undefined ? patch.name.trim() : existing.name;
    if (!name) throw new Error("Deck name cannot be empty");
    const description = patch.description !== undefined ? patch.description.trim().slice(0, 500) : existing.description;
    const color = patch.color !== undefined ? normalizeColor(patch.color) : existing.color;
    const updatedAt = now.toISOString();
    this.db
      .query("UPDATE decks SET name = ?, description = ?, color = ?, updated_at = ? WHERE id = ?")
      .run(name.slice(0, 120), description, color, updatedAt, id);
    return { ...existing, name: name.slice(0, 120), description, color, updatedAt };
  }

  deleteDeck(id: string): boolean {
    const res = this.db.query("DELETE FROM decks WHERE id = ?").run(id);
    return res.changes > 0;
  }

  getCard(id: string, now: Date = new Date()): CardRecord | null {
    const row = this.db.query("SELECT * FROM cards WHERE id = ?").get(id) as RawCardRow | null;
    return row ? this.mapCard(row, now) : null;
  }

  listCards(opts: { deckId?: string; query?: string; filter?: "all" | "due" | "new" | "learning" | "mastered"; now?: Date } = {}): CardRecord[] {
    const now = opts.now ?? new Date();
    const rows = opts.deckId
      ? (this.db.query("SELECT * FROM cards WHERE deck_id = ? ORDER BY created_at DESC").all(opts.deckId) as RawCardRow[])
      : (this.db.query("SELECT * FROM cards ORDER BY created_at DESC").all() as RawCardRow[]);

    let cards = rows.map((r) => this.mapCard(r, now));
    const q = opts.query?.trim().toLowerCase();
    if (q) {
      cards = cards.filter(
        (c) =>
          c.front.toLowerCase().includes(q) ||
          c.back.toLowerCase().includes(q) ||
          c.hint.toLowerCase().includes(q) ||
          c.explanation.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }

    const filter = opts.filter ?? "all";
    if (filter === "due") cards = cards.filter((c) => c.isDue);
    else if (filter === "new") cards = cards.filter((c) => c.mastery === "new");
    else if (filter === "learning") cards = cards.filter((c) => c.mastery === "learning");
    else if (filter === "mastered") cards = cards.filter((c) => c.mastery === "mastered");

    return cards;
  }

  createCard(deckId: string, input: CardInput, now: Date = new Date()): CardRecord {
    const deck = this.getDeck(deckId);
    if (!deck) throw new Error("Deck not found");
    const front = input.front.trim();
    const back = input.back.trim();
    if (!front || !back) throw new Error("Card front and back are required");
    const id = makeId("card");
    const ts = now.toISOString();
    const tags = normalizeTags(input.tags);
    this.db
      .query(
        `INSERT INTO cards (
          id, deck_id, front, back, hint, explanation, tags, source_excerpt,
          ease_factor, interval_days, repetitions, lapses, due_at, last_reviewed_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 2.5, 0, 0, 0, ?, NULL, ?, ?)`,
      )
      .run(
        id,
        deckId,
        front.slice(0, 4000),
        back.slice(0, 4000),
        (input.hint ?? "").trim().slice(0, 1500),
        (input.explanation ?? "").trim().slice(0, 3000),
        JSON.stringify(tags),
        (input.sourceExcerpt ?? "").trim().slice(0, 1500),
        ts,
        ts,
        ts,
      );
    this.db.query("UPDATE decks SET updated_at = ? WHERE id = ?").run(ts, deckId);
    return this.getCard(id, now)!;
  }

  createCardsBulk(deckId: string, inputs: CardInput[], now: Date = new Date()): CardRecord[] {
    const deck = this.getDeck(deckId);
    if (!deck) throw new Error("Deck not found");
    const createdIds: string[] = [];
    const insertStmt = this.db.query(
      `INSERT INTO cards (
        id, deck_id, front, back, hint, explanation, tags, source_excerpt,
        ease_factor, interval_days, repetitions, lapses, due_at, last_reviewed_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 2.5, 0, 0, 0, ?, NULL, ?, ?)`,
    );

    const tx = this.db.transaction(() => {
      let idx = 0;
      for (const input of inputs) {
        const front = (input.front ?? "").trim();
        const back = (input.back ?? "").trim();
        if (!front || !back) continue;
        const id = makeId("card");
        const ts = new Date(now.getTime() + idx).toISOString();
        idx++;
        const tags = normalizeTags(input.tags);
        insertStmt.run(
          id,
          deckId,
          front.slice(0, 4000),
          back.slice(0, 4000),
          (input.hint ?? "").trim().slice(0, 1500),
          (input.explanation ?? "").trim().slice(0, 3000),
          JSON.stringify(tags),
          (input.sourceExcerpt ?? "").trim().slice(0, 1500),
          ts,
          ts,
          ts,
        );
        createdIds.push(id);
      }
      if (createdIds.length > 0) {
        this.db.query("UPDATE decks SET updated_at = ? WHERE id = ?").run(now.toISOString(), deckId);
      }
    });
    tx();
    return createdIds.map((id) => this.getCard(id, now)!);
  }

  updateCard(
    id: string,
    patch: Partial<CardInput> & { deckId?: string },
    now: Date = new Date(),
  ): CardRecord | null {
    const existing = this.getCard(id, now);
    if (!existing) return null;
    const deckId = patch.deckId ?? existing.deckId;
    if (patch.deckId && !this.getDeck(patch.deckId)) throw new Error("Target deck not found");
    const front = patch.front !== undefined ? patch.front.trim() : existing.front;
    const back = patch.back !== undefined ? patch.back.trim() : existing.back;
    if (!front || !back) throw new Error("Card front and back cannot be empty");
    const hint = patch.hint !== undefined ? patch.hint.trim().slice(0, 1500) : existing.hint;
    const explanation = patch.explanation !== undefined ? patch.explanation.trim().slice(0, 3000) : existing.explanation;
    const tags = patch.tags !== undefined ? normalizeTags(patch.tags) : existing.tags;
    const sourceExcerpt = patch.sourceExcerpt !== undefined ? patch.sourceExcerpt.trim().slice(0, 1500) : existing.sourceExcerpt;
    const updatedAt = now.toISOString();

    this.db
      .query(
        `UPDATE cards
         SET deck_id = ?, front = ?, back = ?, hint = ?, explanation = ?, tags = ?, source_excerpt = ?, updated_at = ?
         WHERE id = ?`,
      )
      .run(deckId, front.slice(0, 4000), back.slice(0, 4000), hint, explanation, JSON.stringify(tags), sourceExcerpt, updatedAt, id);
    this.db.query("UPDATE decks SET updated_at = ? WHERE id = ?").run(updatedAt, deckId);
    return this.getCard(id, now);
  }

  deleteCard(id: string): boolean {
    const res = this.db.query("DELETE FROM cards WHERE id = ?").run(id);
    return res.changes > 0;
  }

  getStudyQueue(opts: { deckId?: string; cram?: boolean; limit?: number; now?: Date } = {}): CardRecord[] {
    const now = opts.now ?? new Date();
    const limit = Math.max(1, Math.min(200, opts.limit ?? 50));
    const cards = this.listCards({ deckId: opts.deckId, now });

    const queue = opts.cram ? [...cards] : cards.filter((c) => c.isDue);
    // Prioritize reviewed-but-due cards (oldest due first), then new cards (oldest created first)
    queue.sort((a, b) => {
      const aNew = a.mastery === "new" ? 1 : 0;
      const bNew = b.mastery === "new" ? 1 : 0;
      if (aNew !== bNew) return aNew - bNew;
      if (aNew === 0) return Date.parse(a.dueAt) - Date.parse(b.dueAt);
      return Date.parse(a.createdAt) - Date.parse(b.createdAt);
    });
    return queue.slice(0, limit);
  }

  recordReview(input: {
    cardId: string;
    rating: Rating;
    durationMs?: number;
    mode?: "flip" | "quiz";
    score?: number | null;
    localDate?: string;
    now?: Date;
  }): { card: CardRecord; log: ReviewLogRecord; stats: StudyStats } {
    const now = input.now ?? new Date();
    const card = this.getCard(input.cardId, now);
    if (!card) throw new Error("Card not found");
    if (![1, 2, 3, 4].includes(input.rating)) throw new Error("Rating must be 1, 2, 3, or 4");

    const next = scheduleReview(
      {
        easeFactor: card.easeFactor,
        intervalDays: card.intervalDays,
        repetitions: card.repetitions,
        lapses: card.lapses,
        dueAt: card.dueAt,
        lastReviewedAt: card.lastReviewedAt,
      },
      input.rating,
      now,
    );

    const logId = makeId("rev");
    const reviewedDate = sanitizeDateString(input.localDate, now);
    const durationMs = Math.max(0, Math.min(3_600_000, Math.round(input.durationMs ?? 0)));
    const mode = input.mode === "quiz" ? "quiz" : "flip";
    const score = typeof input.score === "number" && Number.isFinite(input.score)
      ? Math.max(0, Math.min(100, Math.round(input.score)))
      : null;

    const tx = this.db.transaction(() => {
      this.db
        .query(
          `UPDATE cards
           SET ease_factor = ?, interval_days = ?, repetitions = ?, lapses = ?, due_at = ?, last_reviewed_at = ?, updated_at = ?
           WHERE id = ?`,
        )
        .run(
          next.easeFactor,
          next.intervalDays,
          next.repetitions,
          next.lapses,
          next.dueAt,
          next.lastReviewedAt,
          now.toISOString(),
          card.id,
        );

      this.db
        .query(
          `INSERT INTO review_logs (
            id, card_id, deck_id, rating, prev_interval_days, new_interval_days,
            prev_ease_factor, new_ease_factor, duration_ms, mode, score, reviewed_at, reviewed_date
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          logId,
          card.id,
          card.deckId,
          input.rating,
          card.intervalDays,
          next.intervalDays,
          card.easeFactor,
          next.easeFactor,
          durationMs,
          mode,
          score,
          now.toISOString(),
          reviewedDate,
        );
    });
    tx();

    const updatedCard = this.getCard(card.id, now)!;
    const log: ReviewLogRecord = {
      id: logId,
      cardId: card.id,
      deckId: card.deckId,
      rating: input.rating,
      prevIntervalDays: card.intervalDays,
      newIntervalDays: next.intervalDays,
      prevEaseFactor: card.easeFactor,
      newEaseFactor: next.easeFactor,
      durationMs,
      mode,
      score,
      reviewedAt: now.toISOString(),
      reviewedDate,
    };
    const stats = this.getStats({ localDate: reviewedDate, now });
    return { card: updatedCard, log, stats };
  }

  getDailyGoal(): number {
    const row = this.db.query("SELECT value FROM settings WHERE key = 'daily_goal'").get() as { value: string } | null;
    const parsed = Number(row?.value ?? 20);
    return Number.isFinite(parsed) && parsed >= 1 && parsed <= 500 ? Math.round(parsed) : 20;
  }

  setDailyGoal(goal: number): number {
    const clean = Math.max(1, Math.min(500, Math.round(goal)));
    this.db.query("INSERT OR REPLACE INTO settings (key, value) VALUES ('daily_goal', ?)").run(String(clean));
    return clean;
  }

  getStats(opts: { localDate?: string; now?: Date } = {}): StudyStats {
    const now = opts.now ?? new Date();
    const today = sanitizeDateString(opts.localDate, now);
    const decks = this.listDecks(now);

    let dueToday = 0;
    let totalCards = 0;
    let newCount = 0;
    let learningCount = 0;
    let masteredCount = 0;
    for (const d of decks) {
      dueToday += d.dueCards;
      totalCards += d.totalCards;
      newCount += d.newCards;
      learningCount += d.learningCards;
      masteredCount += d.masteredCards;
    }

    const todayLogs = this.db
      .query("SELECT rating FROM review_logs WHERE reviewed_date = ?")
      .all(today) as { rating: number }[];
    const reviewedToday = todayLogs.length;
    const passedToday = todayLogs.filter((r) => r.rating >= 3).length;
    const accuracyToday = reviewedToday > 0 ? Math.round((passedToday / reviewedToday) * 100) : null;

    // Streak calculation: consecutive days with >= 1 review ending today (or yesterday if not yet reviewed today)
    const activeDateRows = this.db
      .query("SELECT DISTINCT reviewed_date FROM review_logs ORDER BY reviewed_date DESC LIMIT 365")
      .all() as { reviewed_date: string }[];
    const dateSet = new Set(activeDateRows.map((r) => r.reviewed_date));

    let streakDays = 0;
    let cursor = dateSet.has(today) ? today : shiftDateString(today, -1);
    while (dateSet.has(cursor)) {
      streakDays++;
      cursor = shiftDateString(cursor, -1);
    }

    // Last 7 days counts
    const startDay = shiftDateString(today, -6);
    const dayCountsRows = this.db
      .query("SELECT reviewed_date, COUNT(*) as c FROM review_logs WHERE reviewed_date >= ? GROUP BY reviewed_date")
      .all(startDay) as { reviewed_date: string; c: number }[];
    const dayMap = new Map(dayCountsRows.map((r) => [r.reviewed_date, r.c]));
    const last7Days: { date: string; count: number }[] = [];
    for (let i = -6; i <= 0; i++) {
      const d = shiftDateString(today, i);
      last7Days.push({ date: d, count: dayMap.get(d) ?? 0 });
    }

    return {
      dueToday,
      reviewedToday,
      dailyGoal: this.getDailyGoal(),
      streakDays,
      totalDecks: decks.length,
      totalCards,
      accuracyToday,
      mastery: {
        new: newCount,
        learning: learningCount,
        mastered: masteredCount,
      },
      last7Days,
    };
  }

  /** Build ai-space panel widget JSON payload (docs/app-spec.md#blocks-a-state-card-instead-of-a-list). */
  buildWidgetPayload(now: Date = new Date()): Record<string, unknown> {
    const stats = this.getStats({ now });
    const decks = this.listDecks(now);
    const sortedDecks = [...decks].sort((a, b) => b.dueCards - a.dueCards || b.totalCards - a.totalCards);

    const items = [
      {
        text: `Due today: ${stats.dueToday} · Reviewed: ${stats.reviewedToday}/${stats.dailyGoal} · Streak: ${stats.streakDays}d`,
        url: "/#study",
        time: now.toISOString(),
      },
      ...sortedDecks.slice(0, 4).map((d) => ({
        text: `${d.name} · ${d.dueCards} due / ${d.totalCards} cards`,
        url: `/?deck=${encodeURIComponent(d.id)}#study`,
        time: d.updatedAt,
      })),
    ];

    const blocks = [
      {
        type: "metric",
        label: { en: "Due today", zh: "今日待复习" },
        value: stats.dueToday,
        caption: {
          en: `${stats.totalDecks} decks · ${stats.totalCards} cards`,
          zh: `${stats.totalDecks} 个牌组 · ${stats.totalCards} 张闪卡`,
        },
        tone: stats.dueToday === 0 ? "positive" : stats.dueToday > 20 ? "warning" : "neutral",
        url: "/#study",
      },
      {
        type: "progress",
        label: { en: "Daily goal", zh: "每日复习目标" },
        value: stats.reviewedToday,
        max: stats.dailyGoal,
        display: {
          en: `${stats.reviewedToday} / ${stats.dailyGoal}`,
          zh: `${stats.reviewedToday} / ${stats.dailyGoal}`,
        },
        caption: {
          en: stats.reviewedToday >= stats.dailyGoal ? "Goal reached" : `${Math.max(0, stats.dailyGoal - stats.reviewedToday)} left today`,
          zh: stats.reviewedToday >= stats.dailyGoal ? "已完成今日目标" : `今日还差 ${Math.max(0, stats.dailyGoal - stats.reviewedToday)} 张`,
        },
        tone: stats.reviewedToday >= stats.dailyGoal ? "positive" : "neutral",
        url: "/#study",
      },
      {
        type: "metric",
        label: { en: "Study streak", zh: "连续学习" },
        value: stats.streakDays,
        unit: { en: "d", zh: "天" },
        tone: stats.streakDays >= 3 ? "positive" : "neutral",
        url: "/#study",
      },
      {
        type: "status",
        label: { en: "Mastered", zh: "已掌握" },
        value: {
          en: `${stats.mastery.mastered} / ${stats.totalCards} cards`,
          zh: `${stats.mastery.mastered} / ${stats.totalCards} 张`,
        },
        tone: stats.mastery.mastered > 0 ? "positive" : "neutral",
        url: "/#cards",
      },
    ];

    return {
      ok: true,
      asOf: now.toISOString(),
      staleAfter: 600,
      items,
      blocks,
    };
  }
}
