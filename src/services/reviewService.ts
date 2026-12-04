import type { DailyRecord, Mastery, WordEntry } from "../domain/types";

const knownIntervals = [7, 14, 30];

export function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isWordDue(word: WordEntry, now: Date): boolean {
  const dueDate = new Date(word.dueAt);
  return (
    !Number.isNaN(dueDate.getTime()) &&
    localDateKey(dueDate) <= localDateKey(now)
  );
}

export function buildReviewQueue(words: WordEntry[], now: Date): WordEntry[] {
  return words
    .filter((word) => isWordDue(word, now))
    .sort(
      (left, right) =>
        new Date(left.dueAt).getTime() - new Date(right.dueAt).getTime() ||
        left.term.localeCompare(right.term),
    );
}

function intervalFor(mastery: Mastery, reviewCount: number): number {
  if (mastery === "unknown") {
    return 1;
  }

  if (mastery === "fuzzy") {
    return 3;
  }

  return knownIntervals[Math.min(reviewCount, knownIntervals.length - 1)];
}

export function applyReviewResult(
  word: WordEntry,
  mastery: Mastery,
  now: Date,
  previousReviewCount = word.reviewCount,
): WordEntry {
  const dueAt = new Date(now);
  dueAt.setDate(
    dueAt.getDate() + intervalFor(mastery, previousReviewCount),
  );

  return {
    ...word,
    mastery,
    dueAt: dueAt.toISOString(),
    reviewedAt: now.toISOString(),
    reviewCount: previousReviewCount + 1,
  };
}

export function applyContextReviewResult(
  word: WordEntry,
  mastery: Mastery,
  now: Date,
  reviewCount = word.reviewCount,
): WordEntry {
  const updated = applyReviewResult(word, mastery, now, reviewCount);

  return {
    ...updated,
    reviewCount,
  };
}

export function recordReviewCompletion(
  records: DailyRecord[],
  now: Date,
): DailyRecord[] {
  const date = localDateKey(now);
  const existing = records.find((record) => record.date === date);

  if (existing) {
    return records.map((record) =>
      record.date === date
        ? {
            ...record,
            reviewedWordCount: record.reviewedWordCount + 1,
          }
        : record,
    );
  }

  return [
    {
      date,
      readArticleIds: [],
      reviewedWordCount: 1,
      studiedMinutes: 0,
    },
    ...records,
  ];
}
