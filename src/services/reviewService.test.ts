import { describe, expect, it } from "vitest";
import type { DailyRecord, Mastery, WordEntry } from "../domain/types";
import {
  applyContextReviewResult,
  applyReviewResult,
  buildReviewQueue,
  isWordDue,
  localDateKey,
  recordReviewCompletion,
} from "./reviewService";

const baseWord: WordEntry = {
  id: "word-1",
  term: "attention",
  normalizedTerm: "attention",
  phonetic: "/əˈtenʃn/",
  meaning: "注意力",
  contextSentence: "Attention grows through practice.",
  articleId: "article-1",
  articleTitle: "Practice",
  mastery: "unknown",
  createdAt: "2026-11-28T00:00:00.000Z",
  dueAt: new Date(2026, 10, 30, 0, 0, 0).toISOString(),
  reviewedAt: null,
  reviewCount: 0,
};

function reviewed(mastery: Mastery, reviewCount = 0) {
  return applyReviewResult(
    baseWord,
    mastery,
    new Date(2026, 10, 30, 9, 30, 0),
    reviewCount,
  );
}

describe("reviewService", () => {
  it("formats local date keys without UTC shifting", () => {
    expect(localDateKey(new Date(2026, 10, 30, 23, 59, 0))).toBe(
      "2026-11-30",
    );
  });

  it("marks a word due on its local calendar date", () => {
    expect(isWordDue(baseWord, new Date(2026, 10, 30, 8, 0, 0))).toBe(true);
    expect(isWordDue(baseWord, new Date(2026, 10, 29, 23, 59, 0))).toBe(false);
  });

  it("builds an oldest-due-first review queue", () => {
    const laterWord = {
      ...baseWord,
      id: "word-2",
      normalizedTerm: "practice",
      dueAt: new Date(2026, 10, 30, 15, 0, 0).toISOString(),
    };
    const futureWord = {
      ...baseWord,
      id: "word-3",
      normalizedTerm: "structure",
      dueAt: new Date(2026, 11, 1, 0, 0, 0).toISOString(),
    };

    expect(
      buildReviewQueue(
        [laterWord, futureWord, baseWord],
        new Date(2026, 10, 30, 18, 0, 0),
      ).map((word) => word.id),
    ).toEqual(["word-1", "word-2"]);
  });

  it.each([
    ["unknown", 0, 1],
    ["fuzzy", 0, 3],
    ["known", 0, 7],
    ["known", 1, 14],
    ["known", 2, 30],
  ] as const)(
    "schedules %s with review count %i in %i days",
    (mastery, count, days) => {
      const word = reviewed(mastery, count);
      const expected = new Date(2026, 10, 30 + days, 9, 30, 0);

      expect(word.dueAt).toBe(expected.toISOString());
      expect(word.reviewCount).toBe(count + 1);
      expect(word.mastery).toBe(mastery);
    },
  );

  it("increments the current day's review record", () => {
    const records: DailyRecord[] = [
      {
        date: "2026-11-29",
        readArticleIds: [],
        reviewedWordCount: 4,
        studiedMinutes: 5,
      },
    ];
    const updated = recordReviewCompletion(
      records,
      new Date(2026, 10, 30, 10, 0, 0),
    );

    expect(updated[0]).toMatchObject({
      date: "2026-11-30",
      reviewedWordCount: 1,
    });
    expect(updated).toHaveLength(2);
  });

  it("reassesses a word in new context without advancing its review count", () => {
    const updated = applyContextReviewResult(
      baseWord,
      "fuzzy",
      new Date(2026, 10, 30, 9, 30, 0),
      2,
    );

    expect(updated).toMatchObject({
      mastery: "fuzzy",
      reviewCount: 2,
    });
    expect(updated.dueAt).toBe(
      new Date(2026, 11, 3, 9, 30, 0).toISOString(),
    );
  });
});
