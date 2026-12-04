import { useMemo, useRef, useState } from "react";
import type { Article, DailyRecord } from "../domain/types";
import { useDialogFocusTrap } from "../hooks/useDialogFocusTrap";
import {
  buildYearActivity,
  hasStudyActivity,
  type YearActivity,
} from "../services/statsService";
import { LearningHistoryDay } from "./LearningHistoryDay";

function defaultMonth(
  activity: YearActivity,
  year: number,
  today: Date,
): number {
  const latestActiveMonth = [...activity.months]
    .reverse()
    .find((month) => month.activeDays > 0);

  if (latestActiveMonth) {
    return latestActiveMonth.month;
  }

  return year === today.getFullYear() ? today.getMonth() + 1 : 12;
}

export function LearningHistoryDialog({
  articles,
  onClose,
  records,
  today,
}: {
  articles: Article[];
  onClose: () => void;
  records: DailyRecord[];
  today: Date;
}) {
  const dialogRef = useRef<HTMLElement>(null);
  const titleId = "learning-history-title";
  const currentYear = today.getFullYear();
  const [year, setYear] = useState(currentYear);
  const activity = useMemo(
    () => buildYearActivity(records, year),
    [records, year],
  );
  const [selectedMonth, setSelectedMonth] = useState(() =>
    defaultMonth(buildYearActivity(records, currentYear), currentYear, today),
  );
  useDialogFocusTrap(dialogRef, onClose);

  const monthActivity = activity.months[selectedMonth - 1];
  const activeMonthDays = useMemo(() => {
    const prefix = `${year}-${String(selectedMonth).padStart(2, "0")}-`;
    return records
      .filter((record) => record.date.startsWith(prefix) && hasStudyActivity(record))
      .sort((left, right) => right.date.localeCompare(left.date));
  }, [records, selectedMonth, year]);

  const chooseYear = (nextYear: number) => {
    const nextActivity = buildYearActivity(records, nextYear);
    setYear(nextYear);
    setSelectedMonth(defaultMonth(nextActivity, nextYear, today));
  };

  return (
    <div className="dialog-backdrop">
      <section
        aria-labelledby={titleId}
        aria-modal="true"
        className="dialog learning-history-dialog"
        ref={dialogRef}
        role="dialog"
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">LEARNING HISTORY</p>
            <h2 id={titleId}>学习记录</h2>
            <p className="learning-history-intro">
              按月份回看阅读、复习和打卡留下的每一步。
            </p>
          </div>
          <button
            aria-label="关闭学习记录"
            className="icon-button"
            data-autofocus
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        <div className="learning-history-yearbar">
          <button
            aria-label="查看上一年"
            className="icon-button"
            onClick={() => chooseYear(year - 1)}
            type="button"
          >
            ‹
          </button>
          <div>
            <strong>{year}</strong>
            <span>年度学习档案</span>
          </div>
          <button
            aria-label="查看下一年"
            className="icon-button"
            disabled={year >= currentYear}
            onClick={() => chooseYear(year + 1)}
            type="button"
          >
            ›
          </button>
        </div>

        <dl className="learning-history-summary">
          <div>
            <dt>学习天数</dt>
            <dd>{activity.activeDays}<small> 天</small></dd>
          </div>
          <div>
            <dt>阅读文章</dt>
            <dd>{activity.readArticleCount}<small> 篇</small></dd>
          </div>
          <div>
            <dt>复习词汇</dt>
            <dd>{activity.reviewedWordCount}<small> 词</small></dd>
          </div>
          <div>
            <dt>累计学习</dt>
            <dd>{activity.studiedMinutes}<small> 分钟</small></dd>
          </div>
        </dl>

        <ol className="learning-history-months" aria-label={`${year} 年学习月份`}>
          {activity.months.map((month) => (
            <li key={month.month}>
              <button
                aria-label={`${year} 年 ${month.month} 月，${month.activeDays} 天学习`}
                aria-pressed={month.month === selectedMonth}
                className={[
                  month.activeDays > 0 ? "has-activity" : "",
                  month.month === selectedMonth ? "is-selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => setSelectedMonth(month.month)}
                type="button"
              >
                <span>{month.month} 月</span>
                <strong>
                  {month.activeDays > 0 ? `${month.activeDays} 天` : "暂无"}
                </strong>
              </button>
            </li>
          ))}
        </ol>

        <section
          aria-labelledby="learning-history-month-title"
          className="learning-history-month"
        >
          <div className="learning-history-month-heading">
            <div>
              <p className="eyebrow">MONTHLY REVIEW</p>
              <h3 id="learning-history-month-title">
                {year} 年 {selectedMonth} 月
              </h3>
            </div>
            <span>
              {monthActivity.activeDays > 0
                ? `${monthActivity.activeDays} 天有学习记录`
                : "等待新的记录"}
            </span>
          </div>

          {activeMonthDays.length > 0 ? (
            <ol className="learning-history-days">
              {activeMonthDays.map((record) => (
                <LearningHistoryDay
                  articles={articles}
                  key={record.date}
                  record={record}
                />
              ))}
            </ol>
          ) : (
            <div className="learning-history-empty" role="status">
              <strong>这个月还没有学习记录</strong>
              <p>完成一次阅读或复习后，当天记录会自动出现在这里。</p>
            </div>
          )}
        </section>
      </section>
    </div>
  );
}
