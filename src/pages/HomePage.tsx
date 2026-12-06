import { PlayCircle } from "@phosphor-icons/react";
import { useCallback, useMemo, useState } from "react";
import { ActivityCalendar } from "../components/ActivityCalendar";
import { CatalogArticleCard } from "../components/CatalogArticleCard";
import { LearningHistoryDialog } from "../components/LearningHistoryDialog";
import { sampleArticles } from "../data/sampleArticles";
import { useArticleCatalog } from "../hooks/useArticleCatalog";
import { navigate } from "../hooks/useHashRoute";
import { estimateReadingMinutes } from "../services/articleService";
import {
  catalogArticleToArticle,
  loadCatalogArticle,
  popularCatalogKeywords,
  selectDailyRecommendations,
} from "../services/catalogService";
import { buildReviewQueue } from "../services/reviewService";
import { calculateCurrentStreak } from "../services/statsService";
import { useAppState } from "../state/useAppState";

const DEMO_VIDEO_URL =
  "https://github.com/dajun0708/readloop-external-reading-assistant/blob/main/submission/ReadLoop-demo.mp4";

export function HomePage() {
  const {
    state,
    addBundledArticle,
    addSampleArticle,
    updateSettings,
  } = useAppState();
  const {
    catalog,
    error: catalogError,
    retry: retryCatalog,
    status: catalogStatus,
  } = useArticleCatalog();
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [openingArticleId, setOpeningArticleId] = useState<string | null>(null);
  const [articleError, setArticleError] = useState("");
  const now = useMemo(() => new Date(), []);
  const activeArticle =
    state.articles.find((article) => article.id === state.lastActiveArticleId) ??
    state.articles[0];
  const dueWords = buildReviewQueue(state.words, now);
  const streak = calculateCurrentStreak(state.records, now);
  const readArticleCount = state.articles.filter(
    (article) => article.lastReadAt,
  ).length;
  const preferences = state.settings.preferredKeywords;
  const quickKeywords = useMemo(
    () => (catalog ? popularCatalogKeywords(catalog) : []),
    [catalog],
  );
  const dailyRecommendations = useMemo(
    () =>
      catalog
        ? selectDailyRecommendations(
            catalog.articles,
            preferences,
            now,
            state.articles.filter((article) => article.lastReadAt).map((article) => article.id),
          )
        : [],
    [catalog, now, preferences, state.articles],
  );
  const savedArticlesById = useMemo(
    () => new Map(state.articles.map((article) => [article.id, article])),
    [state.articles],
  );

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

  const toggleKeyword = (keyword: string) => {
    const next = preferences.includes(keyword)
      ? preferences.filter((item) => item !== keyword)
      : [...preferences, keyword].slice(0, 8);
    updateSettings({ preferredKeywords: next });
  };

  const openCatalogArticle = async (articleId: string) => {
    const summary = catalog?.articles.find((article) => article.id === articleId);
    if (!summary) {
      return;
    }

    setArticleError("");
    setOpeningArticleId(articleId);
    try {
      const content = await loadCatalogArticle(summary);
      const result = addBundledArticle(catalogArticleToArticle(content));
      navigate(`reader/${result.article.id}`);
    } catch (error) {
      setArticleError(
        error instanceof Error
          ? error.message
          : "文章打开失败，请稍后重试。",
      );
    } finally {
      setOpeningArticleId(null);
    }
  };

  return (
    <>
      <main className="dashboard-page app-main">
        <header className="dashboard-heading">
          <div>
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
              <div className="continue-card-actions">
                <a
                  className="button"
                  href={DEMO_VIDEO_URL}
                  rel="noreferrer"
                  target="_blank"
                >
                  <PlayCircle aria-hidden="true" size={18} />
                  观看演示视频
                </a>
                <button
                  className="button button--primary"
                  onClick={handleQuickStart}
                  type="button"
                >
                  {activeArticle ? "继续阅读" : "开始第一篇"}
                </button>
              </div>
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
                {dueWords.length ? "开始复习" : "查看复习"}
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
                打开生词本
              </button>
            </article>
          </div>
        </section>

        <section aria-labelledby="daily-recommendations-title" className="daily-reading">
          <div className="daily-reading-heading">
            <div>
              <h2 id="daily-recommendations-title">今日推荐</h2>
              <p>选择感兴趣的关键词，ReadLoop 每天更新一组文章。</p>
            </div>
            <span>{catalog?.articles.length ?? "—"} 篇开放阅读</span>
          </div>

          {quickKeywords.length > 0 && (
            <div className="interest-keywords" aria-label="兴趣关键词">
              {quickKeywords.map((keyword) => {
                const selected = preferences.includes(keyword);
                return (
                  <button
                    aria-pressed={selected}
                    className={selected ? "is-selected" : ""}
                    key={keyword}
                    onClick={() => toggleKeyword(keyword)}
                    type="button"
                  >
                    {keyword}
                  </button>
                );
              })}
            </div>
          )}

          {articleError && (
            <p className="form-error" role="alert">
              {articleError}
            </p>
          )}

          {catalogStatus === "loading" && (
            <div aria-label="正在加载今日推荐" className="daily-reading-grid">
              <div className="catalog-skeleton catalog-skeleton--featured" />
              <div className="daily-reading-alternatives">
                <div className="catalog-skeleton" />
                <div className="catalog-skeleton" />
              </div>
            </div>
          )}

          {catalogStatus === "error" && (
            <div className="catalog-error" role="alert">
              <strong>推荐文章暂时无法加载</strong>
              <p>{catalogError}</p>
              <button className="button" onClick={retryCatalog} type="button">
                重新加载
              </button>
            </div>
          )}

          {dailyRecommendations.length > 0 && (
            <div className="daily-reading-grid">
              <CatalogArticleCard
                article={dailyRecommendations[0]}
                featured
                isOpening={openingArticleId === dailyRecommendations[0].id}
                onKeywordSelect={toggleKeyword}
                onOpen={() => openCatalogArticle(dailyRecommendations[0].id)}
                progress={
                  savedArticlesById.get(dailyRecommendations[0].id)
                    ?.readingProgress ?? 0
                }
              />
              <div className="daily-reading-alternatives">
                {dailyRecommendations.slice(1).map((article) => (
                  <CatalogArticleCard
                    article={article}
                    compact
                    isOpening={openingArticleId === article.id}
                    key={article.id}
                    onKeywordSelect={toggleKeyword}
                    onOpen={() => openCatalogArticle(article.id)}
                    progress={
                      savedArticlesById.get(article.id)?.readingProgress ?? 0
                    }
                  />
                ))}
              </div>
            </div>
          )}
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
                  去文章库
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
