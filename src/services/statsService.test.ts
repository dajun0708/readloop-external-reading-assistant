import { describe, expect, it } from "vitest";
import type { DailyRecord } from "../domain/types";
import {
  addArticleToDailyRecord,
  buildActivityCalendar,
  calculateCurrentStreak,
} from "./statsService";

const activeRecord = (date: string): DailyRecord => ({
  date,
  readArticleIds: ["article-1"],
  reviewedWordCount: 0,
  studiedMinutes: 10,
});

describe("statsService", () => {
  it("adds an article once to today's record", () => {
    const now = new Date(2026, 10, 30, 10, 0, 0);
    const first = addArticleToDailyRecord([], "article-1", now);
    const second = addArticleToDailyRecord(first, "article-1", now);

    expect(second).toHaveLength(1);
    expect(second[0]).toMatchObject({
      date: "2026-11-30",
      readArticleIds: ["article-1"],
      studiedMinutes: 1,
    });
  });

  it("counts a streak ending today", () => {
    const now = new Date(2026, 10, 30, 10, 0, 0);

    expect(
      calculateCurrentStreak(
        [
          activeRecord("2026-11-30"),
          activeRecord("2026-11-29"),
          activeRecord("2026-11-28"),
          activeRecord("2026-11-26"),
        ],
        now,
      ),
    ).toBe(3);
  });

  it("keeps yesterday's streak before today's activity", () => {
    const now = new Date(2026, 10, 30, 10, 0, 0);

    expect(
      calculateCurrentStreak(
        [activeRecord("2026-11-29"), activeRecord("2026-11-28")],
        now,
      ),
    ).toBe(2);
  });

  it("builds calendar days with activity markers", () => {
    const calendar = buildActivityCalendar(
      [activeRecord("2026-11-29")],
      new Date(2026, 10, 30, 10, 0, 0),
      3,
    );

    expect(calendar).toEqual([
      { date: "2026-11-28", day: 28, active: false, isToday: false },
      { date: "2026-11-29", day: 29, active: true, isToday: false },
      { date: "2026-11-30", day: 30, active: false, isToday: true },
    ]);
  });
});
