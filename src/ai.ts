/**
 * AI prompts and resilient structured-JSON parsers for Flashcard Coach.
 * Tags used with Space model service: generate, quiz, grade, hint.
 */

import type { CardInput } from "./db.ts";
import type { Rating } from "./sm2.ts";

export type AskFn = (prompt: string, opts?: { tag?: string; system?: string; timeoutMs?: number }) => Promise<string>;

export type Difficulty = "foundational" | "standard" | "advanced";

export interface GeneratedFlashcardsResult {
  suggestedDeckName: string;
  suggestedDescription: string;
  cards: CardInput[];
}

export interface QuizQuestionResult {
  question: string;
  scenario: string;
  rubricPoints: string[];
  difficulty: string;
}

export interface GradeAnswerResult {
  score: number;
  verdict: string;
  feedback: string;
  strengths: string[];
  missedPoints: string[];
  modelAnswer: string;
  suggestedRating: Rating;
}

export interface MnemonicHintResult {
  mnemonic: string;
  analogy: string;
  deepExplanation: string;
}

/** Extract the first balanced JSON object or array from an LLM response (handles markdown fences and stray prose). */
export function extractJsonFromText(raw: string): unknown {
  const cleaned = raw.trim();
  if (!cleaned) throw new Error("Empty model response");

  // 1. Direct parse
  try {
    return JSON.parse(cleaned);
  } catch {
    // continue
  }

  // 2. Markdown code fence ```json ... ``` or ``` ... ```
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    try {
      return JSON.parse(fenceMatch[1].trim());
    } catch {
      // continue to balanced scan
    }
  }

  // 3. Balanced brace/bracket scan
  const startObj = cleaned.indexOf("{");
  const startArr = cleaned.indexOf("[");
  let start = -1;
  if (startObj >= 0 && startArr >= 0) start = Math.min(startObj, startArr);
  else start = Math.max(startObj, startArr);

  if (start >= 0) {
    const openChar = cleaned[start];
    const closeChar = openChar === "{" ? "}" : "]";
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = start; i < cleaned.length; i++) {
      const ch = cleaned[i]!;
      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (ch === "\\") {
          escaped = true;
        } else if (ch === '"') {
          inString = false;
        }
        continue;
      }
      if (ch === '"') {
        inString = true;
      } else if (ch === openChar) {
        depth++;
      } else if (ch === closeChar) {
        depth--;
        if (depth === 0) {
          const slice = cleaned.slice(start, i + 1);
          try {
            return JSON.parse(slice);
          } catch {
            break;
          }
        }
      }
    }
  }

  throw new Error("Could not parse structured JSON from model response");
}

function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v.trim() : fallback;
}

function asStringList(v: unknown, max = 8): string[] {
  if (Array.isArray(v)) {
    return v.map((item) => String(item ?? "").trim()).filter(Boolean).slice(0, max);
  }
  if (typeof v === "string" && v.trim()) {
    return v
      .split(/[,;\n]+/)
      .map((s) => s.replace(/^[-*•]\s*/, "").trim())
      .filter(Boolean)
      .slice(0, max);
  }
  return [];
}

