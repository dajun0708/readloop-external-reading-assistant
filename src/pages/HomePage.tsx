import { sampleArticles } from "../data/sampleArticles";
import { navigate } from "../hooks/useHashRoute";
import { estimateReadingMinutes } from "../services/articleService";
import { useAppState } from "../state/useAppState";

const loopSteps = ["导入原文", "语境阅读", "沉淀生词", "到期复习"];

export function HomePage() {
  const { state, addSampleArticle } = useAppState();
  const activeArticle =
    state.articles.find((article) => article.id === state.lastActiveArticleId) ??
    state.articles[0];

  const handleQuickStart = () => {
    if (activeArticle) {
      navigate(`reader/${activeArticle.id}`);
      return;
    }

    addSampleArticle(sampleArticles[0]);
    navigate(`reader/${sampleArticles[0].id}`);
  };

  return (
    <main className="home-page app-main">
      <section className="intro" aria-labelledby="intro-title">
        <p className="eyebrow">READ · NOTICE · REMEMBER</p>
        <h1 id="intro-title">
          让每一次阅读，
          <br />
          都成为下一次复习。
        </h1>
        <p className="intro-copy">
          ReadLoop
          把真实外刊阅读、语境查词和间隔复习连接起来，帮助你从“读了很多”走向“真正记住”。
        </p>

        <div className="hero-actions">
          <button className="button button--primary" onClick={handleQuickStart}>
            {activeArticle ? "继续阅读" : "开始第一篇"}
          </button>
          <button className="button" onClick={() => navigate("library")}>
            浏览文章库
          </button>
        </div>

        <ol className="loop-list" aria-label="学习闭环">
          {loopSteps.map((step, index) => (
            <li key={step}>
              <span className="step-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        <div className="status-card" role="status">
          <span className="status-dot" aria-hidden="true" />
          <div>
            <strong>阅读与文章库已经可用</strong>
            <p>查词、生词本和复习流程将在接下来的版本中继续接入。</p>
          </div>
        </div>
      </section>

      <aside className="preview" aria-label="产品预览">
        <div className="preview-top">
          <span>{activeArticle ? "继续学习" : "今日学习"}</span>
          <span>{activeArticle ? "本地保存" : "第 1 天"}</span>
        </div>
        <div className="preview-article">
          <p className="preview-label">
            {activeArticle ? "继续阅读" : "为你准备"}
          </p>
          <h2>{activeArticle?.title ?? sampleArticles[0].title}</h2>
          <div
            className="progress-track"
            aria-label={`阅读进度 ${Math.round(
              (activeArticle?.readingProgress ?? 0.42) * 100,
            )}%`}
          >
            <span
              style={{
                width: `${Math.round(
                  (activeArticle?.readingProgress ?? 0.42) * 100,
                )}%`,
              }}
            />
          </div>
          <p className="preview-meta">
            {Math.round((activeArticle?.readingProgress ?? 0.42) * 100)}% · 约{" "}
            {estimateReadingMinutes(activeArticle?.body ?? sampleArticles[0].body)}{" "}
            分钟
          </p>
        </div>
        <div className="preview-review">
          <span>生词本</span>
          <strong>{state.words.length}</strong>
          <span>个单词</span>
        </div>
      </aside>
    </main>
  );
}
