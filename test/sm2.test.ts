import { describe, expect, test } from "bun:test";
import { classifyMastery, formatInterval, isCardDue, previewRatings, scheduleReview, type Sm2State } from "../src/sm2.ts";

const NOW = new Date("2026-10-01T12:00:00.000Z");

function freshCard(): Sm2State {
  return {
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    lapses: 0,
    dueAt: NOW.toISOString(),
    lastReviewedAt: null,
  };
}

describe("SM-2 scheduling", () => {
  test("first review ratings produce expected intervals and ease updates", () => {
    const again = scheduleReview(freshCard(), 1, NOW);
    expect(again.repetitions).toBe(0);
    expect(again.lapses).toBe(1);
    expect(again.easeFactor).toBe(2.3);
    expect(again.labelEn).toBe("<10m");
    expect(again.labelZh).toBe("<10分钟");
    expect(Date.parse(again.dueAt) - NOW.getTime()).toBe(10 * 60 * 1000);

    const hard = scheduleReview(freshCard(), 2, NOW);
    expect(hard.repetitions).toBe(1);
    expect(hard.intervalDays).toBe(0.5);
    expect(hard.easeFactor).toBe(2.35);
    expect(hard.labelEn).toBe("12h");

    const good = scheduleReview(freshCard(), 3, NOW);
    expect(good.repetitions).toBe(1);
    expect(good.intervalDays).toBe(1);
    expect(good.easeFactor).toBe(2.5);
    expect(good.labelEn).toBe("1d");

    const easy = scheduleReview(freshCard(), 4, NOW);
    expect(easy.repetitions).toBe(1);
    expect(easy.intervalDays).toBe(4);
    expect(easy.easeFactor).toBe(2.65);
    expect(easy.labelEn).toBe("4d");
  });

  test("subsequent Good reviews follow 1d -> 6d -> 15d progression", () => {
    const step1 = scheduleReview(freshCard(), 3, NOW);
    expect(step1.intervalDays).toBe(1);
    expect(step1.repetitions).toBe(1);

    const step2 = scheduleReview(step1, 3, new Date(NOW.getTime() + 86_400_000));
    expect(step2.intervalDays).toBe(6);
    expect(step2.repetitions).toBe(2);

    const step3 = scheduleReview(step2, 3, new Date(NOW.getTime() + 7 * 86_400_000));
    expect(step3.intervalDays).toBe(15);
    expect(step3.repetitions).toBe(3);
    expect(classifyMastery(step3)).toBe("mastered");
  });

  test("ease factor clamps between 1.3 and 3.5", () => {
    let state = freshCard();
    for (let i = 0; i < 15; i++) {
      state = scheduleReview(state, 1, NOW);
    }
    expect(state.easeFactor).toBe(1.3);
    expect(state.lapses).toBe(15);

    let easyState = freshCard();
    for (let i = 0; i < 15; i++) {
      easyState = scheduleReview(easyState, 4, NOW);
    }
    expect(easyState.easeFactor).toBe(3.5);
  });

  test("previewRatings returns all four rating previews without mutating input", () => {
    const base = freshCard();
    const previews = previewRatings(base, NOW);
    expect(previews[1].labelEn).toBe("<10m");
    expect(previews[2].labelEn).toBe("12h");
    expect(previews[3].labelEn).toBe("1d");
    expect(previews[4].labelEn).toBe("4d");
    expect(base.repetitions).toBe(0);
  });

  test("classifyMastery and isCardDue work accurately", () => {
    const c = freshCard();
    expect(classifyMastery(c)).toBe("new");
    expect(isCardDue(c, NOW)).toBe(true);

    const reviewed = scheduleReview(c, 3, NOW);
    expect(classifyMastery(reviewed)).toBe("learning");
    expect(isCardDue(reviewed, NOW)).toBe(false);
    expect(isCardDue(reviewed, new Date(NOW.getTime() + 86_400_000))).toBe(true);
  });

  test("formatInterval formats minutes, hours, days, months, and years", () => {
    expect(formatInterval(0.005).labelEn).toBe("<10m");
    expect(formatInterval(0.5).labelEn).toBe("12h");
    expect(formatInterval(6).labelZh).toBe("6天");
    expect(formatInterval(60).labelEn).toBe("2mo");
    expect(formatInterval(365).labelZh).toBe("1年");
  });
});
