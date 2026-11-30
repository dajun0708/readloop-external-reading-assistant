import type { DailyRecord } from "../domain/types";
import { buildActivityCalendar } from "../services/statsService";

export function ActivityCalendar({
  records,
  dayCount = 14,
}: {
  records: DailyRecord[];
  dayCount?: number;
}) {
  const days = buildActivityCalendar(records, new Date(), dayCount);

  return (
    <ol className="activity-calendar" aria-label={`最近 ${dayCount} 天学习记录`}>
      {days.map((day) => (
        <li
          aria-label={`${day.date}${day.active ? "，已打卡" : "，未打卡"}${
            day.isToday ? "，今天" : ""
          }`}
          className={[
            day.active ? "is-active" : "",
            day.isToday ? "is-today" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          key={day.date}
        >
          <span>{day.day}</span>
          <i aria-hidden="true">{day.active ? "✓" : ""}</i>
        </li>
      ))}
    </ol>
  );
}