/** Parse AI-generated flashcards JSON, with fallback for plain Q/A formatted text if JSON fails. */
export function parseGeneratedCards(raw: string): GeneratedFlashcardsResult {
  try {
    const data = extractJsonFromText(raw);
    const list = Array.isArray(data)
      ? data
      : data && typeof data === "object" && Array.isArray((data as Record<string, unknown>).cards)
        ? ((data as Record<string, unknown>).cards as unknown[])
        : [];
    const obj = data && typeof data === "object" && !Array.isArray(data) ? (data as Record<string, unknown>) : {};

    const cards: CardInput[] = [];
    for (const item of list) {
      if (!item || typeof item !== "object") continue;
      const r = item as Record<string, unknown>;
      const front = asString(r.front ?? r.question ?? r.q);
      const back = asString(r.back ?? r.answer ?? r.a);
      if (!front || !back) continue;
      cards.push({
        front,
        back,
        hint: asString(r.hint),
        explanation: asString(r.explanation),
        tags: asStringList(r.tags, 6),
        sourceExcerpt: asString(r.sourceExcerpt ?? r.source_excerpt),
      });
    }

    if (cards.length > 0) {
      return {
        suggestedDeckName: asString(obj.suggestedDeckName ?? obj.deckName ?? obj.title),
        suggestedDescription: asString(obj.suggestedDescription ?? obj.description),
        cards,
      };
    }
  } catch {
    // Try Q/A text fallback below
  }

  // Fallback parser for Q: ... / A: ... blocks
  const fallbackCards: CardInput[] = [];
  const blocks = raw.split(/\n{2,}/);
  for (const block of blocks) {
    const qMatch = block.match(/(?:^|\n)\s*(?:Q|Question|问|正面)\s*[:：]\s*(.+)/i);
    const aMatch = block.match(/(?:^|\n)\s*(?:A|Answer|答|背面)\s*[:：]\s*([\s\S]+)/i);
    if (qMatch && aMatch) {
      const front = qMatch[1]!.trim();
      const back = aMatch[1]!.trim();
      if (front && back) {
        fallbackCards.push({ front, back, hint: "", explanation: "", tags: [], sourceExcerpt: "" });
      }
    }
  }

  if (fallbackCards.length > 0) {
    return { suggestedDeckName: "", suggestedDescription: "", cards: fallbackCards };
  }

  throw new Error("Model did not return valid flashcards. Please retry or shorten the input.");
}

export function parseQuizQuestion(raw: string): QuizQuestionResult {
  try {
    const data = extractJsonFromText(raw);
    if (data && typeof data === "object" && !Array.isArray(data)) {
      const r = data as Record<string, unknown>;
      const question = asString(r.question);
      const scenario = asString(r.scenario);
      if (question || scenario) {
        return {
          question: question || scenario,
          scenario: question ? scenario : "",
          rubricPoints: asStringList(r.rubricPoints ?? r.keyPoints ?? r.rubric, 6),
          difficulty: asString(r.difficulty, "standard"),
        };
      }
    }
  } catch {
    // Fallback to raw text as question
  }
  const text = raw.trim();
  if (!text) throw new Error("Empty quiz question from model");
  return {
    question: text,
    scenario: "",
    rubricPoints: [],
    difficulty: "standard",
  };
}

export function scoreToRating(score: number): Rating {
  if (score < 45) return 1;
  if (score < 70) return 2;
  if (score < 90) return 3;
  return 4;
}

export function parseGradeAnswer(raw: string): GradeAnswerResult {
  try {
    const data = extractJsonFromText(raw);
    if (data && typeof data === "object" && !Array.isArray(data)) {
      const r = data as Record<string, unknown>;
      const numScore = Number(r.score);
      const score = Number.isFinite(numScore) ? Math.max(0, Math.min(100, Math.round(numScore))) : 70;
      const rawRating = Number(r.suggestedRating ?? r.rating);
      const suggestedRating: Rating = [1, 2, 3, 4].includes(rawRating) ? (rawRating as Rating) : scoreToRating(score);
      return {
        score,
        verdict: asString(r.verdict, score >= 85 ? "Excellent" : score >= 65 ? "Good progress" : "Needs review"),
        feedback: asString(r.feedback, "Reviewed your answer."),
        strengths: asStringList(r.strengths, 5),
        missedPoints: asStringList(r.missedPoints ?? r.missed ?? r.gaps, 5),
        modelAnswer: asString(r.modelAnswer ?? r.referenceAnswer),
        suggestedRating,
      };
    }
  } catch {
    // Fallback below
  }
  const text = raw.trim();
  if (!text) throw new Error("Empty grading response from model");
  return {
    score: 70,
    verdict: "Feedback",
    feedback: text,
    strengths: [],
    missedPoints: [],
    modelAnswer: "",
    suggestedRating: 3,
  };
}

