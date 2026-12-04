import type { Article, DailyRecord } from "../domain/types";
import { hasStudyActivity } from "../services/statsService";

function formatRecordDate(dateKey: string): {
  label: string;
  weekday: string;
  dateTime: string;
} {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12);

  return {
    label: new Intl.DateTimeFormat("zh-CN", {
      month: "long",
      day: "numeric",
    }).format(date),
    weekday: new Intl.DateTimeFormat("zh-CN", {
      weekday: "short",
    }).format(date),
    dateTime: dateKey,
  };
}

export function LearningHistoryDay({
  articles,
  record,
}: {
  articles: Article[];
  record: DailyRecord;
}) {
  if (!hasStudyActivity(record)) {
    return null;
  }

  const articleById = new Map(articles.map((article) => [article.id, article]));
  const readArticleIds = [...new Set(record.readArticleIds)];
  const readArticles = readArticleIds.map(
    (articleId) => articleById.get(articleId)?.title ?? "文章记录已移除",
  );
  const date = formatRecordDate(record.date);

  return (
    <li className="learning-history-day">
      <div className="learning-history-day-date">
        <time dateTime={date.dateTime}>{date.label}</time>
        <span>{date.weekday}</span>
      </div>
      <div className="learning-history-day-detail">
        <div className="learning-history-day-metrics">
          {readArticleIds.length > 0 && (
            <span>
              <strong>{readArticleIds.length}</strong> 篇阅读
            </span>
          )}
          {record.reviewedWordCount > 0 && (
            <span>
              <strong>{record.reviewedWordCount}</strong> 词复习
            </span>
          )}
          {record.studiedMinutes > 0 && (
            <span>
              <strong>{record.studiedMinutes}</strong> 分钟
            </span>
          )}
        </div>
        {readArticles.length > 0 && (
          <ul className="learning-history-article-list">
            {readArticles.map((title, index) => (
              <li key={`${record.date}-${readArticleIds[index]}`}>{title}</li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}
