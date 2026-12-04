import { describe, expect, it } from "vitest";
import type { DailyRecord } from "../domain/types";
import {
  addArticleToDailyRecord,
  buildActivityCalendar,
  buildYearActivity,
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

  it("summarizes activity by month without double-counting articles", () => {
    const activity = buildYearActivity(
      [
        {
          date: "2026-10-02",
          readArticleIds: ["article-1", "article-2"],
          reviewedWordCount: 3,
          studiedMinutes: 8,
        },
        {
          date: "2026-10-12",
          readArticleIds: ["article-2"],
          reviewedWordCount: 4,
          studiedMinutes: 5,
        },
        {
          date: "2026-11-01",
          readArticleIds: ["article-3"],
          reviewedWordCount: 2,
          studiedMinutes: 6,
        },
        {
          date: "2025-12-31",
          readArticleIds: ["article-4"],
          reviewedWordCount: 1,
          studiedMinutes: 2,
        },
      ],
      2026,
    );

    expect(activity).toMatchObject({
      year: 2026,
      activeDays: 3,
      readArticleCount: 3,
      reviewedWordCount: 9,
      studiedMinutes: 19,
    });
    expect(activity.months[9]).toEqual({
      month: 10,
      activeDays: 2,
      readArticleCount: 2,
      reviewedWordCount: 7,
      studiedMinutes: 13,
    });
    expect(activity.months[10]).toEqual({
      month: 11,
      activeDays: 1,
      readArticleCount: 1,
      reviewedWordCount: 2,
      studiedMinutes: 6,
    });
  });

  it("ignores empty and malformed records in yearly summaries", () => {
    const activity = buildYearActivity(
      [
        {
          date: "2026-02-30",
          readArticleIds: ["article-1"],
          reviewedWordCount: 1,
          studiedMinutes: 1,
        },
        {
          date: "2026-03-01",
          readArticleIds: [],
          reviewedWordCount: 0,
          studiedMinutes: 0,
        },
      ],
      2026,
    );

    expect(activity.activeDays).toBe(0);
    expect(activity.months.every((month) => month.activeDays === 0)).toBe(true);
  });
});