export function parseMnemonicHint(raw: string): MnemonicHintResult {
  try {
    const data = extractJsonFromText(raw);
    if (data && typeof data === "object" && !Array.isArray(data)) {
      const r = data as Record<string, unknown>;
      const mnemonic = asString(r.mnemonic);
      const analogy = asString(r.analogy);
      const deepExplanation = asString(r.deepExplanation ?? r.explanation);
      if (mnemonic || analogy || deepExplanation) {
        return { mnemonic, analogy, deepExplanation };
      }
    }
  } catch {
    // Fallback below
  }
  const text = raw.trim();
  if (!text) throw new Error("Empty mnemonic response from model");
  return {
    mnemonic: text,
    analogy: "",
    deepExplanation: "",
  };
}

export async function generateFlashcards(
  askFn: AskFn,
  input: {
    sourceText: string;
    count: number;
    difficulty: Difficulty;
  },
): Promise<GeneratedFlashcardsResult> {
  const count = Math.max(1, Math.min(25, Math.round(input.count || 8)));
  const difficulty = input.difficulty ?? "standard";
  const clippedSource = input.sourceText.trim().slice(0, 32000);
  if (!clippedSource) {
    throw new Error("Please provide study notes or attach at least one file.");
  }

  const system = [
    "You are Flashcard Coach, an expert cognitive-science educator who creates atomic, high-retention spaced-repetition flashcards.",
    "STRICT RULE 1: Write ALL output fields (suggestedDeckName, suggestedDescription, front, back, hint, explanation, tags, sourceExcerpt) in the EXACT SAME primary language as the user's source material.",
    "STRICT RULE 2: Return ONLY valid JSON matching the requested schema. Do NOT wrap in prose.",
    "STRICT RULE 3: Each card tests one clear concept, avoids trivial yes/no questions, and keeps front/back crisp and memorable.",
  ].join("\n");

  const prompt = [
    `Create ${count} high-quality flashcards at "${difficulty}" difficulty from the source material below.`,
    "Return JSON in this exact shape:",
    `{
  "suggestedDeckName": "Short deck title",
  "suggestedDescription": "One-sentence summary",
  "cards": [
    {
      "front": "Clear, focused prompt or question",
      "back": "Concise, accurate answer",
      "hint": "Gentle retrieval cue without giving away the answer",
      "explanation": "Brief why-it-matters or context (1-2 sentences)",
      "tags": ["tag1", "tag2"],
      "sourceExcerpt": "Short relevant snippet from the source"
    }
  ]
}`,
    "",
    "SOURCE MATERIAL:",
    clippedSource,
  ].join("\n");

  const raw = await askFn(prompt, { tag: "generate", system });
  return parseGeneratedCards(raw);
}

export async function generateSituationalQuiz(
  askFn: AskFn,
  input: {
    deckName: string;
    card: { front: string; back: string; explanation?: string; tags?: string[] };
  },
): Promise<QuizQuestionResult> {
  const system = [
    "You are Flashcard Coach, an interactive Socratic tutor.",
    "Create ONE realistic situational or application question that tests whether the learner truly understands and can apply the flashcard concept—not rote memorization.",
    "STRICT RULE 1: Match the EXACT language of the flashcard content.",
    "STRICT RULE 2: Return ONLY valid JSON with keys: scenario, question, rubricPoints (array of 2-4 concise key points an ideal answer covers), difficulty.",
  ].join("\n");

  const prompt = [
    `Deck: ${input.deckName}`,
    `Card Front: ${input.card.front}`,
    `Card Back: ${input.card.back}`,
    input.card.explanation ? `Explanation: ${input.card.explanation}` : "",
    input.card.tags?.length ? `Tags: ${input.card.tags.join(", ")}` : "",
    "",
    "Generate a situational/application question in JSON:",
    `{
  "scenario": "Brief realistic context or mini case (1-2 sentences)",
  "question": "Specific question asking the learner to apply, diagnose, or explain",
  "rubricPoints": ["Key point 1", "Key point 2", "Key point 3"],
  "difficulty": "application"
}`,
  ]
    .filter(Boolean)
    .join("\n");

  const raw = await askFn(prompt, { tag: "quiz", system });
  return parseQuizQuestion(raw);
}

