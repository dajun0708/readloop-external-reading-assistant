import type { DailyRecord } from "../domain/types";
import { localDateKey } from "./reviewService";

export interface ActivityDay {
  date: string;
  day: number;
  active: boolean;
  isToday: boolean;
}

function isActive(record: DailyRecord | undefined): boolean {
  return Boolean(
    record &&
      (record.readArticleIds.length > 0 ||
        record.reviewedWordCount > 0 ||
        record.studiedMinutes > 0),
  );
}

export function addArticleToDailyRecord(
  records: DailyRecord[],
  articleId: string,
  now: Date,
): DailyRecord[] {
  const date = localDateKey(now);
  const existing = records.find((record) => record.date === date);

  if (existing) {
    if (existing.readArticleIds.includes(articleId)) {
      return records;
    }

    return records.map((record) =>
      record.date === date
        ? {
            ...record,
            readArticleIds: [...record.readArticleIds, articleId],
            studiedMinutes: record.studiedMinutes + 1,
          }
        : record,
    );
  }

  return [
    {
      date,
      readArticleIds: [articleId],
      reviewedWordCount: 0,
      studiedMinutes: 1,
    },
    ...records,
  ];
}

export function calculateCurrentStreak(
  records: DailyRecord[],
  today: Date,
): number {
  const activeDates = new Set(
    records.filter(isActive).map((record) => record.date),
  );
  const cursor = new Date(today);
  cursor.setHours(12, 0, 0, 0);

  if (!activeDates.has(localDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (activeDates.has(localDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function buildActivityCalendar(
  records: DailyRecord[],
  endDate: Date,
  dayCount: number,
): ActivityDay[] {
  const activity = new Map(
    records.map((record) => [record.date, isActive(record)]),
  );
  const end = new Date(endDate);
  end.setHours(12, 0, 0, 0);
  const start = new Date(end);
  start.setDate(start.getDate() - (dayCount - 1));
  const result: ActivityDay[] = [];

  for (let index = 0; index < dayCount; index += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const key = localDateKey(date);
    result.push({
      date: key,
      day: date.getDate(),
      active: activity.get(key) ?? false,
      isToday: key === localDateKey(endDate),
    });
  }

  return result;
}
