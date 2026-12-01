/**
 * SM-2 spaced-repetition scheduling math (Anki-calibrated 4-rating scale).
 * Rating: 1 = Again, 2 = Hard, 3 = Good, 4 = Easy.
 */

export type Rating = 1 | 2 | 3 | 4;

export interface Sm2State {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  dueAt: string;
  lastReviewedAt: string | null;
}

export interface Sm2Result extends Sm2State {
  labelEn: string;
  labelZh: string;
}

export type MasteryStatus = "new" | "learning" | "mastered";

const MIN_EASE = 1.3;
const MAX_EASE = 3.5;
const AGAIN_MINUTES = 10;
const MAX_INTERVAL_DAYS = 3650; // 10-year cap (matches Anki's ceiling, avoids Date overflow)
const DAY_MS = 24 * 60 * 60 * 1000;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function clampEase(ef: number): number {
  return round2(Math.min(MAX_EASE, Math.max(MIN_EASE, ef)));
}

function clampInterval(days: number): number {
  return Math.min(MAX_INTERVAL_DAYS, Math.max(0, days));
}

/** Human-readable interval preview in English and Chinese. */
export function formatInterval(intervalDays: number): { labelEn: string; labelZh: string } {
  const minutes = Math.round(intervalDays * 24 * 60);
  if (minutes <= 10) {
    return { labelEn: "<10m", labelZh: "<10分钟" };
  }
  if (minutes < 60) {
    return { labelEn: `${minutes}m`, labelZh: `${minutes}分钟` };
  }
  const hours = Math.round(intervalDays * 24);
  if (intervalDays < 1) {
    return { labelEn: `${hours}h`, labelZh: `${hours}小时` };
  }
  const days = Math.round(intervalDays);
  if (days < 30) {
    return { labelEn: `${days}d`, labelZh: `${days}天` };
  }
  if (days < 365) {
    const months = Math.round((days / 30) * 10) / 10;
    const text = Number.isInteger(months) ? String(months) : months.toFixed(1);
    return { labelEn: `${text}mo`, labelZh: `${text}个月` };
  }
  const years = Math.round((days / 365) * 10) / 10;
  const text = Number.isInteger(years) ? String(years) : years.toFixed(1);
  return { labelEn: `${text}y`, labelZh: `${text}年` };
}

/** Compute the next SM-2 state given current state, rating (1-4), and review timestamp. */
export function scheduleReview(state: Sm2State, rating: Rating, now: Date = new Date()): Sm2Result {
  const ef = Number.isFinite(state.easeFactor) ? state.easeFactor : 2.5;
  const prevInterval = Number.isFinite(state.intervalDays) ? Math.max(0, state.intervalDays) : 0;
  const prevReps = Number.isFinite(state.repetitions) ? Math.max(0, Math.floor(state.repetitions)) : 0;
  const prevLapses = Number.isFinite(state.lapses) ? Math.max(0, Math.floor(state.lapses)) : 0;

  let easeFactor = ef;
  let intervalDays = prevInterval;
  let repetitions = prevReps;
  let lapses = prevLapses;

  if (rating === 1) {
    // Again: reset streak, record lapse, re-queue in 10 minutes
    repetitions = 0;
    lapses = prevLapses + 1;
    easeFactor = clampEase(ef - 0.2);
    intervalDays = AGAIN_MINUTES / (24 * 60);
  } else if (rating === 2) {
    // Hard: modest growth, slight ease penalty
    easeFactor = clampEase(ef - 0.15);
    if (prevReps === 0) {
      intervalDays = 0.5; // 12 hours
      repetitions = 1;
    } else if (prevReps === 1) {
      intervalDays = clampInterval(Math.max(1, Math.round(Math.max(1, prevInterval) * 1.2)));
      repetitions = 2;
    } else {
      intervalDays = clampInterval(Math.max(Math.round(prevInterval) + 1, Math.round(prevInterval * 1.2)));
      repetitions = prevReps + 1;
    }
  } else if (rating === 3) {
    // Good: standard SM-2 progression
    easeFactor = clampEase(ef);
    if (prevReps === 0) {
      intervalDays = 1;
      repetitions = 1;
    } else if (prevReps === 1) {
      intervalDays = 6;
      repetitions = 2;
    } else {
      intervalDays = clampInterval(Math.max(Math.round(prevInterval) + 1, Math.round(prevInterval * ef)));
      repetitions = prevReps + 1;
    }
  } else {
    // Easy: accelerated growth, ease bonus
    easeFactor = clampEase(ef + 0.15);
    if (prevReps === 0) {
      intervalDays = 4;
      repetitions = 1;
    } else if (prevReps === 1) {
      intervalDays = clampInterval(Math.max(8, Math.round(6 * easeFactor * 1.15)));
      repetitions = 2;
    } else {
      const goodDays = Math.max(Math.round(prevInterval) + 1, Math.round(prevInterval * ef));
      intervalDays = clampInterval(Math.max(goodDays + 1, Math.round(prevInterval * easeFactor * 1.3)));
      repetitions = prevReps + 1;
    }
  }

  const dueMs = rating === 1 ? now.getTime() + AGAIN_MINUTES * 60 * 1000 : now.getTime() + Math.round(intervalDays * DAY_MS);
  const dueAt = new Date(dueMs).toISOString();
  const lastReviewedAt = now.toISOString();
  const { labelEn, labelZh } = formatInterval(intervalDays);

  return {
    easeFactor,
    intervalDays,
    repetitions,
    lapses,
    dueAt,
    lastReviewedAt,
    labelEn,
    labelZh,
  };
}

/** Preview next-interval outcomes for all four ratings without mutating state. */
export function previewRatings(state: Sm2State, now: Date = new Date()): Record<Rating, { intervalDays: number; dueAt: string; labelEn: string; labelZh: string }> {
  const out = {} as Record<Rating, { intervalDays: number; dueAt: string; labelEn: string; labelZh: string }>;
  for (const rating of [1, 2, 3, 4] as const) {
    const res = scheduleReview(state, rating, now);
    out[rating] = {
      intervalDays: res.intervalDays,
      dueAt: res.dueAt,
      labelEn: res.labelEn,
      labelZh: res.labelZh,
    };
  }
  return out;
}

/** Classify a card's mastery stage for filters and analytics. */
export function classifyMastery(state: Pick<Sm2State, "repetitions" | "intervalDays" | "lastReviewedAt">): MasteryStatus {
  if (!state.lastReviewedAt && state.repetitions === 0) return "new";
  if (state.repetitions >= 3 && state.intervalDays >= 14) return "mastered";
  return "learning";
}

/** Check whether a card is currently due for review. */
export function isCardDue(state: Pick<Sm2State, "dueAt" | "lastReviewedAt" | "repetitions">, now: Date = new Date()): boolean {
  if (!state.lastReviewedAt && state.repetitions === 0) return true;
  const dueMs = Date.parse(state.dueAt);
  if (!Number.isFinite(dueMs)) return true;
  return dueMs <= now.getTime();
}
