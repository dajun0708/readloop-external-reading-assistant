import type { DailyRecord } from "../domain/types";
import { localDateKey } from "./reviewService";

export interface ActivityDay {
  date: string;
  day: number;
  active: boolean;
  isToday: boolean;
}

export interface MonthlyActivity {
  month: number;
  activeDays: number;
  readArticleCount: number;
  reviewedWordCount: number;
  studiedMinutes: number;
}

export interface YearActivity {
  year: number;
  activeDays: number;
  readArticleCount: number;
  reviewedWordCount: number;
  studiedMinutes: number;
  months: MonthlyActivity[];
}

export function hasStudyActivity(record: DailyRecord | undefined): boolean {
  return Boolean(
    record &&
      (record.readArticleIds.length > 0 ||
        record.reviewedWordCount > 0 ||
        record.studiedMinutes > 0),
  );
}

function isRecordInYear(record: DailyRecord, year: number): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(record.date);
  if (!match) {
    return false;
  }

  const parsedYear = Number(match[1]);
  const parsedMonth = Number(match[2]);
  const parsedDay = Number(match[3]);
  const date = new Date(parsedYear, parsedMonth - 1, parsedDay, 12);

  return (
    parsedYear === year &&
    date.getFullYear() === parsedYear &&
    date.getMonth() === parsedMonth - 1 &&
    date.getDate() === parsedDay
  );
}

export function buildYearActivity(
  records: DailyRecord[],
  year: number,
): YearActivity {
  const months = Array.from({ length: 12 }, (_, index): MonthlyActivity => ({
    month: index + 1,
    activeDays: 0,
    readArticleCount: 0,
    reviewedWordCount: 0,
    studiedMinutes: 0,
  }));
  const activeDates = new Set<string>();
  const yearlyArticleIds = new Set<string>();
  const monthlyArticleIds = Array.from(
    { length: 12 },
    () => new Set<string>(),
  );

  records.filter((record) => isRecordInYear(record, year)).forEach((record) => {
    if (!hasStudyActivity(record)) {
      return;
    }

    const monthIndex = Number(record.date.slice(5, 7)) - 1;
    const month = months[monthIndex];
    activeDates.add(record.date);
    month.activeDays += 1;
    month.reviewedWordCount += record.reviewedWordCount;
    month.studiedMinutes += record.studiedMinutes;

    record.readArticleIds.forEach((articleId) => {
      yearlyArticleIds.add(articleId);
      monthlyArticleIds[monthIndex].add(articleId);
    });
  });

  months.forEach((month, index) => {
    month.readArticleCount = monthlyArticleIds[index].size;
  });

  return {
    year,
    activeDays: activeDates.size,
    readArticleCount: yearlyArticleIds.size,
    reviewedWordCount: months.reduce(
      (total, month) => total + month.reviewedWordCount,
      0,
    ),
    studiedMinutes: months.reduce(
      (total, month) => total + month.studiedMinutes,
      0,
    ),
    months,
  };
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
    records.filter(hasStudyActivity).map((record) => record.date),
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
    records.map((record) => [record.date, hasStudyActivity(record)]),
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
