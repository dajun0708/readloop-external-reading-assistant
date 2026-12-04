import { useCallback, useState } from "react";
import { ActivityCalendar } from "../components/ActivityCalendar";
import { LearningHistoryDialog } from "../components/LearningHistoryDialog";
import { sampleArticles } from "../data/sampleArticles";
import { navigate } from "../hooks/useHashRoute";
import { estimateReadingMinutes } from "../services/articleService";
import { buildReviewQueue } from "../services/reviewService";
import { calculateCurrentStreak } from "../services/statsService";
import { useAppState } from "../state/useAppState";

export function HomePage() {
  const { state, addSampleArticle } = useAppState();
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const now = new Date();
  const activeArticle =
    state.articles.find((article) => article.id === state.lastActiveArticleId) ??
    state.articles[0];
  const dueWords = buildReviewQueue(state.words, now);
  const streak = calculateCurrentStreak(state.records, now);
  const readArticleCount = state.articles.filter(
    (article) => article.lastReadAt,
  ).length;

  const handleQuickStart = () => {
    if (activeArticle) {
      navigate(`reader/${activeArticle.id}`);
      return;
    }

    addSampleArticle(sampleArticles[0]);
    navigate(`reader/${sampleArticles[0].id}`);
  };

  const closeHistory = useCallback(() => {
    setIsHistoryOpen(false);
  }, []);

  return (
    <>
      <main className="dashboard-page app-main">
        <header className="dashboard-heading">
          <div>
            <p className="eyebrow">TODAY'S LOOP</p>
            <h1>今天，读一点。</h1>
            <p>
              {new Intl.DateTimeFormat("zh-CN", {
                month: "long",
                day: "numeric",
                weekday: "long",
              }).format(now)}
            </p>
          </div>
          <span className="dashboard-streak">{streak} 天连续</span>
        </header>

        <section aria-label="学习概览" className="dashboard-grid">
          <article className="continue-card">
            <div className="continue-card-top">
              <span>{activeArticle ? "继续阅读" : "开始今天"}</span>
              <span>{activeArticle ? "本地进度已保存" : "约 2 分钟"}</span>
            </div>
            <h2>{activeArticle?.title ?? sampleArticles[0].title}</h2>
            <p>
              {activeArticle
                ? activeArticle.body.slice(0, 145).trim() + "…"
                : "选择一篇真实英文文章，在语境中查词，并把值得记住的表达带走。"}
            </p>
            <div
              className="progress-track"
              aria-label={`阅读进度 ${Math.round(
                (activeArticle?.readingProgress ?? 0) * 100,
              )}%`}
            >
              <span
                style={{
                  width: `${Math.max(
                    2,
                    Math.round((activeArticle?.readingProgress ?? 0) * 100),
                  )}%`,
                }}
              />
            </div>
            <div className="continue-card-footer">
              <span>
                {Math.round((activeArticle?.readingProgress ?? 0) * 100)}% ·
                约{" "}
                {estimateReadingMinutes(
                  activeArticle?.body ?? sampleArticles[0].body,
                )}{" "}
                分钟
              </span>
              <button
                className="button button--primary"
                onClick={handleQuickStart}
              >
                {activeArticle ? "继续阅读" : "开始第一篇"}
              </button>
            </div>
          </article>

          <div className="metric-stack">
            <article className="metric-card metric-card--review">
              <span>今日到期</span>
              <strong>{dueWords.length}</strong>
              <small>个单词</small>
              <button
                className="text-button"
                onClick={() => navigate("review")}
                type="button"
              >
                {dueWords.length ? "开始复习" : "查看复习"} →
              </button>
            </article>
            <article className="metric-card">
              <span>个人词库</span>
              <strong>{state.words.length}</strong>
              <small>个生词</small>
              <button
                className="text-button"
                onClick={() => navigate("vocabulary")}
                type="button"
              >
                打开生词本 →
              </button>
            </article>
          </div>
        </section>

        <section className="dashboard-lower">
          <article className="activity-panel activity-panel--interactive">
            <button
              aria-label={`查看 ${now.getFullYear()} 年学习记录`}
              className="activity-panel-hit-area"
              onClick={() => setIsHistoryOpen(true)}
              type="button"
            >
              <span className="sr-only">打开年度学习记录</span>
            </button>
            <div className="section-heading">
              <h2>最近学习</h2>
              <span>连续 {streak} 天 · 查看全年 →</span>
            </div>
            <ActivityCalendar records={state.records} />
            <p>完成阅读或复习后，当天会自动打卡。</p>
          </article>

          <article className="recent-panel">
            <div className="section-heading">
              <h2>最近文章</h2>
              <span>{readArticleCount} 篇已读</span>
            </div>
            {state.articles.length > 0 ? (
              <ul className="recent-list">
                {state.articles.slice(0, 3).map((article) => (
                  <li key={article.id}>
                    <button
                      onClick={() => navigate(`reader/${article.id}`)}
                      type="button"
                    >
                      <span>{article.title}</span>
                      <small>
                        {Math.round(article.readingProgress * 100)}% ·{" "}
                        {article.source}
                      </small>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="recent-empty">
                <p>还没有阅读记录。</p>
                <button
                  className="text-button"
                  onClick={() => navigate("library")}
                >
                  去文章库 →
                </button>
              </div>
            )}
          </article>
        </section>
      </main>
    {isHistoryOpen && (
      <LearningHistoryDialog
        articles={state.articles}
        onClose={closeHistory}
        records={state.records}
        today={now}
      />
    )}
    </>
  );
}