export async function gradeQuizAnswer(
  askFn: AskFn,
  input: {
    card: { front: string; back: string; explanation?: string };
    scenario?: string;
    question: string;
    rubricPoints?: string[];
    userAnswer: string;
  },
): Promise<GradeAnswerResult> {
  const answer = input.userAnswer.trim();
  if (!answer) throw new Error("Please enter an answer to grade.");

  const system = [
    "You are Flashcard Coach, a fair, encouraging, and rigorous study grader.",
    "Grade the learner's response from 0 to 100 based on conceptual accuracy, completeness, and application.",
    "STRICT RULE 1: Match the EXACT language of the question/flashcard content.",
    "STRICT RULE 2: Return ONLY valid JSON with keys: score (0-100 integer), verdict, feedback, strengths (array), missedPoints (array), modelAnswer, suggestedRating (1=Again, 2=Hard, 3=Good, 4=Easy).",
  ].join("\n");

  const prompt = [
    `Flashcard Front: ${input.card.front}`,
    `Flashcard Back: ${input.card.back}`,
    input.card.explanation ? `Explanation: ${input.card.explanation}` : "",
    input.scenario ? `Scenario: ${input.scenario}` : "",
    `Quiz Question: ${input.question}`,
    input.rubricPoints?.length ? `Expected Key Points: ${input.rubricPoints.join(" | ")}` : "",
    `Learner's Answer: ${answer}`,
    "",
    "Return JSON:",
    `{
  "score": 82,
  "verdict": "Short verdict",
  "feedback": "Concise, actionable coaching feedback (2-3 sentences)",
  "strengths": ["What they got right"],
  "missedPoints": ["Key nuance or point missed, empty array if none"],
  "modelAnswer": "Crisp ideal answer (2-3 sentences)",
  "suggestedRating": 3
}`,
  ]
    .filter(Boolean)
    .join("\n");

  const raw = await askFn(prompt, { tag: "grade", system });
  return parseGradeAnswer(raw);
}

export async function generateMnemonicHint(
  askFn: AskFn,
  input: {
    card: { front: string; back: string; hint?: string; explanation?: string };
  },
): Promise<MnemonicHintResult> {
  const system = [
    "You are Flashcard Coach, a memory-palace and analogy specialist.",
    "Create a vivid, sticky mnemonic, an everyday analogy, and a crystal-clear intuitive explanation for this flashcard.",
    "STRICT RULE 1: Match the EXACT language of the flashcard content.",
    "STRICT RULE 2: Return ONLY valid JSON with keys: mnemonic, analogy, deepExplanation.",
  ].join("\n");

  const prompt = [
    `Front: ${input.card.front}`,
    `Back: ${input.card.back}`,
    input.card.hint ? `Existing Hint: ${input.card.hint}` : "",
    input.card.explanation ? `Existing Explanation: ${input.card.explanation}` : "",
    "",
    "Return JSON:",
    `{
  "mnemonic": "Short memorable hook, acronym, or visual cue",
  "analogy": "Concrete real-world analogy (1-2 sentences)",
  "deepExplanation": "Clear intuition explaining why it works (2-3 sentences)"
}`,
  ]
    .filter(Boolean)
    .join("\n");

  const raw = await askFn(prompt, { tag: "hint", system });
  return parseMnemonicHint(raw);
}
